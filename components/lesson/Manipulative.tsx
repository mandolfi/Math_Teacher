"use client";
// Fase 4: manipolazione generica parametrizzata per lezione.
// Lo studente muove slider/stepper con numeri veri; il risultato è calcolato
// da evaluateManip (funzione pura testata) e l'obiettivo è verificato live.
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import {
  evaluateManip, formatNum, lessonUi, type Manip,
} from "@/lib/lesson-interactions";
import styles from "./lesson.module.css";

function clampStep(v: number, min: number, max: number, step: number): number {
  const snapped = Math.round((v - min) / step) * step + min;
  const clamped = Math.min(max, Math.max(min, snapped));
  // Evita residui tipo 0.30000000000000004 con step decimali.
  return Math.round(clamped * 1e6) / 1e6;
}

function LineVisual({ manip, value, reached, lang }: {
  manip: Manip; value: number; reached: boolean; lang: Lang;
}) {
  const c = manip.controls[0];
  const pct = (v: number) => ((v - c.min) / (c.max - c.min)) * 100;
  const ticks: number[] = [];
  const tickStep = manip.kind === "abs" ? 1 : c.step;
  for (let v = c.min; v <= c.max + 1e-9; v += tickStep) ticks.push(Math.round(v * 1e6) / 1e6);
  const labelEvery = ticks.length > 13 ? Math.ceil(ticks.length / 7) : 1;
  return (
    <div className={styles.lineTrack} aria-hidden="true">
      <div className={styles.lineBar} />
      {ticks.map((v, i) => (
        <span key={v}>
          <span className={styles.lineTick} style={{ left: `${pct(v)}%` }} />
          {i % labelEvery === 0 && (
            <span className={styles.lineTickLabel} style={{ left: `${pct(v)}%` }}>
              {formatNum(v, lang)}
            </span>
          )}
        </span>
      ))}
      <span
        className={`${styles.lineMarker}${reached ? ` ${styles.lineMarkerReached}` : ""}`}
        style={{ left: `${pct(value)}%` }}
      >
        {formatNum(value, lang)}
      </span>
    </div>
  );
}

function AngleVisual({ deg, reached }: { deg: number; reached: boolean }) {
  const rad = (deg * Math.PI) / 180;
  const cx = 30, cy = 130, len = 150;
  const x2 = cx + len * Math.cos(rad), y2 = cy - len * Math.sin(rad);
  const arcR = 55;
  const ax = cx + arcR * Math.cos(rad), ay = cy - arcR * Math.sin(rad);
  const large = deg > 180 ? 1 : 0;
  return (
    <svg className={styles.angleSvg} viewBox="0 0 220 150" role="img" aria-label={`${deg}°`}>
      <path
        d={`M ${cx + arcR} ${cy} A ${arcR} ${arcR} 0 ${large} 0 ${ax} ${ay}`}
        fill="none" stroke={reached ? "#0e7c66" : "#e8a13a"} strokeWidth="4"
      />
      <line x1={cx} y1={cy} x2={cx + len} y2={cy} stroke="#22304a" strokeWidth="5" strokeLinecap="round" />
      <line x1={cx} y1={cy} x2={x2} y2={y2} stroke={reached ? "#0e7c66" : "#d9534f"} strokeWidth="5" strokeLinecap="round" />
      <circle cx={cx} cy={cy} r="6" fill="#22304a" />
      <text x={cx + 66} y={cy - 14} fontSize="19" fontWeight="800" fill="#22304a">{deg}°</text>
    </svg>
  );
}

function TileVisual({ a, b, reached }: { a: number; b: number; reached: boolean }) {
  if (a > 12 || b > 12 || a < 1 || b < 1) return null;
  return (
    <div
      className={styles.tileGrid}
      style={{ gridTemplateColumns: `repeat(${a}, 1fr)` }}
      aria-hidden="true"
    >
      {Array.from({ length: a * b }, (_, i) => (
        <span key={i} className={`${styles.tile}${reached ? ` ${styles.tileReached}` : ""}`} />
      ))}
    </div>
  );
}

function CoordVisual({ manip, x, y, reached }: {
  manip: Manip; x: number; y: number; reached: boolean;
}) {
  const maxX = manip.controls[0].max, maxY = manip.controls[1].max;
  const grid = (n: number) =>
    `repeating-linear-gradient(to right, #e4dcc9 0 2px, transparent 2px calc(100% / ${n}))`;
  const gridY = (n: number) =>
    `repeating-linear-gradient(to top, #e4dcc9 0 2px, transparent 2px calc(100% / ${n}))`;
  return (
    <div
      className={styles.coordGrid}
      style={{ backgroundImage: `${grid(maxX)}, ${gridY(maxY)}`, borderLeft: "3px solid #22304a", borderBottom: "3px solid #22304a" }}
      aria-hidden="true"
    >
      <span
        className={styles.coordTarget}
        style={{ left: `${(manip.target / maxX) * 100}%`, bottom: `${((manip.target2 ?? 0) / maxY) * 100}%` }}
      />
      <span
        className={`${styles.coordDot}${reached ? ` ${styles.coordDotReached}` : ""}`}
        style={{ left: `${(x / maxX) * 100}%`, bottom: `${(y / maxY) * 100}%` }}
      />
    </div>
  );
}

export default function Manipulative({ manip, lang, xp, onReached }: {
  manip: Manip;
  lang: Lang;
  xp: number;
  onReached: () => void;
}) {
  const [values, setValues] = useState<number[]>(() => manip.controls.map((c) => c.initial));
  const [showHint, setShowHint] = useState(false);
  const fired = useRef(false);
  const { result, reached } = evaluateManip(manip, values);

  useEffect(() => {
    if (reached && !fired.current) {
      fired.current = true;
      onReached();
    }
  }, [reached, onReached]);

  function setValue(i: number, v: number) {
    const c = manip.controls[i];
    setValues((prev) => prev.map((old, j) => (j === i ? clampStep(v, c.min, c.max, c.step) : old)));
  }

  const resultText = manip.kind === "coord"
    ? `(${formatNum(values[0], lang)}|${formatNum(values[1], lang)})`
    : `${formatNum(result, lang, manip.resultDecimals ?? 0)}${manip.resultUnit ? ` ${manip.resultUnit}` : ""}`;
  const angleKind = manip.kind === "angle"
    ? values[0] < 90 ? lessonUi.angleKind.spitz[lang]
      : values[0] === 90 ? lessonUi.angleKind.recht[lang]
      : values[0] < 180 ? lessonUi.angleKind.stumpf[lang]
      : lessonUi.angleKind.gestreckt[lang]
    : null;

  return (
    <div>
      <h3>{manip.title[lang]}</h3>
      <p className={styles.sub}>{manip.instruction[lang]}</p>

      <div className={styles.manipVisual}>
        {(manip.kind === "line" || manip.kind === "abs") && (
          <LineVisual manip={manip} value={values[0]} reached={reached} lang={lang} />
        )}
        {manip.kind === "angle" && <AngleVisual deg={values[0]} reached={reached} />}
        {manip.kind === "product" && <TileVisual a={values[0]} b={values[1]} reached={reached} />}
        {manip.kind === "fraction" && values[1] >= 1 && values[1] <= 24 && (
          <div aria-hidden="true">
            <div style={{ display: "flex", gap: 3 }}>
              {Array.from({ length: Math.round(values[1]) }, (_, i) => (
                <span key={i} style={{
                  flex: 1, height: 46, borderRadius: 6, border: "2px solid #22304a",
                  background: i < Math.round(values[0]) ? (reached ? "#0e7c66" : "#7fc8b5") : "#fdf8ef",
                }} />
              ))}
            </div>
            <p style={{ textAlign: "center", fontWeight: 800, fontSize: 22, margin: "8px 0 0" }}>
              {Math.round(values[0])}/{Math.round(values[1])}
            </p>
          </div>
        )}
        {manip.kind === "percent" && (
          <div aria-hidden="true">
            <div style={{ height: 40, border: "2.5px solid #22304a", borderRadius: 10, overflow: "hidden", background: "#fdf8ef" }}>
              <div style={{ width: `${Math.min(100, Math.max(0, values[0]))}%`, height: "100%", background: reached ? "#0e7c66" : "#e8a13a", transition: "width .2s" }} />
            </div>
            <p style={{ textAlign: "center", fontWeight: 800, fontSize: 22, margin: "8px 0 0" }}>
              {formatNum(values[0], lang)} %
            </p>
          </div>
        )}
        {manip.kind === "coord" && (
          <CoordVisual manip={manip} x={values[0]} y={values[1]} reached={reached} />
        )}
      </div>

      <div className={styles.bigResult} aria-live="polite">
        <span>{manip.resultLabel[lang]}:</span>
        <span className={`${styles.bigResultValue}${reached ? ` ${styles.bigResultValueReached}` : ""}`}>
          {resultText}
        </span>
        {angleKind && <span>({angleKind})</span>}
        <span className={`${styles.goalChip}${reached ? ` ${styles.goalChipReached}` : ""}`}>
          {reached ? `✓ ${lessonUi.reached[lang]}` : `${lessonUi.goal[lang]}: ${manip.targetLabel[lang]}`}
        </span>
      </div>

      {manip.controls.map((c, i) => (
        <div className={styles.control} key={i}>
          <div className={styles.controlHead}>
            <label className={styles.controlLabel} htmlFor={`manip-${i}`}>{c.label[lang]}</label>
            <span className={styles.controlValue}>
              {formatNum(values[i], lang, c.decimals ?? 0)}{c.unit ? ` ${c.unit}` : ""}
            </span>
          </div>
          <div className={styles.controlRow}>
            <button
              type="button" className={styles.stepBtn}
              onClick={() => setValue(i, values[i] - c.step)}
              disabled={c.locked || values[i] <= c.min}
              aria-label={`${c.label[lang]} −`}
            >−</button>
            <input
              id={`manip-${i}`} type="range" className={styles.slider}
              min={c.min} max={c.max} step={c.step} value={values[i]}
              disabled={c.locked}
              onChange={(e) => setValue(i, Number(e.target.value))}
              aria-label={c.label[lang]}
            />
            <button
              type="button" className={styles.stepBtn}
              onClick={() => setValue(i, values[i] + c.step)}
              disabled={c.locked || values[i] >= c.max}
              aria-label={`${c.label[lang]} +`}
            >+</button>
          </div>
        </div>
      ))}

      <div aria-live="polite">
        {reached ? (
          <div className={styles.feedbackOk}>
            <p><b>{lessonUi.reached[lang]}</b><span className={styles.xpBadge}>+{xp} XP</span></p>
            <p>{manip.success[lang]}</p>
          </div>
        ) : showHint ? (
          <div className={styles.feedbackHint}><p>{manip.hint[lang]}</p></div>
        ) : (
          <button type="button" className="btn ghost small-btn" onClick={() => setShowHint(true)}>
            {lessonUi.showHint[lang]}
          </button>
        )}
      </div>
    </div>
  );
}
