"use client";
import Link from "next/link";
import { blocks, firstBlock } from "@/lib/content";
import { fill, ui, type L } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

const labName: L = {
  de: "Labor-Challenge: Die lebendige Zahlengerade",
  it: "Laboratorio-challenge: La retta numerica viva",
  en: "Lab challenge: The living number line",
};
const exName: L = {
  de: "Übungsaufgaben zu 5.1.1 (3 Stufen, mit Fehlerdiagnose)",
  it: "Esercizi sul blocco 5.1.1 (3 livelli, con diagnosi degli errori)",
  en: "Practice for 5.1.1 (3 levels, with error diagnosis)",
};

export default function Kurs() {
  const { p, xp, reset } = useProgress();
  const lang = p.lang;
  const doneCount = firstBlock.lessons.filter((l) => p.lessonsDone.includes(l.id)).length;
  const nextLesson = firstBlock.lessons.find((l) => !p.lessonsDone.includes(l.id));
  const blockDone = doneCount === firstBlock.lessons.length && p.labDone;
  const next = nextLesson
    ? { href: `/lektion/${nextLesson.id}`, label: `${ui.lesson[lang]}: ${nextLesson.title[lang]}` }
    : !p.labDone
      ? { href: "/labor", label: labName[lang] }
      : { href: "/uebungen", label: exName[lang] };

  return (
    <>
      <h1>{ui.mapTitle[lang]}</h1>
      <p className="lead">★ {xp} XP · {fill(ui.solvedCount[lang], { n: p.solved })}</p>

      <div className="card" style={{ borderColor: "var(--teal)" }}>
        <h3>{ui.nextStep[lang]}</h3>
        <p style={{ marginBottom: 14 }}>{next.label}</p>
        <Link className="btn primary" href={next.href}>{ui.next[lang]} →</Link>
      </div>

      <div className="block-list">
        {blocks.map((b) => {
          const isFirst = b.code === firstBlock.code;
          return (
            <div key={b.code} className={`block-row${b.available ? "" : " soon"}`}
              style={{ flexDirection: "column", alignItems: "stretch" }}>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                <span className="block-code">{b.code}</span>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <h3>{b.nameDe}</h3>
                  <p>{b.short[lang]}</p>
                  <p className="small">{fill(ui.hours[lang], { n: b.hours })}</p>
                </div>
                <span className={`badge${isFirst && blockDone ? " done" : b.available ? "" : " soon"}`}>
                  {!b.available
                    ? ui.comingSoon[lang]
                    : blockDone
                      ? `✓ ${ui.done[lang]}`
                      : doneCount > 0 || p.labDone
                        ? ui.inProgress[lang]
                        : ui.todo[lang]}
                </span>
              </div>

              {isFirst && (
                <>
                  <div className="lesson-list">
                    {b.lessons.map((l, i) => {
                      const done = p.lessonsDone.includes(l.id);
                      return (
                        <Link key={l.id} href={`/lektion/${l.id}`} className="lesson-row">
                          <span className={`lesson-num${done ? " done" : ""}`}>{done ? "✓" : i + 1}</span>
                          <span><b>{l.title[lang]}</b></span>
                          <span className="meta">{fill(ui.minutes[lang], { n: l.minutes })} · 20 XP</span>
                        </Link>
                      );
                    })}
                    <Link href="/labor" className="lesson-row">
                      <span className={`lesson-num${p.labDone ? " done" : ""}`}>{p.labDone ? "✓" : "⚗"}</span>
                      <span><b>{labName[lang]}</b></span>
                      <span className="meta">60 XP</span>
                    </Link>
                    <Link href="/uebungen" className="lesson-row">
                      <span className="lesson-num">✎</span>
                      <span><b>{exName[lang]}</b></span>
                      <span className="meta">5 XP</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          );
        })}
      </div>

      <p style={{ marginTop: 34 }}>
        <button className="btn ghost small-btn"
          onClick={() => { if (confirm(ui.resetConfirm[lang])) reset(); }}>
          {ui.resetProgress[lang]}
        </button>
      </p>
    </>
  );
}
