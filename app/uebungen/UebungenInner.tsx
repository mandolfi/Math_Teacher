"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { seededRng } from "@/lib/math";
import { ALL_DEFS, bossDefsForBlock, defsForBlock, defsForGrade } from "@/lib/gen/index";
import { generateAtLevel, type ExerciseLevel, type GenExercise } from "@/lib/exercise-types";
import {
  applyGameResult, createGameState,
  missionProgress, multiplierForCombo, recordBossBadge,
  startMission, timerSecondsForLevel, type GameState,
} from "@/lib/game";
import { blocksForGrade, gradeOfBlock, parseGradeParam } from "@/lib/classes";
import ClassSelector from "@/components/ClassSelector";
import { errorNames, fill, ui, type L } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import ExerciseCard, { type ExerciseResult } from "@/components/ExerciseCard";
import gameStyles from "@/components/game.module.css";

const mixed: L = { de: "Gemischt", it: "Misto", en: "Mixed" };
const txt = {
  boss: { de: "Boss", it: "Boss", en: "Boss" } as L,
  combo: { de: "Combo", it: "Combo", en: "Combo" } as L,
  points: { de: "Punkte (Session)", it: "Punti (sessione)", en: "Points (session)" } as L,
  mission: {
    de: "Mission: löse {n} Aufgaben",
    it: "Missione: risolvi {n} esercizi",
    en: "Mission: solve {n} exercises",
  } as L,
  missionDone: {
    de: "Mission geschafft! Neue Mission starten?",
    it: "Missione completata! Iniziarne una nuova?",
    en: "Mission complete! Start a new one?",
  } as L,
  newMission: { de: "Neue Mission", it: "Nuova missione", en: "New mission" } as L,
  timer: {
    de: "Zeit-Challenge (optional, Bonus-Punkte)",
    it: "Sfida a tempo (opzionale, punti bonus)",
    en: "Time challenge (optional, bonus points)",
  } as L,
  timeUp: {
    de: "Zeit um — kein Problem, rechne in Ruhe weiter.",
    it: "Tempo scaduto: nessun problema, continua con calma.",
    en: "Time's up — no problem, keep going calmly.",
  } as L,
  suggestion: {
    de: "Starke Serie! Vorschlag: Stufe {n} probieren?",
    it: "Bella serie! Proposta: provare il livello {n}?",
    en: "Great streak! Suggestion: try level {n}?",
  } as L,
  suggestionDown: {
    de: "Das war knifflig. Vorschlag: Stufe {n} zum Warmwerden?",
    it: "Era tosto. Proposta: livello {n} per scaldarti?",
    en: "That was tricky. Suggestion: level {n} to warm up?",
  } as L,
  bossSuggestion: {
    de: "Du bist bereit für den Boss! Stufe 4 wartet.",
    it: "Sei pronto per il Boss! Il livello 4 ti aspetta.",
    en: "You're ready for the Boss! Level 4 is waiting.",
  } as L,
  accept: { de: "Los geht's", it: "Andiamo", en: "Let's go" } as L,
  earned: { de: "+{n} Punkte", it: "+{n} punti", en: "+{n} points" } as L,
  bossBadge: {
    de: "Boss-Abzeichen freigeschaltet für Block {b}!",
    it: "Badge Boss sbloccato per il blocco {b}!",
    en: "Boss badge unlocked for block {b}!",
  } as L,
  bossBadges: {
    de: "Boss-Blöcke geschafft: {n} von {total}",
    it: "Blocchi Boss completati: {n} su {total}",
    en: "Boss blocks cleared: {n} of {total}",
  } as L,
};

export default function UebungenInner({ initialBlock, initialGrade }: {
  initialBlock: string; initialGrade?: number;
}) {
  const { p, recordExercise, recordBossBadge, setGrade } = useProgress();
  const lang = p.lang;
  const grade = initialBlock !== "all"
    ? gradeOfBlock(initialBlock)
    : parseGradeParam(initialGrade ? String(initialGrade) : null, p.currentGrade);
  const blocks = blocksForGrade(grade);
  const gradeDefs = defsForGrade(grade);
  const startBlock = blocks.some((b) => b.code === initialBlock) ? initialBlock : "all";
  const [blockFilter, setBlockFilter] = useState<string>(startBlock);
  const [level, setLevel] = useState<ExerciseLevel>(1);
  const [typeFilter, setTypeFilter] = useState<string>("mixed");
  const [ex, setEx] = useState<GenExercise>(() =>
    (defsForGrade(grade)[2] ?? ALL_DEFS[2]).generate(1, seededRng(20261220))
  );
  const [exKey, setExKey] = useState(0);
  const [game, setGame] = useState<GameState>(() => createGameState(startBlock, 8));
  const [lastPoints, setLastPoints] = useState<number | null>(null);
  const [badgeMsg, setBadgeMsg] = useState<string | null>(null);
  const bossDoneCount = p.bossBadges.length;
  const [timerOn, setTimerOn] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const answeredRef = useRef(false);

  const defs = useMemo(() => {
    const base = blockFilter === "all" ? gradeDefs : defsForBlock(blockFilter);
    return level === 4 ? base.filter((d) => d.boss) : base;
  }, [blockFilter, level]);

  const newExercise = useCallback(
    (lvl: ExerciseLevel, block: string, type: string) => {
      const pool = type !== "mixed"
        ? gradeDefs.filter((d) => d.type === type)
        : lvl === 4
          ? bossDefsForBlock(block).filter((d) => parseInt(d.block, 10) === grade)
          : (block === "all" ? gradeDefs : defsForBlock(block)).filter((d) => !d.boss);
      const def = pool[Math.floor(Math.random() * pool.length)] ?? gradeDefs[0];
      setEx(generateAtLevel(def, lvl, Math.random));
      setExKey((k) => k + 1);
      answeredRef.current = false;
      setSecondsLeft(timerSecondsForLevel(lvl));
    },
    []
  );

  // sfida a tempo opzionale: a zero si ferma, nessun malus
  useEffect(() => {
    if (!timerOn || secondsLeft <= 0) return;
    const id = setTimeout(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearTimeout(id);
  }, [timerOn, secondsLeft, exKey]);

  const handleResult = (r: ExerciseResult) => {
    if (answeredRef.current) return;
    answeredRef.current = true;
    recordExercise(r.solved, r.firstTry, r.tag, { block: r.block ?? ex.block, type: r.type, level: r.level });
    const outcome = applyGameResult(game, {
      solved: r.solved,
      firstTry: r.firstTry,
      level: r.level ?? ex.level,
      block: r.block ?? ex.block,
      timerSecondsLeft: timerOn ? secondsLeft : undefined,
    });
    setGame(outcome.state);
    setLastPoints(outcome.pointsEarned > 0 ? outcome.pointsEarned : null);
    // badge Boss: nei progressi (sync account), fase 4
    if (r.boss && r.solved && r.block) {
      if (!p.bossBadges.includes(r.block)) {
        setBadgeMsg(fill(txt.bossBadge[lang], { b: r.block }));
      }
      recordBossBadge(r.block);
    }
  };

  const changeBlock = (block: string) => {
    setBlockFilter(block);
    setTypeFilter("mixed");
    setGame((g) => startMission(g, block, 8));
    setBadgeMsg(null);
    newExercise(level, block, "mixed");
  };

  const changeLevel = (lvl: ExerciseLevel) => {
    setLevel(lvl);
    const type = lvl === 4 ? "mixed" : typeFilter;
    if (lvl === 4) setTypeFilter("mixed");
    newExercise(lvl, blockFilter, type);
  };

  const stats = useMemo(
    () => Object.entries(p.errors).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0)),
    [p.errors]
  );
  const maxErr = stats[0]?.[1] ?? 1;
  const currentDef = ALL_DEFS.find((d) => d.type === ex.type);
  const suggested = game.suggestedLevel;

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

      <ClassSelector grade={grade} lang={lang} basePath="/uebungen" onSelect={setGrade} />

      <div className={gameStyles.hud} aria-live="polite">
        <span className={gameStyles.hudItem}>
          🔥 {txt.combo[lang]} ×{game.combo}
          {multiplierForCombo(game.combo) > 1 && <> · ×{multiplierForCombo(game.combo)}</>}
        </span>
        <span className={gameStyles.hudItem}>★ {game.points} {txt.points[lang]}</span>
        {lastPoints !== null && (
          <span key={exKey} className={gameStyles.pointsToast}>
            {fill(txt.earned[lang], { n: lastPoints })}
          </span>
        )}
        <span className={gameStyles.hudItem}>
          {fill(txt.bossBadges[lang], { n: bossDoneCount, total: 15 })}
        </span>
      </div>

      <div className={gameStyles.mission}>
        <p style={{ margin: "0 0 6px", fontWeight: 700 }}>
          {fill(txt.mission[lang], { n: game.missionTarget })}
          {game.missionBlock !== "all" && <> · {game.missionBlock}</>}
          {" "}({game.missionDone}/{game.missionTarget})
        </p>
        <div className={gameStyles.missionBar} role="progressbar"
          aria-valuenow={game.missionDone} aria-valuemin={0} aria-valuemax={game.missionTarget}
          aria-label={fill(txt.mission[lang], { n: game.missionTarget })}>
          <div className={gameStyles.missionFill}
            style={{ width: `${missionProgress(game) * 100}%` }} />
        </div>
        {game.missionDone >= game.missionTarget && (
          <p style={{ marginTop: 8 }}>
            <b>{txt.missionDone[lang]}</b>{" "}
            <button type="button" className="btn ghost small-btn"
              onClick={() => setGame((g) => startMission(g, blockFilter, 8))}>
              {txt.newMission[lang]}
            </button>
          </p>
        )}
      </div>

      {suggested !== level && (
        <div className={gameStyles.suggestion} aria-live="polite">
          <span>
            {suggested === 4
              ? txt.bossSuggestion[lang]
              : fill(suggested > level ? txt.suggestion[lang] : txt.suggestionDown[lang],
                  { n: suggested })}
          </span>
          <button type="button" className="btn primary small-btn"
            onClick={() => changeLevel(suggested)}>
            {txt.accept[lang]} →
          </button>
        </div>
      )}
      {badgeMsg && (
        <div className={gameStyles.suggestion} aria-live="polite"><b>🏆 {badgeMsg}</b></div>
      )}

      <div className="level-switch" role="group" aria-label={ui.blockWord[lang]}>
        <button className={blockFilter === "all" ? "active" : ""}
          onClick={() => changeBlock("all")}>
          {ui.allBlocks[lang]}
        </button>
        {blocks.map((b) => (
          <button key={b.code} className={blockFilter === b.code ? "active" : ""}
            onClick={() => changeBlock(b.code)}>
            {b.code}
          </button>
        ))}
      </div>

      <div className="level-switch" role="group" aria-label={ui.level[lang]}>
        {([1, 2, 3] as const).map((l) => (
          <button key={l} className={level === l ? "active" : ""}
            onClick={() => changeLevel(l)}>
            {ui.level[lang]} {l}
          </button>
        ))}
        <button className={level === 4 ? "active" : ""}
          onClick={() => changeLevel(4)}>
          👑 {txt.boss[lang]} ({ui.level[lang]} 4)
        </button>
      </div>
      <details>
        <summary style={{ cursor: "pointer", fontWeight: 700, minHeight: 44, display: "flex", alignItems: "center" }}>
          {{ de: "Aufgabentyp wählen (optional)", it: "Scegli il tipo di esercizio (facoltativo)", en: "Choose exercise type (optional)" }[lang]}
          {typeFilter !== "mixed" && currentDef ? `: ${currentDef.name[lang]}` : ""}
        </summary>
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
      </details>

      <label className={gameStyles.timerToggle}>
        <input type="checkbox" checked={timerOn}
          onChange={(e) => {
            setTimerOn(e.target.checked);
            if (e.target.checked) setSecondsLeft(timerSecondsForLevel(level));
          }} />
        <span>{txt.timer[lang]}</span>
        {timerOn && (
          <span className={gameStyles.timerValue} aria-live="off">
            ⏱ {Math.floor(secondsLeft / 60)}:{String(secondsLeft % 60).padStart(2, "0")}
            {secondsLeft <= 0 && <> · {txt.timeUp[lang]}</>}
          </span>
        )}
      </label>

      <div className="card">
        <p className="eyebrow">
          {ex.block} · {currentDef?.name[lang]} · {ui.level[lang]} {ex.level}
          {ex.boss && <> · 👑 {txt.boss[lang]}</>}
        </p>
        <ExerciseCard
          key={exKey}
          ex={ex}
          lang={lang}
          onResult={handleResult}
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
