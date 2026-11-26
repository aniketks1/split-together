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
- Add equal-split expenses with exact rupee/paise validation.
- Browse newest-first expenses, filter by member and delete entries.
- See total paid, total share and net balance for every person.
- Settle up with the globally minimum number of payments.
- Save the group in localStorage and reset with confirmation.
- Mobile layout, keyboard-friendly controls, and persistent light/dark themes.

## Checks

```sh
npm test
npm run lint
npm run build
npm run test:browser
```

Browser tests use Microsoft Edge via Playwright. Install Edge or change `channel` in `playwright.config.js` to an installed browser. Browser tests exercise the SRS example, persistence, theme switching, filtering, deletion, reset, and mobile overflow.

## Calculation rules

Money is stored as integer paise. Equal splits assign remainder paise in member order, ensuring shares always sum to the expense total. The settlement solver partitions nonzero balances into the largest possible number of zero-sum subsets. Each subset is settled with k-1 payments, achieving the global minimum. The exact subset search is practical for the 10-member limit.

## Scope and limitations

One group per browser storage context; no backend or multi-device sync. Storage errors are shown in the app. Reset is irreversible. Keep one tab open when editing a group: simultaneous tabs do not merge changes. Unequal splits, recording completed payments and deployment are optional SRS bonuses and are not implemented. Member filtering and mobile layout are included.
