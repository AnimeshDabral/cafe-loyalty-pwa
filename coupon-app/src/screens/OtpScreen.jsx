import { useState } from "react";

export default function OtpScreen({ phone, mode = "coupon", onNext, onBack }) {
  const [otp, setOtp] = useState("");

  // Mask phone for display
  const masked = phone && phone.length >= 10
    ? phone.slice(0, 4) + "•••••" + phone.slice(-3)
    : phone;

  const handleVerify = () => {
    if (otp.length === 6) {
      onNext(otp);
    }
  };

  const isAuth = mode === "auth";

  return (
    <div className="screen-enter">
      <div className="header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h1 className="header__title">
          {isAuth ? "Verify Your Account" : "Confirm Discount Code"}
        </h1>
        <p className="header__subtitle">
          {isAuth 
            ? `We sent a signup verification code to ${masked}` 
            : `We sent a coupon verification code to ${masked}`}
        </p>
      </div>

      <div className="content">
        <div className="wa-notice" style={{ display: "flex", alignItems: "center" }}>
          <span style={{ marginRight: "6px", fontSize: "0.9rem", lineHeight: "1" }}>📱</span>
          <span>Code sent on WhatsApp</span>
        </div>

        <div>
          <label className="field-label">Verification Code (OTP)</label>
          <input
            className="input-field input-field--otp"
            type="text"
            maxLength={6}
            placeholder="· · · · · ·"
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            autoComplete="one-time-code"
          />
        </div>

        <button
          className="btn-primary"
          disabled={otp.length < 6}
          onClick={handleVerify}
        >
          {isAuth ? "Complete Registration" : "Apply Discount"}
        </button>

        <p className="hint">
          {isAuth 
            ? "Enter any 6 digits to verify the login." 
            : "Enter any 6 digits to claim this offer."}
        </p>
      </div>
    </div>
  );
}
