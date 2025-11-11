// ui/RecurringList.tsx
type RecurringItem = import("../utils/recurring").RecurringItem;

const SPECIALS = new Map<string,string>([
  ["spotify","Spotify"],
  ["netflix","Netflix"],
  ["amazon","Amazon"],
  ["amazon prime","Amazon Prime"],
  ["google","Google"],
  ["apple","Apple"],
  ["revolut","Revolut"],
  ["paypal","PayPal"],
  ["microsoft","Microsoft"],
  ["playstation","PlayStation"],
  ["xbox","Xbox"],
  ["uber","Uber"],
  ["eir","Eir"],
  ["sse","SSE"],
  ["esb","ESB"],
  ["aib","AIB"],
  ["n26","N26"],
  ["nct","NCT"],
  ["luas","Luas"],
  ["vodafone","Vodafone"],
  ["three","Three"],
  ["aldi","ALDI"],
  ["lidl","Lidl"],
]);

const ACRONYMS = new Set([
  "AIB","ESB","SSE","EIR","NCT","N26","VAT","ATM","TV","H&M","GAA","EE","BT"
]);

const SMALL_WORDS = new Set(["and","or","of","the","to","for","in","on","at","by","a","an"]);

function prettifyMerchant(key: string) {
  const raw = key.trim().replace(/\s+/g, " ");

  // known mappings first
  for (const [k,v] of SPECIALS) {
    if (raw.includes(k)) return v;
  }

  // strip obvious noise like ".com", refs
  const cleaned = raw
    .replace(/\b(www\.)?([a-z0-9-]+)\.(com|ie|net|co\.uk)\b/gi, "$2")
    .replace(/ref[:\s]\w+/gi, "")
    .trim();

  // tokenise and title-case with exceptions
  const tokens = cleaned.split(/[\s/-]+/);
  const cased = tokens.map((w, idx) => {
    const alnum = w.replace(/[^a-z0-9&]/gi, "");
    if (!alnum) return w;

    // pass-through acronyms
    if (ACRONYMS.has(alnum.toUpperCase())) return alnum.toUpperCase();

    const lower = alnum.toLowerCase();
    if (idx > 0 && SMALL_WORDS.has(lower)) return lower;

    // keep “H&M” style
    if (alnum.includes("&")) {
      return alnum
        .split("&")
        .map(part => part ? part[0].toUpperCase() + part.slice(1).toLowerCase() : part)
        .join("&");
    }

    return alnum[0].toUpperCase() + alnum.slice(1).toLowerCase();
  });

  let name = cased.join(" ");

  // tidy multiple spaces, trim
  name = name.replace(/\s{2,}/g, " ").trim();

  // final fallback
  return name || key;
}

function ordinal(n: number) {
  const s = ["th","st","nd","rd"];
  const v = n % 100;
  return n + (s[(v-20)%10] || s[v] || s[0]);
}

function nextDateForDom(dom: number, from = new Date()) {
  const y = from.getFullYear();
  const m = from.getMonth();
  const endThis = new Date(y, m + 1, 0).getDate();
  const thisMonth = new Date(y, m, Math.min(dom, endThis));
  if (thisMonth >= new Date(from.getFullYear(), from.getMonth(), from.getDate())) return thisMonth;
  const endNext = new Date(y, m + 2, 0).getDate();
  return new Date(y, m + 1, Math.min(dom, endNext));
}

export default function RecurringList({ items }: { items: RecurringItem[] }) {
  if (!items.length) return null;

  return (
    <div className="bg-neutral-900 rounded p-4">
      <div className="text-sm text-neutral-300 mb-2">Recurring charges (est.)</div>
      <ul className="divide-y divide-neutral-800">
        {items.map((i) => {
          const name = prettifyMerchant(i.key);
          const next = nextDateForDom(i.typicalDom);
          const nextLabel = `${ordinal(next.getDate())} ${next.toLocaleString("en-IE", { month: "short" })}`;

          return (
            <li key={i.key} className="flex items-center justify-between gap-3 py-2 px-1 hover:bg-neutral-800/40 rounded transition">
              <div className="flex items-center gap-3 min-w-0">
                <div className="h-7 w-7 rounded-full bg-neutral-800 flex items-center justify-center text-[11px] text-neutral-300">
                  {name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="text-neutral-100 font-medium truncate" title={name}>{name}</div>
                  <div className="text-[11px] text-neutral-400">
                    Seen {i.monthsSeen} mo · next {nextLabel}
                  </div>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-medium tabular-nums">
                €{Math.round(i.avgAmount).toLocaleString("en-IE")}/mo
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
