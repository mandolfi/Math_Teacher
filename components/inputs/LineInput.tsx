"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import { formatDE, linePosition, valueAtPosition } from "@/lib/math";
import type { Interaction } from "@/lib/exercise-types";
import { evaluateLine, type InteractionScore } from "@/lib/game";
import { inputTxt } from "./texts";
import styles from "./inputs.module.css";

/** Posiziona sulla Zahlengerade: tap sulla retta, slider, pulsanti passo. */
export default function LineInput({
  ix, lang, disabled, onSubmit,
}: {
  ix: Extract<Interaction, { kind: "line" }>;
  lang: Lang;
  disabled: boolean;
  onSubmit: (s: InteractionScore) => void;
}) {
  const start = valueAtPosition(0.5, ix.min, ix.max, ix.step);
  const [value, setValue] = useState(start);
  const ticks: number[] = [];
  for (let v = ix.min; v <= ix.max + 1e-9; v += ix.step) ticks.push(Math.round(v * 1000) / 1000);
  const labelEvery = ticks.length > 21 ? Math.ceil(ticks.length / 11) : ticks.length > 11 ? 2 : 1;

  const onTap = (e: React.MouseEvent<HTMLDivElement>) => {
    if (disabled) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    setValue(valueAtPosition(Math.min(1, Math.max(0, ratio)), ix.min, ix.max, ix.step));
  };

  return (
    <div className={styles.wrap}>
      <p className={styles.lineValue} aria-live="polite">
        {inputTxt.lineValue[lang]}: {formatDE(value)}{ix.unit ? ` ${ix.unit}` : ""}
      </p>
      <div className={styles.lineTrack} onClick={onTap} role="presentation"
        aria-hidden="true">
        {ticks.map((v, i) => (
          <span key={v}>
            <span className={styles.lineTick}
              style={{ left: `${linePosition(v, ix.min, ix.max) * 100}%` }} />
            {i % labelEvery === 0 && (
              <span className={styles.lineLabel}
                style={{ left: `${linePosition(v, ix.min, ix.max) * 100}%` }}>
                {formatDE(v)}
              </span>
            )}
          </span>
        ))}
        <span className={styles.lineMarker}
          style={{ left: `${linePosition(value, ix.min, ix.max) * 100}%` }} />
      </div>
      <div className={styles.stepRow}>
        <button type="button" className={styles.stepBtn} disabled={disabled || value <= ix.min}
          aria-label={inputTxt.stepDown[lang]}
          onClick={() => setValue((v) => Math.max(ix.min, v - ix.step))}>−</button>
        <button type="button" className={styles.stepBtn} disabled={disabled || value >= ix.max}
          aria-label={inputTxt.stepUp[lang]}
          onClick={() => setValue((v) => Math.min(ix.max, v + ix.step))}>+</button>
      </div>
      <input type="range" className={styles.slider}
        min={ix.min} max={ix.max} step={ix.step} value={value} disabled={disabled}
        aria-label={`${inputTxt.lineSlider[lang]}: ${formatDE(value)}${ix.unit ? ` ${ix.unit}` : ""}`}
        onChange={(e) => setValue(Number(e.target.value))} />
      <div className={styles.actions}>
        <button type="button" className={styles.checkBtn} disabled={disabled}
          onClick={() => onSubmit(evaluateLine(ix, value))}>
          {inputTxt.check[lang]}
        </button>
      </div>
    </div>
  );
}
