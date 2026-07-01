# Developer Handoff Guide: Backend & Integration
**For: Mohit Bhandari (Backend Engineer)**

---

## 1. Project Overview & Concept: Cafe Loyalty PWA

### What is the Cafe Loyalty App?
The Cafe Loyalty PWA is a mobile-first, friction-free B2B2C loyalty platform designed for local cafes to reward customers. Instead of downloading a bulky app or carrying paper punch cards, customers simply scan a cafe-specific QR code at the checkout counter to claim instantly generated discounts.

### Core User & Business Flows
1. **The Customer Flow:**
   - **QR Scan & Dynamic Profile:** Customer scans a QR code (e.g., pointing to `https://cafe-loyalty.in/brew-cafe`) which loads the cafe's profile.
   - **WhatsApp Authentication:** The first-time user registers using Name, Email, and Phone number. A 6-digit verification code (OTP) is sent to their WhatsApp. Once verified, their session is persisted via `localStorage` so future visits skip this step.
   - **Bill Amount Input:** The user inputs their bill amount as provided by the cashier.
   - **Offer Selection:** The user picks one active offer (e.g., "10% off right now", "Add dessert for ₹49", "Loyalty 20% off next visit").
   - **Offer Verification:** To prevent abuse, a second OTP is sent to the customer's WhatsApp (either their registered number or a different WhatsApp number they enter).
   - **Counter Check & UPI Deep-Link:** The customer shows a "Counter Verification Screen" to the cashier showing the discount applied and the final payable amount. They click "Pay via UPI" which opens their native UPI app (Google Pay, PhonePe, Paytm) pre-filled with the cafe's UPI ID and the final amount.
   - **Invoice Generation:** Once verified/paid, the user receives a unique receipt ID (`INV-YYYYMMDD-XXXX`), and an email receipt is instantly sent to both the user and the cafe owner.

2. **The Cafe Owner Flow:**
   - Cafe details (Name, Logo, Owner Email, Address, UPI ID) are stored in the database.
   - For every loyalty transaction completed, an automated email receipt copy is sent to the cafe owner's email address (`cafes.email`). This allows the owner to track redemptions and match them with store cash drawer reconciliations.

3. **Platform Admin Control:**
   - Admins can onboard new cafes, configure active coupons/discounts, update cafe UPI IDs, and set coupon frequency limits (`frequency_per_day`) to restrict abuse (e.g. limiting a high-value discount to 10 uses per day).

---

## 2. System Architecture & Tech Stack
- **Frontend**: React (Vite) Single Page App. Hosted on Vercel.
- **Backend / Database**: Supabase (PostgreSQL) + Supabase Edge Functions (Deno/TypeScript) OR a custom server (Node.js/Python).
- **Communication (OTP)**: Meta WhatsApp Cloud API (directly or via Twilio/similar provider).
- **Email Invoicing**: Resend, SendGrid, or NodeMailer for delivering PDF/HTML invoices.

---

## 3. Database Schema (PostgreSQL)

You can set these up directly in Supabase. Here is the DDL schema:

```sql
-- 1. CAFES TABLE
CREATE TABLE cafes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    owner_name TEXT NOT NULL,
    email TEXT NOT NULL,          -- For receiving owner copy of invoices
    logo_url TEXT,                -- Cafe logo / image URL
    upi_id TEXT NOT NULL,         -- Cafe's payment address (e.g. name@upi)
    address TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. USERS TABLE
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL UNIQUE,   -- Registered WhatsApp number
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. COUPONS TABLE
CREATE TABLE coupons (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cafe_id UUID REFERENCES cafes(id) ON DELETE CASCADE,
    title TEXT NOT NULL,          -- e.g. "10% off right now"
    desc_text TEXT NOT NULL,      -- e.g. "Instant · Applied to this bill"
    badge_label TEXT NOT NULL,    -- e.g. "Save", "Combo", "Next"
    discount_type TEXT NOT NULL,  -- 'percent', 'flat', 'combo', 'next-visit'
    discount_value NUMERIC NOT NULL, -- e.g. 10 for percent, 49 for combo price, 50 for flat
    frequency_per_day INTEGER NOT NULL DEFAULT 10,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. TRANSACTIONS TABLE
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cafe_id UUID REFERENCES cafes(id),
    user_id UUID REFERENCES users(id),
    coupon_id UUID REFERENCES coupons(id),
    original_amount NUMERIC NOT NULL,
    discount_amount NUMERIC NOT NULL,
    paid_amount NUMERIC NOT NULL,
    whatsapp_number TEXT NOT NULL, -- The number where OTP was sent/verified
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. OTP VERIFICATION CACHE (If not using custom redis / memory cache)
CREATE TABLE otp_codes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    phone TEXT NOT NULL,
    code VARCHAR(6) NOT NULL,
    purpose TEXT NOT NULL, -- 'auth' or 'coupon'
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 4. Required API Endpoints / Edge Functions

Mohit, you can write these as **Supabase Edge Functions** (TypeScript/Deno) or as a separate backend API in Node.js/Python:

### 1. `POST /api/auth/send-otp` (WhatsApp OTP for User Signup/Login)
- **Purpose**: Generates and sends a 6-digit OTP code to the user's WhatsApp number to register them or log them in.
- **Payload**:
  ```json
  {
    "name": "Animesh Dabral",
    "email": "user@example.com",
    "phone": "+919876543210"
  }
  ```
- **Action**: 
  1. Generate 6-digit code.
  2. Save code in `otp_codes` table with `expires_at = NOW() + INTERVAL '10 minutes'` and `purpose = 'auth'`.
  3. Send OTP template message using Meta WhatsApp Cloud API.
- **Response**: `200 OK` (success indicator) or `400 Bad Request`.

---

### 2. `POST /api/auth/verify-otp` (Verify Signup/Login OTP)
- **Purpose**: Validates the login OTP and returns/creates the user profile.
- **Payload**:
  ```json
  {
    "phone": "+919876543210",
    "code": "123456",
    "name": "Animesh Dabral",
    "email": "user@example.com"
  }
  ```
- **Action**:
  1. Query `otp_codes` for matching `phone`, `code`, `purpose = 'auth'`, and checking if `expires_at > NOW()`.
  2. If valid, check if user exists in `users`. If not, insert user row.
  3. Generate JWT / Session or return user object.
- **Response**:
  ```json
  {
    "success": true,
    "user": {
      "id": "uuid-here",
      "name": "Animesh Dabral",
      "email": "user@example.com",
      "phone": "+919876543210"
    }
  }
  ```

---

### 3. `GET /api/cafe/:slug` (Get Cafe Details & Available Coupons)
- **Purpose**: Loads cafe details and available coupons based on daily frequency limit.
- **Action**:
  1. Fetch cafe where `slug = :slug`.
  2. Fetch all active coupons for the cafe.
  3. For each coupon, calculate remaining frequency:
     `SELECT count(*) FROM transactions WHERE coupon_id = coupon.id AND created_at::date = CURRENT_DATE`
     If `count >= frequency_per_day`, mark as fully redeemed for today.
- **Response**:
  ```json
  {
    "cafe": {
      "id": "cafe-uuid",
      "name": "Brew & Co. Cafe",
      "slug": "brew-cafe",
      "owner_name": "Sankalp",
      "email": "sankalp@cafe.com",
      "logo_url": "https://example.com/logo.png",
      "upi_id": "sankalp@oksbi",
      "address": "Rajpur Road, Dehradun"
    },
    "coupons": [
      {
        "id": "coupon-uuid",
        "title": "10% off right now",
        "desc_text": "Instant · Applied to this bill",
        "badge_label": "Save",
        "discount_type": "percent",
        "discount_value": 10,
        "remaining_today": 4
      }
    ]
  }
  ```

---

### 4. `POST /api/coupon/send-otp` (Send Coupon OTP Verification)
- **Purpose**: Generates and sends a WhatsApp OTP verification code before a coupon is availed.
- **Payload**:
  ```json
  {
    "phone": "+919876543210",
    "coupon_id": "coupon-uuid"
  }
  ```
- **Action**:
  1. Generate 6-digit code.
  2. Save in `otp_codes` with `purpose = 'coupon'`.
  3. Send WhatsApp OTP template message notifying user they are applying a coupon.
- **Response**: `200 OK` (success indicator).

---

### 5. `POST /api/coupon/verify-otp` (Verify Coupon OTP)
- **Purpose**: Validates the coupon OTP to unlock the discount.
- **Payload**:
  ```json
  {
    "phone": "+919876543210",
    "code": "654321"
  }
  ```
- **Response**: `200 OK` on success, or `400 Bad Request` on failure.

---

### 6. `POST /api/transaction/create` (Record Transaction & Send Email Invoice)
- **Purpose**: Commits the transaction after counter verification and sends email invoices.
- **Payload**:
  ```json
  {
    "cafe_id": "cafe-uuid",
    "user_id": "user-uuid",
    "coupon_id": "coupon-uuid",
    "original_amount": 500,
    "discount_amount": 100,
    "paid_amount": 400,
    "whatsapp_number": "+919876543210"
  }
  ```
- **Action**:
  1. Insert row into `transactions`.
  2. Get user email (`users.email`) and cafe owner email (`cafes.email`).
  3. Compile invoice HTML/PDF (Invoice #, Date, Cafe Name, Original Bill, Discount, Paid Amount, User Name).
  4. Trigger email dispatch:
     - **Email to User**: "Your Receipt from Brew & Co. Cafe" (contains invoice details).
     - **Email to Cafe Owner**: "New Loyalty Transaction - Invoice #XXXX" (notifies owner of the discount claim and payment).
- **Response**:
  ```json
  {
    "success": true,
    "transaction_id": "txn-uuid",
    "invoice_number": "INV-20250701-0042"
  }
  ```

---

## 5. Frontend Integration: Screen-by-Screen Map

Here is how the React screens are wired to map with these API endpoints:

### Screen 0: `SignupScreen.jsx`
- **Action**: User inputs `name`, `email`, `phone`.
- **API Trigger**: Clicks "Send verification code" -> triggers `POST /api/auth/send-otp`.
- **Navigation**: Transitions to **Screen 1 (OtpScreen)**.

### Screen 1: `OtpScreen.jsx` (Auth Mode)
- **Action**: User inputs 6-digit OTP code.
- **API Trigger**: Clicks "Verify" -> triggers `POST /api/auth/verify-otp`.
- **Integration**: On `200 OK` response, frontend saves the returned `user` object in state/localStorage, logging the user in.
- **Navigation**: Transitions to **Screen 2 (EntryScreen)**.

### Screen 2: `EntryScreen.jsx`
- **Action**: User enters bill amount.
- **API Trigger**: App loads cafe details and active coupons via `GET /api/cafe/:slug` based on URL slug (e.g. `yourcoupon.in/brew-cafe`).
- **Navigation**: Transitions to **Screen 3 (OffersScreen)**.

### Screen 3: `OffersScreen.jsx`
- **Action**: User selects a coupon card and clicks "Apply Offer".
- **Navigation**: Transitions to **Screen 4 (ConfirmPhoneScreen)**.

### Screen 4: `ConfirmPhoneScreen.jsx`
- **Action**: User confirms WhatsApp phone number (either registered `user.phone` or enters a new one).
- **API Trigger**: Clicks "Send verification OTP" -> triggers `POST /api/coupon/send-otp`.
- **Navigation**: Transitions to **Screen 5 (OtpScreen - Coupon Mode)**.

### Screen 5: `OtpScreen.jsx` (Coupon Mode)
- **Action**: User inputs 6-digit OTP received via WhatsApp.
- **API Trigger**: Clicks "Apply code" -> triggers `POST /api/coupon/verify-otp`.
- **Navigation**: Transitions to **Screen 6 (CounterScreen)**.

### Screen 6: `CounterScreen.jsx`
- **Action**: Shows original amount, discount, and amount to pay. Shows "Show to cashier before paying".
- **UPI Deep Link**: Clicking "Pay via UPI" opens:
  `upi://pay?pa={cafe.upi_id}&pn={cafe.name}&am={paid_amount}&cu=INR&tn=Cafe%20Loyalty%20Payment`
- **API Trigger**: Clicking "Complete Transaction" (cashier verified) -> triggers `POST /api/transaction/create`.
- **Navigation**: Transitions to **Screen 7 (SuccessScreen)**.

### Screen 7: `SuccessScreen.jsx`
- **Action**: Shows invoice details, confirming email dispatch to both parties.
- **Restart**: Reset app state and return to **Screen 2 (EntryScreen)** with the user remaining logged in.
