import { useMemo, useState } from "react";
import { ACCOUNTS, generateBooks, money, trialBalance, type Entry } from "./ledger";

const accountName = (code: string) => ACCOUNTS.find((a) => a.code === code)?.name ?? code;

export default function App() {
  const [books, setBooks] = useState<Entry[]>(generateBooks);
  const [search, setSearch] = useState("");
  const [flagged, setFlagged] = useState<number | null>(null);
  const [verdict, setVerdict] = useState<string | null>(null);

  const tb = useMemo(() => trialBalance(books), [books]);
  const totalDebit = tb.reduce((s, a) => s + a.debit, 0);
  const totalCredit = tb.reduce((s, a) => s + a.credit, 0);
  const shown = books.filter((e) => e.memo.toLowerCase().includes(search.toLowerCase()));

  function accuse() {
    const entry = books.find((e) => e.id === flagged);
    if (!entry) return;
    setVerdict(entry.fraud ? `Correct. Entry ${entry.id} was a duplicate payment.` : `Not this one. Entry ${entry.id} is genuine.`);
  }

  function newCase() {
    setBooks(generateBooks());
    setFlagged(null);
    setVerdict(null);
    setSearch("");
  }

  return (
    <main className="mx-auto max-w-6xl p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-3xl font-bold">Ledgerdemain</h1>
          <p className="text-stone-600">Somebody at this company is stealing. Find the entry.</p>
        </div>
        <button onClick={newCase} className="rounded border border-stone-400 px-3 py-1">
          New case
        </button>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section>
          <div className="mb-2 flex gap-2">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memos"
              className="flex-1 rounded border border-stone-300 bg-white px-2 py-1"
            />
            <button
              onClick={accuse}
              disabled={flagged === null}
              className="rounded bg-red-700 px-3 py-1 text-white disabled:opacity-40"
            >
              Accuse flagged entry
            </button>
          </div>
          <div className="max-h-[70vh] overflow-auto rounded border border-stone-300 bg-white">
            <table className="w-full text-sm">
              <thead className="sticky top-0 bg-stone-200 text-left">
                <tr>
                  <th className="p-2">#</th>
                  <th className="p-2">Date</th>
                  <th className="p-2">Memo</th>
                  <th className="p-2">Account</th>
                  <th className="p-2 text-right">Debit</th>
                  <th className="p-2 text-right">Credit</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((e) =>
                  e.lines.map((l, i) => (
                    <tr
                      key={`${e.id}-${i}`}
                      onClick={() => setFlagged(e.id)}
                      className={`cursor-pointer ${i === 0 ? "border-t border-stone-200" : ""} ${
                        flagged === e.id ? "bg-amber-100" : "hover:bg-stone-50"
                      }`}
                    >
                      <td className="p-2 font-mono text-stone-500">{i === 0 ? e.id : ""}</td>
                      <td className="p-2 font-mono">{i === 0 ? e.date : ""}</td>
                      <td className="p-2">{i === 0 ? e.memo : ""}</td>
                      <td className="p-2">{accountName(l.account)}</td>
                      <td className="p-2 text-right font-mono">{l.debit ? money(l.debit) : ""}</td>
                      <td className="p-2 text-right font-mono">{l.credit ? money(l.credit) : ""}</td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
        </section>

        <aside className="space-y-4">
          <div className="rounded border border-stone-300 bg-white p-3">
            <h2 className="mb-2 font-semibold">Trial balance</h2>
            <table className="w-full text-sm">
              <tbody>
                {tb.map((a) => (
                  <tr key={a.code}>
                    <td className="py-0.5">{a.name}</td>
                    <td className="py-0.5 text-right font-mono">{money(a.balance)}</td>
                  </tr>
                ))}
                <tr className="border-t border-stone-300 font-semibold">
                  <td className="pt-1">Debits = credits</td>
                  <td className="pt-1 text-right">{Math.abs(totalDebit - totalCredit) < 0.005 ? "Yes" : "No"}</td>
                </tr>
              </tbody>
            </table>
          </div>
          {verdict && <p className="rounded border border-stone-300 bg-white p-3">{verdict}</p>}
          <p className="text-sm text-stone-500">Click any row to flag its entry, then accuse it.</p>
        </aside>
      </div>
    </main>
  );
}
