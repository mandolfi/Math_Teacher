"use client";
import { useEffect, useState } from "react";
import type { AnimStep } from "@/lib/content";
import { fill, ui, type Lang } from "@/lib/i18n";
import Visual from "./Visual";

export default function Animation({ steps, lang, onStepChange }: {
  steps: AnimStep[]; lang: Lang;
  /** Fase 4: notifica il passo corrente (per la barra avanzamento lezione). */
  onStepChange?: (index: number, total: number) => void;
}) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      setI((s) => {
        if (s >= steps.length - 1) { setPlaying(false); return s; }
        return s + 1;
      });
    }, 3200);
    return () => clearInterval(id);
  }, [playing, steps.length]);

  useEffect(() => { onStepChange?.(i, steps.length); }, [i, steps.length, onStepChange]);

  const step = steps[i];
  return (
    <div className="anim">
      <div className="anim-stage" key={i}>
        <Visual visual={step.visual} />
      </div>
      <p className="anim-caption" aria-live="polite">{step.caption[lang]}</p>
      <div className="anim-controls">
        <button className="btn ghost" onClick={() => { setPlaying(false); setI(Math.max(0, i - 1)); }}
          disabled={i === 0} aria-label={ui.prev[lang]}>←</button>
        <button className="btn primary"
          onClick={() => {
            if (!playing && i >= steps.length - 1) setI(0);
            setPlaying(!playing);
          }}>
          {playing ? `❚❚ ${ui.pause[lang]}` : `▶ ${ui.play[lang]}`}
        </button>
        <button className="btn ghost" onClick={() => { setPlaying(false); setI(Math.min(steps.length - 1, i + 1)); }}
          disabled={i === steps.length - 1} aria-label={ui.next[lang]}>→</button>
        <span className="anim-count">
          {fill(ui.stepOf[lang], { a: i + 1, b: steps.length })}
        </span>
      </div>
      <div className="anim-dots">
        {steps.map((_, d) => (
          <button key={d} className={d === i ? "dot active" : "dot"}
            onClick={() => { setPlaying(false); setI(d); }}
            aria-label={fill(ui.stepOf[lang], { a: d + 1, b: steps.length })}
            aria-pressed={d === i} aria-current={d === i ? "step" : undefined} />
        ))}
      </div>
    </div>
  );
}
