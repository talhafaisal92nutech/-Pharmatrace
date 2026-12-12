# PharmaTrace — Pharmaceutical Batch Traceability and Recall Management System

PharmaTrace tracks every pharmaceutical batch from the manufacturer, through
distributors, down to the pharmacies that received it — so that when a quality
problem is found, an unsafe or counterfeit drug can be traced and recalled
quickly and accurately, instead of after weeks of phone calls and paper records.

This repository is the web showcase build: a dependency-free web app with
realistic demonstration data. It was developed as part of a Database
Management Systems Complex Engineering Problem (CEP) at NUTECH, Islamabad.

The idea that sets it apart: the pharmacy sale counter and the traceability
registry share one record. A recalled, quarantined or expired batch cannot
be billed at the counter, even by mistake, because the till checks the same
batch record the regulator sees.

![Dashboard](screenshots/dashboard.png)

## Features

- **Dashboard** — batches tracked, active recalls (with Class I alerts),
  manufacturers / distributors / pharmacies, and batches expiring soon.
- **Batch registry** — searchable, filterable table of every batch (by drug,
  batch number, manufacturer, status).
- **Traceability chain** — open any batch to see each recorded hand-off in
  order: manufacturer → distributor(s) → pharmacies, with dates and quantities.
- **Recall management** — raise a recall against a batch (Class I / II / III,
  standard reasons such as contamination or mislabeling), see exactly which
  pharmacies hold the affected stock, track units recovered, and move the
  recall through its workflow: *Initiated → In Progress → Completed → Closed*.
- **Partner directories** — manufacturers, distributors and pharmacies with
  licences, coverage areas and live activity counts (including pharmacies
  still holding recalled stock).
- **Reports** — hand-drawn charts (no chart library): recalls by reason,
  class and workflow status, batches by status and by manufacturer, plus
  overall recovery totals.
- **Add data** — register a new batch (with its first shipment) or raise a new
  recall from the top bar. Changes are saved in the browser (`localStorage`)
  and survive reloads; a "Reset demo data" button restores the sample set.
- **Alerts** — open recalls, batches expiring within 90 days, low counter
  stock and blocked stock on the shelf, most serious first, with a count in
  the sidebar.
- **Batch lookup** — type the batch number printed on a pack (as a scan
  would read it) and get a plain answer: may be sold, or do not sell, with
  the reason and recall history. Every batch detail page carries a printable
  pack label with a code drawn from its batch number.
- **Recall impact** — each recall shows how many pharmacies hold the stock,
  which distributors were involved and which cities are affected, plus a
  workflow stepper from Initiated to Closed.
- **Role views** — switch between Regulator, Manufacturer and Pharmacy to
  see the same records from each side, the way role-based views work in the
  database version.
- **Exports and print** — batch registry, recalls, stock list and sales
  download as CSV; any page prints cleanly.
- **Activity log** — sales, returns, recalls, stock changes and exports are
  recorded with the time and the role that was active.

## Pharmacy counter

A working counter for a retail pharmacy, tied to the batch registry:

- **Sale counter** — search medicines by name or batch number with prices,
  build a bill with quantities, customer, discount and payment method, then
  complete the sale and print a receipt. Recalled, quarantined and expired
  batches are visible in search but blocked from the bill, and the block is
  checked again at checkout.
- **Stock and inventory** — every stock line is a tracked batch, with
  low-stock, expiring-soon and blocked warnings, stock adjustment with a
  reason, and adding stock only from registered batches.
- **Purchase orders** — order from suppliers and receive deliveries into
  stock.
- **Customers and prescriptions** — regular customer records with invoice
  history, and a prescription record with dispensing status.
- **Sales and returns** — daily sales summary with a 7-day chart, past
  invoices with reprintable receipts, and returns that restore stock.

## Sample data

The demo ships with 48 batches across 20 common medicines, 14 recalls,
8 manufacturers, 10 distributors and 12 pharmacies, all linked into realistic
supply chains. The pharmacy counter starts with stock derived from those same
batches, plus sample customers, prescriptions, purchase orders and recent
invoices. Names, licences and contact details are illustrative.

## Tech stack

- Plain **HTML, CSS and JavaScript** — no frameworks, no build step, no CDN.
- Seed data in `js/data.js`; application logic in `js/app.js`; styling in
  `css/styles.css`; charts are hand-made SVG/CSS.
- Because it is fully static, it can be hosted as-is on **GitHub Pages**.

## How to run

No installation needed. Either open `index.html` directly in a browser, or
serve the folder locally:

```bash
# Python (any static server works)
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Project structure

```
pharmatrace/
├── index.html          # page shell and navigation
├── css/
│   └── styles.css      # all styling
├── js/
│   ├── data.js         # seed data (manufacturers, batches, recalls, …)
│   └── app.js          # views, search/filter, forms, charts, localStorage
├── screenshots/        # README screenshots
├── LICENSE
└── README.md
```

## Screenshots

| Dashboard | Batch traceability |
| --- | --- |
| ![Dashboard](screenshots/dashboard.png) | ![Batch detail](screenshots/batch-detail.png) |

| Sale counter | Recall management |
| --- | --- |
| ![Sale counter](screenshots/sale-counter.png) | ![Recall detail](screenshots/recall-detail.png) |

| Batch registry | Stock and inventory |
| --- | --- |
| ![Batch registry](screenshots/batches.png) | ![Stock](screenshots/stock.png) |

## About the academic version

The coursework version of PharmaTrace is a full relational database system in
**MySQL (InnoDB)**, following the complete database life cycle: requirement
specification, data flow diagrams, EER design, relational mapping, and
normalization to 3NF/BCNF with index optimization. It models 12+ entities —
manufacturers, drugs, ingredients, batches (including recursive sub-batches),
shipments, facilities, inspections, prescriptions, adverse events and recalls —
and is loaded with **100,000+ rows** from public openFDA drug data plus
synthetic shipment records. It includes 15+ queries, 3 views (including
role-based masking views so regulators get full visibility while pricing and
formulas stay confidential), 3 stored routines, 2 triggers, transaction and
isolation-level testing for concurrent stock updates, GRANT-based roles with
prepared statements, and tested `mysqldump` backup and restore.

The project supports SDG 3 (Good Health and Well-being), SDG 4 (Quality
Education) and SDG 9 (Industry, Innovation and Infrastructure).

## Author

**Muhammad Talha** (F23604030) — Computer Engineering, NUTECH Islamabad.

## Copyright

© 2026 Muhammad Talha. All rights reserved.

PharmaTrace (PT-MT-2026-001) is original work by Muhammad Talha, NUTECH Islamabad.
The project signature PT-MT-2026-001 appears in the app footer and source headers.

## License

Released under the [MIT License](LICENSE). The copyright notice above and in
the LICENSE file must be kept in all copies or substantial portions of this
software.
