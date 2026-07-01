import { useState } from "react";
import { calcDiscount } from "../mockData";

export default function PhoneScreen({ billAmount, selectedOffer, userPhone, onNext, onBack }) {
  const [useRegistered, setUseRegistered] = useState(userPhone ? true : false);
  const [customPhone, setCustomPhone] = useState("");

  const discount = calcDiscount(selectedOffer, billAmount);
  const newTotal = Math.max(0, billAmount - discount);

  const getCleanPhone = (phoneStr) => {
    return phoneStr.replace(/\D/g, "");
  };

  const handleNext = () => {
    const finalPhone = useRegistered ? userPhone : getCleanPhone(customPhone);
    onNext(finalPhone);
  };

  const isCustomPhoneValid = getCleanPhone(customPhone).length >= 10;
  const canSubmit = useRegistered || isCustomPhoneValid;

  return (
    <div className="screen-enter">
      <div className="header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h1 className="header__title">Verify Coupon</h1>
        <p className="header__subtitle">Verification code will be sent on WhatsApp</p>
      </div>

      <div className="content">
        <div className={`selected-summary selected-summary--${selectedOffer.id}`}>
          <div className="offer-card__icon">{selectedOffer.icon}</div>
          <div className="offer-card__title">{selectedOffer.title}</div>
          <div className="offer-card__desc">
            Saving: ₹{discount} · New total: ₹{newTotal}
          </div>
        </div>

        <div className="divider" />

        {userPhone ? (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px", margin: "8px 0" }}>
            <label className="field-label">Verification WhatsApp Number</label>
            
            <div
              className={`offer-card ${useRegistered ? "offer-card--selected" : ""}`}
              onClick={() => setUseRegistered(true)}
              style={{ padding: "12px", background: useRegistered ? "rgba(226, 75, 74, 0.08)" : "var(--bg-card)", borderColor: useRegistered ? "var(--accent)" : "var(--border)" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <input
                  type="radio"
                  checked={useRegistered}
                  onChange={() => setUseRegistered(true)}
                  style={{ accentColor: "var(--accent)" }}
                />
                <span style={{ fontSize: "0.85rem" }}>Use registered number: <strong>{userPhone}</strong></span>
              </div>
            </div>

            <div
              className={`offer-card ${!useRegistered ? "offer-card--selected" : ""}`}
              onClick={() => setUseRegistered(false)}
              style={{ padding: "12px", background: !useRegistered ? "rgba(226, 75, 74, 0.08)" : "var(--bg-card)", borderColor: !useRegistered ? "var(--accent)" : "var(--border)" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "8px", width: "100%" }}>
                <input
                  type="radio"
                  checked={!useRegistered}
                  onChange={() => setUseRegistered(false)}
                  style={{ accentColor: "var(--accent)" }}
                />
                <span style={{ fontSize: "0.85rem" }}>Use a different WhatsApp number</span>
              </div>
            </div>
          </div>
        ) : null}

        {(!userPhone || !useRegistered) && (
          <div style={{ marginTop: "12px" }}>
            <label className="field-label">WhatsApp phone number</label>
            <input
              className="input-field"
              type="tel"
              placeholder="+91 98765 43210"
              value={customPhone}
              onChange={(e) => setCustomPhone(e.target.value)}
              inputMode="tel"
              required
            />
          </div>
        )}

        <button
          className="btn-primary"
          disabled={!canSubmit}
          onClick={handleNext}
          style={{ marginTop: "12px" }}
        >
          Send Coupon OTP
        </button>

        <p className="hint">The OTP verifies this discount on your bill</p>
      </div>
    </div>
  );
}
