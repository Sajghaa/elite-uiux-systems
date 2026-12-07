export const RWF = new Intl.NumberFormat("en-RW", {
  style: "currency", currency: "RWF", maximumFractionDigits: 0,
});

export const money = (n: number) =>
  RWF.format(n).replace("RWF", "FRw").replace(/\s/g, " ");

export const num = (n: number) => new Intl.NumberFormat("en-RW").format(n);

export const shortDate = (iso: string) =>
  new Intl.DateTimeFormat("en-RW", {
    day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit",
  }).format(new Date(iso));

export const relative = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.round(diff / 60000);
  if (m < 1) return "just now";
  if (m < 60) return `${m}m ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.round(h / 24)}d ago`;
};

export const uid = (p: string) => `${p}_${Math.random().toString(36).slice(2, 9)}`;

export const moneyShort = (n: number): string => {
  if (Math.abs(n) >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (Math.abs(n) >= 1_000) return `${(n / 1_000).toFixed(0)}k`;
  return n.toString();
};

export const weekLabel = (iso: string): string =>
  new Intl.DateTimeFormat("en-RW", { day: "2-digit", month: "short" })
    .format(new Date(iso));