import { useState } from "react";
import { CAFE } from "../mockData";

export default function EntryScreen({ user, onLogout, onNext }) {
  const [bill, setBill] = useState("");

  return (
    <div className="screen-enter">
      {/* User Session Bar */}
      {user && (
        <div style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          background: "var(--bg-secondary)",
          border: "1px solid var(--border)",
          padding: "8px 12px",
          borderRadius: "var(--radius-sm)",
          fontSize: "0.75rem",
          color: "var(--text-secondary)",
          marginBottom: "12px",
        }}>
          <div>
            👋 <strong>{user.name}</strong> ({user.email})
          </div>
          <button
            onClick={onLogout}
            style={{
              background: "none",
              border: "none",
              color: "var(--accent)",
              cursor: "pointer",
              fontWeight: "600",
              fontSize: "0.75rem",
            }}
          >
            Log Out
          </button>
        </div>
      )}

      {/* Cafe Profile Section */}
      <div className="header" style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        {CAFE.logoUrl && (
          <img
            src={CAFE.logoUrl}
            alt={CAFE.name}
            style={{
              width: "72px",
              height: "72px",
              borderRadius: "var(--radius-md)",
              objectFit: "cover",
              marginBottom: "12px",
              border: "1px solid var(--border)",
            }}
          />
        )}
        <div className="header__cafe-badge" style={{ marginBottom: "4px" }}>☕ {CAFE.name}</div>
        <p className="header__subtitle" style={{ fontSize: "0.75rem", color: "var(--text-tertiary)", marginBottom: "4px" }}>
          Owned by {CAFE.ownerName}
        </p>
        <p className="header__subtitle" style={{ fontSize: "0.75rem", maxWidth: "280px", margin: "0 auto" }}>
          📍 {CAFE.address}
        </p>
      </div>

      <div className="content">
        <div className="divider" />

        <div style={{ margin: "12px 0" }}>
          <label className="field-label">Your bill amount (₹)</label>
          <input
            className="input-field"
            type="number"
            placeholder="e.g. 250"
            value={bill}
            onChange={(e) => setBill(e.target.value)}
            inputMode="numeric"
          />
        </div>

        <button
          className="btn-primary"
          disabled={!bill || Number(bill) <= 0}
          onClick={() => onNext(Number(bill))}
        >
          See my offers →
        </button>

        <p className="hint">Verified instantly · Valid for today's bill</p>
      </div>
    </div>
  );
}
