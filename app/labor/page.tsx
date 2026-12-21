"use client";
import Link from "next/link";
import { blocks } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

export default function LaborIndex() {
  const { p } = useProgress();
  const lang = p.lang;
  return (
    <>
      <h1>{ui.labsTitle[lang]}</h1>
      <p className="lead">{ui.labsSub[lang]}</p>
      <div className="lab-grid">
        {blocks.map((b) => {
          const done = p.labsDone.includes(b.code);
          return (
            <div className="card" key={b.code}>
              <p className="eyebrow">{b.code} · {fill(ui.hours[lang], { n: b.hours })} · {b.labXp} XP</p>
              <h3>{b.labTitle[lang]}</h3>
              <p>{b.labGoal[lang]}</p>
              <div className="cta-row">
                <Link className="btn primary" href={`/labor/${b.code}`}>
                  {done ? `✓ ${ui.retryLab[lang]}` : ui.startLab[lang]}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
