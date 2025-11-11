export function parseDDMMYYYY(s?: string): Date | null {
    if (!s) return null;
    const datePart = s.trim().split(/\s+/)[0];
    const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(datePart);
    if (!m) return null;
    const d = new Date(+m[3], +m[2]-1, +m[1]);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  
  export function parseAmount(s?: string): number {
    if (!s) return 0;
    const cleaned = s.replace(/[€\s,]/g, "");
    if (cleaned === "" || cleaned === "-") return 0;
    const neg = /^\((.*)\)$/.exec(cleaned);
    const core = (neg ? neg[1] : cleaned).replace(/\u00A0/g, "");
    const n = Number(core);
    return neg ? -Math.abs(n) : n;
  }
  
  export function monthKey(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
  }
  
  export function categorise(desc: string): string {
    const d = desc.toLowerCase();
    const K = (k: string[]) => k.some(x => d.includes(x));
    if (K(["salary","payroll","wages"])) return "Income";
    if (K(["mortgage","home loan"])) return "Housing";
    if (K(["supervalu","tesco","aldi","lidl","dunnes"])) return "Groceries";
    if (K(["revolut","transfer","mobi","to saving"])) return "Transfers";
    if (K(["amazon","retail","chemist","pharma"])) return "Shopping";
    if (K(["espn","netflix","spotify","proton","icloud","subscription", "prime", "disney"])) return "Subscriptions";
    if (K(["fuel","irish rail","bus","uber","taxi", "petrol", "diesel", "circle k", "maxol", "texaco", "emo"])) return "Transport";
    if (K(["cafe","restaurant","takeaway","mcdonald","kfc","starbucks"])) return "Eating out";
    if (K(["electric","gas","eir","virgin","broadband"])) return "Utilities";
    if (K(["insurance"])) return "Insurance";
    if (K(["gym","fitness"])) return "Health & Fitness";
    if (K(["atm"])) return "Cash";
    return "Other";
  }
  