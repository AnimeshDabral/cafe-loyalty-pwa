# Cafe Loyalty PWA (Prototype)

A mobile-first, friction-free B2B2C loyalty platform designed for local cafes to reward customers. Instead of downloading an app or carrying cardboard punch cards, customers scan a cafe-specific QR code at the billing counter to claim instantly generated discounts.

---

## 📂 Project Directory Structure

```text
TestBox/
├── README.md                  # This file: Project guide & local setup instructions
├── mohit_backend_guide.md     # Primary backend developer integration & handoff spec
├── coupon-app/                # React (Vite) frontend application codebase
│   ├── src/
│   │   ├── screens/           # React Screen components (Screen 0 to 7)
│   │   ├── App.jsx            # Main app shell & Step-by-Step state machine
│   │   ├── mockData.js        # Offline mock data for cafe details & coupon math
│   │   └── index.css          # Core design tokens, gradients, and custom utility classes
│   └── package.json
└── docs/                      # Original product design, overview, & pitch resources
    ├── about.md               # Quick context on the initial concept
    ├── idea_overview.md       # Product vision, target personas, and market positioning
    ├── implementation_plan.md # Initial technical feasibility assessment
    ├── suggestions.md         # Growth features (remarketing, gamification, and security)
    ├── coupon_types_screen2.html # Concept reference provided by business owner
    └── image.png              # Visual mock reference image
```

---

## 🚀 Getting Started (Frontend Prototype)

To run the React web application prototype locally:

1. **Navigate to the frontend directory:**
   ```bash
   cd coupon-app
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Open in browser:**
   Open the link shown in your terminal (typically `http://localhost:5173/` or `http://localhost:5174/`) in your browser or a mobile responsive emulator.

---

## 🛠️ Handoff Details for Backend Integration

The backend setup requires integration with **Supabase (Postgres & Edge Functions)**, **Meta WhatsApp Cloud API (for OTPs)**, and **SMTP (e.g., Resend/SendGrid) for email receipts**.

For the full database schema (DDL), required API payloads/responses, and a detailed screen-by-screen code mapping, please refer to the main handoff guide:
👉 **[mohit_backend_guide.md](./mohit_backend_guide.md)**
