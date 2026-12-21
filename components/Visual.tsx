"use client";
import type { Visual as VisualSpec } from "@/lib/content";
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

export default function Visual({ visual }: { visual: VisualSpec }) {
  switch (visual.kind) {
    case "place": return <PlaceVisual {...visual} />;
    case "line": return <NumberLineSvg {...visual} />;
    case "round": return <RoundVisual {...visual} />;
    case "betrag": return <BetragVisual {...visual} />;
  }
}
