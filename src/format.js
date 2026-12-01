const inr = new Intl.NumberFormat("en-IN", {
  style: "currency", currency: "INR", maximumFractionDigits: 0
});

export function money(n) { return inr.format(Math.round(n)); }

export function pct(n) { return (n >= 0 ? "+" : "") + n.toFixed(1) + "%"; }

export function signedMoney(n) {
  const r = Math.round(n);
  return (r >= 0 ? "+" : "\u2212") + inr.format(Math.abs(r));
}

export function monthLabel(ym) {
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-IN", {
    month: "short", year: "numeric"
  });
}

export function shortPay(n) {
  if (n >= 100000) return "\u20B9" + (n / 100000).toFixed(2).replace(/\.?0+$/, "") + "L";
  return "\u20B9" + (n / 1000).toFixed(1).replace(/\.0$/, "") + "k";
}
