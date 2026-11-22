import { useState } from "react";
import { useStore } from "./store";
import {
  ASSET_CATEGORIES,
  toUSD,
  type AssetCategory,
  type Currency,
  type FlowKind,
} from "./types";

type View = "overview" | "assets" | "debts" | "cashflow";
type Store = ReturnType<typeof useStore>;

const usd = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);

const money = (n: number, c: Currency) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: c, maximumFractionDigits: 0 }).format(n);

const num = (s: string) => {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) ? n : 0;
};

export default function App() {
  const [view, setView] = useState<View>("overview");
  const store = useStore();

  const nav: { id: View; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "assets", label: "Assets" },
    { id: "debts", label: "Debts" },
    { id: "cashflow", label: "Cash flow" },
  ];

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">H</span>
          <div>
            <div className="brand-name">Hermes Kubera</div>
            <div className="brand-sub">Wealth Management OS</div>
          </div>
        </div>
        <nav>
          {nav.map((n) => (
            <button key={n.id} className={view === n.id ? "nav active" : "nav"} onClick={() => setView(n.id)}>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">Private. Data stays in this browser only. KYD at 1.20 USD.</div>
      </aside>
      <main className="main">
        {view === "overview" && <Overview store={store} go={setView} />}
        {view === "assets" && <Assets store={store} />}
        {view === "debts" && <Debts store={store} />}
        {view === "cashflow" && <CashFlow store={store} />}
      </main>
    </div>
  );
}

function Overview({ store, go }: { store: Store; go: (v: View) => void }) {
  const { assets, debts, flows } = store.data;
  const totalAssets = assets.reduce((s, a) => s + toUSD(a.value, a.currency), 0);
  const totalDebts = debts.reduce((s, d) => s + toUSD(d.balance, d.currency), 0);
  const netWorth = totalAssets - totalDebts;
  const income = flows.filter((f) => f.kind === "Income").reduce((s, f) => s + toUSD(f.monthly, f.currency), 0);
  const expense = flows.filter((f) => f.kind === "Expense").reduce((s, f) => s + toUSD(f.monthly, f.currency), 0);
  const debtService = debts.reduce((s, d) => s + toUSD(d.monthlyPayment, d.currency), 0);
  const net = income - expense - debtService;

  const byCat = ASSET_CATEGORIES.map((c) => ({
    cat: c,
    total: assets.filter((a) => a.category === c).reduce((s, a) => s + toUSD(a.value, a.currency), 0),
  }));
  const max = Math.max(1, ...byCat.map((b) => b.total));

  return (
    <>
      <h1>Overview</h1>
      <div className="cards">
        <Stat label="Net worth" value={usd(netWorth)} />
        <Stat label="Total assets" value={usd(totalAssets)} onClick={() => go("assets")} />
        <Stat label="Total debts" value={usd(totalDebts)} onClick={() => go("debts")} />
        <Stat label="Monthly cash flow" value={usd(net)} onClick={() => go("cashflow")} />
      </div>
      <section className="panel">
        <h2>Assets by category (USD)</h2>
        {assets.length === 0 && <p className="muted">Add your first asset to see the breakdown.</p>}
        {byCat.map((b) => (
          <div className="bar-row" key={b.cat}>
            <span className="bar-label">{b.cat}</span>
            <div className="bar-track">
              <div className="bar-fill" style={{ width: `${(b.total / max) * 100}%` }} />
            </div>
            <span className="bar-count">{usd(b.total)}</span>
          </div>
        ))}
      </section>
      <section className="panel">
        <h2>Monthly picture (USD)</h2>
        <div className="row"><span>Income</span><strong>{usd(income)}</strong></div>
        <div className="row"><span>Expenses</span><strong>{usd(expense)}</strong></div>
        <div className="row"><span>Debt payments</span><strong>{usd(debtService)}</strong></div>
        <div className="row"><span>Left over</span><strong>{usd(net)}</strong></div>
      </section>
    </>
  );
}

function Stat({ label, value, onClick }: { label: string; value: string; onClick?: () => void }) {
  return (
    <div className={onClick ? "card clickable" : "card"} onClick={onClick}>
      <div className="card-label">{label}</div>
      <div className="card-value">{value}</div>
    </div>
  );
}

function CurrencySelect({ value, onChange }: { value: Currency; onChange: (c: Currency) => void }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value as Currency)}>
      <option>USD</option>
      <option>KYD</option>
    </select>
  );
}

function Assets({ store }: { store: Store }) {
  const { assets } = store.data;
  const [f, setF] = useState({ name: "", category: "Cash" as AssetCategory, value: "", currency: "USD" as Currency, notes: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return;
    store.addAsset({ name: f.name.trim(), category: f.category, value: num(f.value), currency: f.currency, notes: f.notes });
    setF({ ...f, name: "", value: "", notes: "" });
  };

  return (
    <>
      <h1>Assets</h1>
      <form className="panel form" onSubmit={submit}>
        <input placeholder="Asset name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as AssetCategory })}>
          {ASSET_CATEGORIES.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input placeholder="Value" inputMode="decimal" value={f.value} onChange={(e) => setF({ ...f, value: e.target.value })} />
        <CurrencySelect value={f.currency} onChange={(currency) => setF({ ...f, currency })} />
        <input placeholder="Notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <button className="primary" type="submit">Add asset</button>
      </form>
      <section className="panel">
        {assets.length === 0 && <p className="muted">No assets yet.</p>}
        {assets.map((a) => (
          <div className="row" key={a.id}>
            <div>
              <strong>{a.name}</strong>
              <div className="muted">{a.category}{a.notes ? ` · ${a.notes}` : ""}</div>
            </div>
            <div className="row-actions">
              <strong>{money(a.value, a.currency)}</strong>
              <button className="danger" onClick={() => store.removeAsset(a.id)}>Delete</button>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

function Debts({ store }: { store: Store }) {
  const { debts } = store.data;
  const [f, setF] = useState({ name: "", balance: "", rate: "", payment: "", currency: "USD" as Currency, notes: "" });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return;
    store.addDebt({
      name: f.name.trim(),
      balance: num(f.balance),
      rate: num(f.rate),
      monthlyPayment: num(f.payment),
      currency: f.currency,
      notes: f.notes,
    });
    setF({ ...f, name: "", balance: "", rate: "", payment: "", notes: "" });
  };

  return (
    <>
      <h1>Debts</h1>
      <form className="panel form" onSubmit={submit}>
        <input placeholder="Debt name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <input placeholder="Balance" inputMode="decimal" value={f.balance} onChange={(e) => setF({ ...f, balance: e.target.value })} />
        <input placeholder="Interest rate %" inputMode="decimal" value={f.rate} onChange={(e) => setF({ ...f, rate: e.target.value })} />
        <input placeholder="Monthly payment" inputMode="decimal" value={f.payment} onChange={(e) => setF({ ...f, payment: e.target.value })} />
        <CurrencySelect value={f.currency} onChange={(currency) => setF({ ...f, currency })} />
        <input placeholder="Notes" value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} />
        <button className="primary" type="submit">Add debt</button>
      </form>
      <section className="panel">
        {debts.length === 0 && <p className="muted">No debts recorded.</p>}
        {debts.map((d) => (
          <div className="row" key={d.id}>
            <div>
              <strong>{d.name}</strong>
              <div className="muted">
                {d.rate}% · {money(d.monthlyPayment, d.currency)}/month{d.notes ? ` · ${d.notes}` : ""}
              </div>
            </div>
            <div className="row-actions">
              <strong>{money(d.balance, d.currency)}</strong>
              <button className="danger" onClick={() => store.removeDebt(d.id)}>Delete</button>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}

function CashFlow({ store }: { store: Store }) {
  const { flows } = store.data;
  const [f, setF] = useState({ name: "", kind: "Income" as FlowKind, monthly: "", currency: "USD" as Currency });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.name.trim()) return;
    store.addFlow({ name: f.name.trim(), kind: f.kind, monthly: num(f.monthly), currency: f.currency });
    setF({ ...f, name: "", monthly: "" });
  };

  return (
    <>
      <h1>Cash flow</h1>
      <form className="panel form" onSubmit={submit}>
        <input placeholder="Item name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />
        <select value={f.kind} onChange={(e) => setF({ ...f, kind: e.target.value as FlowKind })}>
          <option>Income</option>
          <option>Expense</option>
        </select>
        <input placeholder="Monthly amount" inputMode="decimal" value={f.monthly} onChange={(e) => setF({ ...f, monthly: e.target.value })} />
        <CurrencySelect value={f.currency} onChange={(currency) => setF({ ...f, currency })} />
        <button className="primary" type="submit">Add item</button>
      </form>
      <section className="panel">
        {flows.length === 0 && <p className="muted">No income or expenses yet.</p>}
        {flows.map((x) => (
          <div className="row" key={x.id}>
            <div>
              <strong>{x.name}</strong>
              <div className="muted">{x.kind}</div>
            </div>
            <div className="row-actions">
              <strong>{money(x.monthly, x.currency)}/month</strong>
              <button className="danger" onClick={() => store.removeFlow(x.id)}>Delete</button>
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
