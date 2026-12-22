"use client";

// Vista genitore in sola lettura: progressi per blocco, punti forti/deboli
// in linguaggio semplice, cosa ripassare. Nessun dato extra raccolto.
import Link from "next/link";
import { blocks } from "@/lib/content";
import { GRADES, blocksForGrade } from "@/lib/classes";
import { blockStatus, weakestTags } from "@/lib/adaptive";
import { errorNames, fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { BadgeCollection, LevelCard } from "@/components/Badges";

export default function ParentView() {
  const { p, xp } = useProgress();
  const lang = p.lang;
  const weak = weakestTags(p, 3);
  const strongBlocks = blocks.filter((b) => blockStatus(b.code, p) === "done");
  const lastExam = p.schulaufgaben[0];

  let nextLabel: string | null = null;
  for (const b of blocksForGrade(p.currentGrade ?? 5)) {
    const lesson = b.lessons.find((l) => !p.lessonsDone.includes(l.id));
    if (lesson) { nextLabel = `${b.code} · ${lesson.title[lang]}`; break; }
    if (!p.labsDone.includes(b.code)) {
      nextLabel = `${b.code} · ${ui.labChallenge[lang]}: ${b.labTitle[lang]}`;
      break;
    }
  }

  return (
    <section className="section" aria-label={ui.parentTitle[lang]}>
      <h2>{ui.parentTitle[lang]}</h2>
      <p className="lead">{ui.parentSub[lang]}</p>
      <p>
        <b>★ {xp} XP</b> · {p.lessonsDone.length}/{blocks.reduce((n, b) => n + b.lessons.length, 0)} {ui.lessons[lang]} ·{" "}
        {p.labsDone.length}/{blocks.length} {ui.labsTitle[lang]} ·{" "}
        {fill(ui.solvedCount[lang], { n: p.solved })}
      </p>
      <LevelCard xp={xp} lang={lang} />
      <p className="small">
        {lastExam
          ? fill(ui.parentExamLast[lang], {
              score: lastExam.score, max: lastExam.maxScore, block: lastExam.block,
            })
          : ui.parentExamNone[lang]}
      </p>

      {GRADES.map((g) => (
        <div key={g.grade}>
          <h3 style={{ marginTop: 22 }}>{g.label[lang]}</h3>
          <div className="block-list">
        {blocksForGrade(g.grade).map((b) => {
          const lessonsDone = b.lessons.filter((l) => p.lessonsDone.includes(l.id)).length;
          const labDone = p.labsDone.includes(b.code);
          const pct = Math.round(((lessonsDone + (labDone ? 1 : 0)) / (b.lessons.length + 1)) * 100);
          const status = blockStatus(b.code, p);
          return (
            <div key={b.code} className="block-row">
              <span className="block-code">{b.code}</span>
              <div style={{ flex: 1, minWidth: 220 }}>
                <h3>{b.nameDe}</h3>
                <p>
                  {fill(ui.parentLessons[lang], { done: lessonsDone, total: b.lessons.length })}
                  {" · "}
                  {labDone ? `✓ ${ui.parentLabDone[lang]}` : ui.parentLabOpen[lang]}
                </p>
                <div className="parent-bar" role="progressbar" aria-valuenow={pct}
                  aria-valuemin={0} aria-valuemax={100} aria-label={`${b.code} ${pct}%`}>
                  <div className="parent-bar-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
              <span className={`badge${status === "done" ? " done" : ""}`}>
                {status === "done" ? `✓ ${ui.done[lang]}` : status === "in-progress" ? ui.inProgress[lang] : ui.todo[lang]}
              </span>
            </div>
          );
        })}
          </div>
        </div>
      ))}

      <div className="grid3">
        <div className="card">
          <h3>{ui.parentStrong[lang]}</h3>
          <p>
            {strongBlocks.length > 0
              ? strongBlocks.map((b) => `${b.code} ${b.nameDe}`).join(" · ")
              : ui.parentStrongEmpty[lang]}
          </p>
        </div>
        <div className="card">
          <h3>{ui.parentWeak[lang]}</h3>
          <p>
            {weak.length > 0
              ? weak.map((w) => `${errorNames[w.tag][lang]} (${w.count}×)`).join(" · ")
              : ui.parentWeakEmpty[lang]}
          </p>
        </div>
        <div className="card">
          <h3>{ui.parentRecommend[lang]}</h3>
          <p>
            {weak.length > 0
              ? ui.parentRecommendReview[lang]
              : nextLabel
                ? fill(ui.parentRecommendNext[lang], { next: nextLabel })
                : ui.parentWeakEmpty[lang]}
          </p>
          <p style={{ marginTop: 12 }}>
            <Link className="btn ghost small-btn" href={weak.length > 0 ? "/wiederholen" : "/kurs"}>
              {weak.length > 0 ? ui.navReview[lang] : ui.navMap[lang]} →
            </Link>
          </p>
        </div>
      </div>
      <BadgeCollection progress={p} blocks={blocks} lang={lang} />
    </section>
  );
}
