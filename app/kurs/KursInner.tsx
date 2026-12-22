"use client";
import Link from "next/link";
import { blocksForGrade, parseGradeParam } from "@/lib/classes";
import ClassSelector from "@/components/ClassSelector";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { blockStatus, weakPrerequisites, weakestTags } from "@/lib/adaptive";
import { errorNames } from "@/lib/i18n";
import { BlockBadgeChip, LevelCard } from "@/components/Badges";

export default function KursInner({ initialGrade }: { initialGrade?: number }) {
  const { p, xp, reset, setGrade } = useProgress();
  const lang = p.lang;
  const grade = parseGradeParam(initialGrade ? String(initialGrade) : null, p.currentGrade);
  const blocks = blocksForGrade(grade);
  const gradeLessons = blocks.flatMap((b) => b.lessons);
  const gradeLessonsDone = gradeLessons.filter((l) => p.lessonsDone.includes(l.id)).length;
  const gradeLabsDone = blocks.filter((b) => p.labsDone.includes(b.code)).length;

  // prossimo passo: prima lezione non fatta in ordine, poi laboratorio, poi ripasso/esercizi
  let next: { href: string; label: string } | null = null;
  for (const b of blocks) {
    const lesson = b.lessons.find((l) => !p.lessonsDone.includes(l.id));
    if (lesson) {
      next = { href: `/lektion/${lesson.id}`, label: `${b.code} · ${ui.lesson[lang]}: ${lesson.title[lang]}` };
      break;
    }
    if (!p.labsDone.includes(b.code)) {
      next = { href: `/labor/${b.code}`, label: `${b.code} · ${ui.labChallenge[lang]}: ${b.labTitle[lang]}` };
      break;
    }
  }
  if (!next) {
    next = weakestTags(p).length > 0
      ? { href: "/wiederholen", label: ui.reviewTitle[lang] }
      : { href: "/schulaufgabe", label: ui.examTitle[lang] };
  }
  const weak = weakestTags(p, 3);

  return (
    <>
      <h1>{ui.mapTitle[lang]}</h1>
      <ClassSelector grade={grade} lang={lang} basePath="/kurs" onSelect={setGrade} />
      <p className="lead">
        ★ {xp} XP · {fill(ui.solvedCount[lang], { n: p.solved })} ·{" "}
        {gradeLessonsDone}/{gradeLessons.length} {ui.lessons[lang]} · {gradeLabsDone}/{blocks.length} {ui.labsTitle[lang]}
      </p>
      <p className="small">{ui.exploreFree[lang]}</p>

      <LevelCard xp={xp} lang={lang} />

      <div className="card" style={{ borderColor: "var(--teal)" }}>
        <h3>{ui.nextStep[lang]}</h3>
        <p style={{ marginBottom: 14 }}>{next.label}</p>
        <Link className="btn primary" href={next.href}>{ui.next[lang]} →</Link>
        {weak.length > 0 && (
          <p className="small" style={{ marginTop: 14 }}>
            {ui.weakest[lang]}: {weak.map((w) => `${errorNames[w.tag][lang]} (${w.count})`).join(" · ")}{" "}
            <Link href="/wiederholen">{ui.navReview[lang]} →</Link>
          </p>
        )}
      </div>

      <div className="block-list">
        {blocks.map((b) => {
          const status = blockStatus(b.code, p);
          const weakPre = weakPrerequisites(b.code, p);
          return (
            <div key={b.code} className="block-row"
              style={{ flexDirection: "column", alignItems: "stretch" }}>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
                <span className="block-code">{b.code}</span>
                <div style={{ flex: 1, minWidth: 220 }}>
                  <h3>{b.nameDe}</h3>
                  <p>{b.short[lang]}</p>
                  <p className="small">{fill(ui.hours[lang], { n: b.hours })}</p>
                </div>
                <span style={{ display: "grid", gap: 8, justifyItems: "end" }}>
                  <span className={`badge${status === "done" ? " done" : ""}`}>
                    {status === "done" ? `✓ ${ui.done[lang]}` : status === "in-progress" ? ui.inProgress[lang] : ui.todo[lang]}
                  </span>
                  <BlockBadgeChip progress={p} block={b} lang={lang} />
                </span>
              </div>

              {weakPre.length > 0 && (
                <div className="prereq-warn" role="note">
                  <p style={{ margin: 0 }}>
                    {fill(ui.prereqWarn[lang], { blocks: weakPre.join(", ") })}{" "}
                    <Link href="/wiederholen">{ui.navReview[lang]} →</Link>
                  </p>
                </div>
              )}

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
                <Link href={`/labor/${b.code}`} className="lesson-row">
                  <span className={`lesson-num${p.labsDone.includes(b.code) ? " done" : ""}`}>
                    {p.labsDone.includes(b.code) ? "✓" : "⚗"}
                  </span>
                  <span><b>{ui.labChallenge[lang]}: {b.labTitle[lang]}</b></span>
                  <span className="meta">{b.labXp} XP</span>
                </Link>
                <Link href={`/uebungen?klasse=${grade}&block=${b.code}`} className="lesson-row">
                  <span className="lesson-num">✎</span>
                  <span><b>{ui.exercises[lang]} {b.code}</b></span>
                  <span className="meta">5 XP</span>
                </Link>
                <Link href={`/schulaufgabe?klasse=${grade}&block=${b.code}`} className="lesson-row">
                  <span className="lesson-num">✍</span>
                  <span><b>Schulaufgabe {b.code}</b></span>
                  <span className="meta">{ui.noCalculator[lang]}</span>
                </Link>
              </div>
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
