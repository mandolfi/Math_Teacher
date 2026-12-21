"use client";
// Fase 4 filone 1: lezione interattiva — missione, previsione prima
// dell'animazione, spiegazione a passi, manipolazione, checkpoint,
// mini-check esistente, mini-sfida nel laboratorio del blocco.
// XP di sessione solo mostrati (parte dei +20 XP di completamento).
import { use, useCallback, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findLesson, type Block, type Lesson } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { SESSION_XP, lessonInteractions, lessonUi } from "@/lib/lesson-interactions";
import Animation from "@/components/Animation";
import ChoiceCard from "@/components/lesson/ChoiceCard";
import ExplainSteps from "@/components/lesson/ExplainSteps";
import LessonProgress from "@/components/lesson/LessonProgress";
import Manipulative from "@/components/lesson/Manipulative";
import styles from "@/components/lesson/lesson.module.css";

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const found = findLesson(id);
  if (!found) notFound();
  // key: stato interattivo azzerato a ogni cambio lezione.
  return <LessonInner key={found.lesson.id} block={found.block} lesson={found.lesson} index={found.index} />;
}

function LessonInner({ block, lesson, index }: { block: Block; lesson: Lesson; index: number }) {
  const { p, completeLesson } = useProgress();
  const lang = p.lang;
  const inter = lessonInteractions[lesson.id];

  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [justDone, setJustDone] = useState(false);
  const [miniAttempts, setMiniAttempts] = useState(0);

  // Avanzamento + XP di sessione (mai persistiti: vedi lib/lesson-interactions).
  const [done, setDone] = useState({
    predict: false, explain: false, watch: false,
    manip: false, checkpoint: false, miniCheck: false,
  });
  const [sessionXp, setSessionXp] = useState(0);
  const mark = useCallback((key: keyof typeof done, xp = 0) => {
    setDone((d) => (d[key] ? d : { ...d, [key]: true }));
    if (xp > 0) setSessionXp((x) => x + xp);
  }, []);
  const onAnimStep = useCallback((i: number, total: number) => {
    if (i >= total - 1) mark("watch");
  }, [mark]);
  const onExplainRead = useCallback(() => mark("explain"), [mark]);
  const onManipReached = useCallback(() => mark("manip", SESSION_XP.manip), [mark]);

  const alreadyDone = p.lessonsDone.includes(lesson.id);
  const nextLesson = block.lessons[index + 1];

  return (
    <article>
      <p className="eyebrow">
        {block.code} · {block.nameDe} · {ui.lesson[lang]} {index + 1}/{block.lessons.length} ·{" "}
        {fill(ui.minutes[lang], { n: lesson.minutes })}
      </p>
      <h1>{lesson.title[lang]}</h1>

      <LessonProgress
        lang={lang}
        sessionXp={sessionXp}
        steps={[
          { label: lessonUi.steps.predict[lang], done: done.predict },
          { label: lessonUi.steps.explain[lang], done: done.explain },
          { label: lessonUi.steps.watch[lang], done: done.watch },
          { label: lessonUi.steps.manip[lang], done: done.manip },
          { label: lessonUi.steps.checkpoint[lang], done: done.checkpoint },
          { label: lessonUi.steps.miniCheck[lang], done: done.miniCheck },
        ]}
      />

      <section className={styles.mission} aria-label={lessonUi.mission[lang]}>
        <h2>{lessonUi.mission[lang]}</h2>
        <p>{inter ? inter.mission[lang] : lesson.hook[lang]}</p>
      </section>

      {inter && (
        <section className="section">
          <div className={`${styles.card} ${styles.cardPredict}`}>
            <h3>{lessonUi.predict[lang]}</h3>
            <p className={styles.sub}>{lessonUi.predictSub[lang]}</p>
            <ChoiceCard
              choice={inter.predict}
              lang={lang}
              xp={SESSION_XP.predict}
              onSolved={(firstTry) => mark("predict", firstTry ? SESSION_XP.predict : 0)}
            />
          </div>
        </section>
      )}

      <section className="section">
        <h2>{ui.explain[lang]}</h2>
        <ExplainSteps explain={lesson.explain} terms={lesson.terms} lang={lang} onAllRead={onExplainRead} />
      </section>

      <section className="section">
        <h2>{ui.watch[lang]}</h2>
        <div className={styles.animWrap}>
          <Animation steps={lesson.animation} lang={lang} onStepChange={onAnimStep} />
        </div>
      </section>

      {inter && (
        <section className="section">
          <h2>{lessonUi.tryItYourself[lang]}</h2>
          <div className={styles.card}>
            <Manipulative manip={inter.manip} lang={lang} xp={SESSION_XP.manip} onReached={onManipReached} />
          </div>
        </section>
      )}

      <section className="section">
        <h2>{ui.example[lang]}</h2>
        <p className="exercise-q">{lesson.example.question[lang]}</p>
        <ol className="steps">
          {lesson.example.steps.map((s, i) => <li key={i}>{s[lang]}</li>)}
        </ol>
      </section>

      {inter && (
        <section className="section">
          <div className={`${styles.card} ${styles.cardCheckpoint}`}>
            <h3>{lessonUi.checkpoint[lang]}</h3>
            <p className={styles.sub}>{lessonUi.checkpointSub[lang]}</p>
            <ChoiceCard
              choice={inter.checkpoint}
              lang={lang}
              xp={SESSION_XP.checkpoint}
              onSolved={(firstTry) => mark("checkpoint", firstTry ? SESSION_XP.checkpoint : 0)}
            />
          </div>
        </section>
      )}

      <section className="section">
        <h2>{ui.commonMistake[lang]}</h2>
        <div className="callout mistake"><p style={{ margin: 0 }}>{lesson.mistake[lang]}</p></div>
      </section>

      <section className="section">
        <h2>{ui.remember[lang]}</h2>
        <ul className="remember">
          {lesson.remember.map((r, i) => <li key={i}>{r[lang]}</li>)}
        </ul>
      </section>

      <section className="section">
        <h2>{ui.miniCheck[lang]}</h2>
        <p className="exercise-q">{lesson.check.question[lang]}</p>
        <div className="options" role="group" aria-label={ui.miniCheck[lang]}>
          {lesson.check.options.map((opt, i) => (
            <button key={i}
              className={`option${selected === i ? " selected" : ""}${
                checked !== null && i === lesson.check.answer ? " right" : ""}${
                checked === false && selected === i ? " wrong" : ""}`}
              onClick={() => { setSelected(i); setChecked(null); }}
              aria-pressed={selected === i}>
              {opt}
            </button>
          ))}
        </div>
        {checked === null ? (
          <button className="btn primary" disabled={selected === null}
            onClick={() => {
              const ok = selected === lesson.check.answer;
              setChecked(ok);
              setMiniAttempts((a) => a + 1);
              // XP di sessione solo al primo tentativo, come predict/checkpoint.
              if (ok) mark("miniCheck", miniAttempts === 0 ? SESSION_XP.miniCheck : 0);
            }}>
            {ui.checkAnswer[lang]}
          </button>
        ) : (
          <div className={`feedback ${checked ? "ok" : "no"}`} aria-live="polite">
            <p>
              <b>{checked ? ui.correct[lang] : ui.notYet[lang]}</b>
              {checked && miniAttempts === 1 && <span className={styles.xpBadge}>+{SESSION_XP.miniCheck} XP</span>}
            </p>
            <p>{lesson.check.explain[lang]}</p>
            {!checked && (
              <button className="btn ghost small-btn" style={{ marginTop: 12 }}
                onClick={() => { setChecked(null); setSelected(null); }}>
                {ui.tryAgain[lang]}
              </button>
            )}
          </div>
        )}
      </section>

      {inter && (
        <section className="section">
          <div className={styles.tryIt}>
            <h3>{lessonUi.tryIt[lang]}: {block.labTitle[lang]}</h3>
            <p>{inter.tryIt[lang]}</p>
            <p className={styles.sub}>{block.labGoal[lang]}</p>
            <Link className="btn primary" href={`/labor/${block.code}`}>
              {lessonUi.toLab[lang]}: {block.labTitle[lang]} (+{block.labXp} XP) →
            </Link>
          </div>
        </section>
      )}

      <section className="section">
        <p className="small">
          {lessonUi.sessionXp[lang]}: {sessionXp}/20 XP. {lessonUi.sessionXpNote[lang]}
        </p>
        {alreadyDone || justDone ? (
          <>
            <p><b>✓ {ui.lessonDoneMsg[lang]}</b></p>
            <div className="cta-row">
              {nextLesson ? (
                <Link className="btn primary" href={`/lektion/${nextLesson.id}`}>
                  {ui.next[lang]}: {nextLesson.title[lang]} →
                </Link>
              ) : (
                <Link className="btn primary" href={`/labor/${block.code}`}>{ui.labChallenge[lang]}: {block.labTitle[lang]} →</Link>
              )}
              <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
            </div>
          </>
        ) : (
          <button className="btn primary"
            onClick={() => { completeLesson(lesson.id); setJustDone(true); }}>
            {ui.finishLesson[lang]}
          </button>
        )}
      </section>
    </article>
  );
}
