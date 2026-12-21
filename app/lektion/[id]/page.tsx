"use client";
import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { findLesson } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import Animation from "@/components/Animation";

export default function LessonPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const found = findLesson(id);
  const { p, completeLesson } = useProgress();
  const lang = p.lang;
  const [selected, setSelected] = useState<number | null>(null);
  const [checked, setChecked] = useState<null | boolean>(null);
  const [justDone, setJustDone] = useState(false);

  if (!found) notFound();
  const { block, lesson, index } = found;
  const alreadyDone = p.lessonsDone.includes(lesson.id);
  const nextLesson = block.lessons[index + 1];

  return (
    <article>
      <p className="eyebrow">
        {block.code} · {block.nameDe} · {ui.lesson[lang]} {index + 1}/{block.lessons.length} ·{" "}
        {fill(ui.minutes[lang], { n: lesson.minutes })}
      </p>
      <h1>{lesson.title[lang]}</h1>

      <section className="section">
        <h2>{ui.hook[lang]}</h2>
        <div className="callout"><p style={{ margin: 0 }}>{lesson.hook[lang]}</p></div>
      </section>

      <section className="section">
        <h2>{ui.explain[lang]}</h2>
        {lesson.explain.map((para, i) => <p key={i}>{para[lang]}</p>)}
        <div className="terms">
          <h3>{ui.terms[lang]}</h3>
          {lesson.terms.map((term) => (
            <div className="term" key={term.de}><b>{term.de}</b><span>{term.gloss[lang]}</span></div>
          ))}
        </div>
      </section>

      <section className="section">
        <h2>{ui.watch[lang]}</h2>
        <Animation steps={lesson.animation} lang={lang} />
      </section>

      <section className="section">
        <h2>{ui.example[lang]}</h2>
        <p className="exercise-q">{lesson.example.question[lang]}</p>
        <ol className="steps">
          {lesson.example.steps.map((s, i) => <li key={i}>{s[lang]}</li>)}
        </ol>
      </section>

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
            onClick={() => setChecked(selected === lesson.check.answer)}>
            {ui.checkAnswer[lang]}
          </button>
        ) : (
          <div className={`feedback ${checked ? "ok" : "no"}`} aria-live="polite">
            <p><b>{checked ? ui.correct[lang] : ui.notYet[lang]}</b></p>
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

      <section className="section">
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
