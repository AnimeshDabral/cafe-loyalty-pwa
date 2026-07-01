import { useState, useEffect } from "react";
import { calcDiscount, CAFE } from "../mockData";

export default function SuccessScreen({ billAmount, selectedOffer, user, onReset }) {
  const discount = calcDiscount(selectedOffer, billAmount);
  const finalAmount = billAmount - discount;
  const [time] = useState(new Date());
  const [invoiceId, setInvoiceId] = useState("");

  useEffect(() => {
    // Generate a mock invoice ID on mount
    const dateStr = time.toISOString().slice(0, 10).replace(/-/g, "");
    const randomNum = Math.floor(1000 + Math.random() * 9000);
    setInvoiceId(`INV-${dateStr}-${randomNum}`);
  }, [time]);

  return (
    <div className="screen-enter">
      <div className="success-icon">✅</div>
      <h1 className="success-title">Payment Completed</h1>
      <p className="success-subtitle">Thank you for visiting {CAFE.name}!</p>

      <div className="content">
        <div className="bill-summary" style={{ marginBottom: "12px" }}>
          <div style={{
            fontSize: "0.75rem",
            color: "var(--text-tertiary)",
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "10px",
            borderBottom: "1px dashed var(--border)",
            paddingBottom: "8px"
          }}>
            <span>Receipt: {invoiceId}</span>
            <span>{time.toLocaleDateString("en-IN")}</span>
          </div>

          <div className="bill-row">
            <span>Original bill</span>
            <span>₹{billAmount}</span>
          </div>
          <div className="bill-row bill-row--discount">
            <span>{selectedOffer.title}</span>
            <span>−₹{discount}</span>
          </div>
          <div className="bill-row--total">
            <span>Paid via UPI</span>
            <span>₹{finalAmount}</span>
          </div>
        </div>

        <div className="wa-notice" style={{
          background: "rgba(29, 158, 117, 0.08)",
          borderColor: "rgba(29, 158, 117, 0.2)",
          color: "#4DD4A8",
          fontSize: "0.75rem",
          lineHeight: "1.4",
          display: "flex",
          alignItems: "flex-start"
        }}>
          <span style={{ marginRight: "6px", fontSize: "0.9rem", lineHeight: "1" }}>📧</span>
          <span>
            <strong>Receipt sent!</strong> An email receipt has been sent to <strong>{user?.email || "your email"}</strong> and <strong>{CAFE.email}</strong>.
          </span>
        </div>

        <button className="btn-primary" onClick={onReset} style={{ marginTop: 16 }}>
          Done — Start Over
        </button>
      </div>
    </div>
  );
}
