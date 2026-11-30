import React from "react";

/**
 * DashboardSkeleton
 * Drop-in loading state for the admin overview page.
 *
 * Usage:
 *   if (loading) return <DashboardSkeleton />;
 *
 * Styles are injected via a <style> tag so this is a single, self-contained file.
 * Move the CSS string into your own stylesheet if you prefer.
 */

/* ---------- Primitive ---------- */
export function Skeleton({ w, h, r, circle, pill, style, className = "" }) {
  const cls = ["sk", circle && "sk-circle", pill && "sk-pill", className]
    .filter(Boolean)
    .join(" ");
  return (
    <span
      className={cls}
      style={{ width: w, height: h, borderRadius: r, ...style }}
    />
  );
}

/* ---------- Sections ---------- */
function Sidebar() {
  const items = [90, 80, 100, 84];
  return (
    <aside className="dsk-side" aria-hidden="true">
      <div className="dsk-brand">
        <Skeleton w={44} h={44} r={14} />
        <Skeleton w={110} h={20} />
      </div>
      <Skeleton w={80} h={12} className="dsk-navlabel" />
      {items.map((w, i) => (
        <div className="dsk-nav" key={i}>
          <Skeleton w={22} h={22} r={6} />
          <Skeleton w={w} h={14} />
          {i === 1 && <Skeleton w={18} h={14} style={{ marginLeft: "auto" }} />}
        </div>
      ))}
      <Skeleton w={90} h={12} className="dsk-navlabel" />
      <div className="dsk-nav">
        <Skeleton w={22} h={22} r={6} />
        <Skeleton w={96} h={14} />
      </div>
    </aside>
  );
}

function Header() {
  return (
    <header className="dsk-header">
      <div className="dsk-stack">
        <Skeleton w="min(260px,60vw)" h={28} />
        <Skeleton w="min(330px,70vw)" h={14} />
      </div>
      <div className="dsk-hd-right">
        <Skeleton pill w={170} h={48} className="dsk-hide-sm" />
        <Skeleton circle w={48} h={48} className="dsk-hide-sm" />
        <Skeleton pill w={92} h={48} />
      </div>
    </header>
  );
}

function StatCards() {
  const labels = [110, 130, 80, 110];
  return (
    <section className="dsk-stats">
      {labels.map((w, i) => (
        <div className="dsk-stat" key={i}>
          <Skeleton circle w={64} h={64} style={{ flex: "none" }} />
          <div className="dsk-stack">
            <Skeleton w={w} h={14} />
            <Skeleton w={i === 3 ? 70 : 90} h={26} />
          </div>
        </div>
      ))}
    </section>
  );
}

function InventoryReport() {
  const chips = [72, 86, 86, 56];
  return (
    <section className="dsk-panel">
      <div className="dsk-stack">
        <Skeleton w={200} h={22} />
        <Skeleton w={170} h={13} />
      </div>

      <div className="dsk-report">
        <div className="dsk-report-l">
          <div className="dsk-stack" style={{ marginTop: 36 }}>
            <Skeleton w="min(300px,80%)" h={56} r={12} />
            <Skeleton w={180} h={14} />
          </div>
          <div className="dsk-chips">
            {chips.map((w, i) => (
              <Skeleton pill key={i} w={w} h={42} />
            ))}
          </div>
        </div>

        <div className="dsk-chart">
          <svg viewBox="0 0 600 260" preserveAspectRatio="none">
            <path
              className="dsk-area"
              d="M0 30 C150 120 250 220 340 224 C440 226 520 160 600 130 L600 260 L0 260Z"
            />
            <path
              className="dsk-line"
              d="M0 30 C150 120 250 220 340 224 C440 226 520 160 600 130"
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <Skeleton className="dsk-chart-shimmer" />
        </div>
      </div>
    </section>
  );
}

function ProductsTable({ rows = 3 }) {
  const itemW = [110, 130, 150];
  return (
    <div className="dsk-box">
      <div className="dsk-box-hd">
        <Skeleton w={170} h={22} />
        <Skeleton pill w="min(260px,45%)" h={44} />
      </div>
      <div className="dsk-table">
        <div className="dsk-row dsk-th">
          {[80, 50, 60, 50, 60].map((w, i) => (
            <Skeleton key={i} w={w} h={12} />
          ))}
        </div>
        {Array.from({ length: rows }).map((_, i) => (
          <div className="dsk-row" key={i}>
            <Skeleton w={36} h={14} />
            <Skeleton w={itemW[i % itemW.length]} h={16} />
            <Skeleton w={75} h={14} />
            <Skeleton w={65} h={14} />
            <div className="dsk-badges">
              <Skeleton pill w={92} h={34} />
              <Skeleton pill w={88} h={34} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopPriced() {
  return (
    <div className="dsk-box">
      <div className="dsk-stack" style={{ marginBottom: 22 }}>
        <Skeleton w={180} h={22} />
        <Skeleton w={210} h={13} />
      </div>
      <div className="dsk-feature">
        <Skeleton w="100%" h={240} r={20} />
        <Skeleton w="60%" h={18} />
        <Skeleton w="42%" h={13} />
      </div>
    </div>
  );
}

/* ---------- Main export ---------- */
export default function DashboardSkeleton({ withSidebar = true }) {
  return (
    <div
      className={`dsk-app${withSidebar ? "" : " dsk-no-side"}`}
      role="status"
      aria-busy="true"
      aria-live="polite"
    >
      <span className="dsk-sr">Loading dashboard…</span>
      <style>{css}</style>

      {withSidebar && <Sidebar />}

      <main className="dsk-main" aria-hidden="true">
        <Header />
        <StatCards />
        <InventoryReport />
        <section className="dsk-bottom">
          <ProductsTable />
          <TopPriced />
        </section>
      </main>
    </div>
  );
}

/* ---------- Styles ---------- */
const css = `
.dsk-app{
  --dsk-bg:#f7f7f9; --dsk-surface:#fff; --dsk-card:#f3f3f6; --dsk-line:#e6e6ec;
  --dsk-sk:#e4e5ea; --dsk-sk-hi:#f4f4f7;
  display:grid; grid-template-columns:260px 1fr; min-height:100vh;
  background:var(--dsk-bg); box-sizing:border-box;
}
.dsk-app *{box-sizing:border-box}
.dsk-app.dsk-no-side{grid-template-columns:1fr}
@media (prefers-color-scheme:dark){
  .dsk-app{--dsk-bg:#0f1014;--dsk-surface:#15161b;--dsk-card:#1a1b21;--dsk-line:#26272f;--dsk-sk:#262830;--dsk-sk-hi:#343640}
}

/* primitive */
.dsk-app .sk{display:block;position:relative;overflow:hidden;border-radius:8px;background:var(--dsk-sk)}
.dsk-app .sk::after{content:"";position:absolute;inset:0;transform:translateX(-100%);
  background:linear-gradient(90deg,transparent,var(--dsk-sk-hi),transparent);
  animation:dsk-shimmer 1.6s ease-in-out infinite}
.dsk-app .sk-circle{border-radius:50%}
.dsk-app .sk-pill{border-radius:999px}
@keyframes dsk-shimmer{to{transform:translateX(100%)}}
@media (prefers-reduced-motion:reduce){.dsk-app .sk::after{animation:none}}

.dsk-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.dsk-stack{display:grid;gap:10px}

/* sidebar */
.dsk-side{background:var(--dsk-surface);border-right:1px solid var(--dsk-line);padding:22px 18px;display:flex;flex-direction:column;gap:10px}
.dsk-brand{display:flex;align-items:center;gap:12px;margin-bottom:22px}
.dsk-navlabel{margin:14px 0 4px 6px}
.dsk-nav{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;border:1px solid var(--dsk-line)}

/* main */
.dsk-main{padding:24px 32px 40px;min-width:0}
.dsk-header{display:flex;justify-content:space-between;align-items:center;gap:16px;padding-bottom:22px;border-bottom:1px solid var(--dsk-line);margin-bottom:28px}
.dsk-hd-right{display:flex;gap:12px;align-items:center}

.dsk-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:20px;margin-bottom:32px}
.dsk-stat{background:var(--dsk-card);border:1px solid var(--dsk-line);border-radius:28px;padding:24px;display:flex;align-items:center;gap:16px}

.dsk-panel{margin-bottom:32px}
.dsk-report{display:grid;grid-template-columns:minmax(240px,1fr) 2.2fr;gap:24px;margin-top:22px;min-height:320px}
.dsk-report-l{display:flex;flex-direction:column;justify-content:space-between;gap:20px}
.dsk-chips{display:flex;gap:8px;flex-wrap:wrap}
.dsk-chart{position:relative;overflow:hidden;min-height:260px;border-radius:20px;background:var(--dsk-card);border:1px solid var(--dsk-line)}
.dsk-chart svg{position:absolute;inset:0;width:100%;height:100%}
.dsk-area{fill:var(--dsk-sk);opacity:.55}
.dsk-line{fill:none;stroke:var(--dsk-sk-hi);stroke-width:3}
.dsk-app .dsk-chart-shimmer{position:absolute;inset:0;width:100%;height:100%;background:transparent;border-radius:0}

.dsk-bottom{display:grid;grid-template-columns:2.4fr 1fr;gap:24px}
.dsk-box{background:var(--dsk-surface);border:1px solid var(--dsk-line);border-radius:28px;padding:24px;min-width:0}
.dsk-box-hd{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:20px}
.dsk-table{overflow-x:auto}
.dsk-row{display:grid;grid-template-columns:.7fr 1.8fr 1.2fr 1fr 2fr;gap:20px;align-items:center;padding:20px 8px;border-top:1px solid var(--dsk-line);min-width:640px}
.dsk-row.dsk-th{border-top:0;padding-top:4px}
.dsk-badges{display:flex;gap:8px}
.dsk-feature{display:flex;flex-direction:column;gap:14px;align-items:center}

/* responsive */
@media (max-width:1100px){
  .dsk-stats{grid-template-columns:repeat(2,1fr)}
  .dsk-bottom,.dsk-report{grid-template-columns:1fr}
}
@media (max-width:760px){
  .dsk-app{grid-template-columns:1fr}
  .dsk-side{display:none}
  .dsk-main{padding:18px 16px 32px}
  .dsk-stats{grid-template-columns:1fr}
  .dsk-app .dsk-hide-sm{display:none}
}
`;