import { useState } from "react";
import { OFFERS, calcDiscount } from "../mockData";

export default function OffersScreen({ billAmount, onNext, onBack }) {
  const [selected, setSelected] = useState(null);

  return (
    <div className="screen-enter">
      <div className="header">
        <button className="back-btn" onClick={onBack}>← Back</button>
        <h1 className="header__title">Pick one offer</h1>
        <p className="header__subtitle">Bill: ₹{billAmount} · 1 credit used</p>
      </div>

      <div className="content">
        {OFFERS.map((offer) => {
          const isSelected = selected === offer.id;
          const discount = calcDiscount(offer, billAmount);
          return (
            <div
              key={offer.id}
              className={`offer-card offer-card--${offer.id}${isSelected ? " offer-card--selected" : ""}`}
              onClick={() => setSelected(offer.id)}
            >
              <div>
                <div className="offer-card__icon">{offer.icon}</div>
                <div className="offer-card__title">{offer.title}</div>
                <div className="offer-card__desc">{offer.desc}</div>
              </div>
              <span className={`offer-card__badge badge--${offer.id}`}>
                {offer.discountType === "percent" || offer.discountType === "referral"
                  ? `−₹${discount}`
                  : offer.badgeLabel}
              </span>
            </div>
          );
        })}

        <button
          className="btn-primary"
          disabled={!selected}
          onClick={() => onNext(OFFERS.find((o) => o.id === selected))}
        >
          Claim this offer →
        </button>
      </div>
    </div>
  );
}
