"use client";
import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blocks } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { weakPrerequisites } from "@/lib/adaptive";
import Lab511 from "@/components/labs/Lab511";
import Lab512 from "@/components/labs/Lab512";
import Lab52 from "@/components/labs/Lab52";
import Lab531 from "@/components/labs/Lab531";
import Lab532 from "@/components/labs/Lab532";
import Lab541 from "@/components/labs/Lab541";
import Lab542 from "@/components/labs/Lab542";

const LABS: Record<string, React.ComponentType<{ lang: "de" | "it" | "en"; onComplete: () => void }>> = {
  "5.1.1": Lab511,
  "5.1.2": Lab512,
  "5.2": Lab52,
  "5.3.1": Lab531,
  "5.3.2": Lab532,
  "5.4.1": Lab541,
  "5.4.2": Lab542,
};

export default function LaborPage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = use(params);
  const { p, completeLab } = useProgress();
  const lang = p.lang;
  const [started, setStarted] = useState(false);
  const [gameKey, setGameKey] = useState(0);
  const block = blocks.find((b) => b.code === code);
  if (!block || !LABS[code]) notFound();
  const Lab = LABS[code];
  const done = p.labsDone.includes(code);
  const weak = weakPrerequisites(code, p);

  return (
    <>
      <p className="eyebrow">{block.code} · {ui.labChallenge[lang]} · {block.labXp} XP</p>
      <h1>{block.labTitle[lang]}</h1>
      <p className="small">{block.nameDe}</p>

      {weak.length > 0 && (
        <div className="prereq-warn" role="note">
          <p style={{ margin: 0 }}>
            {fill(ui.prereqWarn[lang], { blocks: weak.join(", ") })}{" "}
            <Link href="/wiederholen">{ui.navReview[lang]} →</Link>
          </p>
        </div>
      )}

      {!started ? (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{ui.yourGoal[lang]}</h2>
          <p>{block.labGoal[lang]}</p>
          {done && <p><b>✓ {ui.labWon[lang]} (+{block.labXp} XP)</b></p>}
          <button className="btn primary" onClick={() => setStarted(true)}>
            {done ? ui.retryLab[lang] : `${ui.startLab[lang]} ▶`}
          </button>
        </div>
      ) : (
        <Lab
          key={gameKey}
          lang={lang}
          onComplete={() => completeLab(code, block.labXp)}
        />
      )}

      <div className="cta-row" style={{ marginTop: 26 }}>
        <Link className="btn ghost" href={`/uebungen?block=${code}`}>{ui.exercises[lang]} {code} →</Link>
        <Link className="btn ghost" href="/labor">{ui.labsTitle[lang]}</Link>
        <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
        {started && (
          <button className="btn ghost" onClick={() => setGameKey((k) => k + 1)}>
            ↻ {ui.retryLab[lang]}
          </button>
        )}
      </div>
    </>
  );
}
