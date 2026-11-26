# Split together

A responsive shared expense ledger built with React, Vite and Tailwind CSS.

## Run locally

Requires Node.js 22.12+ (or a newer supported LTS).

```sh
npm install
npm run dev
```

## Features

- Manage 2–10 members with duplicate-name checks and safe removal.
- Split expenses equally, by exact amounts, or by percentages with exact total validation.
- Browse newest-first expenses, filter by member and delete entries.
- See total paid, total share and net balance for every person.
- Settle up with the globally minimum number of payments.
- Record completed payments, retain their history after refresh, and undo mistakes.
- Save the group in localStorage and reset with confirmation.
- Mobile layout, keyboard-friendly controls, and persistent light/dark themes.

## Checks

```sh
npm test
npm run lint
npm run build
npm run test:browser
npm run format:check
```

Run `npm run format` to format the project with Prettier. The shared configuration uses tabs, double quotes, and semicolons. Generated output, dependencies, lockfiles, and the docs folder are excluded.

Browser tests use Microsoft Edge via Playwright. Install Edge or change `channel` in `playwright.config.js` to an installed browser. Browser tests exercise the SRS example, persistence, theme switching, filtering, deletion, reset, and mobile overflow.

## Calculation rules

Money is stored as integer paise. Equal splits assign remainder paise in member order. Exact amounts must match the expense total. Percentages support two decimal places and must total 100%; extra paise go to the largest fractional shares, with member order breaking ties. Integer arithmetic keeps allocations exact.

The settlement solver partitions nonzero balances into the largest possible number of zero-sum subsets. Each subset is settled with k-1 payments, achieving the global minimum. The exact subset search is practical for the 10-member limit. Recorded payments adjust outstanding balances without changing expense paid/share totals. Deleting an expense preserves money already transferred and may create a refund suggestion. Undo a recorded payment only to correct a recording mistake. Reset clears expenses and payment history. Combined expense and payment amounts are bounded by JavaScript's safe integer range in paise.

## Scope and limitations

One group per browser storage context; no backend or multi-device sync. Storage errors are shown in the app. Reset is irreversible. Keep one tab open when editing a group: simultaneous tabs do not merge changes. Deployment is the only remaining optional SRS bonus. Member filtering, mobile layout, unequal splits and payment recording are included. Recording a payment does not transfer money; it records a transfer made outside the app.
