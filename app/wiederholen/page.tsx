"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { ALL_DEFS } from "@/lib/gen/index";
import type { GenExercise } from "@/lib/exercise-types";
import { errorNames, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { reviewDefs, weakestTags } from "@/lib/adaptive";
import ExerciseCard from "@/components/ExerciseCard";

const SESSION = 6;

export default function Wiederholen() {
  const { p, recordExercise } = useProgress();
  const lang = p.lang;
  const [session, setSession] = useState<GenExercise[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [solvedCount, setSolvedCount] = useState(0);
  const weak = useMemo(() => weakestTags(p, 5), [p]);

  const start = () => {
    const defs = reviewDefs(p, SESSION);
    const pool = defs.length > 0 ? defs : ALL_DEFS;
    const items: GenExercise[] = [];
    for (let i = 0; i < SESSION; i++) {
      const def = pool[i % pool.length];
      // livello in base a quanti errori: più errori -> partire dal livello 1
      const level = (i < 2 ? 1 : i < 4 ? 2 : 2) as 1 | 2 | 3;
      items.push(def.generate(level, Math.random));
    }
    setSession(items);
    setIdx(0);
    setSolvedCount(0);
  };

  return (
    <>
      <h1>{ui.reviewTitle[lang]}</h1>
      <p className="lead">{ui.reviewSub[lang]}</p>

      {weak.length > 0 ? (
        <section className="section" style={{ marginTop: 10 }}>
          <h2>{ui.weakest[lang]}</h2>
          {weak.map((w) => (
            <div className="stat-bar" key={w.tag}>
              <span>{errorNames[w.tag][lang]}</span>
              <div className="bar" style={{ width: `${Math.max(8, (w.count / weak[0].count) * 220)}px` }} />
              <b>{w.count}</b>
            </div>
          ))}
        </section>
      ) : (
        <p className="small">{ui.reviewEmpty[lang]}</p>
      )}

      {!session && (
        <div className="cta-row">
          <button className="btn primary" onClick={start}>{ui.startReview[lang]} ▶</button>
          <Link className="btn ghost" href="/uebungen">{ui.exercises[lang]}</Link>
        </div>
      )}

      {session && idx < session.length && (
        <div className="card" style={{ marginTop: 20 }}>
          <div className="progress-dots" aria-hidden>
            {session.map((_, i) => <span key={i} className={i <= idx ? "on" : ""} />)}
          </div>
          <p className="eyebrow">
            {session[idx].block} · {idx + 1}/{session.length}
          </p>
          <ExerciseCard
            key={idx}
            ex={session[idx]}
            lang={lang}
            onResult={(r) => {
              recordExercise(r.solved, r.firstTry, r.tag);
              if (r.solved) setSolvedCount((c) => c + 1);
            }}
            onNext={() => setIdx((i) => i + 1)}
            nextLabel={idx + 1 >= session.length ? `${ui.reviewDone[lang]} →` : `${ui.next[lang]} →`}
          />
        </div>
      )}

      {session && idx >= session.length && (
        <div className="lab-stage" style={{ marginTop: 20 }}>
          <h2 style={{ marginTop: 0 }}>★ {ui.reviewDone[lang]}</h2>
          <p>
            {{
              de: `Du hast ${solvedCount} von ${session.length} Aufgaben gelöst. Fehler, die du hier gemacht hast, stehen weiter in deiner Statistik — die nächste Wiederholung zielt wieder darauf.`,
              it: `Hai risolto ${solvedCount} esercizi su ${session.length}. Gli errori fatti qui restano nelle tue statistiche — il prossimo ripasso mirerà di nuovo lì.`,
              en: `You solved ${solvedCount} of ${session.length} exercises. Mistakes you made here stay in your statistics — the next review will target them again.`,
            }[lang]}
          </p>
          <div className="cta-row">
            <button className="btn primary" onClick={start}>{ui.retryLab[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
            <Link className="btn ghost" href="/schulaufgabe">Schulaufgabe →</Link>
          </div>
        </div>
      )}
    </>
  );
}
