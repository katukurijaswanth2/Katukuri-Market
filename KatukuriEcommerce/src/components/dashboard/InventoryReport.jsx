import React, { useMemo, useState } from "react";

const RANGES = [
  { id: "5", label: "5", size: 5 },
  { id: "10", label: "10", size: 10 },
  { id: "20", label: "20", size: 20 },
  { id: "all", label: "All", size: Infinity },
];

const W = 600;
const H = 220;
const PAD = 20;

// Smooth curve through points (Catmull-Rom -> Bezier)
function smoothPath(pts) {
  if (pts.length === 0) return "";
  if (pts.length === 1) return `M${pts[0].x},${pts[0].y}`;

  let d = `M${pts[0].x},${pts[0].y}`;

  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;

    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;

    d += ` C${c1x},${c1y} ${c2x},${c2y} ${p2.x},${p2.y}`;
  }

  return d;
}

function InventoryReport({ products }) {
  const [range, setRange] = useState("10");
  const [hover, setHover] = useState(null);

  const totalValue = useMemo(
    () => products.reduce((sum, p) => sum + (Number(p.price) || 0), 0),
    [products]
  );

  const averagePrice = products.length ? totalValue / products.length : 0;

  // Latest N products, oldest -> newest
  const series = useMemo(() => {
    const size = RANGES.find((r) => r.id === range).size;
    const sorted = [...products].sort(
      (a, b) => (a.productId ?? a.id ?? 0) - (b.productId ?? b.id ?? 0)
    );
    return sorted.slice(-Math.min(size, sorted.length));
  }, [products, range]);

  const { points, linePath, areaPath } = useMemo(() => {
    const max = Math.max(...series.map((p) => Number(p.price) || 0), 1);
    const step = series.length > 1 ? (W - PAD * 2) / (series.length - 1) : 0;

    const pts = series.map((p, i) => ({
      x: series.length > 1 ? PAD + i * step : W / 2,
      y: H - PAD - ((Number(p.price) || 0) / max) * (H - PAD * 2),
      product: p,
    }));

    const line = smoothPath(pts);
    const area = pts.length
      ? `${line} L${pts[pts.length - 1].x},${H} L${pts[0].x},${H} Z`
      : "";

    return { points: pts, linePath: line, areaPath: area };
  }, [series]);

  const handleMove = (e) => {
    if (!points.length) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * W;

    let nearest = 0;
    let best = Infinity;
    points.forEach((p, i) => {
      const dist = Math.abs(p.x - x);
      if (dist < best) {
        best = dist;
        nearest = i;
      }
    });
    setHover(nearest);
  };

  const active = hover !== null ? points[hover] : null;

  return (
    <section className="report">
      <div className="report-head">
        <div>
          <h2>Your inventory report</h2>
          <p>Look at your catalog value</p>
        </div>
      </div>

      <div className="report-body">
        <div className="report-figure">
          <div className="big-number">
            ₹{totalValue.toLocaleString("en-IN", { maximumFractionDigits: 2 })}
          </div>

          <span className="stat-chip up">
            <i className="fa-solid fa-circle-arrow-up"></i>
            ₹{averagePrice.toLocaleString("en-IN", { maximumFractionDigits: 0 })} avg per product
          </span>

          <div className="range-tabs">
            {RANGES.map((r) => (
              <button
                key={r.id}
                className={range === r.id ? "active" : ""}
                onClick={() => {
                  setRange(r.id);
                  setHover(null);
                }}
              >
                {r.id === "all" ? "All" : `Last ${r.label}`}
              </button>
            ))}
          </div>
        </div>

        <div className="chart-box">
          {points.length === 0 ? (
            <div className="chart-empty">Add products to see the price trend.</div>
          ) : (
            <div
              className="chart-area"
              onMouseMove={handleMove}
              onMouseLeave={() => setHover(null)}
            >
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
                <defs>
                  <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5b9bd5" stopOpacity="0.22" />
                    <stop offset="100%" stopColor="#5b9bd5" stopOpacity="0" />
                  </linearGradient>
                </defs>

                {points.map((p, i) => (
                  <line
                    key={i}
                    x1={p.x}
                    x2={p.x}
                    y1="0"
                    y2={H}
                    className="grid-line"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}

                <path d={areaPath} fill="url(#areaFill)" />
                <path
                  d={linePath}
                  className="chart-line"
                  vectorEffect="non-scaling-stroke"
                />
              </svg>

              {active && (
                <>
                  <span
                    className="chart-dot"
                    style={{
                      left: `${(active.x / W) * 100}%`,
                      top: `${(active.y / H) * 100}%`,
                    }}
                  />
                  <div
                    className="chart-tooltip"
                    style={{
                      left: `${(active.x / W) * 100}%`,
                      top: `${(active.y / H) * 100}%`,
                    }}
                  >
                    <strong>{active.product.productName}</strong>
                    <span>
                      <i className="blue-bar"></i>
                      ₹{Number(active.product.price).toLocaleString("en-IN")}
                    </span>
                    <span className="muted">{active.product.brand || "No brand"}</span>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default InventoryReport;