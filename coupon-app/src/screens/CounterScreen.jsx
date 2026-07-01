import { calcDiscount, CAFE } from "../mockData";

export default function CounterScreen({ billAmount, selectedOffer, onNext, onBack }) {
  const discount = calcDiscount(selectedOffer, billAmount);
  const finalAmount = billAmount - discount;

  // Build the UPI deep link
  const upiLink = `upi://pay?pa=${CAFE.upiId}&pn=${encodeURIComponent(CAFE.name)}&am=${finalAmount}&cu=INR&tn=${encodeURIComponent("Cafe Loyalty Payment")}`;

  const handleUpiPay = () => {
    window.location.href = upiLink;
  };

  return (
    <div className="screen-enter">
      <div className="header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h1 className="header__title">Counter Verification</h1>
        <p className="header__subtitle">Show this screen to the cashier</p>
      </div>

      <div className="content">
        <div className="bill-summary" style={{ marginBottom: "16px" }}>
          <div className="bill-row">
            <span>Original bill</span>
            <span>₹{billAmount}</span>
          </div>
          <div className="bill-row bill-row--discount">
            <span>{selectedOffer.title}</span>
            <span>−₹{discount}</span>
          </div>
          <div className="bill-row--total">
            <span>Amount to pay</span>
            <span>₹{finalAmount}</span>
          </div>
        </div>

        <div className="wa-notice" style={{
          background: "rgba(226, 75, 74, 0.08)",
          borderColor: "rgba(226, 75, 74, 0.2)",
          color: "#F47170",
          marginBottom: "16px",
          display: "flex",
          alignItems: "flex-start"
        }}>
          <span style={{ marginRight: "6px", fontSize: "0.9rem", lineHeight: "1" }}>⚠️</span>
          <span>Please let the cashier verify the discount on this screen before you pay.</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <button
            className="btn-primary"
            onClick={handleUpiPay}
            style={{
              background: "#1D9E75",
              borderColor: "#198c67",
              boxShadow: "none",
            }}
          >
            📱 Pay via UPI app (₹{finalAmount})
          </button>

          <button className="btn-primary" onClick={onNext}>
            Complete Transaction
          </button>
        </div>

        <p className="hint">UPI app will open automatically with amount pre-filled</p>
      </div>
    </div>
  );
}
