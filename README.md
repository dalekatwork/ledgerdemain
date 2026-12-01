# Ledgerdemain

A forensic accounting detective game that runs fully in the browser, with no server and no internet connection. Each case is a small company's books with a fraud hidden inside. Search the journals, follow the money and name the entry that gives it away.

Built with React, TypeScript, Tailwind and Vite.

## Run

```
npm install
npm run dev
```

Then open http://localhost:5173/.

## Current state

- Six accounts: Bank, Accounts receivable, Accounts payable, Sales, Purchases and Wages
- About 90 days of random activity: customer invoices and payments, supplier bills and payments, and wages
- Every entry is balanced double entry, and the trial balance shows debits equal credits
- One planted fraud: a supplier payment made twice, booked as a purchase
- A journal table with memo search, click a row to flag its entry, and an Accuse button
- New case makes a new random company
- Uses `Math.random`, so cases are not repeatable
- No source documents, no bank statement, no reports and no difficulty levels

## Planned

- Seeded cases that replay exactly
- A full chart of accounts, periods and year-end closing
- A business simulator for a year of realistic activity
- A library of fraud schemes: lapping, ghost employees, shell vendors, round-tripping, skimming, channel stuffing
- Source documents and bank statements that tie to ledger lines
- Investigation tools: reconciliation, ageing, Benford digit analysis and a money flow graph
- An evidence board, a case checker and a solver that proves each case has one fair answer
- A dev panel opened with `?dev`

## Licence

MIT
