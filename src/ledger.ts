// A tiny double-entry ledger with one planted fraud (a duplicate supplier payment).
// No periods, no source documents, no seeding yet: Math.random makes every load different.

export const ACCOUNTS = [
  { code: "1000", name: "Bank", type: "asset" },
  { code: "1100", name: "Accounts receivable", type: "asset" },
  { code: "2000", name: "Accounts payable", type: "liability" },
  { code: "4000", name: "Sales", type: "income" },
  { code: "5000", name: "Purchases", type: "expense" },
  { code: "6000", name: "Wages", type: "expense" },
] as const;

export type AccountCode = (typeof ACCOUNTS)[number]["code"];

export interface Line {
  account: AccountCode;
  debit: number;
  credit: number;
}

export interface Entry {
  id: number;
  date: string;
  memo: string;
  lines: Line[];
  fraud?: boolean; // hidden from the player
}

const CUSTOMERS = ["Nordwind Café", "Pikk Street Books", "Kalamaja Bikes", "Old Town Bakery"];
const SUPPLIERS = ["Baltic Paper Co", "Harju Wholesale", "Tallinn Office Supply"];
const STAFF = ["Mari", "Jaan", "Liis"];

const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const amount = (min: number, max: number) => Math.round((min + Math.random() * (max - min)) * 100) / 100;

function day(n: number) {
  const d = new Date(Date.UTC(2026, 0, 1 + n));
  return d.toISOString().slice(0, 10);
}

export function generateBooks(): Entry[] {
  const entries: Entry[] = [];
  let id = 1;
  const add = (date: string, memo: string, lines: Line[], fraud = false) =>
    entries.push({ id: id++, date, memo, lines, fraud });

  for (let d = 0; d < 90; d += 1 + Math.floor(Math.random() * 3)) {
    const roll = Math.random();
    if (roll < 0.4) {
      const c = pick(CUSTOMERS);
      const amt = amount(200, 2500);
      add(day(d), `Invoice to ${c}`, [
        { account: "1100", debit: amt, credit: 0 },
        { account: "4000", debit: 0, credit: amt },
      ]);
      add(day(d + 14), `Payment from ${c}`, [
        { account: "1000", debit: amt, credit: 0 },
        { account: "1100", debit: 0, credit: amt },
      ]);
    } else if (roll < 0.75) {
      const s = pick(SUPPLIERS);
      const amt = amount(150, 1800);
      add(day(d), `Bill from ${s}`, [
        { account: "5000", debit: amt, credit: 0 },
        { account: "2000", debit: 0, credit: amt },
      ]);
      add(day(d + 10), `Pay ${s}`, [
        { account: "2000", debit: amt, credit: 0 },
        { account: "1000", debit: 0, credit: amt },
      ]);
    } else {
      const p = pick(STAFF);
      const amt = amount(900, 1400);
      add(day(d), `Wages ${p}`, [
        { account: "6000", debit: amt, credit: 0 },
        { account: "1000", debit: 0, credit: amt },
      ]);
    }
  }

  // The fraud: one supplier bill paid twice. The second payment is booked as a purchase so the books still balance.
  const bills = entries.filter((e) => e.memo.startsWith("Pay "));
  const target = pick(bills);
  const amt = target.lines[0].debit;
  const later = day(Math.min(95, 5 + Math.floor(Math.random() * 85)));
  add(later, target.memo, [
    { account: "5000", debit: amt, credit: 0 },
    { account: "1000", debit: 0, credit: amt },
  ], true);

  return entries.sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);
}

export function trialBalance(entries: Entry[]) {
  return ACCOUNTS.map((a) => {
    let debit = 0;
    let credit = 0;
    for (const e of entries)
      for (const l of e.lines)
        if (l.account === a.code) {
          debit += l.debit;
          credit += l.credit;
        }
    return { ...a, debit, credit, balance: debit - credit };
  });
}

export const money = (n: number) => n.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
