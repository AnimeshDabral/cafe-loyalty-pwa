// Mock data — replace with Supabase API calls later

export const CAFE = {
  id: "brew-cafe-uuid",
  name: "Brew & Co. Cafe",
  slug: "brew-cafe",
  tagline: "Rajpur Road, Dehradun",
  ownerName: "Sankalp Bhaiya",
  email: "sankalp.owner@brewco.in",
  logoUrl: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&q=80&w=200&h=200",
  upiId: "animeshdabral007@oksbi", // Mock UPI ID for deep link testing
  address: "104, Rajpur Rd, near Jakhan, Dehradun, Uttarakhand 248001",
  freeCredits: 3,
};

export const OFFERS = [
  {
    id: "instant",
    icon: "⚡",
    title: "10% off right now",
    desc: "Instant · Applied to this bill",
    badgeLabel: "Save",
    discountType: "percent",
    discountValue: 10,
  },
  {
    id: "combo",
    icon: "🍰",
    title: "Add dessert for ₹49",
    desc: "Combo · Worth ₹99",
    badgeLabel: "Upgrade",
    discountType: "combo",
    discountValue: 49,
  },
  {
    id: "loyalty",
    icon: "🔁",
    title: "20% off next visit",
    desc: "Loyalty · Valid 30 days",
    badgeLabel: "Next",
    discountType: "next-visit",
    discountValue: 20,
  },
  {
    id: "referral",
    icon: "👥",
    title: "Refer & earn ₹50",
    desc: "Friend visits · You get ₹50 off",
    badgeLabel: "Refer",
    discountType: "referral",
    discountValue: 50,
  },
];

/** Calculate discount amount based on offer and bill */
export function calcDiscount(offer, billAmount) {
  if (!offer || !billAmount) return 0;
  if (offer.discountType === "percent") {
    return Math.round(billAmount * (offer.discountValue / 100));
  }
  if (offer.discountType === "combo") {
    return Math.max(0, 99 - offer.discountValue); // savings on the combo item
  }
  if (offer.discountType === "referral") {
    return Math.min(billAmount, offer.discountValue);
  }
  return 0; // next-visit is applied on NEXT visit, so 0 on this bill
}
