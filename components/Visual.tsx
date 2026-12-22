"use client";
import type { Visual as VisualSpec, TreeNode } from "@/lib/types";
import { formatDecimalDE } from "@/lib/math";
import { formatDE, digitAt, digitValue, linePosition } from "@/lib/math";

const TONES = { a: "#0e7c66", b: "#d9534f", c: "#e8a13a" };
const PLACE_NAMES = ["E", "Z", "H", "T", "ZT", "HT", "M"];

function PlaceVisual({ n, highlightPos, showValues }: { n: number; highlightPos?: number; showValues?: boolean }) {
  const digits = String(n).split("").map(Number);
  const len = digits.length;
  return (
    <div>
      <div className="place-row" role="img" aria-label={formatDE(n)}>
        {digits.map((d, i) => {
          const pos = len - 1 - i;
          const hl = highlightPos === pos;
          return (
            <div key={i} className={`place-cell${hl ? " hl" : ""}`}>
              <span className="place-digit">{d}</span>
              <span className="place-name">{PLACE_NAMES[pos] ?? ""}</span>
            </div>
          );
        })}
      </div>
      {showValues && (
        <p className="visual-eq">
          {formatDE(n)} ={" "}
          {digits
            .map((_, i) => digitValue(n, len - 1 - i))
            .map((v) => formatDE(v))
            .join(" + ")}
        </p>
      )}
      {highlightPos !== undefined && (
        <p className="visual-eq">
          {digitAt(n, highlightPos)} · {formatDE(10 ** highlightPos)} = {formatDE(digitValue(n, highlightPos))}
        </p>
      )}
    </div>
  );
}

export function NumberLineSvg({
  min, max, step, markers, height = 92,
}: {
  min: number; max: number; step: number;
  markers: { v: number; label?: string; tone?: "a" | "b" | "c" }[];
  height?: number;
}) {
  const W = 720, pad = 36, y = height / 2 + 6;
  const x = (v: number) => pad + linePosition(v, min, max) * (W - 2 * pad);
  const ticks: number[] = [];
  for (let v = min; v <= max + 1e-9; v += step) ticks.push(Math.round(v * 1000) / 1000);
  const labelEvery = ticks.length > 25 ? 5 : ticks.length > 13 ? 2 : 1;
  return (
    <svg viewBox={`0 0 ${W} ${height}`} className="numberline" role="img"
      aria-label={`Zahlengerade von ${formatDE(min)} bis ${formatDE(max)}`}>
      <line x1={pad - 14} y1={y} x2={W - pad + 14} y2={y} stroke="#22304a" strokeWidth={2.5} />
      <path d={`M ${W - pad + 14} ${y} l -10 -5 v 10 z`} fill="#22304a" />
      {ticks.map((v, i) => (
        <g key={v}>
          <line x1={x(v)} y1={y - (v === 0 ? 11 : 7)} x2={x(v)} y2={y + (v === 0 ? 11 : 7)}
            stroke="#22304a" strokeWidth={v === 0 ? 3 : 1.6} />
          {i % labelEvery === 0 && (
            <text x={x(v)} y={y + 30} textAnchor="middle" fontSize={15}
              fontWeight={v === 0 ? 700 : 400} fill="#22304a">{formatDE(v)}</text>
          )}
        </g>
      ))}
      {markers.map((m, i) => (
        <g key={i}>
          <circle cx={x(m.v)} cy={y} r={11} fill={TONES[m.tone ?? "a"]} stroke="#fff" strokeWidth={2.5} />
          <text x={x(m.v)} y={y - 20} textAnchor="middle" fontSize={18} fontWeight={700}
            fill={TONES[m.tone ?? "a"]}>{m.label ?? formatDE(m.v)}</text>
        </g>
      ))}
    </svg>
  );
}

function RoundVisual({ n, place }: { n: number; place: number }) {
  const lo = Math.floor(n / place) * place;
  const hi = lo + place;
  return (
    <div>
      <NumberLineSvg min={lo} max={hi} step={place / 10}
        markers={[{ v: n, tone: "b", label: formatDE(n) }]} />
      <p className="visual-eq">
        {formatDE(lo)} &nbsp;·&nbsp; {formatDE(n)} &nbsp;·&nbsp; {formatDE(hi)}
        {"  →  "}
        {formatDE(n)} ≈ {formatDE(Math.round(n / place) * place)}
      </p>
    </div>
  );
}

function BetragVisual({ values }: { values: number[] }) {
  const max = Math.max(...values.map(Math.abs), 5);
  const bound = Math.ceil(max / 5) * 5;
  const W = 720, pad = 36, y = 70;
  const x = (v: number) => pad + linePosition(v, -bound, bound) * (W - 2 * pad);
  return (
    <svg viewBox={`0 0 ${W} 130`} className="numberline" role="img" aria-label="Betrag als Abstand zur Null">
      {values.map((v, i) => (
        <g key={v}>
          <line x1={x(Math.min(0, v))} y1={y - 26 - i * 0} x2={x(Math.max(0, v))} y2={y - 26}
            stroke={TONES[i === 0 ? "b" : "a"]} strokeWidth={5} strokeLinecap="round" opacity={0.55} />
          <text x={(x(0) + x(v)) / 2} y={y - 36} textAnchor="middle" fontSize={16} fontWeight={700}
            fill={TONES[i === 0 ? "b" : "a"]}>|{formatDE(v)}| = {formatDE(Math.abs(v))}</text>
        </g>
      ))}
      <line x1={pad - 14} y1={y} x2={W - pad + 14} y2={y} stroke="#22304a" strokeWidth={2.5} />
      <path d={`M ${W - pad + 14} ${y} l -10 -5 v 10 z`} fill="#22304a" />
      {Array.from({ length: 2 * bound + 1 }, (_, i) => i - bound).map((v) => (
        <g key={v}>
          <line x1={x(v)} y1={y - 7} x2={x(v)} y2={y + 7} stroke="#22304a" strokeWidth={v === 0 ? 3 : 1.4} />
          {(v % 5 === 0 || values.includes(v)) && (
            <text x={x(v)} y={y + 30} textAnchor="middle" fontSize={15}
              fontWeight={values.includes(v) || v === 0 ? 700 : 400} fill="#22304a">{v}</text>
          )}
        </g>
      ))}
      {values.map((v, i) => (
        <circle key={v} cx={x(v)} cy={y} r={10} fill={TONES[i === 0 ? "b" : "a"]} stroke="#fff" strokeWidth={2.5} />
      ))}
    </svg>
  );
}

// ---------- fase 2 ----------
function ColumnVisual({ a, b, op, result, note }: Extract<VisualSpec, { kind: "column" }>) {
  const fa = formatDecimalDE(a), fb = formatDecimalDE(b);
  const w = Math.max(fa.length, fb.length) + 2;
  return (
    <div className="column-visual" role="img" aria-label={`${fa} ${op} ${fb}`}>
      <pre>{fa.padStart(w)}\n{op + " " + fb.padStart(w - 2)}\n{"─".repeat(w)}
        {result !== undefined ? "\n" + formatDecimalDE(result).padStart(w) : ""}</pre>
      {note && <p className="visual-eq">{note}</p>}
    </div>
  );
}

function AccountVisual({ balance, change, min = -100, max = 100 }: Extract<VisualSpec, { kind: "account" }>) {
  const markers: { v: number; tone: "a" | "b" | "c"; label: string }[] = [{ v: balance, tone: balance < 0 ? "b" as const : "a" as const, label: `${formatDecimalDE(balance)} €` }];
  if (change !== undefined) markers.push({ v: balance - change, tone: "c" as const, label: `${formatDecimalDE(balance - change)} €` });
  return (
    <div>
      <NumberLineSvg min={min} max={max} step={(max - min) / 10} markers={markers} />
      <p className="visual-eq">
        {balance < 0 ? "Schulden" : "Guthaben"}: {formatDecimalDE(balance)} €
        {change !== undefined && `  (${change >= 0 ? "+" : ""}${formatDecimalDE(change)} €)`}
      </p>
    </div>
  );
}

function CoordVisual({ points, segments, circle, tangent, max = 6 }: Extract<VisualSpec, { kind: "coord" }>) {
  const W = 520, H = 420, pad = 44;
  const x = (v: number) => pad + (v / max) * (W - 2 * pad);
  const y = (v: number) => H - pad - (v / max) * (H - 2 * pad);
  const grid = Array.from({ length: max + 1 }, (_, i) => i);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="numberline" role="img" aria-label="Koordinatensystem">
      {grid.map((i) => (
        <g key={i}>
          <line x1={x(i)} y1={y(0)} x2={x(i)} y2={y(max)} stroke="#e4dcc9" />
          <line x1={x(0)} y1={y(i)} x2={x(max)} y2={y(i)} stroke="#e4dcc9" />
          <text x={x(i)} y={y(0) + 22} textAnchor="middle" fontSize={14} fill="#5b6a82">{i}</text>
          <text x={x(0) - 14} y={y(i) + 5} textAnchor="middle" fontSize={14} fill="#5b6a82">{i}</text>
        </g>
      ))}
      <line x1={x(0)} y1={y(0)} x2={x(max) + 16} y2={y(0)} stroke="#22304a" strokeWidth={2.5} />
      <line x1={x(0)} y1={y(0)} x2={x(0)} y2={y(max) - 16} stroke="#22304a" strokeWidth={2.5} />
      <text x={x(max) + 4} y={y(0) - 8} fontSize={16} fontWeight={700} fill="#22304a">x</text>
      <text x={x(0) + 10} y={y(max) - 8} fontSize={16} fontWeight={700} fill="#22304a">y</text>
      {circle && <circle cx={x(circle.x)} cy={y(circle.y)} r={(circle.r / max) * (W - 2 * pad)} fill="none" stroke="#0e7c66" strokeWidth={2.5} />}
      {circle && tangent && (() => {
        const dx = tangent.x - circle.x, dy = tangent.y - circle.y;
        const len = Math.hypot(dx, dy) || 1;
        const px = -dy / len, py = dx / len, L = max * 0.45;
        return <line x1={x(tangent.x - px * L)} y1={y(tangent.y - py * L)} x2={x(tangent.x + px * L)} y2={y(tangent.y + py * L)} stroke="#d9534f" strokeWidth={2.5} />;
      })()}
      {(segments ?? []).map(([i, j], k) => (
        <line key={k} x1={x(points[i].x)} y1={y(points[i].y)} x2={x(points[j].x)} y2={y(points[j].y)} stroke="#22304a" strokeWidth={2.5} />
      ))}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={x(p.x)} cy={y(p.y)} r={8} fill={TONES[p.tone ?? "a"]} stroke="#fff" strokeWidth={2} />
          <text x={x(p.x) + 13} y={y(p.y) - 10} fontSize={16} fontWeight={700} fill="#22304a">
            {p.label ?? ""} ({p.x}|{p.y})
          </text>
        </g>
      ))}
    </svg>
  );
}

function AngleVisual({ deg, label }: Extract<VisualSpec, { kind: "angle" }>) {
  const cx = 180, cy = 210, r = 150;
  const rad = (deg * Math.PI) / 180;
  const ex = cx + r * Math.cos(rad), ey = cy - r * Math.sin(rad);
  const large = deg > 180 ? 1 : 0;
  const arcR = 62;
  const ax = cx + arcR * Math.cos(rad), ay = cy - arcR * Math.sin(rad);
  return (
    <svg viewBox="0 0 520 260" className="numberline" role="img" aria-label={`Winkel ${deg} Grad`}>
      <line x1={cx} y1={cy} x2={cx + r + 40} y2={cy} stroke="#22304a" strokeWidth={3} />
      <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="#0e7c66" strokeWidth={3} />
      <path d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${large} 0 ${ax} ${ay}`} fill="none" stroke="#e8a13a" strokeWidth={3} />
      <circle cx={cx} cy={cy} r={6} fill="#22304a" />
      <text x={cx + 86} y={cy - 16} fontSize={22} fontWeight={800} fill="#22304a">{label ?? `${deg}°`}</text>
    </svg>
  );
}

function ShapeVisual({ points, labels, angleLabels, diagonals, sideLabels }: Extract<VisualSpec, { kind: "shape" }>) {
  const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const W = 560, H = 340, pad = 56;
  const sx = (W - 2 * pad) / Math.max(1, maxX - minX), sy = (H - 2 * pad) / Math.max(1, maxY - minY);
  const s = Math.min(sx, sy);
  const X = (v: number) => pad + (v - minX) * s + (W - 2 * pad - (maxX - minX) * s) / 2;
  const Y = (v: number) => H - pad - (v - minY) * s - (H - 2 * pad - (maxY - minY) * s) / 2;
  const poly = points.map((p) => `${X(p[0])},${Y(p[1])}`).join(" ");
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="numberline" role="img" aria-label="Geometrische Figur">
      <polygon points={poly} fill="#e7f3ee" stroke="#0e7c66" strokeWidth={3} strokeLinejoin="round" />
      {diagonals && points.length === 4 && (
        <>
          <line x1={X(points[0][0])} y1={Y(points[0][1])} x2={X(points[2][0])} y2={Y(points[2][1])} stroke="#e8a13a" strokeWidth={2} strokeDasharray="6 5" />
          <line x1={X(points[1][0])} y1={Y(points[1][1])} x2={X(points[3][0])} y2={Y(points[3][1])} stroke="#e8a13a" strokeWidth={2} strokeDasharray="6 5" />
        </>
      )}
      {points.map((p, i) => (
        <g key={i}>
          <circle cx={X(p[0])} cy={Y(p[1])} r={6} fill="#22304a" />
          {labels?.[i] && <text x={X(p[0]) + 12} y={Y(p[1]) - 10} fontSize={18} fontWeight={800} fill="#22304a">{labels[i]}</text>}
          {angleLabels?.[i] && <text x={X(p[0]) + 16} y={Y(p[1]) + 22} fontSize={15} fontWeight={700} fill="#9a6a12">{angleLabels[i]}</text>}
        </g>
      ))}
      {(sideLabels ?? []).map((lab, i) => {
        const p = points[i], q = points[(i + 1) % points.length];
        return lab ? <text key={i} x={(X(p[0]) + X(q[0])) / 2} y={(Y(p[1]) + Y(q[1])) / 2 - 8} textAnchor="middle" fontSize={15} fontWeight={700} fill="#0a5f4f">{lab}</text> : null;
      })}
    </svg>
  );
}

function TreeVisual({ root }: { root: TreeNode }) {
  const render = (node: TreeNode, depth: number): React.ReactNode => (
    <div className="tree-node" key={node.label + depth}>
      <span className={`tree-chip${!node.children ? " leaf" : ""}`}>{node.label}</span>
      {node.children && <div className="tree-children">{node.children.map((c) => render(c, depth + 1))}</div>}
    </div>
  );
  return <div className="tree-visual" role="img" aria-label={`Baumdiagramm ${root.label}`}>{render(root, 0)}</div>;
}

function TermVisual({ expr, highlight, note }: Extract<VisualSpec, { kind: "term" }>) {
  let body: React.ReactNode = expr;
  if (highlight && expr.includes(highlight)) {
    const [before, after] = expr.split(highlight);
    body = <>{before}<mark className="term-hl">{highlight}</mark>{after}</>;
  }
  return (
    <div>
      <p className="term-expr">{body}</p>
      {note && <p className="visual-eq">{note}</p>}
    </div>
  );
}

function BarsVisual({ items, unit }: Extract<VisualSpec, { kind: "bars" }>) {
  const max = Math.max(...items.map((i) => Math.abs(i.value)), 1);
  return (
    <div className="bars-visual" role="img" aria-label={items.map((i) => `${i.label} ${i.value}`).join(", ")}>
      {items.map((i) => (
        <div className="bar-row" key={i.label}>
          <span className="bar-label">{i.label}</span>
          <div className="bar-track">
            <div className="bar-fill" style={{ width: `${(Math.abs(i.value) / max) * 100}%`, background: TONES[i.tone ?? "a"] }} />
          </div>
          <b>{formatDecimalDE(i.value)}{unit ? ` ${unit}` : ""}</b>
        </div>
      ))}
    </div>
  );
}

function TableVisual({ rows, highlightRow }: Extract<VisualSpec, { kind: "table" }>) {
  return (
    <table className="visual-table">
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className={i === highlightRow ? "hl" : i === 0 ? "head" : ""}>
            {row.map((cell, j) => <td key={j}>{cell}</td>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function RectVisual({ w, h, unit = "cm", splitX, splitY, cutW, cutH, showArea, showPerimeter }: Extract<VisualSpec, { kind: "rect" }>) {
  const W = 560, H = 320, pad = 60;
  const s = Math.min((W - 2 * pad) / w, (H - 2 * pad) / h);
  const rw = w * s, rh = h * s, x0 = (W - rw) / 2, y0 = (H - rh) / 2;
  const area = cutW && cutH ? w * h - cutW * cutH : w * h;
  return (
    <div>
      <svg viewBox={`0 0 ${W} ${H}`} className="numberline" role="img" aria-label={`Rechteck ${w} mal ${h} ${unit}`}>
        <rect x={x0} y={y0} width={rw} height={rh} fill="#e7f3ee" stroke="#0e7c66" strokeWidth={3} />
        {splitX !== undefined && <line x1={x0 + splitX * s} y1={y0} x2={x0 + splitX * s} y2={y0 + rh} stroke="#e8a13a" strokeWidth={3} strokeDasharray="7 5" />}
        {splitY !== undefined && <line x1={x0} y1={y0 + rh - splitY * s} x2={x0 + rw} y2={y0 + rh - splitY * s} stroke="#e8a13a" strokeWidth={3} strokeDasharray="7 5" />}
        {cutW && cutH && <rect x={x0 + rw - cutW * s} y={y0} width={cutW * s} height={cutH * s} fill="#fdf8ef" stroke="#d9534f" strokeWidth={2.5} strokeDasharray="6 4" />}
        <text x={x0 + rw / 2} y={y0 + rh + 30} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">{formatDecimalDE(w)} {unit}</text>
        <text x={x0 - 14} y={y0 + rh / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a" transform={`rotate(-90 ${x0 - 14} ${y0 + rh / 2})`}>{formatDecimalDE(h)} {unit}</text>
      </svg>
      {(showArea || showPerimeter) && (
        <p className="visual-eq">
          {showArea && <>A = {formatDecimalDE(area)} {unit}²</>}
          {showArea && showPerimeter && "  ·  "}
          {showPerimeter && <>U = {formatDecimalDE(2 * (w + h))} {unit}</>}
        </p>
      )}
    </div>
  );
}

function GridVisual({ w, h, filled, label }: Extract<VisualSpec, { kind: "grid" }>) {
  const cell = Math.min(44, 480 / w);
  const set = new Set((filled ?? []).map(([x, y]) => `${x},${y}`));
  return (
    <div>
      <div className="grid-visual" role="img" aria-label={label ?? `${w} mal ${h} Kästchen`}
        style={{ gridTemplateColumns: `repeat(${w}, ${cell}px)` }}>
        {Array.from({ length: w * h }, (_, i) => {
          const x = i % w, y = Math.floor(i / w);
          return <span key={i} className={`grid-cell${set.has(`${x},${y}`) ? " filled" : ""}`} style={{ height: cell }} />;
        })}
      </div>
      {label && <p className="visual-eq">{label}</p>}
    </div>
  );
}

function CuboidVisual({ a, b, c, mode, highlightFace }: Extract<VisualSpec, { kind: "cuboid" }>) {
  if (mode === "net") {
    // Kreuz-Netz: Mitte a×b, oben/unten a×c, links/rechts c×b, ganz oben a×b
    const s = 34;
    const faces = [
      { x: c, y: 0, w: a, h: b, label: `${a}·${b}` },
      { x: c, y: b, w: a, h: c, label: `${a}·${c}` },
      { x: 0, y: b + c, w: c, h: b, label: `${c}·${b}` },
      { x: c, y: b + c, w: a, h: b, label: `${a}·${b}` },
      { x: c + a, y: b + c, w: c, h: b, label: `${c}·${b}` },
      { x: c, y: b + c + b, w: a, h: c, label: `${a}·${c}` },
    ];
    const W = (a + 2 * c) * s + 20, H = (2 * b + 2 * c) * s + 20;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="numberline cuboid-net" role="img" aria-label="Netz eines Quaders">
        {faces.map((f, i) => (
          <g key={i}>
            <rect x={10 + f.x * s} y={10 + f.y * s} width={f.w * s} height={f.h * s}
              fill={i === highlightFace ? "#fdeecb" : "#e7f3ee"} stroke="#0e7c66" strokeWidth={2.5} />
            <text x={10 + (f.x + f.w / 2) * s} y={10 + (f.y + f.h / 2) * s + 6} textAnchor="middle" fontSize={16} fontWeight={700} fill="#22304a">{f.label}</text>
          </g>
        ))}
      </svg>
    );
  }
  const s = 36, dx = c * s * 0.55, dy = -c * s * 0.4;
  const x0 = 90, y0 = 70 + b * s;
  const A = [x0, y0], B = [x0 + a * s, y0], C = [x0 + a * s, y0 - b * s], D = [x0, y0 - b * s];
  const A2 = [A[0] + dx, A[1] + dy], B2 = [B[0] + dx, B[1] + dy], C2 = [C[0] + dx, C[1] + dy], D2 = [D[0] + dx, D[1] + dy];
  const poly = (pts: number[][]) => pts.map((p) => p.join(",")).join(" ");
  return (
    <svg viewBox="0 0 560 340" className="numberline" role="img" aria-label={`Quader ${a} mal ${b} mal ${c}`}>
      <polygon points={poly([D, C, C2, D2])} fill="#cfe8dd" stroke="#0e7c66" strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={poly([B, C, C2, B2])} fill="#fdeecb" stroke="#0e7c66" strokeWidth={2.5} strokeLinejoin="round" />
      <polygon points={poly([A, B, C, D])} fill="#e7f3ee" stroke="#0e7c66" strokeWidth={2.5} strokeLinejoin="round" />
      <line x1={A[0]} y1={A[1]} x2={A2[0]} y2={A2[1]} stroke="#0e7c66" strokeWidth={2} strokeDasharray="5 4" />
      <text x={(A[0] + B[0]) / 2} y={A[1] + 28} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">a = {a}</text>
      <text x={A[0] - 16} y={(A[1] + D[1]) / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">b = {b}</text>
      <text x={(B[0] + B2[0]) / 2 + 14} y={(B[1] + B2[1]) / 2 + 24} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">c = {c}</text>
    </svg>
  );
}

function LadderVisual({ steps, highlight }: Extract<VisualSpec, { kind: "ladder" }>) {
  return (
    <div className="ladder-visual" role="img" aria-label={steps.map((s) => s.label).join(", ")}>
      {steps.map((s, i) => (
        <span key={i} className="ladder-step-wrap">
          {i > 0 && <span className="ladder-factor">{steps[i - 1].factor ?? ""} →</span>}
          <span className={`ladder-step${i === highlight ? " hl" : ""}`}>{s.label}</span>
        </span>
      ))}
    </div>
  );
}

function ClockVisual({ minutes, label }: Extract<VisualSpec, { kind: "clock" }>) {
  const cx = 160, cy = 150, r = 120;
  const minA = ((minutes % 60) / 60) * 2 * Math.PI - Math.PI / 2;
  const hourA = (((minutes / 60) % 12) / 12) * 2 * Math.PI - Math.PI / 2;
  const h = Math.floor(minutes / 60), m = minutes % 60;
  return (
    <div>
      <svg viewBox="0 0 320 300" className="numberline clock-visual" role="img" aria-label={`${h} Stunden ${m} Minuten`}>
        <circle cx={cx} cy={cy} r={r} fill="#fff" stroke="#22304a" strokeWidth={3} />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * 2 * Math.PI - Math.PI / 2;
          return <text key={i} x={cx + (r - 20) * Math.cos(a)} y={cy + (r - 20) * Math.sin(a) + 6} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">{i === 0 ? 12 : i}</text>;
        })}
        <line x1={cx} y1={cy} x2={cx + 62 * Math.cos(hourA)} y2={cy + 62 * Math.sin(hourA)} stroke="#22304a" strokeWidth={7} strokeLinecap="round" />
        <line x1={cx} y1={cy} x2={cx + 92 * Math.cos(minA)} y2={cy + 92 * Math.sin(minA)} stroke="#0e7c66" strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill="#22304a" />
      </svg>
      <p className="visual-eq">{label ?? `${h} h ${String(m).padStart(2, "0")} min = ${minutes} min`}</p>
    </div>
  );
}

function PowerVisual({ base, exp, expand }: Extract<VisualSpec, { kind: "power" }>) {
  const value = base ** exp;
  return (
    <div>
      <p className="term-expr">{base}<sup>{exp}</sup>{expand && <> = {Array.from({ length: exp }, () => base).join(" · ")}</>} = {formatDecimalDE(value)}</p>
      {expand && <p className="visual-eq">nicht {base} · {exp} = {base * exp}!</p>}
    </div>
  );
}

function FractionVisual({ num, den, shape = "bar", label }: Extract<VisualSpec, { kind: "fraction" }>) {
  const wholes = Math.max(1, Math.ceil(Math.abs(num) / den));
  const filled = Math.abs(num);
  if (shape === "circle") {
    const cx = 110, cy = 110, r = 92;
    const slices = [];
    for (let w = 0; w < wholes; w++) {
      for (let i = 0; i < den; i++) {
        const a0 = (i / den) * 2 * Math.PI - Math.PI / 2;
        const a1 = ((i + 1) / den) * 2 * Math.PI - Math.PI / 2;
        const x = cx + w * 230;
        slices.push(
          <path key={`${w}-${i}`}
            d={`M ${x} ${cy} L ${x + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 0 1 ${x + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`}
            fill={w * den + i < filled ? "#0e7c66" : "#fdf8ef"} stroke="#22304a" strokeWidth={2} />
        );
      }
    }
    return (
      <div>
        <svg viewBox={`0 0 ${220 * wholes} 220`} className="numberline" role="img" aria-label={`${num}/${den}`}>{slices}</svg>
        <p className="visual-eq">{label ?? `${String(num).replace("-", "−")}/${den}`}</p>
      </div>
    );
  }
  return (
    <div>
      {Array.from({ length: wholes }, (_, w) => (
        <div key={w} style={{ display: "flex", gap: 3, marginBottom: 6 }} role="img" aria-label={`${num}/${den}`}>
          {Array.from({ length: den }, (_, i) => (
            <span key={i} style={{
              flex: 1, height: 44, borderRadius: 6, border: "2px solid #22304a",
              background: w * den + i < filled ? "#0e7c66" : "#fdf8ef",
            }} />
          ))}
        </div>
      ))}
      <p className="visual-eq">{label ?? `${String(num).replace("-", "−")}/${den}`}</p>
    </div>
  );
}

function PercentVisual({ value, label }: Extract<VisualSpec, { kind: "percent" }>) {
  const pct = Math.min(100, Math.max(0, value));
  return (
    <div>
      <div style={{ height: 40, border: "2.5px solid #22304a", borderRadius: 10, overflow: "hidden", background: "#fdf8ef" }}
        role="img" aria-label={`${value} %`}>
        <div style={{ width: `${pct}%`, height: "100%", background: "#0e7c66", transition: "width .3s" }} />
      </div>
      <p className="visual-eq">{label ?? `${formatDecimalDE(value)} % von 100 %`}</p>
    </div>
  );
}

function VolumeVisual({ a, b, c, filledLayers, unit = "cm" }: Extract<VisualSpec, { kind: "volume" }>) {
  const layers = filledLayers ?? c;
  return (
    <div>
      <div style={{ display: "grid", gap: 8, justifyItems: "center" }} role="img"
        aria-label={`Quader ${a} mal ${b} mal ${c}`}>
        {Array.from({ length: c }, (_, layer) => (
          <div key={layer} style={{
            display: "grid", gap: 3,
            gridTemplateColumns: `repeat(${a}, 34px)`,
            opacity: layer < layers ? 1 : 0.25,
          }}>
            {Array.from({ length: a * b }, (_, i) => (
              <span key={i} style={{
                width: 34, height: 34, borderRadius: 5, border: "2px solid #22304a",
                background: layer < layers ? "#7fc8b5" : "#fdf8ef",
              }} />
            ))}
          </div>
        ))}
      </div>
      <p className="visual-eq">
        {a} · {b} = {a * b} Würfel pro Schicht · {layers} von {c} Schichten
        {layers === c ? ` = ${a * b * c} ${unit}³` : ""}
      </p>
    </div>
  );
}

export default function Visual({ visual }: { visual: VisualSpec }) {
  switch (visual.kind) {
    case "place": return <PlaceVisual {...visual} />;
    case "line": return <NumberLineSvg {...visual} />;
    case "round": return <RoundVisual {...visual} />;
    case "betrag": return <BetragVisual {...visual} />;
    case "column": return <ColumnVisual {...visual} />;
    case "account": return <AccountVisual {...visual} />;
    case "coord": return <CoordVisual {...visual} />;
    case "angle": return <AngleVisual {...visual} />;
    case "shape": return <ShapeVisual {...visual} />;
    case "tree": return <TreeVisual root={visual.root} />;
    case "term": return <TermVisual {...visual} />;
    case "bars": return <BarsVisual {...visual} />;
    case "table": return <TableVisual {...visual} />;
    case "rect": return <RectVisual {...visual} />;
    case "grid": return <GridVisual {...visual} />;
    case "cuboid": return <CuboidVisual {...visual} />;
    case "ladder": return <LadderVisual {...visual} />;
    case "clock": return <ClockVisual {...visual} />;
    case "power": return <PowerVisual {...visual} />;
    case "fraction": return <FractionVisual {...visual} />;
    case "percent": return <PercentVisual {...visual} />;
    case "volume": return <VolumeVisual {...visual} />;
  }
}
