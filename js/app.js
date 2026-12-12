/* PharmaTrace (PT-MT-2026-001)
   Copyright (c) 2026 Muhammad Talha. All rights reserved.
   Original work by Muhammad Talha, NUTECH Islamabad. */

/* PharmaTrace — application logic.
   Static single-page app. Seed data comes from js/data.js; anything the
   user adds or changes is kept in localStorage so it survives a reload. */

"use strict";

/* ---------------- state ---------------- */

const STORAGE_KEY = "pharmatrace-state-v1";

function seedPharmacy(batches) {
  /* Counter stock is derived from tracked batches that reached pharmacies,
     so the sale counter and the traceability registry share one truth. */
  const priceFor = (drug) => {
    let h = 0;
    for (const ch of drug) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return 60 + (h % 40) * 15; /* Rs 60 – 645 per pack, stable per drug */
  };
  const stock = [];
  batches.forEach((b, i) => {
    const atPharmacy = b.chain.some((s) => s.stage === "Pharmacy");
    if (!atPharmacy && b.status !== "At Pharmacies") return;
    const price = priceFor(b.drug);
    stock.push({
      id: "STK-" + String(stock.length + 1).padStart(3, "0"),
      batchId: b.id, batchNo: b.batchNo, drug: b.drug, form: b.form,
      category: b.category, expiryDate: b.expiryDate,
      qty: 8 + ((i * 37) % 160), reorderLevel: 20,
      price, cost: Math.round(price * 0.78)
    });
  });
  const today = new Date().toISOString().slice(0, 10);
  const day = (offset) => {
    const d = new Date(); d.setDate(d.getDate() - offset);
    return d.toISOString().slice(0, 10);
  };
  const sellable = stock.filter((s) => {
    const b = batches.find((x) => x.id === s.batchId);
    return b && b.status !== "Recalled" && b.status !== "Expired";
  });
  const mkSale = (n, offset, customer, picks, payment) => {
    const lines = picks.map(([idx, qty]) => {
      const s = sellable[idx % sellable.length];
      return { stockId: s.id, drug: s.drug, form: s.form, batchNo: s.batchNo, qty, price: s.price };
    });
    const subtotal = lines.reduce((sum, l) => sum + l.qty * l.price, 0);
    return {
      id: "SAL-" + n, invoiceNo: "INV-" + String(1000 + n), date: day(offset),
      customer, lines, discountPct: 0, subtotal, total: subtotal,
      payment, returned: false
    };
  };
  return {
    shopName: "City Care Pharmacy",
    stock,
    sales: [
      mkSale(1, 0, "Walk-in customer", [[0, 2], [3, 1]], "Cash"),
      mkSale(2, 0, "Ahmed Raza", [[1, 1]], "Card"),
      mkSale(3, 1, "Fatima Noor", [[2, 3], [5, 1]], "Cash"),
      mkSale(4, 2, "Walk-in customer", [[4, 2]], "Cash"),
      mkSale(5, 4, "Bilal Hussain", [[6, 1], [7, 2]], "Card")
    ],
    purchases: [
      { id: "PO-1", poNo: "PO-2026-014", supplier: "HealthBridge Distributors", date: day(6),
        items: [{ drug: sellable[0].drug, qty: 100, cost: sellable[0].cost }], status: "Received" },
      { id: "PO-2", poNo: "PO-2026-015", supplier: "MedSupply Traders", date: day(2),
        items: [{ drug: sellable[2].drug, qty: 60, cost: sellable[2].cost },
                { drug: sellable[4].drug, qty: 40, cost: sellable[4].cost }], status: "Ordered" }
    ],
    customers: [
      { id: "CUS-1", name: "Ahmed Raza", phone: "0300-1234567", note: "Regular, blood pressure medicines" },
      { id: "CUS-2", name: "Fatima Noor", phone: "0321-7654321", note: "" },
      { id: "CUS-3", name: "Bilal Hussain", phone: "0333-5550192", note: "Prefers home delivery" }
    ],
    prescriptions: [
      { id: "RX-1", customer: "Ahmed Raza", doctor: "Dr. S. Mahmood", date: day(3),
        items: "Amlodipine 5 mg, once daily, 30 days", status: "Dispensed" },
      { id: "RX-2", customer: "Fatima Noor", doctor: "Dr. A. Khan", date: day(1),
        items: "Amoxicillin 500 mg, three times daily, 5 days", status: "Pending" }
    ],
    returns: [],
    invoiceSeq: 1006, poSeq: 16
  };
}

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const saved = JSON.parse(raw);
      if (saved && Array.isArray(saved.batches) && Array.isArray(saved.recalls)) {
        if (!saved.pharmacy) saved.pharmacy = seedPharmacy(saved.batches);
        if (!Array.isArray(saved.activity)) saved.activity = [];
        if (!saved.role) saved.role = "regulator";
        return saved;
      }
    }
  } catch (e) { /* fall through to seed */ }
  const base = JSON.parse(JSON.stringify({
    manufacturers: SEED.manufacturers,
    distributors: SEED.distributors,
    pharmacies: SEED.pharmacies,
    batches: SEED.batches,
    recalls: SEED.recalls
  }));
  base.pharmacy = seedPharmacy(base.batches);
  base.activity = [];
  base.role = "regulator";
  return base;
}

let state = loadState();
let currentView = "dashboard";
let batchFilters = { query: "", status: "all", manufacturer: "all", sort: "manufactureDate", dir: -1 };
let recallFilters = { query: "", status: "all", recallClass: "all", sort: "dateInitiated", dir: -1 };
let stockFilters = { query: "", filter: "all" };
let cart = []; /* {stockId, qty} */
let cartCustomer = "Walk-in customer";
let cartDiscount = 0;
let cartPayment = "Cash";

function saveState() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable */ }
}

const ROLE_LABEL = { regulator: "Regulator", manufacturer: "Manufacturer", pharmacy: "Pharmacy" };
const ROLE_NOTE = {
  regulator: "Full visibility across every manufacturer, batch and recall.",
  manufacturer: "Own batches and recalls in focus. Pricing stays confidential.",
  pharmacy: "Counter view. Recalled and expired batches cannot be sold."
};

function logActivity(action, detail) {
  state.activity.unshift({
    id: "ACT-" + Date.now() + "-" + Math.floor(Math.random() * 999),
    at: new Date().toISOString(),
    role: ROLE_LABEL[state.role] || "Regulator",
    action, detail
  });
  state.activity = state.activity.slice(0, 300);
}

const money = (n) => "Rs " + fmtNum(Math.round(Number(n) || 0));
const daysUntil = (iso) => Math.ceil((new Date(iso + "T00:00:00") - new Date(new Date().toDateString())) / 86400000);
const isExpired = (iso) => daysUntil(iso) < 0;

function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map((cell) => {
    const s = String(cell == null ? "" : cell);
    return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  }).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

/* ---------------- helpers ---------------- */

const $ = (sel) => document.querySelector(sel);
const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const fmtNum = (n) => Number(n || 0).toLocaleString("en-US");

function fmtDate(iso) {
  if (!iso) return "—";
  const d = new Date(iso + "T00:00:00");
  if (isNaN(d)) return iso;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

const manufacturerById = (id) => state.manufacturers.find((m) => m.id === id);
const distributorById = (id) => state.distributors.find((d) => d.id === id);
const pharmacyById = (id) => state.pharmacies.find((p) => p.id === id);
const batchById = (id) => state.batches.find((b) => b.id === id);
const recallById = (id) => state.recalls.find((r) => r.id === id);

function partnerName(stage, refId) {
  const rec = stage === "Distributor" ? distributorById(refId)
            : stage === "Pharmacy" ? pharmacyById(refId)
            : manufacturerById(refId);
  return rec ? rec.name : refId;
}
function partnerCity(stage, refId) {
  const rec = stage === "Distributor" ? distributorById(refId)
            : stage === "Pharmacy" ? pharmacyById(refId)
            : manufacturerById(refId);
  return rec ? rec.city : "";
}

const BATCH_STATUS_BADGE = {
  "At Pharmacies": "badge-green",
  "In Distribution": "badge-blue",
  "Quarantined": "badge-amber",
  "Recalled": "badge-red",
  "Expired": "badge-red",
  "Depleted": ""
};
const RECALL_STATUS_BADGE = {
  "Initiated": "badge-red",
  "In Progress": "badge-amber",
  "Completed": "badge-green",
  "Closed": ""
};
const CLASS_BADGE = { "I": "badge-red", "II": "badge-amber", "III": "badge-blue" };
const CLASS_MEANING = {
  "I": "Reasonable probability of serious harm or death",
  "II": "May cause temporary or reversible harm",
  "III": "Not likely to cause harm"
};

const batchBadge = (s) => `<span class="badge ${BATCH_STATUS_BADGE[s] || ""}">${esc(s)}</span>`;
const recallBadge = (s) => `<span class="badge ${RECALL_STATUS_BADGE[s] || ""}">${esc(s)}</span>`;
const classBadge = (c) => `<span class="badge ${CLASS_BADGE[c] || ""}" title="${esc(CLASS_MEANING[c] || "")}">Class ${esc(c)}</span>`;

function recoveryPct(r) {
  if (!r.unitsAffected) return 0;
  return Math.min(100, Math.round((r.unitsRecovered / r.unitsAffected) * 100));
}
function progressBar(pct) {
  const cls = pct < 40 ? "low" : pct < 85 ? "mid" : "";
  return `<div class="progress ${cls}" role="img" aria-label="${pct}% recovered"><div style="width:${pct}%"></div></div>`;
}

let toastTimer = null;
function toast(message) {
  const el = $("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

/* ---------------- navigation ---------------- */

const VIEW_META = {
  dashboard: ["Dashboard", "Overview of batches, recalls and supply-chain partners."],
  alerts: ["Alerts", "Recalls needing action, expiring stock and low inventory, in one place."],
  batches: ["Batch registry", "Every tracked batch, from manufacture to pharmacy shelf."],
  batchDetail: ["Batch detail", "Full traceability chain for one batch."],
  recalls: ["Recall management", "Initiate, track and close product recalls."],
  recallDetail: ["Recall detail", "Affected batches, impact and recovery progress."],
  lookup: ["Batch lookup", "Type or scan a batch number to verify a pack before it is sold."],
  pos: ["Sale counter", "Bill medicines by batch. Recalled and expired batches are blocked."],
  stock: ["Stock and inventory", "Counter stock with low-stock and expiry warnings."],
  purchases: ["Purchase orders", "Orders placed with suppliers, and receiving them into stock."],
  customers: ["Customers", "Regular customers and their contact details."],
  prescriptions: ["Prescriptions", "Prescription record and dispensing status."],
  sales: ["Sales and returns", "Daily sales summary, past invoices and returns."],
  manufacturers: ["Manufacturers", "Licensed manufacturers registered in the system."],
  distributors: ["Distributors", "Distribution partners moving batches across regions."],
  pharmacies: ["Pharmacies", "Retail and hospital pharmacies receiving tracked batches."],
  reports: ["Reports", "Summary breakdowns across batches, recalls and the counter."],
  activity: ["Activity log", "Who did what, and when. Every change is recorded here."]
};

const VIEW_HASH = {
  dashboard: "#/dashboard", alerts: "#/alerts", batches: "#/batches",
  recalls: "#/recalls", lookup: "#/lookup", pos: "#/counter",
  stock: "#/stock", purchases: "#/purchases", customers: "#/customers",
  prescriptions: "#/prescriptions", sales: "#/sales",
  manufacturers: "#/manufacturers", distributors: "#/distributors",
  pharmacies: "#/pharmacies", reports: "#/reports", activity: "#/activity"
};

function hashFor(view, arg) {
  if (view === "batchDetail") return "#/batch/" + arg;
  if (view === "recallDetail") return "#/recall/" + arg;
  return VIEW_HASH[view] || "#/dashboard";
}

function viewFromHash() {
  const parts = location.hash.replace(/^#\//, "").split("/");
  const head = parts[0] || "dashboard";
  if (head === "batch" && parts[1]) return ["batchDetail", parts[1]];
  if (head === "recall" && parts[1]) return ["recallDetail", parts[1]];
  const found = Object.keys(VIEW_HASH).find((v) => VIEW_HASH[v] === "#/" + head);
  return [found || "dashboard", undefined];
}

function refreshNavCounts() {
  const activeRecalls = state.recalls.filter((r) => r.status === "Initiated" || r.status === "In Progress").length;
  $("#navRecallCount").textContent = activeRecalls ? String(activeRecalls) : "";
  const alerts = collectAlerts().filter((a) => a.level === "red").length;
  $("#navAlertCount").textContent = alerts ? String(alerts) : "";
  const lowStock = state.pharmacy.stock.filter((s) => s.qty <= s.reorderLevel && !stockBlocked(s)).length;
  $("#navStockCount").textContent = lowStock ? String(lowStock) : "";
}

function showView(view, arg) {
  currentView = view;
  const meta = VIEW_META[view] || VIEW_META.dashboard;
  $("#pageTitle").textContent = meta[0];
  $("#pageSub").textContent = meta[1];
  const activeNav = { batchDetail: "batches", recallDetail: "recalls" }[view] || view;
  document.querySelectorAll(".nav-item").forEach((item) => {
    item.classList.toggle("is-active", item.dataset.view === activeNav);
  });
  refreshNavCounts();
  const targetHash = hashFor(view, arg);
  if (location.hash !== targetHash) history.replaceState(null, "", targetHash);

  const renderers = {
    dashboard: renderDashboard,
    alerts: renderAlerts,
    batches: renderBatches,
    batchDetail: () => renderBatchDetail(arg),
    recalls: renderRecalls,
    recallDetail: () => renderRecallDetail(arg),
    lookup: renderLookup,
    pos: renderPos,
    stock: renderStock,
    purchases: renderPurchases,
    customers: renderCustomers,
    prescriptions: renderPrescriptions,
    sales: renderSales,
    manufacturers: renderManufacturers,
    distributors: renderDistributors,
    pharmacies: renderPharmacies,
    reports: renderReports,
    activity: renderActivity
  };
  (renderers[view] || renderDashboard)();
  window.scrollTo(0, 0);
}

/* ---------------- dashboard ---------------- */

function renderDashboard() {
  const totalBatches = state.batches.length;
  const activeRecalls = state.recalls.filter((r) => r.status === "Initiated" || r.status === "In Progress");
  const classI = activeRecalls.filter((r) => r.recallClass === "I").length;
  const unitsTracked = state.batches.reduce((sum, b) => sum + b.quantity, 0);
  const expiringSoon = state.batches.filter((b) => {
    const days = (new Date(b.expiryDate) - new Date()) / 86400000;
    return days >= 0 && days <= 180 && b.status !== "Depleted" && b.status !== "Recalled";
  }).length;

  const recentRecalls = [...state.recalls]
    .sort((a, b) => b.dateInitiated.localeCompare(a.dateInitiated)).slice(0, 5);
  const recentBatches = [...state.batches]
    .sort((a, b) => b.manufactureDate.localeCompare(a.manufactureDate)).slice(0, 5);

  const today = new Date().toISOString().slice(0, 10);
  const todaySales = state.pharmacy.sales.filter((s) => s.date === today && !s.returned);
  const todayTotal = todaySales.reduce((sum, s) => sum + s.total, 0);
  const lowStock = state.pharmacy.stock.filter((s) => s.qty <= s.reorderLevel && !stockBlocked(s)).length;
  const classIRecalls = activeRecalls.filter((r) => r.recallClass === "I");

  $("#view").innerHTML = `
    ${classIRecalls.length ? `
    <div class="banner" role="alert">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 20h18.4L12 3.5z"/><path d="M12 10v4.5M12 17.4v.1"/></svg>
      <div>
        <strong>${classIRecalls.length} Class I recall${classIRecalls.length > 1 ? "s" : ""} open.</strong>
        <p>${classIRecalls.map((r) => esc(r.drug) + " (" + esc(r.recallNo) + ")").join(", ")}.
        Affected batches are blocked at the sale counter until recovery is complete.</p>
      </div>
      <button class="btn btn-danger btn-small" data-goto="recalls" type="button">Review recalls</button>
    </div>` : ""}
    <div class="stats">
      <div class="stat stat-accent">
        <div class="stat-label">Batches tracked</div>
        <div class="stat-value">${fmtNum(totalBatches)}</div>
        <div class="stat-note">${fmtNum(unitsTracked)} units in the chain</div>
      </div>
      <div class="stat ${classI ? "stat-alert" : ""}">
        <div class="stat-label">Active recalls</div>
        <div class="stat-value">${fmtNum(activeRecalls.length)}</div>
        <div class="stat-note">${classI ? `<span class="warn">${classI} Class I</span> — act immediately` : "No Class I recalls open"}</div>
      </div>
      <div class="stat">
        <div class="stat-label">Manufacturers</div>
        <div class="stat-value">${fmtNum(state.manufacturers.length)}</div>
        <div class="stat-note">${fmtNum(state.distributors.length)} distributors · ${fmtNum(state.pharmacies.length)} pharmacies</div>
      </div>
      <div class="stat stat-warn">
        <div class="stat-label">Expiring within 6 months</div>
        <div class="stat-value">${fmtNum(expiringSoon)}</div>
        <div class="stat-note">Batches needing stock rotation</div>
      </div>
    </div>

    <div class="card card-pad section-gap">
      <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:center">
        <div>
          <h2>Pharmacy counter today</h2>
          <p class="card-sub" style="margin-bottom:0">${todaySales.length} invoice${todaySales.length === 1 ? "" : "s"} billed, ${money(todayTotal)} in sales${lowStock ? `, and <strong style="color:var(--amber)">${lowStock} item${lowStock === 1 ? "" : "s"} at or below reorder level</strong>` : ", stock levels healthy"}.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-secondary btn-small" data-goto="stock" type="button">Check stock</button>
          <button class="btn btn-primary btn-small" data-goto="pos" type="button">Open sale counter</button>
        </div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card">
        <div class="card-head">
          <h2>Latest recalls</h2>
          <p class="card-sub">Most recently initiated recall actions.</p>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Recall</th><th>Drug</th><th>Class</th><th>Status</th></tr></thead>
          <tbody>
            ${recentRecalls.map((r) => `
              <tr class="clickable" data-open-recall="${esc(r.id)}">
                <td><span class="batch-no">${esc(r.recallNo)}</span><span class="sub">${fmtDate(r.dateInitiated)}</span></td>
                <td>${esc(r.drug)}<span class="sub">${esc(r.reason)}</span></td>
                <td>${classBadge(r.recallClass)}</td>
                <td>${recallBadge(r.status)}</td>
              </tr>`).join("")}
          </tbody>
        </table></div>
      </div>

      <div class="card">
        <div class="card-head">
          <h2>Newest batches</h2>
          <p class="card-sub">Recently manufactured batches entering distribution.</p>
        </div>
        <div class="table-wrap"><table>
          <thead><tr><th>Batch</th><th>Drug</th><th>Manufacturer</th><th>Status</th></tr></thead>
          <tbody>
            ${recentBatches.map((b) => `
              <tr class="clickable" data-open-batch="${esc(b.id)}">
                <td><span class="batch-no">${esc(b.batchNo)}</span><span class="sub">${fmtDate(b.manufactureDate)}</span></td>
                <td>${esc(b.drug)}<span class="sub">${esc(b.form)}</span></td>
                <td>${esc((manufacturerById(b.manufacturerId) || {}).name || "—")}</td>
                <td>${batchBadge(b.status)}</td>
              </tr>`).join("")}
          </tbody>
        </table></div>
      </div>
    </div>

    <div class="card card-pad">
      <h2>How traceability works here</h2>
      <p class="card-sub" style="margin-bottom:0">
        Every batch is registered at manufacture, then followed through each distributor
        shipment down to the pharmacies that received it. When a quality problem is found,
        a recall is raised against the affected batch numbers and the system already knows
        exactly where those units went — so recovery can start the same day, instead of
        after weeks of phone calls and paper records.
      </p>
    </div>`;
  bindRowLinks();
}

/* ---------------- batches ---------------- */

function filteredBatches() {
  const q = batchFilters.query.trim().toLowerCase();
  return state.batches.filter((b) => {
    if (batchFilters.status !== "all" && b.status !== batchFilters.status) return false;
    if (batchFilters.manufacturer !== "all" && b.manufacturerId !== batchFilters.manufacturer) return false;
    if (!q) return true;
    const mfr = (manufacturerById(b.manufacturerId) || {}).name || "";
    return [b.batchNo, b.drug, b.form, b.category, mfr].join(" ").toLowerCase().includes(q);
  }).sort((a, b) => {
    const key = batchFilters.sort;
    const va = key === "manufacturer" ? (manufacturerById(a.manufacturerId) || {}).name || "" : a[key];
    const vb = key === "manufacturer" ? (manufacturerById(b.manufacturerId) || {}).name || "" : b[key];
    return (typeof va === "number" ? va - vb : String(va).localeCompare(String(vb))) * batchFilters.dir;
  });
}

function renderBatches() {
  const statuses = ["all", ...new Set(state.batches.map((b) => b.status))];
  $("#view").innerHTML = `
    <div class="toolbar">
      <input type="search" id="batchSearch" class="grow" placeholder="Search by batch number, drug or manufacturer…"
             value="${esc(batchFilters.query)}" aria-label="Search batches">
      <label for="batchStatus">Status</label>
      <select id="batchStatus">
        ${statuses.map((s) => `<option value="${esc(s)}" ${batchFilters.status === s ? "selected" : ""}>${s === "all" ? "All statuses" : esc(s)}</option>`).join("")}
      </select>
      <label for="batchMfr">Manufacturer</label>
      <select id="batchMfr">
        <option value="all" ${batchFilters.manufacturer === "all" ? "selected" : ""}>All manufacturers</option>
        ${state.manufacturers.map((m) => `<option value="${esc(m.id)}" ${batchFilters.manufacturer === m.id ? "selected" : ""}>${esc(m.name)}</option>`).join("")}
      </select>
      <span class="spacer"></span>
      <button class="btn btn-secondary btn-small" id="exportBatches" type="button">Export CSV</button>
    </div>
    <div class="card"><div class="table-wrap" id="batchTableWrap"></div></div>`;

  const draw = () => {
    const rows = filteredBatches();
    $("#batchTableWrap").innerHTML = rows.length ? `
      <table>
        <thead><tr>
          ${[["batchNo","Batch no."],["drug","Drug"],["manufacturer","Manufacturer"],
             ["manufactureDate","Manufactured"],["expiryDate","Expiry"],["quantity","Units"],["status","Status"]]
            .map(([key,label]) => `<th class="sortable ${key === "quantity" ? "num" : ""}" data-sort-batch="${key}" title="Sort by ${label.toLowerCase()}">${label}${batchFilters.sort === key ? `<span class="sort-mark">${batchFilters.dir === 1 ? "▲" : "▼"}</span>` : ""}</th>`).join("")}
        </tr></thead>
        <tbody>
          ${rows.map((b) => `
            <tr class="clickable" data-open-batch="${esc(b.id)}">
              <td><span class="batch-no">${esc(b.batchNo)}</span></td>
              <td>${esc(b.drug)}<span class="sub">${esc(b.form)} · ${esc(b.category)}</span></td>
              <td>${esc((manufacturerById(b.manufacturerId) || {}).name || "—")}</td>
              <td>${fmtDate(b.manufactureDate)}</td>
              <td>${fmtDate(b.expiryDate)}${expiryFlag(b.expiryDate)}</td>
              <td class="num">${fmtNum(b.quantity)}</td>
              <td>${batchBadge(b.status)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
      <div class="table-foot">
        <span class="result-note">Showing ${rows.length} of ${state.batches.length} batches</span>
        <span class="result-note">Select a row for the full traceability chain</span>
      </div>`
      : `<div class="empty"><strong>No batches found</strong><p>Nothing matches this search and filter combination. Clear the search or choose a different status.</p></div>`;
    bindRowLinks();
    document.querySelectorAll("[data-sort-batch]").forEach((th) => {
      th.addEventListener("click", () => {
        const key = th.dataset.sortBatch;
        if (batchFilters.sort === key) batchFilters.dir *= -1;
        else { batchFilters.sort = key; batchFilters.dir = 1; }
        draw();
      });
    });
  };
  draw();

  $("#exportBatches").addEventListener("click", () => {
    const rows = filteredBatches();
    downloadCsv("pharmatrace-batches.csv", [
      ["Batch no", "Drug", "Form", "Category", "Manufacturer", "Manufactured", "Expiry", "Units", "Status"],
      ...rows.map((b) => [b.batchNo, b.drug, b.form, b.category,
        (manufacturerById(b.manufacturerId) || {}).name || "",
        b.manufactureDate, b.expiryDate, b.quantity, b.status])
    ]);
    logActivity("Exported batch registry", rows.length + " batches downloaded as CSV");
    saveState();
    toast("Batch registry exported as CSV.");
  });
  $("#batchSearch").addEventListener("input", (e) => { batchFilters.query = e.target.value; draw(); });
  $("#batchStatus").addEventListener("change", (e) => { batchFilters.status = e.target.value; draw(); });
  $("#batchMfr").addEventListener("change", (e) => { batchFilters.manufacturer = e.target.value; draw(); });
}

const STAGE_ICON = {
  Manufacturer: '<path d="M3 21V10l6 4v-4l6 4V5h4v16H3z"/>',
  Distributor: '<path d="M2.5 6h12v11h-12zM14.5 10h4l3 3.5V17h-7"/><circle cx="6.5" cy="17.8" r="1.9"/><circle cx="17.5" cy="17.8" r="1.9"/>',
  Pharmacy: '<path d="M4 21V8.5L12 3l8 5.5V21"/><path d="M12 9v7M8.5 12.5h7M4 21h16"/>'
};

function renderBatchDetail(id) {
  const b = batchById(id);
  if (!b) { showView("batches"); return; }
  const mfr = manufacturerById(b.manufacturerId) || {};
  const relatedRecalls = state.recalls.filter((r) => r.batchIds.includes(b.id));

  const chainItems = [{
    stage: "Manufacturer", name: mfr.name || "—",
    meta: `${mfr.city || ""} · Manufactured ${fmtDate(b.manufactureDate)} · ${fmtNum(b.quantity)} units released`
  }].concat(b.chain.map((step) => ({
    stage: step.stage,
    name: partnerName(step.stage, step.refId),
    meta: `${partnerCity(step.stage, step.refId)} · Received ${fmtDate(step.date)} · ${fmtNum(step.quantity)} units`
  })));

  $("#view").innerHTML = `
    <button class="back-link" id="backToBatches" type="button">← Back to batch registry</button>
    <div class="card card-pad" style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start">
        <div>
          <h2 style="font-size:20px">${esc(b.drug)} <span style="color:var(--muted);font-weight:550">${esc(b.form)}</span></h2>
          <p class="card-sub" style="margin-bottom:0">Batch <span class="batch-no">${esc(b.batchNo)}</span> · ${esc(b.category)}</p>
        </div>
        <div>${batchBadge(b.status)}</div>
      </div>
      <dl class="detail-grid" style="margin-top:18px">
        <div><dt>Manufacturer</dt><dd>${esc(mfr.name || "—")}</dd></div>
        <div><dt>Manufacture date</dt><dd>${fmtDate(b.manufactureDate)}</dd></div>
        <div><dt>Expiry date</dt><dd>${fmtDate(b.expiryDate)}</dd></div>
        <div><dt>Batch size</dt><dd>${fmtNum(b.quantity)} units</dd></div>
        <div><dt>Distributors reached</dt><dd>${b.chain.filter((s) => s.stage === "Distributor").length}</dd></div>
        <div><dt>Pharmacies reached</dt><dd>${b.chain.filter((s) => s.stage === "Pharmacy").length}</dd></div>
      </dl>
      ${relatedRecalls.length ? `
        <p style="margin:0">
          <strong>Recall history:</strong>
          ${relatedRecalls.map((r) => `<a href="#" data-open-recall="${esc(r.id)}">${esc(r.recallNo)}</a> (${esc(r.reason)}, Class ${esc(r.recallClass)}, ${esc(r.status)})`).join(" · ")}
        </p>` : `<p style="margin:0;color:var(--muted)">No recalls have been raised against this batch.</p>`}
    </div>

    <div class="card card-pad">
      <h2>Traceability chain</h2>
      <p class="card-sub">Every recorded hand-off of this batch, in order.</p>
      <ol class="chain">
        ${chainItems.map((item) => `
          <li>
            <span class="chain-dot"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${STAGE_ICON[item.stage] || ""}</svg></span>
            <div class="chain-stage">${esc(item.stage)}</div>
            <div class="chain-name">${esc(item.name)}</div>
            <div class="chain-meta">${esc(item.meta)}</div>
          </li>`).join("")}
      </ol>
    </div>

    <div class="card card-pad label-card" style="margin-top:14px">
      <h2>Pack label</h2>
      <p class="card-sub">Print this label for the shelf. Scanning the code opens this batch record.</p>
      <div class="qr-box">${qrSvg(b.batchNo, 148)}</div>
      <p style="margin:12px 0 2px"><span class="batch-no">${esc(b.batchNo)}</span></p>
      <p class="label-note">${esc(b.drug)} ${esc(b.form)} · Expires ${fmtDate(b.expiryDate)}<br>
      Verify any pack on the Batch lookup page before sale.</p>
      <button class="btn btn-secondary btn-small" id="printLabel" type="button">Print label</button>
    </div>`;

  $("#printLabel").addEventListener("click", () => window.print());
  $("#backToBatches").addEventListener("click", () => showView("batches"));
  bindRowLinks();
}

/* ---------------- recalls ---------------- */

const RECALL_FLOW = ["Initiated", "In Progress", "Completed", "Closed"];

function filteredRecalls() {
  const q = recallFilters.query.trim().toLowerCase();
  return state.recalls.filter((r) => {
    if (recallFilters.status !== "all" && r.status !== recallFilters.status) return false;
    if (recallFilters.recallClass !== "all" && r.recallClass !== recallFilters.recallClass) return false;
    if (!q) return true;
    return [r.recallNo, r.drug, r.reason, r.initiatedBy].join(" ").toLowerCase().includes(q);
  }).sort((a, b) => b.dateInitiated.localeCompare(a.dateInitiated));
}

function renderRecalls() {
  $("#view").innerHTML = `
    <div class="toolbar">
      <input type="search" id="recallSearch" class="grow" placeholder="Search by recall number, drug or reason…"
             value="${esc(recallFilters.query)}" aria-label="Search recalls">
      <label for="recallStatus">Status</label>
      <select id="recallStatus">
        <option value="all" ${recallFilters.status === "all" ? "selected" : ""}>All statuses</option>
        ${RECALL_FLOW.map((s) => `<option ${recallFilters.status === s ? "selected" : ""}>${s}</option>`).join("")}
      </select>
      <label for="recallClass">Class</label>
      <select id="recallClass">
        <option value="all" ${recallFilters.recallClass === "all" ? "selected" : ""}>All classes</option>
        ${["I", "II", "III"].map((c) => `<option value="${c}" ${recallFilters.recallClass === c ? "selected" : ""}>Class ${c}</option>`).join("")}
      </select>
      <span class="spacer"></span>
      <button class="btn btn-secondary btn-small" id="exportRecalls" type="button">Export CSV</button>
    </div>
    <div class="card"><div class="table-wrap" id="recallTableWrap"></div></div>
    <p style="color:var(--muted);font-size:13px;margin-top:12px">
      Recall classes follow the standard scheme — Class I: reasonable probability of serious harm;
      Class II: temporary or reversible harm; Class III: not likely to cause harm.
    </p>`;

  const draw = () => {
    const rows = filteredRecalls();
    $("#recallTableWrap").innerHTML = rows.length ? `
      <table>
        <thead><tr>
          <th>Recall No.</th><th>Drug / Reason</th><th>Class</th><th>Initiated</th>
          <th>Recovery</th><th class="num">Recovered</th><th>Status</th>
        </tr></thead>
        <tbody>
          ${rows.map((r) => `
            <tr class="clickable" data-open-recall="${esc(r.id)}">
              <td><span class="batch-no">${esc(r.recallNo)}</span><span class="sub">${r.batchIds.length} batch${r.batchIds.length > 1 ? "es" : ""}</span></td>
              <td>${esc(r.drug)}<span class="sub">${esc(r.reason)} · by ${esc(r.initiatedBy)}</span></td>
              <td>${classBadge(r.recallClass)}</td>
              <td>${fmtDate(r.dateInitiated)}</td>
              <td>${progressBar(recoveryPct(r))}</td>
              <td class="num">${recoveryPct(r)}%</td>
              <td>${recallBadge(r.status)}</td>
            </tr>`).join("")}
        </tbody>
      </table>
      <div class="table-foot">
        <span class="result-note">Showing ${rows.length} of ${state.recalls.length} recalls</span>
        <span class="result-note">Select a row to manage it</span>
      </div>`
      : `<div class="empty"><strong>No recalls found</strong><p>Nothing matches this search and filter combination.</p></div>`;
    bindRowLinks();
  };
  draw();

  $("#exportRecalls").addEventListener("click", () => {
    const rows = filteredRecalls();
    downloadCsv("pharmatrace-recalls.csv", [
      ["Recall no", "Drug", "Reason", "Class", "Status", "Initiated by", "Date initiated",
       "Batches", "Pharmacies affected", "Units affected", "Units recovered", "Recovery %"],
      ...rows.map((r) => [r.recallNo, r.drug, r.reason, r.recallClass, r.status, r.initiatedBy,
        r.dateInitiated, r.batchIds.length, recallImpact(r).pharmacies.length,
        r.unitsAffected, r.unitsRecovered, recoveryPct(r)])
    ]);
    logActivity("Exported recalls", rows.length + " recalls downloaded as CSV");
    saveState();
    toast("Recalls exported as CSV.");
  });
  $("#recallSearch").addEventListener("input", (e) => { recallFilters.query = e.target.value; draw(); });
  $("#recallStatus").addEventListener("change", (e) => { recallFilters.status = e.target.value; draw(); });
  $("#recallClass").addEventListener("change", (e) => { recallFilters.recallClass = e.target.value; draw(); });
}

function renderRecallDetail(id) {
  const r = recallById(id);
  if (!r) { showView("recalls"); return; }
  const pct = recoveryPct(r);
  const nextStatus = RECALL_FLOW[RECALL_FLOW.indexOf(r.status) + 1];

  $("#view").innerHTML = `
    <button class="back-link" id="backToRecalls" type="button">← Back to recalls</button>
    <div class="card card-pad" style="margin-bottom:14px">
      <div style="display:flex;justify-content:space-between;gap:16px;flex-wrap:wrap;align-items:flex-start">
        <div>
          <h2 style="font-size:20px">${esc(r.drug)}</h2>
          <p class="card-sub" style="margin-bottom:0">Recall <span class="batch-no">${esc(r.recallNo)}</span> · ${esc(r.reason)}</p>
        </div>
        <div style="display:flex;gap:8px">${classBadge(r.recallClass)}${recallBadge(r.status)}</div>
      </div>
      <p style="margin:16px 0 0">${esc(r.description)}</p>
      <dl class="detail-grid" style="margin-top:18px">
        <div><dt>Initiated by</dt><dd>${esc(r.initiatedBy)}</dd></div>
        <div><dt>Date initiated</dt><dd>${fmtDate(r.dateInitiated)}</dd></div>
        <div><dt>Class meaning</dt><dd style="font-size:13.5px;font-weight:500">${esc(CLASS_MEANING[r.recallClass] || "")}</dd></div>
        <div><dt>Units affected</dt><dd>${fmtNum(r.unitsAffected)}</dd></div>
        <div><dt>Units recovered</dt><dd>${fmtNum(r.unitsRecovered)} (${pct}%)</dd></div>
        <div><dt>Units outstanding</dt><dd>${fmtNum(Math.max(0, r.unitsAffected - r.unitsRecovered))}</dd></div>
      </dl>
      <div style="max-width:420px">${progressBar(pct)}</div>
      <ol class="stepper" aria-label="Recall workflow">
        ${RECALL_FLOW.map((step, i) => {
          const current = RECALL_FLOW.indexOf(r.status);
          return `<li class="${i < current ? "done" : i === current ? "current" : ""}">${step}</li>`;
        }).join("")}
      </ol>
      ${(() => { const imp = recallImpact(r); return `
      <dl class="detail-grid">
        <div><dt>Pharmacies holding stock</dt><dd>${imp.pharmacies.length}</dd></div>
        <div><dt>Distributors involved</dt><dd>${imp.distributors.length}</dd></div>
        <div><dt>Cities affected</dt><dd>${imp.cities.length ? esc(imp.cities.join(", ")) : "—"}</dd></div>
      </dl>
      ${imp.pharmacies.length ? `<p style="margin:12px 0 0;font-size:13.5px;color:var(--ink-2)">
        Notify first: ${imp.pharmacies.map((name) => esc(name)).join(", ")}.</p>` : ""}`; })()}

      <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:20px;padding-top:16px;border-top:1px solid var(--line)">
        ${nextStatus ? `<button class="btn btn-primary" id="advanceRecall" type="button">Move to “${esc(nextStatus)}”</button>` : ""}
        <span style="display:flex;gap:8px;align-items:center">
          <label for="recoveredInput" style="font-size:13.5px;font-weight:650">Units recovered</label>
          <input type="number" id="recoveredInput" min="0" max="${r.unitsAffected}" value="${r.unitsRecovered}" style="width:130px">
          <button class="btn btn-secondary" id="saveRecovered" type="button">Update</button>
        </span>
      </div>
      <p style="color:var(--muted);font-size:13px;margin:12px 0 0">
        Workflow: Initiated → In Progress → Completed → Closed. Moving a recall forward is recorded immediately.
      </p>
    </div>

    <div class="card">
      <div class="card-head">
        <h2>Affected batches</h2>
        <p class="card-sub">Where these units went — open a batch to see every distributor and pharmacy to notify.</p>
      </div>
      <div class="table-wrap"><table>
        <thead><tr><th>Batch No.</th><th>Manufacturer</th><th>Expiry</th><th class="num">Units</th><th>Pharmacies reached</th><th>Status</th></tr></thead>
        <tbody>
          ${r.batchIds.map((bid) => {
            const b = batchById(bid);
            if (!b) return "";
            return `<tr class="clickable" data-open-batch="${esc(b.id)}">
              <td><span class="batch-no">${esc(b.batchNo)}</span></td>
              <td>${esc((manufacturerById(b.manufacturerId) || {}).name || "—")}</td>
              <td>${fmtDate(b.expiryDate)}</td>
              <td class="num">${fmtNum(b.quantity)}</td>
              <td>${b.chain.filter((s) => s.stage === "Pharmacy").map((s) => esc(partnerName("Pharmacy", s.refId))).join(", ") || "—"}</td>
              <td>${batchBadge(b.status)}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table></div>
    </div>`;

  $("#backToRecalls").addEventListener("click", () => showView("recalls"));
  const advanceBtn = $("#advanceRecall");
  if (advanceBtn) advanceBtn.addEventListener("click", () => {
    r.status = nextStatus;
    if (nextStatus === "Completed" || nextStatus === "Closed") {
      r.batchIds.forEach((bid) => {
        const b = batchById(bid);
        if (b && b.status === "Recalled") b.status = "Quarantined";
      });
    }
    logActivity("Recall status changed", r.recallNo + " (" + r.drug + ") moved to " + nextStatus);
    saveState();
    toast(`Recall ${r.recallNo} moved to “${nextStatus}”.`);
    showView("recallDetail", r.id);
  });
  $("#saveRecovered").addEventListener("click", () => {
    const value = Math.max(0, Math.min(r.unitsAffected, Number($("#recoveredInput").value) || 0));
    r.unitsRecovered = value;
    logActivity("Recovery updated", r.recallNo + ": " + fmtNum(value) + " of " + fmtNum(r.unitsAffected) + " units recovered");
    saveState();
    toast(`Recovery updated: ${fmtNum(value)} of ${fmtNum(r.unitsAffected)} units (${recoveryPct(r)}%).`);
    showView("recallDetail", r.id);
  });
  bindRowLinks();
}

/* ---------------- partners ---------------- */

function partnerCard(title, metaLines, footLeft, footRight) {
  const initials = title.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return `<div class="partner">
    <div class="partner-top">
      <span class="monogram" aria-hidden="true">${esc(initials)}</span>
      <div>
        <h3>${esc(title)}</h3>
        ${metaLines.map((line) => `<div class="meta">${esc(line)}</div>`).join("")}
      </div>
    </div>
    <div class="partner-foot"><span>${footLeft}</span><span>${footRight}</span></div>
  </div>`;
}

function renderManufacturers() {
  $("#view").innerHTML = `<div class="partner-grid">
    ${state.manufacturers.map((m) => {
      const batches = state.batches.filter((b) => b.manufacturerId === m.id);
      const recalls = state.recalls.filter((r) =>
        r.batchIds.some((bid) => (batchById(bid) || {}).manufacturerId === m.id));
      return partnerCard(m.name,
        [`${m.city}, ${m.country} · since ${m.since}`, `Licence ${m.license}`, m.contact],
        `<strong>${batches.length}</strong> batches`,
        `<strong>${recalls.length}</strong> recalls`);
    }).join("")}
  </div>`;
}

function renderDistributors() {
  $("#view").innerHTML = `<div class="partner-grid">
    ${state.distributors.map((d) => {
      const shipments = state.batches.reduce((n, b) =>
        n + b.chain.filter((s) => s.stage === "Distributor" && s.refId === d.id).length, 0);
      const units = state.batches.reduce((n, b) =>
        n + b.chain.filter((s) => s.stage === "Distributor" && s.refId === d.id)
                   .reduce((sum, s) => sum + s.quantity, 0), 0);
      return partnerCard(d.name,
        [`${d.city} · covers ${d.coverage}`, `Licence ${d.license}`, d.contact],
        `<strong>${shipments}</strong> shipments`,
        `<strong>${fmtNum(units)}</strong> units moved`);
    }).join("")}
  </div>`;
}

function renderPharmacies() {
  $("#view").innerHTML = `<div class="partner-grid">
    ${state.pharmacies.map((p) => {
      const deliveries = state.batches.reduce((n, b) =>
        n + b.chain.filter((s) => s.stage === "Pharmacy" && s.refId === p.id).length, 0);
      const recalledHere = state.batches.filter((b) =>
        b.status === "Recalled" && b.chain.some((s) => s.stage === "Pharmacy" && s.refId === p.id)).length;
      return partnerCard(p.name,
        [`${p.city} · ${p.type}`, `Licence ${p.license}`],
        `<strong>${deliveries}</strong> batch deliveries`,
        recalledHere ? `<span class="danger">${recalledHere} recalled on shelf</span>` : "No recalled stock");
    }).join("")}
  </div>`;
}

/* ---------------- reports ---------------- */

function countBy(items, keyFn) {
  const map = new Map();
  items.forEach((item) => {
    const key = keyFn(item);
    map.set(key, (map.get(key) || 0) + 1);
  });
  return [...map.entries()].sort((a, b) => b[1] - a[1]);
}

function barChart(rows, colourFor) {
  const max = Math.max(1, ...rows.map((r) => r[1]));
  return rows.map(([label, value]) => `
    <div class="bar-row">
      <span class="bar-label">${esc(label)}</span>
      <span class="bar-track"><span class="bar-fill ${colourFor ? colourFor(label) : ""}" style="display:block;width:${Math.round((value / max) * 100)}%"></span></span>
      <span class="bar-value">${value}</span>
    </div>`).join("");
}

function donutChart(rows, colours) {
  const total = rows.reduce((sum, r) => sum + r[1], 0) || 1;
  const radius = 62, circumference = 2 * Math.PI * radius;
  let offset = 0;
  const segments = rows.map(([label, value], i) => {
    const length = (value / total) * circumference;
    const seg = `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="${colours[i % colours.length]}"
      stroke-width="26" stroke-dasharray="${length.toFixed(1)} ${(circumference - length).toFixed(1)}"
      stroke-dashoffset="${(-offset).toFixed(1)}" transform="rotate(-90 80 80)"><title>${esc(label)}: ${value}</title></circle>`;
    offset += length;
    return seg;
  }).join("");
  const legend = rows.map(([label, value], i) => `
    <li><span class="swatch" style="background:${colours[i % colours.length]}"></span>${esc(label)}
    <span class="legend-value">${value} (${Math.round((value / total) * 100)}%)</span></li>`).join("");
  return `<div class="donut-wrap">
    <svg width="160" height="160" viewBox="0 0 160 160" role="img" aria-label="Batches by status chart">${segments}
      <text x="80" y="77" text-anchor="middle" font-size="24" font-weight="700" fill="#1c262b">${total}</text>
      <text x="80" y="96" text-anchor="middle" font-size="11" fill="#5d6b72">batches</text>
    </svg>
    <ul class="legend" style="flex:1">${legend}</ul>
  </div>`;
}

function renderReports() {
  const byReason = countBy(state.recalls, (r) => r.reason);
  const byClass = ["I", "II", "III"].map((c) => [`Class ${c}`, state.recalls.filter((r) => r.recallClass === c).length]);
  const byStatus = countBy(state.batches, (b) => b.status);
  const byManufacturer = countBy(state.batches, (b) => (manufacturerById(b.manufacturerId) || {}).name || "Unknown");
  const byRecallStatus = RECALL_FLOW.map((s) => [s, state.recalls.filter((r) => r.status === s).length]);
  const totalAffected = state.recalls.reduce((sum, r) => sum + r.unitsAffected, 0);
  const totalRecovered = state.recalls.reduce((sum, r) => sum + r.unitsRecovered, 0);
  const overallPct = totalAffected ? Math.round((totalRecovered / totalAffected) * 100) : 0;

  $("#view").innerHTML = `
    <div class="stats">
      <div class="stat">
        <div class="stat-label">Total recalls</div>
        <div class="stat-value">${state.recalls.length}</div>
        <div class="stat-note">Across ${new Set(state.recalls.flatMap((r) => r.batchIds)).size} batches</div>
      </div>
      <div class="stat">
        <div class="stat-label">Units affected</div>
        <div class="stat-value">${fmtNum(totalAffected)}</div>
        <div class="stat-note">Named in recall actions</div>
      </div>
      <div class="stat">
        <div class="stat-label">Units recovered</div>
        <div class="stat-value">${fmtNum(totalRecovered)}</div>
        <div class="stat-note">${overallPct}% of affected units back</div>
      </div>
      <div class="stat">
        <div class="stat-label">Class I share</div>
        <div class="stat-value">${state.recalls.length ? Math.round((byClass[0][1] / state.recalls.length) * 100) : 0}%</div>
        <div class="stat-note">${byClass[0][1]} of ${state.recalls.length} recalls are most serious</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="card card-pad">
        <h2>Recalls by reason</h2>
        <p class="card-sub">What goes wrong most often.</p>
        ${barChart(byReason, () => "")}
      </div>
      <div class="card card-pad">
        <h2>Batches by status</h2>
        <p class="card-sub">Where tracked stock currently sits.</p>
        ${donutChart(byStatus, ["#0e6b6e", "#2456a6", "#c07c14", "#b3261e", "#9aa7ad", "#5d6b72"])}
      </div>
    </div>

    <div class="grid-2">
      <div class="card card-pad">
        <h2>Recalls by class</h2>
        <p class="card-sub">Severity of recall actions raised.</p>
        ${barChart(byClass, (label) => label === "Class I" ? "red" : label === "Class II" ? "amber" : "blue")}
      </div>
      <div class="card card-pad">
        <h2>Recalls by workflow status</h2>
        <p class="card-sub">How far each recall has progressed.</p>
        ${barChart(byRecallStatus, (label) => label === "Initiated" ? "red" : label === "In Progress" ? "amber" : label === "Completed" ? "" : "grey")}
      </div>
    </div>

    <div class="grid-2">
      <div class="card card-pad">
        <h2>Pharmacy counter</h2>
        <p class="card-sub">Sales, stock and safety blocks at ${esc(state.pharmacy.shopName)}.</p>
        <dl class="detail-grid" style="grid-template-columns:1fr 1fr;border-top:0;padding-top:0;margin-top:0">
          <div><dt>Sales recorded</dt><dd>${state.pharmacy.sales.filter((x) => !x.returned).length} invoices</dd></div>
          <div><dt>Total billed</dt><dd>${money(state.pharmacy.sales.filter((x) => !x.returned).reduce((n, x) => n + x.total, 0))}</dd></div>
          <div><dt>Stock lines</dt><dd>${state.pharmacy.stock.length}</dd></div>
          <div><dt>Blocked lines</dt><dd>${state.pharmacy.stock.filter((x) => stockBlocked(x)).length} cannot be sold</dd></div>
        </dl>
      </div>
      <div class="card card-pad">
        <h2>Export records</h2>
        <p class="card-sub">Download registers as CSV for inspection or backup.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap">
          <button class="btn btn-secondary btn-small" data-goto="batches" type="button">Batch registry</button>
          <button class="btn btn-secondary btn-small" data-goto="recalls" type="button">Recalls</button>
          <button class="btn btn-secondary btn-small" data-goto="stock" type="button">Stock list</button>
          <button class="btn btn-secondary btn-small" data-goto="sales" type="button">Sales</button>
        </div>
        <p class="card-sub" style="margin:14px 0 0">Each page carries its own Export CSV button, and every export is written to the activity log.</p>
      </div>
    </div>

    <div class="card card-pad">
      <h2>Batches by manufacturer</h2>
      <p class="card-sub">Registered batches per manufacturer.</p>
      ${barChart(byManufacturer, () => "blue")}
    </div>`;
  bindRowLinks();
}

/* ---------------- row links ---------------- */

function bindRowLinks() {
  document.querySelectorAll("[data-goto]").forEach((el) => {
    el.addEventListener("click", () => showView(el.dataset.goto));
  });
  document.querySelectorAll("[data-open-batch]").forEach((el) => {
    el.addEventListener("click", (e) => { e.preventDefault(); showView("batchDetail", el.dataset.openBatch); });
  });
  document.querySelectorAll("[data-open-recall]").forEach((el) => {
    el.addEventListener("click", (e) => { e.preventDefault(); showView("recallDetail", el.dataset.openRecall); });
  });
}

/* ---------------- modals / forms ---------------- */

function openModal(html) {
  /* existing forms pass plain markup; newer ones include their own head */
  $("#modalRoot").innerHTML = `<div class="modal-backdrop" id="modalBackdrop">
    <div class="modal" role="dialog" aria-modal="true">${html}</div></div>`;
  $("#modalBackdrop").addEventListener("click", (e) => {
    if (e.target.id === "modalBackdrop") closeModal();
  });
  document.addEventListener("keydown", escClose);
  const first = $("#modalRoot input, #modalRoot select, #modalRoot textarea");
  if (first) first.focus();
}
function escClose(e) { if (e.key === "Escape") closeModal(); }
function closeModal() {
  $("#modalRoot").innerHTML = "";
  document.removeEventListener("keydown", escClose);
}
function formError(message) {
  const el = $("#formError");
  el.textContent = message;
  el.classList.add("show");
}
const todayIso = () => new Date().toISOString().slice(0, 10);

function openAddBatch() {
  openModal(`
    <div class="modal-head"><div>
      <h2>Add a batch</h2>
      <p class="modal-sub">Register a newly manufactured batch and its first shipment.</p>
    </div><button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button></div>
    <div class="modal-body">
    <div class="form-error" id="formError"></div>
    <form id="addBatchForm">
      <div class="form-grid">
        <div class="field"><label for="fDrug">Drug name</label>
          <input id="fDrug" type="text" placeholder="e.g. Paracetamol" required></div>
        <div class="field"><label for="fForm">Strength / form</label>
          <input id="fForm" type="text" placeholder="e.g. 500 mg Tablets" required></div>
        <div class="field"><label for="fCategory">Category</label>
          <input id="fCategory" type="text" placeholder="e.g. Analgesic" required></div>
        <div class="field"><label for="fBatchNo">Batch number</label>
          <input id="fBatchNo" type="text" placeholder="e.g. NG2601-410" required></div>
        <div class="field"><label for="fMfr">Manufacturer</label>
          <select id="fMfr">${state.manufacturers.map((m) => `<option value="${esc(m.id)}">${esc(m.name)}</option>`).join("")}</select></div>
        <div class="field"><label for="fQty">Batch size (units)</label>
          <input id="fQty" type="number" min="1" step="1" placeholder="e.g. 30000" required></div>
        <div class="field"><label for="fMfgDate">Manufacture date</label>
          <input id="fMfgDate" type="date" value="${todayIso()}" required></div>
        <div class="field"><label for="fExpDate">Expiry date</label>
          <input id="fExpDate" type="date" required></div>
        <div class="field"><label for="fDistributor">First distributor</label>
          <select id="fDistributor">${state.distributors.map((d) => `<option value="${esc(d.id)}">${esc(d.name)} (${esc(d.city)})</option>`).join("")}</select></div>
        <div class="field"><label for="fPharmacy">First pharmacy (optional)</label>
          <select id="fPharmacy"><option value="">Not dispatched yet</option>
            ${state.pharmacies.map((p) => `<option value="${esc(p.id)}">${esc(p.name)} (${esc(p.city)})</option>`).join("")}</select></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-primary" type="submit">Add batch</button>
      </div>
    </form></div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#addBatchForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const batchNo = $("#fBatchNo").value.trim();
    const qty = Number($("#fQty").value);
    const mfgDate = $("#fMfgDate").value;
    const expDate = $("#fExpDate").value;
    if (state.batches.some((b) => b.batchNo.toLowerCase() === batchNo.toLowerCase()))
      return formError(`Batch number ${batchNo} is already registered. Batch numbers must be unique.`);
    if ($("#fDrug").value.trim().length < 2) return formError("Enter the drug name.");
    if (batchNo.length < 4) return formError("Batch number looks too short. Use the number printed on the pack.");
    if (!Number.isInteger(qty) || qty < 1) return formError("Batch size must be a whole number of at least 1 unit.");
    if (expDate <= mfgDate) return formError("Expiry date must be after the manufacture date.");

    const pharmacyId = $("#fPharmacy").value;
    const chain = [{ stage: "Distributor", refId: $("#fDistributor").value, date: todayIso(), quantity: qty }];
    if (pharmacyId) chain.push({ stage: "Pharmacy", refId: pharmacyId, date: todayIso(), quantity: Math.floor(qty / 2) });

    const batch = {
      id: "BAT-" + (Math.max(1000, ...state.batches.map((b) => Number(b.id.replace("BAT-", "")) || 1000)) + 1),
      batchNo,
      drug: $("#fDrug").value.trim(),
      form: $("#fForm").value.trim(),
      category: $("#fCategory").value.trim(),
      manufacturerId: $("#fMfr").value,
      manufactureDate: mfgDate,
      expiryDate: expDate,
      quantity: qty,
      status: pharmacyId ? "At Pharmacies" : "In Distribution",
      chain
    };
    state.batches.push(batch);
    logActivity("Batch registered", batch.drug + " " + batch.form + ", batch " + batchNo + ", " + fmtNum(qty) + " units");
    saveState();
    closeModal();
    toast(`Batch ${batchNo} registered.`);
    showView("batchDetail", batch.id);
  });
}

const RECALL_REASONS = ["Contamination", "Mislabeling", "Sub-potency", "Packaging Defect",
  "Dissolution Failure", "Foreign Particles", "Incorrect Strength", "Stability Failure", "Other"];

function openAddRecall() {
  const candidates = state.batches.filter((b) => b.status !== "Recalled" && b.status !== "Depleted");
  openModal(`
    <div class="modal-head"><div>
      <h2>Raise a recall</h2>
      <p class="modal-sub">The affected batch is flagged immediately and its chain shows who must be notified.</p>
    </div><button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button></div>
    <div class="modal-body">
    <div class="form-error" id="formError"></div>
    <form id="addRecallForm">
      <div class="form-grid">
        <div class="field full"><label for="rBatch">Affected batch</label>
          <select id="rBatch">
            ${candidates.map((b) => `<option value="${esc(b.id)}">${esc(b.drug)} ${esc(b.form)} — batch ${esc(b.batchNo)} (${esc((manufacturerById(b.manufacturerId) || {}).name || "")})</option>`).join("")}
          </select></div>
        <div class="field"><label for="rClass">Recall class</label>
          <select id="rClass">
            <option value="I">Class I — serious harm possible</option>
            <option value="II" selected>Class II — temporary harm possible</option>
            <option value="III">Class III — harm unlikely</option>
          </select></div>
        <div class="field"><label for="rReason">Reason</label>
          <select id="rReason">${RECALL_REASONS.map((r) => `<option>${r}</option>`).join("")}</select></div>
        <div class="field"><label for="rBy">Initiated by</label>
          <select id="rBy"><option>Manufacturer</option><option>DRAP (Regulator)</option><option>Pharmacy Report</option></select></div>
        <div class="field"><label for="rDate">Date initiated</label>
          <input id="rDate" type="date" value="${todayIso()}" required></div>
        <div class="field full"><label for="rDesc">Description</label>
          <textarea id="rDesc" placeholder="What was found, where, and what action pharmacies should take." required></textarea></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-danger" type="submit">Raise recall</button>
      </div>
    </form></div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#addRecallForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const batch = batchById($("#rBatch").value);
    if (!batch) return formError("Please choose an affected batch.");
    if (!$("#rDesc").value.trim()) return formError("Please describe the problem found.");

    const nextNo = 101 + state.recalls.length;
    const recall = {
      id: "REC-" + (Math.max(500, ...state.recalls.map((r) => Number(r.id.replace("REC-", "")) || 500)) + 1),
      recallNo: `RCL-${new Date().getFullYear()}-${nextNo}`,
      batchIds: [batch.id],
      drug: `${batch.drug} ${batch.form}`,
      recallClass: $("#rClass").value,
      reason: $("#rReason").value,
      description: $("#rDesc").value.trim(),
      initiatedBy: $("#rBy").value,
      dateInitiated: $("#rDate").value,
      status: "Initiated",
      unitsAffected: batch.quantity,
      unitsRecovered: 0
    };
    batch.status = "Recalled";
    state.recalls.push(recall);
    logActivity("Recall raised", recall.recallNo + " · Class " + recall.recallClass + " · " + recall.drug + " · " + recall.reason);
    saveState();
    closeModal();
    toast(`Recall ${recall.recallNo} raised against batch ${batch.batchNo}.`);
    showView("recallDetail", recall.id);
  });
}

/* ---------------- shared helpers for alerts, lookup, pharmacy ---------------- */

function expiryFlag(iso) {
  const days = daysUntil(iso);
  if (days < 0) return `<span class="sub" style="color:var(--red);font-weight:650">Expired ${Math.abs(days)} days ago</span>`;
  if (days <= 90) return `<span class="sub" style="color:var(--amber);font-weight:650">Expires in ${days} days</span>`;
  return "";
}

function stockBlocked(item) {
  const b = batchById(item.batchId);
  if (isExpired(item.expiryDate)) return "Expired";
  if (b && (b.status === "Recalled" || b.status === "Expired")) return b.status;
  if (b && b.status === "Quarantined") return "Quarantined";
  return null;
}

function recallImpact(r) {
  const pharmacies = new Set(), distributors = new Set(), cities = new Set();
  r.batchIds.forEach((bid) => {
    const b = batchById(bid);
    if (!b) return;
    b.chain.forEach((step) => {
      const name = partnerName(step.stage, step.refId);
      const city = partnerCity(step.stage, step.refId);
      if (step.stage === "Pharmacy") { pharmacies.add(name); if (city) cities.add(city); }
      if (step.stage === "Distributor") distributors.add(name);
    });
  });
  return { pharmacies: [...pharmacies], distributors: [...distributors], cities: [...cities] };
}

const ALERT_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5L2.8 20h18.4L12 3.5z"/><path d="M12 10v4.5M12 17.4v.1"/></svg>';
const CLOCK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg>';
const BOX_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8l-9-5-9 5v8l9 5 9-5V8z"/><path d="M3 8l9 5 9-5M12 13v8"/></svg>';

function collectAlerts() {
  const alerts = [];
  state.recalls
    .filter((r) => r.status === "Initiated" || r.status === "In Progress")
    .forEach((r) => alerts.push({
      level: r.recallClass === "I" ? "red" : "amber",
      icon: ALERT_ICON,
      title: `Class ${r.recallClass} recall open: ${r.drug}`,
      meta: `${r.recallNo} · ${r.reason} · ${recoveryPct(r)}% recovered · ${recallImpact(r).pharmacies.length} pharmacies holding stock`,
      view: "recallDetail", arg: r.id, cta: "Manage"
    }));
  state.batches
    .filter((b) => b.status !== "Depleted" && b.status !== "Recalled" && daysUntil(b.expiryDate) >= 0 && daysUntil(b.expiryDate) <= 90)
    .sort((a, b) => a.expiryDate.localeCompare(b.expiryDate))
    .forEach((b) => alerts.push({
      level: "amber", icon: CLOCK_ICON,
      title: `${b.drug} ${b.form} expires in ${daysUntil(b.expiryDate)} days`,
      meta: `Batch ${b.batchNo} · expiry ${fmtDate(b.expiryDate)} · ${fmtNum(b.quantity)} units · rotate or return stock`,
      view: "batchDetail", arg: b.id, cta: "View batch"
    }));
  state.pharmacy.stock
    .filter((s) => s.qty <= s.reorderLevel && !stockBlocked(s))
    .forEach((s) => alerts.push({
      level: s.qty === 0 ? "red" : "amber", icon: BOX_ICON,
      title: s.qty === 0 ? `Out of stock: ${s.drug} ${s.form}` : `Low stock: ${s.drug} ${s.form}`,
      meta: `Batch ${s.batchNo} · ${s.qty} packs left, reorder level ${s.reorderLevel}`,
      view: "stock", arg: undefined, cta: "Check stock"
    }));
  state.pharmacy.stock
    .filter((s) => stockBlocked(s) && s.qty > 0)
    .forEach((s) => alerts.push({
      level: "red", icon: ALERT_ICON,
      title: `${stockBlocked(s)} stock on shelf: ${s.drug} ${s.form}`,
      meta: `Batch ${s.batchNo} · ${s.qty} packs blocked at the counter, remove from shelf`,
      view: "stock", arg: undefined, cta: "Check stock"
    }));
  const rank = { red: 0, amber: 1 };
  return alerts.sort((a, b) => rank[a.level] - rank[b.level]);
}

function renderAlerts() {
  const alerts = collectAlerts();
  $("#view").innerHTML = `
    <div class="card">
      <div class="card-head">
        <h2>Needs attention</h2>
        <p class="card-sub">${alerts.length} item${alerts.length === 1 ? "" : "s"}, most serious first. This list updates itself from recalls, expiry dates and counter stock.</p>
      </div>
      ${alerts.length ? `<ul class="alert-list">
        ${alerts.map((a, i) => `
          <li>
            <span class="alert-icon ${a.level}">${a.icon}</span>
            <div class="alert-body">
              <div class="alert-title">${esc(a.title)}</div>
              <div class="alert-meta">${esc(a.meta)}</div>
            </div>
            <button class="btn btn-secondary btn-small" data-alert="${i}" type="button">${esc(a.cta)}</button>
          </li>`).join("")}
      </ul>` : `<div class="empty"><strong>All clear</strong><p>No open recalls, expiring batches or low stock right now.</p></div>`}
    </div>`;
  document.querySelectorAll("[data-alert]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const a = alerts[Number(btn.dataset.alert)];
      showView(a.view, a.arg);
    });
  });
}

/* QR-style code drawn from the batch number. It is a visual label code for
   the demo; lookup itself works by typing the number printed under it. */
function qrSvg(text, size) {
  const cells = 25;
  let seed = 2166136261;
  for (const ch of text) { seed ^= ch.charCodeAt(0); seed = Math.imul(seed, 16777619); }
  const rand = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return ((seed >>> 0) % 1000) / 1000; };
  const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x >= cells - 8 && y < 8) || (x < 8 && y >= cells - 8);
  let rects = "";
  for (let y = 0; y < cells; y++) for (let x = 0; x < cells; x++) {
    if (inFinder(x, y)) continue;
    if (rand() > 0.52) rects += `<rect x="${x}" y="${y}" width="1" height="1"/>`;
  }
  const finder = (x, y) =>
    `<rect x="${x}" y="${y}" width="7" height="7"/><rect x="${x + 1}" y="${y + 1}" width="5" height="5" fill="#fff"/><rect x="${x + 2}" y="${y + 2}" width="3" height="3"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${cells} ${cells}" role="img" aria-label="Label code for batch ${esc(text)}" fill="#1b2529">
    <rect width="${cells}" height="${cells}" fill="#fff"/>${rects}
    ${finder(0, 0)}${finder(cells - 7, 0)}${finder(0, cells - 7)}</svg>`;
}

function renderLookup() {
  $("#view").innerHTML = `
    <div class="lookup-grid">
      <div class="card card-pad">
        <h2>Verify a pack</h2>
        <p class="card-sub">Type the batch number printed on the pack, exactly as a counter
        scan would read it. The result says plainly whether the pack may be sold.</p>
        <form id="lookupForm" class="toolbar" style="border:0;padding:0;margin:0;background:none">
          <input type="search" id="lookupInput" class="grow" placeholder="Batch number, for example NG2601-410"
                 aria-label="Batch number" autocomplete="off">
          <button class="btn btn-primary" type="submit">Verify batch</button>
        </form>
        <div id="lookupResult" style="margin-top:16px"></div>
      </div>
      <div class="card card-pad label-card">
        <h2>How it works at the counter</h2>
        <p class="card-sub" style="text-align:left">Every batch carries a label code like the one on its
        detail page. At sale time the batch is checked against live recall and expiry records.
        A recalled, quarantined or expired batch cannot be billed, even by mistake.</p>
        <p class="card-sub" style="text-align:left;margin-bottom:0">Try it: copy any batch number from the
        registry, or use a recalled one to see the block.</p>
      </div>
    </div>`;

  const result = $("#lookupResult");
  $("#lookupForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const query = $("#lookupInput").value.trim().toLowerCase();
    if (!query) { result.innerHTML = ""; return; }
    const b = state.batches.find((x) => x.batchNo.toLowerCase() === query)
      || state.batches.find((x) => x.batchNo.toLowerCase().includes(query));
    if (!b) {
      result.innerHTML = `<div class="banner banner-amber" style="margin:0">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>
        <div><strong>Batch not found.</strong>
        <p>No registered batch matches that number. Do not sell the pack until its source is confirmed.</p></div></div>`;
      logActivity("Batch lookup", "Unknown batch number checked: " + $("#lookupInput").value.trim());
      saveState();
      return;
    }
    const blocked = b.status === "Recalled" || b.status === "Expired" || b.status === "Quarantined" || isExpired(b.expiryDate);
    const recalls = state.recalls.filter((r) => r.batchIds.includes(b.id));
    result.innerHTML = `
      <div class="banner ${blocked ? "" : "banner-amber"}" style="margin:0;${blocked ? "" : "border-color:var(--green-line);background:var(--green-soft)"}">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" ${blocked ? "" : 'style="color:var(--green)"'}>
          ${blocked ? '<path d="M12 3.5L2.8 20h18.4L12 3.5z"/><path d="M12 10v4.5M12 17.4v.1"/>' : '<path d="M4 12.5l5 5L20 6.5"/>'}
        </svg>
        <div>
          <strong ${blocked ? "" : 'style="color:var(--green)"'}>${blocked ? "Do not sell this pack." : "This pack may be sold."}</strong>
          <p>${esc(b.drug)} ${esc(b.form)}, batch ${esc(b.batchNo)}, made by
          ${esc((manufacturerById(b.manufacturerId) || {}).name || "")}.
          Status ${esc(b.status)}, expiry ${fmtDate(b.expiryDate)}.
          ${recalls.length ? "Recall history: " + recalls.map((r) => esc(r.recallNo) + " (" + esc(r.reason) + ")").join(", ") + "." : "No recall history."}</p>
        </div>
        <button class="btn btn-secondary btn-small" id="lookupOpen" type="button">Open batch</button>
      </div>`;
    $("#lookupOpen").addEventListener("click", () => showView("batchDetail", b.id));
    logActivity("Batch lookup", b.batchNo + " verified: " + (blocked ? "blocked, " + b.status : "clear to sell"));
    saveState();
    refreshNavCounts();
  });
  $("#lookupInput").focus();
}

function renderActivity() {
  const items = state.activity;
  $("#view").innerHTML = `
    <div class="card">
      <div class="card-head">
        <h2>Audit trail</h2>
        <p class="card-sub">Sales, recalls, stock changes and exports, newest first. Recorded under the role that was active at the time.</p>
      </div>
      ${items.length ? `<ul class="alert-list">
        ${items.map((a) => `
          <li>
            <span class="alert-icon teal"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/></svg></span>
            <div class="alert-body">
              <div class="alert-title">${esc(a.action)}</div>
              <div class="alert-meta">${esc(a.detail)}</div>
            </div>
            <span class="result-note" style="white-space:nowrap">${esc(a.role)} · ${new Date(a.at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}</span>
          </li>`).join("")}
      </ul>` : `<div class="empty"><strong>Nothing recorded yet</strong>
        <p>Make a sale, raise a recall or adjust stock and it will appear here with the time and role.</p></div>`}
    </div>`;
}

/* ---------------- pharmacy counter ---------------- */

const stockById = (id) => state.pharmacy.stock.find((s) => s.id === id);

function stockBadge(item) {
  const blocked = stockBlocked(item);
  if (blocked) return `<span class="badge badge-red">${esc(blocked)}, do not sell</span>`;
  if (item.qty === 0) return `<span class="badge badge-red">Out of stock</span>`;
  if (item.qty <= item.reorderLevel) return `<span class="badge badge-amber">Low stock</span>`;
  if (daysUntil(item.expiryDate) <= 90) return `<span class="badge badge-amber">Expiring soon</span>`;
  return `<span class="badge badge-green">In stock</span>`;
}

function renderPos() {
  const shop = state.pharmacy.shopName;
  $("#view").innerHTML = `
    <div class="pos-grid">
      <div class="card">
        <div class="card-head">
          <h2>${esc(shop)}, medicine search</h2>
          <p class="card-sub">Search by medicine name or batch number. Prices are per pack.
          Recalled, quarantined and expired batches are shown but cannot be added.</p>
        </div>
        <div class="toolbar" style="border:0;border-top:1px solid var(--line);border-radius:0;margin:0">
          <input type="search" id="posSearch" class="grow" placeholder="Search medicine or batch number…"
                 aria-label="Search medicines" autocomplete="off">
        </div>
        <div class="table-wrap med-results" id="posResults"></div>
      </div>
      <div class="card card-pad cart-card" id="cartCard"></div>
    </div>`;

  const drawResults = () => {
    const q = $("#posSearch").value.trim().toLowerCase();
    const rows = state.pharmacy.stock
      .filter((s) => !q || [s.drug, s.form, s.batchNo, s.category].join(" ").toLowerCase().includes(q))
      .sort((a, b) => a.drug.localeCompare(b.drug) || a.expiryDate.localeCompare(b.expiryDate))
      .slice(0, 40);
    $("#posResults").innerHTML = rows.length ? `
      <table>
        <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th class="num">Price</th><th class="num">Stock</th><th></th></tr></thead>
        <tbody>
          ${rows.map((s) => {
            const blocked = stockBlocked(s);
            const inCart = (cart.find((c) => c.stockId === s.id) || {}).qty || 0;
            return `<tr class="${blocked ? "med-row-blocked" : ""}">
              <td><span class="cell-main">${esc(s.drug)}</span><span class="sub">${esc(s.form)} · ${esc(s.category)}</span></td>
              <td><span class="batch-no">${esc(s.batchNo)}</span>${blocked ? `<span class="sub" style="color:var(--red);font-weight:650">${esc(blocked)}, sale blocked</span>` : ""}</td>
              <td>${fmtDate(s.expiryDate)}${expiryFlag(s.expiryDate)}</td>
              <td class="num price">${money(s.price)}</td>
              <td class="num"><span class="stock-pill ${s.qty === 0 ? "out" : s.qty <= s.reorderLevel ? "low" : ""}">${s.qty}</span></td>
              <td class="num"><button class="btn ${blocked ? "btn-secondary" : "btn-primary"} btn-small"
                data-add-cart="${esc(s.id)}" type="button" ${blocked || s.qty - inCart <= 0 ? "disabled" : ""}>
                ${blocked ? "Blocked" : inCart ? "Add more (" + inCart + ")" : "Add"}</button></td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>` : `<div class="empty"><strong>No medicine found</strong><p>Check the spelling, or search by batch number.</p></div>`;
    document.querySelectorAll("[data-add-cart]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = stockById(btn.dataset.addCart);
        if (!item || stockBlocked(item)) return;
        const line = cart.find((c) => c.stockId === item.id);
        if (line) { if (line.qty < item.qty) line.qty += 1; }
        else cart.push({ stockId: item.id, qty: 1 });
        drawResults(); drawCart();
      });
    });
  };

  const drawCart = () => {
    const lines = cart.map((c) => ({ ...c, item: stockById(c.stockId) })).filter((l) => l.item);
    const subtotal = lines.reduce((sum, l) => sum + l.qty * l.item.price, 0);
    const discount = Math.round(subtotal * cartDiscount / 100);
    const total = subtotal - discount;
    $("#cartCard").innerHTML = `
      <h2>Current bill</h2>
      <p class="card-sub">${esc(shop)} · ${fmtDate(new Date().toISOString().slice(0, 10))}</p>
      ${lines.length ? `<ul class="cart-lines">
        ${lines.map((l) => `
          <li>
            <div class="cart-line-top">
              <div>
                <div class="cart-line-name">${esc(l.item.drug)} <span style="color:var(--muted);font-weight:550">${esc(l.item.form)}</span></div>
                <div class="cart-line-meta">Batch ${esc(l.item.batchNo)} · ${money(l.item.price)} per pack</div>
              </div>
              <div class="price">${money(l.qty * l.item.price)}</div>
            </div>
            <div class="cart-line-bottom">
              <span class="qty-ctl">
                <button type="button" data-qty="-1" data-line="${esc(l.stockId)}" aria-label="One less">−</button>
                <span>${l.qty}</span>
                <button type="button" data-qty="1" data-line="${esc(l.stockId)}" aria-label="One more">+</button>
              </span>
              <button class="remove-line" type="button" data-remove-line="${esc(l.stockId)}">Remove</button>
            </div>
          </li>`).join("")}
      </ul>` : `<div class="empty" style="padding:26px 10px"><strong>Bill is empty</strong>
        <p>Add medicines from the search on the left.</p></div>`}
      <div class="cart-fields">
        <div class="field full"><label for="cartCustomer">Customer</label>
          <input id="cartCustomer" type="text" list="customerNames" value="${esc(cartCustomer)}">
          <datalist id="customerNames">
            <option value="Walk-in customer"></option>
            ${state.pharmacy.customers.map((c) => `<option value="${esc(c.name)}"></option>`).join("")}
          </datalist></div>
        <div class="field"><label for="cartDiscount">Discount %</label>
          <input id="cartDiscount" type="number" min="0" max="50" step="1" value="${cartDiscount}"></div>
        <div class="field"><label for="cartPayment">Payment</label>
          <select id="cartPayment">
            ${["Cash", "Card", "Bank transfer"].map((p) => `<option ${cartPayment === p ? "selected" : ""}>${p}</option>`).join("")}
          </select></div>
      </div>
      <div class="totals">
        <div class="row"><span>Subtotal</span><span class="money">${money(subtotal)}</span></div>
        <div class="row"><span>Discount</span><span class="money">− ${money(discount)}</span></div>
        <div class="row grand"><span>Total</span><span class="money">${money(total)}</span></div>
      </div>
      <button class="btn btn-primary checkout-btn" id="checkoutBtn" type="button" ${lines.length ? "" : "disabled"}>
        Complete sale and print receipt</button>
      ${lines.length ? `<button class="btn btn-secondary checkout-btn" id="clearCartBtn" type="button" style="margin-top:8px">Clear bill</button>` : ""}`;

    document.querySelectorAll("[data-qty]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const line = cart.find((c) => c.stockId === btn.dataset.line);
        const item = stockById(btn.dataset.line);
        if (!line || !item) return;
        line.qty += Number(btn.dataset.qty);
        if (line.qty > item.qty) line.qty = item.qty;
        if (line.qty <= 0) cart = cart.filter((c) => c.stockId !== line.stockId);
        drawResults(); drawCart();
      });
    });
    document.querySelectorAll("[data-remove-line]").forEach((btn) => {
      btn.addEventListener("click", () => {
        cart = cart.filter((c) => c.stockId !== btn.dataset.removeLine);
        drawResults(); drawCart();
      });
    });
    $("#cartCustomer").addEventListener("input", (e) => { cartCustomer = e.target.value; });
    $("#cartDiscount").addEventListener("input", (e) => {
      cartDiscount = Math.max(0, Math.min(50, Number(e.target.value) || 0));
      drawCart();
      const input = $("#cartDiscount"); input.focus(); input.setSelectionRange(input.value.length, input.value.length);
    });
    $("#cartPayment").addEventListener("change", (e) => { cartPayment = e.target.value; });
    const clearBtn = $("#clearCartBtn");
    if (clearBtn) clearBtn.addEventListener("click", () => { cart = []; drawResults(); drawCart(); });
    $("#checkoutBtn").addEventListener("click", () => {
      /* Final safety check at billing time, whatever is in the cart. */
      for (const line of cart) {
        const item = stockById(line.stockId);
        const blocked = item && stockBlocked(item);
        if (blocked) {
          toast(`Sale blocked: batch ${item.batchNo} is ${blocked.toLowerCase()}. Remove it from the bill.`);
          return;
        }
        if (!item || line.qty > item.qty) {
          toast("Sale blocked: not enough stock for one of the items.");
          return;
        }
      }
      const saleLines = cart.map((c) => {
        const item = stockById(c.stockId);
        item.qty -= c.qty;
        return { stockId: item.id, drug: item.drug, form: item.form, batchNo: item.batchNo, qty: c.qty, price: item.price };
      });
      const sale = {
        id: "SAL-" + Date.now(),
        invoiceNo: "INV-" + state.pharmacy.invoiceSeq++,
        date: new Date().toISOString().slice(0, 10),
        customer: cartCustomer.trim() || "Walk-in customer",
        lines: saleLines, discountPct: cartDiscount,
        subtotal, total, payment: cartPayment, returned: false
      };
      state.pharmacy.sales.unshift(sale);
      logActivity("Sale completed", sale.invoiceNo + " · " + sale.customer + " · " + money(total) + " · " + saleLines.length + " item(s)");
      cart = []; cartDiscount = 0; cartCustomer = "Walk-in customer";
      saveState();
      drawResults(); drawCart(); refreshNavCounts();
      openReceipt(sale);
    });
  };

  $("#posSearch").addEventListener("input", drawResults);
  drawResults();
  drawCart();
  $("#posSearch").focus();
}

function receiptHtml(sale) {
  return `<div class="receipt">
    <div class="receipt-head">
      <div class="shop">${esc(state.pharmacy.shopName)}</div>
      <p>Licensed pharmacy · Batch-verified dispensing</p>
      <p>Invoice ${esc(sale.invoiceNo)} · ${fmtDate(sale.date)} · ${esc(sale.payment)}</p>
      <p>Customer: ${esc(sale.customer)}</p>
    </div>
    <table>
      <thead><tr><th>Medicine</th><th class="num">Qty</th><th class="num">Price</th><th class="num">Amount</th></tr></thead>
      <tbody>
        ${sale.lines.map((l) => `<tr>
          <td>${esc(l.drug)} ${esc(l.form)}<span class="sub">Batch ${esc(l.batchNo)}</span></td>
          <td class="num">${l.qty}</td><td class="num">${money(l.price)}</td>
          <td class="num">${money(l.qty * l.price)}</td></tr>`).join("")}
      </tbody>
    </table>
    <div class="totals">
      <div class="row"><span>Subtotal</span><span class="money">${money(sale.subtotal)}</span></div>
      ${sale.discountPct ? `<div class="row"><span>Discount ${sale.discountPct}%</span><span class="money">− ${money(sale.subtotal - sale.total)}</span></div>` : ""}
      <div class="row grand"><span>Total paid</span><span class="money">${money(sale.total)}</span></div>
    </div>
    <div class="receipt-foot">
      Every pack on this bill was checked against live recall and expiry records.<br>
      Keep this receipt for returns. Thank you.
    </div>
  </div>`;
}

function openReceipt(sale) {
  openModal(`
    <div class="modal-head">
      <div><h2>Receipt ${esc(sale.invoiceNo)}</h2>
      <p class="modal-sub">Sale recorded and stock updated.</p></div>
      <button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button>
    </div>
    <div class="modal-body">${receiptHtml(sale)}</div>
    <div class="modal-actions">
      <button class="btn btn-secondary" id="receiptClose" type="button">Done</button>
      <button class="btn btn-primary" id="receiptPrint" type="button">Print receipt</button>
    </div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#receiptClose").addEventListener("click", closeModal);
  $("#receiptPrint").addEventListener("click", () => {
    $("#printArea").innerHTML = receiptHtml(sale);
    document.body.classList.add("printing-receipt");
    window.print();
    document.body.classList.remove("printing-receipt");
  });
}

function renderStock() {
  const stock = state.pharmacy.stock;
  const value = stock.reduce((sum, s) => sum + s.qty * s.cost, 0);
  const low = stock.filter((s) => s.qty <= s.reorderLevel && !stockBlocked(s)).length;
  const blockedCount = stock.filter((s) => stockBlocked(s) && s.qty > 0).length;
  $("#view").innerHTML = `
    <div class="stats">
      <div class="stat stat-accent"><div class="stat-label">Stock lines</div>
        <div class="stat-value">${stock.length}</div>
        <div class="stat-note">${fmtNum(stock.reduce((n, s) => n + s.qty, 0))} packs on shelf</div></div>
      <div class="stat"><div class="stat-label">Stock value at cost</div>
        <div class="stat-value" style="font-size:27px;padding-top:5px">${money(value)}</div>
        <div class="stat-note">Across all counter stock</div></div>
      <div class="stat ${low ? "stat-warn" : ""}"><div class="stat-label">At or below reorder level</div>
        <div class="stat-value">${low}</div>
        <div class="stat-note">Order before these run out</div></div>
      <div class="stat ${blockedCount ? "stat-alert" : ""}"><div class="stat-label">Blocked on shelf</div>
        <div class="stat-value">${blockedCount}</div>
        <div class="stat-note">Recalled, quarantined or expired lines</div></div>
    </div>
    <div class="toolbar">
      <input type="search" id="stockSearch" class="grow" placeholder="Search medicine or batch number…"
             value="${esc(stockFilters.query)}" aria-label="Search stock">
      <label for="stockFilter">Show</label>
      <select id="stockFilter">
        ${[["all", "All stock"], ["low", "Low stock"], ["expiring", "Expiring within 90 days"], ["blocked", "Blocked"]]
          .map(([v, label]) => `<option value="${v}" ${stockFilters.filter === v ? "selected" : ""}>${label}</option>`).join("")}
      </select>
      <span class="spacer"></span>
      <button class="btn btn-secondary btn-small" id="exportStock" type="button">Export CSV</button>
      <button class="btn btn-primary btn-small" id="addStockBtn" type="button">Add stock</button>
    </div>
    <div class="card"><div class="table-wrap" id="stockTableWrap"></div></div>`;

  const draw = () => {
    const q = stockFilters.query.trim().toLowerCase();
    const rows = stock.filter((s) => {
      if (stockFilters.filter === "low" && !(s.qty <= s.reorderLevel && !stockBlocked(s))) return false;
      if (stockFilters.filter === "expiring" && !(daysUntil(s.expiryDate) >= 0 && daysUntil(s.expiryDate) <= 90)) return false;
      if (stockFilters.filter === "blocked" && !stockBlocked(s)) return false;
      return !q || [s.drug, s.form, s.batchNo, s.category].join(" ").toLowerCase().includes(q);
    }).sort((a, b) => a.drug.localeCompare(b.drug) || a.expiryDate.localeCompare(b.expiryDate));
    $("#stockTableWrap").innerHTML = rows.length ? `
      <table>
        <thead><tr><th>Medicine</th><th>Batch</th><th>Expiry</th><th class="num">Price</th>
        <th class="num">Packs</th><th>Status</th><th class="num">Adjust</th></tr></thead>
        <tbody>
          ${rows.map((s) => `<tr class="${stockBlocked(s) ? "med-row-blocked" : ""}">
            <td><span class="cell-main">${esc(s.drug)}</span><span class="sub">${esc(s.form)} · ${esc(s.category)}</span></td>
            <td><button class="batch-no" data-open-batch="${esc(s.batchId)}" type="button" title="Open batch record" style="cursor:pointer">${esc(s.batchNo)}</button></td>
            <td>${fmtDate(s.expiryDate)}${expiryFlag(s.expiryDate)}</td>
            <td class="num price">${money(s.price)}</td>
            <td class="num"><span class="stock-pill ${s.qty === 0 ? "out" : s.qty <= s.reorderLevel ? "low" : ""}">${s.qty}</span>
              <span class="sub">reorder at ${s.reorderLevel}</span></td>
            <td>${stockBadge(s)}</td>
            <td class="num"><button class="btn btn-secondary btn-small" data-adjust="${esc(s.id)}" type="button">Adjust</button></td>
          </tr>`).join("")}
        </tbody>
      </table>
      <div class="table-foot"><span class="result-note">Showing ${rows.length} of ${stock.length} stock lines</span>
      <span class="result-note">Blocked lines cannot be billed at the counter</span></div>`
      : `<div class="empty"><strong>No stock matches</strong><p>Try a different search or filter.</p></div>`;
    bindRowLinks();
    document.querySelectorAll("[data-adjust]").forEach((btn) =>
      btn.addEventListener("click", () => openAdjustStock(btn.dataset.adjust, draw)));
  };
  draw();
  $("#stockSearch").addEventListener("input", (e) => { stockFilters.query = e.target.value; draw(); });
  $("#stockFilter").addEventListener("change", (e) => { stockFilters.filter = e.target.value; draw(); });
  $("#addStockBtn").addEventListener("click", () => openAddStock(draw));
  $("#exportStock").addEventListener("click", () => {
    downloadCsv("pharmatrace-stock.csv", [
      ["Medicine", "Form", "Category", "Batch no", "Expiry", "Packs", "Reorder level", "Price", "Cost", "Status"],
      ...stock.map((s) => [s.drug, s.form, s.category, s.batchNo, s.expiryDate, s.qty,
        s.reorderLevel, s.price, s.cost, stockBlocked(s) || (s.qty <= s.reorderLevel ? "Low stock" : "In stock")])
    ]);
    logActivity("Exported stock list", stock.length + " stock lines downloaded as CSV");
    saveState();
    toast("Stock list exported as CSV.");
  });
}

function openAdjustStock(id, redraw) {
  const item = stockById(id);
  if (!item) return;
  openModal(`
    <div class="modal-head">
      <div><h2>Adjust stock</h2>
      <p class="modal-sub">${esc(item.drug)} ${esc(item.form)}, batch ${esc(item.batchNo)}. Currently ${item.qty} packs.</p></div>
      <button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div class="form-error" id="formError"></div>
      <form id="adjustForm"><div class="form-grid">
        <div class="field"><label for="adjQty">New pack count</label>
          <input id="adjQty" type="number" min="0" step="1" value="${item.qty}" required></div>
        <div class="field"><label for="adjReason">Reason</label>
          <select id="adjReason">
            <option>Stock count correction</option><option>Damaged packs removed</option>
            <option>Expired packs removed</option><option>Returned to supplier</option>
            <option>Received without order</option>
          </select></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save adjustment</button>
      </div></form>
    </div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#adjustForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const qty = Number($("#adjQty").value);
    if (!Number.isInteger(qty) || qty < 0) return formError("Pack count must be a whole number, zero or more.");
    const before = item.qty;
    item.qty = qty;
    logActivity("Stock adjusted", item.drug + " batch " + item.batchNo + ": " + before + " to " + qty +
      " packs (" + $("#adjReason").value + ")");
    saveState(); closeModal(); refreshNavCounts();
    toast(`Stock updated: ${item.drug} batch ${item.batchNo} now ${qty} packs.`);
    if (redraw) redraw();
  });
}

function openAddStock(redraw) {
  const candidates = state.batches.filter((b) =>
    !state.pharmacy.stock.some((s) => s.batchId === b.id));
  openModal(`
    <div class="modal-head">
      <div><h2>Add stock from a tracked batch</h2>
      <p class="modal-sub">Only registered batches can go on the shelf, so every pack stays traceable.</p></div>
      <button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div class="form-error" id="formError"></div>
      <form id="addStockForm"><div class="form-grid">
        <div class="field full"><label for="stBatch">Batch</label>
          <select id="stBatch">
            ${candidates.map((b) => `<option value="${esc(b.id)}">${esc(b.drug)} ${esc(b.form)}, batch ${esc(b.batchNo)}, expires ${fmtDate(b.expiryDate)} (${esc(b.status)})</option>`).join("")}
          </select></div>
        <div class="field"><label for="stQty">Packs received</label>
          <input id="stQty" type="number" min="1" step="1" value="50" required></div>
        <div class="field"><label for="stPrice">Selling price per pack (Rs)</label>
          <input id="stPrice" type="number" min="1" step="1" value="250" required></div>
        <div class="field"><label for="stCost">Cost per pack (Rs)</label>
          <input id="stCost" type="number" min="0" step="1" value="195" required></div>
        <div class="field"><label for="stReorder">Reorder level</label>
          <input id="stReorder" type="number" min="0" step="1" value="20" required></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-primary" type="submit">Add to stock</button>
      </div></form>
    </div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#addStockForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const b = batchById($("#stBatch").value);
    const qty = Number($("#stQty").value), price = Number($("#stPrice").value);
    const cost = Number($("#stCost").value), reorder = Number($("#stReorder").value);
    if (!b) return formError("Choose a batch first. Register new batches from the top bar.");
    if (!Number.isInteger(qty) || qty < 1) return formError("Packs received must be a whole number of at least 1.");
    if (!(price > 0)) return formError("Selling price must be more than zero.");
    if (cost < 0 || reorder < 0) return formError("Cost and reorder level cannot be negative.");
    state.pharmacy.stock.push({
      id: "STK-" + Date.now(), batchId: b.id, batchNo: b.batchNo, drug: b.drug,
      form: b.form, category: b.category, expiryDate: b.expiryDate,
      qty, reorderLevel: reorder, price, cost
    });
    logActivity("Stock added", b.drug + " batch " + b.batchNo + ": " + qty + " packs at " + money(price));
    saveState(); closeModal(); refreshNavCounts();
    toast(`${b.drug} batch ${b.batchNo} added to stock.`);
    if (redraw) redraw();
  });
}

function renderPurchases() {
  const orders = state.pharmacy.purchases;
  const orderTotal = (o) => o.items.reduce((sum, i) => sum + i.qty * i.cost, 0);
  $("#view").innerHTML = `
    <div class="toolbar">
      <span class="result-note">${orders.filter((o) => o.status === "Ordered").length} order(s) awaiting delivery</span>
      <span class="spacer"></span>
      <button class="btn btn-primary btn-small" id="newOrderBtn" type="button">New purchase order</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Order</th><th>Supplier</th><th>Items</th><th class="num">Order value</th><th>Status</th><th class="num"></th></tr></thead>
        <tbody>
          ${orders.map((o) => `<tr>
            <td><span class="batch-no">${esc(o.poNo)}</span><span class="sub">${fmtDate(o.date)}</span></td>
            <td>${esc(o.supplier)}</td>
            <td>${o.items.map((i) => esc(i.drug) + " × " + i.qty).join("<br>")}</td>
            <td class="num price">${money(orderTotal(o))}</td>
            <td>${o.status === "Received"
              ? '<span class="badge badge-green">Received</span>'
              : '<span class="badge badge-amber">Ordered</span>'}</td>
            <td class="num">${o.status === "Ordered"
              ? `<button class="btn btn-secondary btn-small" data-receive="${esc(o.id)}" type="button">Receive into stock</button>` : ""}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div></div>
    <p style="color:var(--muted);font-size:13px;margin-top:12px">
      Receiving an order adds its packs to the matching stock lines. New batches still need
      registering in the batch registry first, so nothing reaches the shelf untracked.</p>`;

  document.querySelectorAll("[data-receive]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const order = orders.find((o) => o.id === btn.dataset.receive);
      if (!order) return;
      order.items.forEach((item) => {
        const line = state.pharmacy.stock.find((s) => s.drug === item.drug && !stockBlocked(s));
        if (line) line.qty += item.qty;
      });
      order.status = "Received";
      logActivity("Purchase received", order.poNo + " from " + order.supplier + ", " + money(orderTotal(order)));
      saveState(); refreshNavCounts();
      toast(`Order ${order.poNo} received into stock.`);
      renderPurchases();
    });
  });
  $("#newOrderBtn").addEventListener("click", () => openNewOrder(renderPurchases));
}

function openNewOrder(redraw) {
  const drugs = [...new Set(state.pharmacy.stock.map((s) => s.drug))].sort();
  openModal(`
    <div class="modal-head">
      <div><h2>New purchase order</h2>
      <p class="modal-sub">Order from a supplier. Stock increases when the order is received.</p></div>
      <button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div class="form-error" id="formError"></div>
      <form id="orderForm"><div class="form-grid">
        <div class="field full"><label for="poSupplier">Supplier</label>
          <input id="poSupplier" type="text" list="supplierNames" placeholder="Supplier name" required>
          <datalist id="supplierNames">
            ${state.distributors.map((d) => `<option value="${esc(d.name)}"></option>`).join("")}
          </datalist></div>
        <div class="field"><label for="poDrug">Medicine</label>
          <select id="poDrug">${drugs.map((d) => `<option>${esc(d)}</option>`).join("")}</select></div>
        <div class="field"><label for="poQty">Packs</label>
          <input id="poQty" type="number" min="1" step="1" value="50" required></div>
        <div class="field"><label for="poCost">Cost per pack (Rs)</label>
          <input id="poCost" type="number" min="0" step="1" value="150" required></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-primary" type="submit">Place order</button>
      </div></form>
    </div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#orderForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const supplier = $("#poSupplier").value.trim();
    const qty = Number($("#poQty").value), cost = Number($("#poCost").value);
    if (supplier.length < 2) return formError("Enter the supplier name.");
    if (!Number.isInteger(qty) || qty < 1) return formError("Packs must be a whole number of at least 1.");
    if (cost < 0) return formError("Cost cannot be negative.");
    const order = {
      id: "PO-" + Date.now(), poNo: "PO-2026-" + String(state.pharmacy.poSeq++).padStart(3, "0"),
      supplier, date: new Date().toISOString().slice(0, 10),
      items: [{ drug: $("#poDrug").value, qty, cost }], status: "Ordered"
    };
    state.pharmacy.purchases.unshift(order);
    logActivity("Purchase order placed", order.poNo + " · " + supplier + " · " + qty + " packs of " + order.items[0].drug);
    saveState(); closeModal();
    toast(`Purchase order ${order.poNo} placed.`);
    if (redraw) redraw();
  });
}

function renderCustomers() {
  const customers = state.pharmacy.customers;
  $("#view").innerHTML = `
    <div class="toolbar">
      <input type="search" id="customerSearch" class="grow" placeholder="Search customers by name or phone…"
             aria-label="Search customers">
      <span class="spacer"></span>
      <button class="btn btn-primary btn-small" id="addCustomerBtn" type="button">Add customer</button>
    </div>
    <div class="card"><div class="table-wrap" id="customerTableWrap"></div></div>`;

  const draw = () => {
    const q = $("#customerSearch").value.trim().toLowerCase();
    const rows = customers.filter((c) => !q || (c.name + " " + c.phone).toLowerCase().includes(q));
    $("#customerTableWrap").innerHTML = rows.length ? `
      <table>
        <thead><tr><th>Customer</th><th>Phone</th><th>Note</th><th class="num">Invoices</th><th class="num">Total spent</th></tr></thead>
        <tbody>
          ${rows.map((c) => {
            const sales = state.pharmacy.sales.filter((s) => s.customer === c.name && !s.returned);
            return `<tr>
              <td><span class="cell-main">${esc(c.name)}</span></td>
              <td class="mono">${esc(c.phone || "—")}</td>
              <td>${esc(c.note || "—")}</td>
              <td class="num">${sales.length}</td>
              <td class="num price">${money(sales.reduce((sum, s) => sum + s.total, 0))}</td>
            </tr>`;
          }).join("")}
        </tbody>
      </table>` : `<div class="empty"><strong>No customers found</strong><p>Add a regular customer to keep their record here.</p></div>`;
  };
  draw();
  $("#customerSearch").addEventListener("input", draw);
  $("#addCustomerBtn").addEventListener("click", () => openAddCustomer(draw));
}

function openAddCustomer(redraw) {
  openModal(`
    <div class="modal-head">
      <div><h2>Add customer</h2><p class="modal-sub">Regular customers appear in the sale counter list.</p></div>
      <button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div class="form-error" id="formError"></div>
      <form id="customerForm"><div class="form-grid">
        <div class="field"><label for="cuName">Name</label>
          <input id="cuName" type="text" placeholder="Customer name" required></div>
        <div class="field"><label for="cuPhone">Phone</label>
          <input id="cuPhone" type="tel" placeholder="03xx-xxxxxxx"></div>
        <div class="field full"><label for="cuNote">Note (optional)</label>
          <input id="cuNote" type="text" placeholder="Anything worth remembering"></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-primary" type="submit">Add customer</button>
      </div></form>
    </div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#customerForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cuName").value.trim();
    const phone = $("#cuPhone").value.trim();
    if (name.length < 2) return formError("Enter the customer name.");
    if (phone && !/^[0-9+\-\s]{7,16}$/.test(phone)) return formError("That phone number does not look right.");
    if (state.pharmacy.customers.some((c) => c.name.toLowerCase() === name.toLowerCase()))
      return formError(name + " is already in the customer list.");
    state.pharmacy.customers.push({ id: "CUS-" + Date.now(), name, phone, note: $("#cuNote").value.trim() });
    logActivity("Customer added", name);
    saveState(); closeModal();
    toast(name + " added to customers.");
    if (redraw) redraw();
  });
}

function renderPrescriptions() {
  const list = state.pharmacy.prescriptions;
  $("#view").innerHTML = `
    <div class="toolbar">
      <span class="result-note">${list.filter((r) => r.status === "Pending").length} prescription(s) waiting to be dispensed</span>
      <span class="spacer"></span>
      <button class="btn btn-primary btn-small" id="addRxBtn" type="button">Record prescription</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Customer</th><th>Prescribed by</th><th>Medicine and directions</th><th>Date</th><th>Status</th><th class="num"></th></tr></thead>
        <tbody>
          ${list.map((r) => `<tr>
            <td><span class="cell-main">${esc(r.customer)}</span></td>
            <td>${esc(r.doctor)}</td>
            <td>${esc(r.items)}</td>
            <td>${fmtDate(r.date)}</td>
            <td>${r.status === "Dispensed"
              ? '<span class="badge badge-green">Dispensed</span>'
              : '<span class="badge badge-amber">Pending</span>'}</td>
            <td class="num">${r.status === "Pending"
              ? `<button class="btn btn-secondary btn-small" data-dispense="${esc(r.id)}" type="button">Mark dispensed</button>` : ""}</td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div></div>`;

  document.querySelectorAll("[data-dispense]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const rx = list.find((r) => r.id === btn.dataset.dispense);
      if (!rx) return;
      rx.status = "Dispensed";
      logActivity("Prescription dispensed", rx.customer + " · " + rx.items);
      saveState();
      toast("Prescription marked dispensed for " + rx.customer + ".");
      renderPrescriptions();
    });
  });
  $("#addRxBtn").addEventListener("click", () => openAddPrescription(renderPrescriptions));
}

function openAddPrescription(redraw) {
  openModal(`
    <div class="modal-head">
      <div><h2>Record prescription</h2><p class="modal-sub">Kept with the customer record for refills and checks.</p></div>
      <button class="modal-close" id="closeModalX" type="button" aria-label="Close">×</button>
    </div>
    <div class="modal-body">
      <div class="form-error" id="formError"></div>
      <form id="rxForm"><div class="form-grid">
        <div class="field"><label for="rxCustomer">Customer</label>
          <input id="rxCustomer" type="text" list="customerNames" placeholder="Customer name" required>
          <datalist id="customerNames">
            ${state.pharmacy.customers.map((c) => `<option value="${esc(c.name)}"></option>`).join("")}
          </datalist></div>
        <div class="field"><label for="rxDoctor">Prescribed by</label>
          <input id="rxDoctor" type="text" placeholder="Doctor name" required></div>
        <div class="field full"><label for="rxItems">Medicine and directions</label>
          <textarea id="rxItems" placeholder="For example: Amlodipine 5 mg, once daily, 30 days" required></textarea></div>
      </div>
      <div class="modal-actions">
        <button class="btn btn-secondary" type="button" id="cancelModal">Cancel</button>
        <button class="btn btn-primary" type="submit">Save prescription</button>
      </div></form>
    </div>`);
  $("#closeModalX").addEventListener("click", closeModal);
  $("#cancelModal").addEventListener("click", closeModal);
  $("#rxForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const customer = $("#rxCustomer").value.trim();
    const doctor = $("#rxDoctor").value.trim();
    const items = $("#rxItems").value.trim();
    if (customer.length < 2) return formError("Enter the customer name.");
    if (doctor.length < 2) return formError("Enter who prescribed it.");
    if (items.length < 4) return formError("Write the medicine and directions.");
    state.pharmacy.prescriptions.unshift({
      id: "RX-" + Date.now(), customer, doctor, items,
      date: new Date().toISOString().slice(0, 10), status: "Pending"
    });
    logActivity("Prescription recorded", customer + " · " + items);
    saveState(); closeModal();
    toast("Prescription recorded for " + customer + ".");
    if (redraw) redraw();
  });
}

function renderSales() {
  const sales = state.pharmacy.sales;
  const today = new Date().toISOString().slice(0, 10);
  const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 6);
  const weekIso = weekAgo.toISOString().slice(0, 10);
  const sum = (list) => list.reduce((n, s) => n + s.total, 0);
  const todaySales = sales.filter((s) => s.date === today && !s.returned);
  const weekSales = sales.filter((s) => s.date >= weekIso && !s.returned);
  const returnsTotal = state.pharmacy.returns.reduce((n, r) => n + r.amount, 0);

  const last7 = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const iso = d.toISOString().slice(0, 10);
    last7.push([d.toLocaleDateString("en-GB", { weekday: "short" }) + " " + d.getDate(),
      sum(sales.filter((s) => s.date === iso && !s.returned))]);
  }

  $("#view").innerHTML = `
    <div class="stats">
      <div class="stat stat-accent"><div class="stat-label">Sales today</div>
        <div class="stat-value" style="font-size:27px;padding-top:5px">${money(sum(todaySales))}</div>
        <div class="stat-note">${todaySales.length} invoice${todaySales.length === 1 ? "" : "s"} billed today</div></div>
      <div class="stat"><div class="stat-label">Last 7 days</div>
        <div class="stat-value" style="font-size:27px;padding-top:5px">${money(sum(weekSales))}</div>
        <div class="stat-note">${weekSales.length} invoices</div></div>
      <div class="stat"><div class="stat-label">Average invoice</div>
        <div class="stat-value" style="font-size:27px;padding-top:5px">${money(weekSales.length ? sum(weekSales) / weekSales.length : 0)}</div>
        <div class="stat-note">Over the last 7 days</div></div>
      <div class="stat ${returnsTotal ? "stat-warn" : ""}"><div class="stat-label">Returns given</div>
        <div class="stat-value" style="font-size:27px;padding-top:5px">${money(returnsTotal)}</div>
        <div class="stat-note">${state.pharmacy.returns.length} return(s) recorded</div></div>
    </div>

    <div class="card card-pad section-gap">
      <h2>Daily sales, last 7 days</h2>
      <p class="card-sub">Billed amount per day, returns excluded.</p>
      ${last7.map(([label, value]) => {
        const max = Math.max(1, ...last7.map((r) => r[1]));
        return `<div class="bar-row"><span class="bar-label">${esc(label)}</span>
          <span class="bar-track"><span class="bar-fill" style="display:block;width:${Math.round(value / max * 100)}%"></span></span>
          <span class="bar-value" style="min-width:76px">${money(value)}</span></div>`;
      }).join("")}
    </div>

    <div class="toolbar">
      <span class="result-note">Past invoices. Returns put packs back into stock and are logged.</span>
      <span class="spacer"></span>
      <button class="btn btn-secondary btn-small" id="exportSales" type="button">Export CSV</button>
    </div>
    <div class="card"><div class="table-wrap">
      <table>
        <thead><tr><th>Invoice</th><th>Customer</th><th>Items</th><th>Payment</th><th class="num">Total</th><th class="num"></th></tr></thead>
        <tbody>
          ${sales.map((s) => `<tr>
            <td><span class="batch-no">${esc(s.invoiceNo)}</span><span class="sub">${fmtDate(s.date)}</span></td>
            <td>${esc(s.customer)}${s.returned ? '<span class="sub" style="color:var(--amber);font-weight:650">Returned</span>' : ""}</td>
            <td>${s.lines.map((l) => esc(l.drug) + " × " + l.qty).join("<br>")}</td>
            <td>${esc(s.payment)}</td>
            <td class="num price">${money(s.total)}</td>
            <td class="num" style="white-space:nowrap">
              <button class="btn btn-secondary btn-small" data-receipt="${esc(s.id)}" type="button">Receipt</button>
              ${s.returned ? "" : `<button class="btn btn-secondary btn-small" data-return="${esc(s.id)}" type="button">Return</button>`}
            </td>
          </tr>`).join("")}
        </tbody>
      </table>
    </div></div>`;

  document.querySelectorAll("[data-receipt]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const sale = sales.find((s) => s.id === btn.dataset.receipt);
      if (sale) openReceipt(sale);
    }));
  document.querySelectorAll("[data-return]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const sale = sales.find((s) => s.id === btn.dataset.return);
      if (!sale || sale.returned) return;
      sale.lines.forEach((l) => {
        const item = stockById(l.stockId);
        if (item) item.qty += l.qty;
      });
      sale.returned = true;
      state.pharmacy.returns.unshift({
        id: "RET-" + Date.now(), invoiceNo: sale.invoiceNo,
        date: new Date().toISOString().slice(0, 10), amount: sale.total
      });
      logActivity("Sale returned", sale.invoiceNo + " · " + sale.customer + " · " + money(sale.total) + " refunded, stock restored");
      saveState(); refreshNavCounts();
      toast(`Invoice ${sale.invoiceNo} returned. Stock restored.`);
      renderSales();
    }));
  $("#exportSales").addEventListener("click", () => {
    downloadCsv("pharmatrace-sales.csv", [
      ["Invoice", "Date", "Customer", "Items", "Payment", "Subtotal", "Discount %", "Total", "Returned"],
      ...sales.map((s) => [s.invoiceNo, s.date, s.customer,
        s.lines.map((l) => l.drug + " x" + l.qty + " (" + l.batchNo + ")").join("; "),
        s.payment, s.subtotal, s.discountPct, s.total, s.returned ? "Yes" : "No"])
    ]);
    logActivity("Exported sales", sales.length + " invoices downloaded as CSV");
    saveState();
    toast("Sales exported as CSV.");
  });
}

/* ---------------- boot ---------------- */

document.querySelectorAll(".nav-item").forEach((item) => {
  item.addEventListener("click", () => showView(item.dataset.view));
});
$("#addBatchBtn").addEventListener("click", openAddBatch);
$("#addRecallBtn").addEventListener("click", openAddRecall);
$("#resetDataBtn").addEventListener("click", () => {
  localStorage.removeItem(STORAGE_KEY);
  state = loadState();
  batchFilters = { query: "", status: "all", manufacturer: "all", sort: "manufactureDate", dir: -1 };
  recallFilters = { query: "", status: "all", recallClass: "all", sort: "dateInitiated", dir: -1 };
  stockFilters = { query: "", filter: "all" };
  cart = []; cartDiscount = 0; cartCustomer = "Walk-in customer";
  $("#roleSelect").value = state.role;
  $("#roleNote").textContent = ROLE_NOTE[state.role];
  toast("Demo data reset to the original sample set.");
  const roleSelect = $("#roleSelect");
roleSelect.value = state.role;
$("#roleNote").textContent = ROLE_NOTE[state.role];
roleSelect.addEventListener("change", () => {
  state.role = roleSelect.value;
  $("#roleNote").textContent = ROLE_NOTE[state.role];
  logActivity("Role switched", "Now viewing as " + ROLE_LABEL[state.role]);
  saveState();
  toast("Viewing as " + ROLE_LABEL[state.role] + ". " + ROLE_NOTE[state.role]);
  if (state.role === "pharmacy") showView("pos");
  else showView("dashboard");
});
$("#printBtn").addEventListener("click", () => window.print());
window.addEventListener("hashchange", () => {
  const [view, arg] = viewFromHash();
  if (view !== currentView || arg) showView(view, arg);
});
{
  const [view, arg] = viewFromHash();
  showView(view, arg);
}
});

const roleSelect = $("#roleSelect");
roleSelect.value = state.role;
$("#roleNote").textContent = ROLE_NOTE[state.role];
roleSelect.addEventListener("change", () => {
  state.role = roleSelect.value;
  $("#roleNote").textContent = ROLE_NOTE[state.role];
  logActivity("Role switched", "Now viewing as " + ROLE_LABEL[state.role]);
  saveState();
  toast("Viewing as " + ROLE_LABEL[state.role] + ". " + ROLE_NOTE[state.role]);
  if (state.role === "pharmacy") showView("pos");
  else showView("dashboard");
});
$("#printBtn").addEventListener("click", () => window.print());
window.addEventListener("hashchange", () => {
  const [view, arg] = viewFromHash();
  if (view !== currentView || arg) showView(view, arg);
});
{
  const [view, arg] = viewFromHash();
  showView(view, arg);
}
