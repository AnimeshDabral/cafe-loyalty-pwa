import { useState } from "react";
import { CAFE } from "../mockData";

export default function SignupScreen({ onNext }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const isValidEmail = (emailStr) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailStr);
  };

  const cleanPhone = phone.replace(/\D/g, "");
  const canSubmit = name.trim().length >= 2 && isValidEmail(email) && cleanPhone.length >= 10;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (canSubmit) {
      onNext({ name: name.trim(), email: email.trim(), phone: cleanPhone });
    }
  };

  return (
    <div className="screen-enter">
      <div className="header">
        <div className="header__cafe-badge">☕ {CAFE.name}</div>
        <h1 className="header__title">Welcome!</h1>
        <p className="header__subtitle">Register to unlock exclusive cafe rewards</p>
      </div>

      <form onSubmit={handleSubmit} className="content" style={{ gap: "16px" }}>
        <div>
          <label className="field-label">Full Name</label>
          <input
            className="input-field"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="field-label">Email Address</label>
          <input
            className="input-field"
            type="email"
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="field-label">WhatsApp Number</label>
          <input
            className="input-field"
            type="tel"
            placeholder="+91 98765 43210"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            inputMode="tel"
            required
          />
        </div>

        <button
          type="submit"
          className="btn-primary"
          disabled={!canSubmit}
          style={{ marginTop: "8px" }}
        >
          Send Verification Code →
        </button>

        <p className="hint">OTP will be sent to your WhatsApp number</p>
      </form>
    </div>
  );
}
