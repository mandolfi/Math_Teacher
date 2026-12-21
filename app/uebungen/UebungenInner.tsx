"use client";
import { useCallback, useMemo, useState } from "react";
import { seededRng } from "@/lib/math";
import { ALL_DEFS, defsForBlock } from "@/lib/gen/index";
import type { GenExercise } from "@/lib/exercise-types";
import { blocks } from "@/lib/content";
import { errorNames, fill, ui, type L } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import ExerciseCard from "@/components/ExerciseCard";

const mixed: L = { de: "Gemischt", it: "Misto", en: "Mixed" };

export default function UebungenInner({ initialBlock }: { initialBlock: string }) {
  const { p, recordExercise } = useProgress();
  const lang = p.lang;
  const [blockFilter, setBlockFilter] = useState<string>(
    blocks.some((b) => b.code === initialBlock) ? initialBlock : "all"
  );
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [typeFilter, setTypeFilter] = useState<string>("mixed");
  const [ex, setEx] = useState<GenExercise>(() =>
    ALL_DEFS[2].generate(1, seededRng(20261220))
  );
  const [exKey, setExKey] = useState(0);

  const defs = useMemo(
    () => (blockFilter === "all" ? ALL_DEFS : defsForBlock(blockFilter)),
    [blockFilter]
  );

  const newExercise = useCallback(
    (lvl: 1 | 2 | 3, block: string, type: string) => {
      const pool = block === "all" ? ALL_DEFS : defsForBlock(block);
      const def = type === "mixed"
        ? pool[Math.floor(Math.random() * pool.length)]
        : pool.find((d) => d.type === type) ?? pool[0];
      setEx(def.generate(lvl, Math.random));
      setExKey((k) => k + 1);
    },
    []
  );

  const stats = useMemo(
    () => Object.entries(p.errors).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)),
    [p.errors]
  );
  const maxErr = stats[0]?.[1] ?? 1;
  const currentDef = ALL_DEFS.find((d) => d.type === ex.type);

  return (
    <>
      <h1>{ui.exercises[lang]}</h1>
      <p className="lead">
        {{
          de: "Immer neue Zahlen · bei Fehlern erfährst du, welcher Gedanke falsch war.",
          it: "Numeri sempre nuovi · se sbagli, scopri quale ragionamento era sbagliato.",
          en: "Fresh numbers every time · mistakes come with a diagnosis.",
        }[lang]}
      </p>

      <div className="level-switch" role="group" aria-label={ui.blockWord[lang]}>
        <button className={blockFilter === "all" ? "active" : ""}
          onClick={() => { setBlockFilter("all"); setTypeFilter("mixed"); newExercise(level, "all", "mixed"); }}>
          {ui.allBlocks[lang]}
        </button>
        {blocks.map((b) => (
          <button key={b.code} className={blockFilter === b.code ? "active" : ""}
            onClick={() => { setBlockFilter(b.code); setTypeFilter("mixed"); newExercise(level, b.code, "mixed"); }}>
            {b.code}
          </button>
        ))}
      </div>

      <div className="level-switch" role="group" aria-label={ui.level[lang]}>
        {([1, 2, 3] as const).map((l) => (
          <button key={l} className={level === l ? "active" : ""}
            onClick={() => { setLevel(l); newExercise(l, blockFilter, typeFilter); }}>
            {ui.level[lang]} {l}
          </button>
        ))}
      </div>
      <div className="level-switch" role="group" aria-label="Typ">
        <button className={typeFilter === "mixed" ? "active" : ""}
          onClick={() => { setTypeFilter("mixed"); newExercise(level, blockFilter, "mixed"); }}>
          {mixed[lang]}
        </button>
        {defs.map((d) => (
          <button key={d.type} className={typeFilter === d.type ? "active" : ""}
            onClick={() => { setTypeFilter(d.type); newExercise(level, blockFilter, d.type); }}>
            {d.name[lang]}
          </button>
        ))}
      </div>

      <div className="card">
        <p className="eyebrow">
          {ex.block} · {currentDef?.name[lang]} · {ui.level[lang]} {ex.level}
        </p>
        <ExerciseCard
          key={exKey}
          ex={ex}
          lang={lang}
          onResult={(r) => recordExercise(r.solved, r.firstTry, r.tag)}
          onNext={() => newExercise(level, blockFilter, typeFilter)}
        />
      </div>

      <section className="section">
        <h2>{ui.statsTitle[lang]}</h2>
        <p>{fill(ui.solvedCount[lang], { n: p.solved })}</p>
        {stats.length === 0 ? (
          <p className="small">{ui.statsEmpty[lang]}</p>
        ) : (
          stats.map(([t, count]) => (
            <div className="stat-bar" key={t}>
              <span>{errorNames[t]?.[lang] ?? t}</span>
              <div className="bar" style={{ width: `${Math.max(8, ((count ?? 0) / maxErr) * 220)}px` }} />
              <b>{count}</b>
            </div>
          ))
        )}
      </section>
    </>
  );
}

