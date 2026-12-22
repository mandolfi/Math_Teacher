"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { blocksForGrade, gradeOfBlock, parseGradeParam } from "@/lib/classes";
import ClassSelector from "@/components/ClassSelector";
import { defsForBlock, defsForGrade } from "@/lib/gen/index";
import type { GenExercise } from "@/lib/exercise-types";
import { makeSachPair, makeSachPairK6, pickCalcDefs } from "@/lib/schulaufgabe";
import { errorNames, fill, ui, type L } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import type { ErrorTag } from "@/lib/math";
import ExerciseCard, { type ExerciseResult } from "@/components/ExerciseCard";
import Visual from "@/components/Visual";

interface ExamTask {
  kind: "calc" | "construction" | "reasoning" | "sach";
  points: number;
  ex?: GenExercise;
  targetAngle?: number;
  targetPoint?: [number, number];
  /** Klasse 6: costruzione = barra percentuale da impostare */
  targetPercent?: number;
}

const txt = {
  constructAngle: {
    de: "Konstruktion: Stelle den Winkel α = {n}° ein (Toleranz ±3°). Benutze den Schieberegler oder die Knöpfe.",
    it: "Costruzione: imposta l'angolo α = {n}° (tolleranza ±3°). Usa il cursore o i pulsanti.",
    en: "Construction: set the angle α = {n}° (tolerance ±3°). Use the slider or the buttons.",
  } as L,
  constructPoint: {
    de: "Konstruktion: Setze den Punkt P({x}|{y}) ins Koordinatensystem. Erst x (rechts), dann y (hoch).",
    it: "Costruzione: posiziona il punto P({x}|{y}) nel piano cartesiano. Prima x (destra), poi y (alto).",
    en: "Construction: place point P({x}|{y}) in the coordinate system. First x (right), then y (up).",
  } as L,
  checkConstruction: { de: "Konstruktion prüfen", it: "Controlla la costruzione", en: "Check construction" } as L,
  yourAngle: { de: "Dein Winkel", it: "Il tuo angolo", en: "Your angle" } as L,
  timeUp: { de: "Zeit um!", it: "Tempo scaduto!", en: "Time's up!" } as L,
  correctAnswer: { de: "Richtig wäre gewesen:", it: "La risposta giusta era:", en: "The correct answer was:" } as L,
  youGot: { de: "Du hast {a} von {b} Punkten.", it: "Hai ottenuto {a} punti su {b}.", en: "You scored {a} of {b} points." } as L,
  again: { de: "Neue Schulaufgabe", it: "Nuova Schulaufgabe", en: "New Schulaufgabe" } as L,
  constructPercent: {
    de: "Konstruktion: Stelle {n} % auf dem Prozentbalken ein (Toleranz ±2 %).",
    it: "Costruzione: imposta il {n} % sulla barra percentuale (tolleranza ±2 %).",
    en: "Construction: set {n} % on the percent bar (tolerance ±2 %).",
  } as L,
  yourPercent: { de: "Dein Prozentwert", it: "La tua percentuale", en: "Your percent" } as L,
};

function buildExam(blockCode: string, grade: number): ExamTask[] {
  const pool = blockCode === "mixed" ? defsForGrade(grade) : defsForBlock(blockCode);
  // fase 4: niente Boss, almeno una vera Sachaufgabe tra i calc (pickCalcDefs)
  const tasks: ExamTask[] = pickCalcDefs(pool, Math.random, 5).map((def, i) => ({
    kind: "calc" as const, points: 2,
    ex: def.generate(i < 3 ? 2 : 3, Math.random),
  }));
  // costruzione: Klasse 6 = Prozentbalken, Klasse 5 = Winkel/Koordinaten
  if (grade === 6) {
    tasks.push({ kind: "construction", points: 4, targetPercent: [15, 25, 40, 60, 75, 80][Math.floor(Math.random() * 6)] });
  } else if (Math.random() < 0.5) {
    tasks.push({ kind: "construction", points: 4, targetAngle: [40, 55, 70, 110, 125, 140][Math.floor(Math.random() * 6)] });
  } else {
    tasks.push({
      kind: "construction", points: 4,
      targetPoint: [1 + Math.floor(Math.random() * 5), 1 + Math.floor(Math.random() * 5)],
    });
  }
  const pair = grade === 6
    ? makeSachPairK6(blockCode === "mixed" ? "mixed" : blockCode, Math.random)
    : makeSachPair(blockCode === "mixed" ? "mixed" : blockCode, Math.random);
  tasks.push({ kind: "reasoning", points: 2, ex: pair.reasoning });
  tasks.push({ kind: "sach", points: 4, ex: pair.numeric });
  return tasks;
}

export default function SchulaufgabeInner({ initialBlock, initialGrade }: {
  initialBlock: string; initialGrade?: number;
}) {
  const { p, recordSchulaufgabe, recordErrors, setGrade } = useProgress();
  const lang = p.lang;
  const grade = initialBlock !== "mixed"
    ? gradeOfBlock(initialBlock)
    : parseGradeParam(initialGrade ? String(initialGrade) : null, p.currentGrade);
  const blocks = blocksForGrade(grade);
  const [blockCode, setBlockCode] = useState(
    blocks.some((b) => b.code === initialBlock) ? initialBlock : "mixed"
  );
  const [withTimer, setWithTimer] = useState(false);
  const [tasks, setTasks] = useState<ExamTask[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [results, setResults] = useState<(ExerciseResult & { points: number })[]>([]);
  const [secondsLeft, setSecondsLeft] = useState(20 * 60);
  const [finished, setFinished] = useState(false);
  const [angle, setAngle] = useState(20);
  const [point, setPoint] = useState<[number, number]>([0, 0]);
  const savedRef = useRef(false);

  const maxScore = useMemo(() => tasks?.reduce((s, t) => s + t.points, 0) ?? 0, [tasks]);
  const score = results.reduce((s, r) => s + r.points, 0);

  useEffect(() => {
    if (!tasks || finished || !withTimer) return;
    if (secondsLeft <= 0) { finish(); return; }
    const id = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tasks, finished, withTimer, secondsLeft]);

  const start = () => {
    setTasks(buildExam(blockCode, grade));
    setIdx(0);
    setResults([]);
    setFinished(false);
    setSecondsLeft(20 * 60);
    setAngle(20);
    setPoint([0, 0]);
    savedRef.current = false;
  };

  const finish = (finalResults = results) => {
    if (savedRef.current || !tasks) return;
    savedRef.current = true;
    setFinished(true);
    const errors: Partial<Record<ErrorTag, number>> = {};
    const tags: ErrorTag[] = [];
    for (const r of finalResults) {
      if (!r.solved && r.tag) {
        errors[r.tag] = (errors[r.tag] ?? 0) + 1;
        tags.push(r.tag);
      }
    }
    recordSchulaufgabe({
      date: new Date().toISOString(),
      block: blockCode,
      score: finalResults.reduce((s, r) => s + r.points, 0),
      maxScore,
      errors,
    });
    if (tags.length) recordErrors(tags);
  };

  const answerTask = (r: ExerciseResult) => {
    const task = tasks![idx];
    const withPoints = { ...r, points: r.solved ? task.points : 0 };
    const next = [...results, withPoints];
    setResults(next);
    if (idx + 1 >= tasks!.length) {
      // ultima: la correzione parte dal pulsante Abgeben
    }
  };

  const checkConstruction = () => {
    const task = tasks![idx];
    let ok = false;
    let tag: ErrorTag = "angle-scale";
    if (task.targetPercent !== undefined) {
      ok = Math.abs(angle - task.targetPercent) <= 2;
      tag = "percent-rate-value";
    } else if (task.targetAngle !== undefined) {
      ok = Math.abs(angle - task.targetAngle) <= 3;
      tag = "angle-scale";
    } else if (task.targetPoint) {
      ok = point[0] === task.targetPoint[0] && point[1] === task.targetPoint[1];
      tag = point[0] === task.targetPoint[1] && point[1] === task.targetPoint[0]
        ? "coordinate-swap" : "generic";
    }
    answerTask({ solved: ok, firstTry: ok, tag: ok ? undefined : tag });
  };

  const task = tasks?.[idx];
  const answeredCurrent = results.length > idx;
  const mm = Math.floor(secondsLeft / 60);
  const ss = String(secondsLeft % 60).padStart(2, "0");

  return (
    <>
      <h1>{ui.examTitle[lang]}</h1>
      <p className="lead">{ui.examSub[lang]}</p>
      <p><span className="timer">🚫 {ui.noCalculator[lang]}</span></p>

      {!tasks && (
        <>
          <ClassSelector grade={grade} lang={lang} basePath="/schulaufgabe" onSelect={setGrade} />
          <div className="level-switch" role="group" aria-label={ui.blockWord[lang]}>
            <button className={blockCode === "mixed" ? "active" : ""} onClick={() => setBlockCode("mixed")}>
              {ui.examMixed[lang]}
            </button>
            {blocks.map((b) => (
              <button key={b.code} className={blockCode === b.code ? "active" : ""}
                onClick={() => setBlockCode(b.code)}>
                {b.code}
              </button>
            ))}
          </div>
          <label className="slider-row" style={{ cursor: "pointer" }}>
            <input type="checkbox" checked={withTimer} onChange={(e) => setWithTimer(e.target.checked)}
              style={{ width: 26, height: 26 }} />
            <span><b>{ui.examTimer[lang]}</b></span>
          </label>
          <div className="cta-row">
            <button className="btn primary" onClick={start}>{ui.examStart[lang]} ▶</button>
          </div>

          {p.schulaufgaben.length > 0 && (
            <section className="section">
              <h2>{ui.examHistory[lang]}</h2>
              {p.schulaufgaben.slice(0, 5).map((r, i) => (
                <div className="stat-bar" key={i}>
                  <span>{new Date(r.date).toLocaleDateString(lang === "de" ? "de-DE" : lang === "it" ? "it-IT" : "en-GB")} · {r.block === "mixed" ? ui.examMixed[lang] : r.block}</span>
                  <div className="bar" style={{ width: `${Math.max(8, (r.score / r.maxScore) * 220)}px`, background: "var(--teal)" }} />
                  <b>{r.score}/{r.maxScore}</b>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      {tasks && !finished && task && (
        <div className="card" style={{ marginTop: 20 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
            <p className="eyebrow" style={{ margin: 0 }}>
              {fill(ui.examTask[lang], { a: idx + 1, b: tasks.length })} ·{" "}
              {task.kind === "construction" ? ui.construction[lang]
                : task.kind === "calc" ? task.ex!.block
                : ui.sachaufgabe[lang]}
              {" "}· {fill(ui.examPoints[lang], { n: task.points })}
            </p>
            {withTimer && <span className="timer">⏱ {mm}:{ss}</span>}
          </div>
          <div className="progress-dots" aria-hidden>
            {tasks.map((_, i) => <span key={i} className={i <= idx ? "on" : ""} />)}
          </div>

          {task.kind === "construction" ? (
            <div>
              <p className="exercise-q">
                {task.targetPercent !== undefined
                  ? fill(txt.constructPercent[lang], { n: task.targetPercent })
                  : task.targetAngle !== undefined
                    ? fill(txt.constructAngle[lang], { n: task.targetAngle })
                    : fill(txt.constructPoint[lang], { x: task.targetPoint![0], y: task.targetPoint![1] })}
              </p>
              {task.targetPercent !== undefined ? (
                <>
                  <Visual visual={{ kind: "percent", value: angle, label: `${txt.yourPercent[lang]}: ${angle} %` }} />
                  <div className="slider-row">
                    <div className="stepper">
                      <button aria-label="−5 %" onClick={() => setAngle((a) => Math.max(0, a - 5))}>−</button>
                      <span className="val">{angle} %</span>
                      <button aria-label="+5 %" onClick={() => setAngle((a) => Math.min(100, a + 5))}>+</button>
                    </div>
                    <input type="range" min={0} max={100} step={1} value={angle}
                      onChange={(e) => setAngle(Number(e.target.value))}
                      aria-label={txt.yourPercent[lang]} />
                  </div>
                </>
              ) : task.targetAngle !== undefined ? (
                <>
                  <Visual visual={{ kind: "angle", deg: angle, label: `${txt.yourAngle[lang]}: ${angle}°` }} />
                  <div className="slider-row">
                    <div className="stepper">
                      <button aria-label="−5°" onClick={() => setAngle((a) => Math.max(0, a - 5))}>−</button>
                      <span className="val">{angle}°</span>
                      <button aria-label="+5°" onClick={() => setAngle((a) => Math.min(360, a + 5))}>+</button>
                    </div>
                    <input type="range" min={0} max={180} step={1} value={Math.min(angle, 180)}
                      onChange={(e) => setAngle(Number(e.target.value))}
                      aria-label={txt.yourAngle[lang]} />
                  </div>
                </>
              ) : (
                <>
                  <Visual visual={{ kind: "coord", max: 6, points: [{ x: point[0], y: point[1], label: "P", tone: "b" }] }} />
                  <div className="slider-row">
                    <span><b>x</b></span>
                    <div className="stepper">
                      <button aria-label="x −1" onClick={() => setPoint(([x, y]) => [Math.max(0, x - 1), y])}>−</button>
                      <span className="val">{point[0]}</span>
                      <button aria-label="x +1" onClick={() => setPoint(([x, y]) => [Math.min(6, x + 1), y])}>+</button>
                    </div>
                    <span><b>y</b></span>
                    <div className="stepper">
                      <button aria-label="y −1" onClick={() => setPoint(([x, y]) => [x, Math.max(0, y - 1)])}>−</button>
                      <span className="val">{point[1]}</span>
                      <button aria-label="y +1" onClick={() => setPoint(([x, y]) => [x, Math.min(6, y + 1)])}>+</button>
                    </div>
                  </div>
                </>
              )}
              {!answeredCurrent && (
                <button className="btn primary" onClick={checkConstruction}>
                  {txt.checkConstruction[lang]}
                </button>
              )}
            </div>
          ) : (
            <>
              {task.kind === "reasoning" && <p className="eyebrow">{ui.reasoning[lang]}</p>}
              <ExerciseCard
                key={idx}
                ex={task.ex!}
                lang={lang}
                mode="exam"
                onResult={answerTask}
              />
            </>
          )}

          {answeredCurrent && (
            <div className="cta-row">
              {idx + 1 < tasks.length ? (
                <button className="btn primary" onClick={() => setIdx(idx + 1)}>
                  {ui.examNext[lang]} →
                </button>
              ) : (
                <button className="btn primary" onClick={() => finish()}>
                  {ui.examFinish[lang]} ✓
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {tasks && finished && (
        <>
          <div className="lab-stage" style={{ marginTop: 20 }}>
            <h2 style={{ marginTop: 0 }}>★ {ui.examResult[lang]}</h2>
            <p className="exercise-q">{fill(txt.youGot[lang], { a: score, b: maxScore })}</p>
            {withTimer && secondsLeft <= 0 && <p className="small">{txt.timeUp[lang]}</p>}
            <div className="cta-row">
              <button className="btn primary" onClick={() => { setTasks(null); setFinished(false); }}>
                {txt.again[lang]}
              </button>
              <Link className="btn ghost" href="/wiederholen">{ui.navReview[lang]} →</Link>
              <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
            </div>
          </div>

          <section className="section">
            <h2>{ui.examAnalysis[lang]}</h2>
            {results.every((r) => r.solved) ? (
              <p>{ui.correct[lang]}</p>
            ) : (
              Object.entries(
                results.filter((r) => !r.solved && r.tag)
                  .reduce<Record<string, number>>((acc, r) => {
                    acc[r.tag!] = (acc[r.tag!] ?? 0) + 1;
                    return acc;
                  }, {})
              ).map(([tag, count]) => (
                <div className="stat-bar" key={tag}>
                  <span>{errorNames[tag]?.[lang] ?? tag}</span>
                  <div className="bar" style={{ width: `${Math.max(8, count * 60)}px` }} />
                  <b>{count}</b>
                </div>
              ))
            )}
          </section>

          <section className="section">
            <h2>{ui.solution[lang]}</h2>
            {tasks.map((t, i) => {
              const r = results[i];
              return (
                <div className="card" key={i} style={{ marginBottom: 12 }}>
                  <p className="eyebrow">
                    {fill(ui.examTask[lang], { a: i + 1, b: tasks.length })} ·{" "}
                    {r ? `${r.points}/${t.points}` : `0/${t.points}`} {r?.solved ? "✓" : "✗"}
                  </p>
                  {t.kind === "construction" ? (
                    <p>
                      {t.targetPercent !== undefined
                        ? fill(txt.constructPercent[lang], { n: t.targetPercent })
                        : t.targetAngle !== undefined
                          ? fill(txt.constructAngle[lang], { n: t.targetAngle })
                          : fill(txt.constructPoint[lang], { x: t.targetPoint![0], y: t.targetPoint![1] })}
                    </p>
                  ) : (
                    <>
                      <p><b>{t.ex!.prompt[lang]}</b></p>
                      {!r?.solved && <p className="small">{txt.correctAnswer[lang]}</p>}
                      {t.ex!.solution.map((s, j) => <p key={j}>{s[lang]}</p>)}
                    </>
                  )}
                </div>
              );
            })}
          </section>
        </>
      )}
    </>
  );
}

