# NestBudget — Household Budget Site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/funtoons/household-budget-bot-v1/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/funtoons/household-budget-bot-v1/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

NestBudget is a household budget site that runs entirely from static files in a
browser — desktop or phone — with no network requests at all. It follows one
fictional family, the Hartleys, through November 2026: what came in, what went
out, what is still due, and what they are saving for.

## What it does

- **Dashboard** (`app/index.html`) — money in, money out, what is left over and
  the savings rate for the month, a donut of spending by category, budget
  progress, a six-month income-vs-spending chart, bills still to pay and the
  top savings goal. Switch between November and October 2026.
- **Transactions** (`app/transactions.html`) — add a transaction and the totals
  update at once; filter by category, type or search text; delete any row.
- **Budgets** (`app/budget.html`) — a monthly limit for each of eight
  categories, with a live progress bar, what is left or over, and an editor
  for every limit.
- **Bills** (`app/bills.html`) — every regular bill with its due day, amount
  and status (paid, due, overdue); mark bills paid and add new ones.
- **Reports** (`app/reports.html`) — six months of income against spending, a
  category breakdown for the month, and the lessons worth carrying forward.
- **Goals** (`app/goals.html`) — four savings goals with progress bars, add
  money to any goal, and start a new one.

All changes are kept in the browser's local storage, so the site keeps working
with no connection. A "Reset sample data" button on the dashboard restores the
sample month.

## How it is built

- `app/data.js` — the household's money: seed transactions, bills, goals and
  monthly history, plus loading, saving and the totals the pages use.
- `app/charts.js` — hand-drawn SVG charts (donut and bars), no library.
- `app/app.js` — the behaviour behind every page: rendering, filters, forms
  and the month switcher.
- `app/style.css` — the whole look: deep teal on warm cream, Georgia headings,
  a layout that collapses cleanly on a phone.
- `main.ts` — the entry program (Node 22, standard library only). It copies
  `app/` and `screenshots/` to the output directory and writes
  `dossier.json` with the vendored make.fun library.
- `vendor/makefun-frontend.ts` — the kit's library, unchanged.

## Run it

Serve `app/` with any static server and open it:

```sh
cd app && python3 -m http.server 8080
# open http://localhost:8080
```

Build the entry output:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Screenshots

Real renders of the site in a browser, in `screenshots/`: the dashboard
(cover), the budgets page, the monthly report, and the dashboard on a phone.

## License

MIT — see `LICENSE`.
