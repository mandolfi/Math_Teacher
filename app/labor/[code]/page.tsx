"use client";
import { use, useState } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { blocks } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { weakPrerequisites } from "@/lib/adaptive";
import dynamic from "next/dynamic";
import type { Lang } from "@/lib/i18n";

// Code-splitting (fase 4): ogni laboratorio è un chunk separato, caricato
// solo quando il bambino lo avvia davvero — la pagina del laboratorio e
// il resto del sito non pagano il peso di tutti e 7 i lab.
const LAB_LOADING: Record<Lang, string> = {
  de: "Labor wird geladen …",
  it: "Caricamento del laboratorio …",
  en: "Loading the lab …",
};

function LabLoading() {
  const { p } = useProgress();
  return (
    <div className="lab-stage" role="status" aria-live="polite">
      <p style={{ margin: 0 }}>⚗ {LAB_LOADING[p.lang]}</p>
    </div>
  );
}

const Lab511 = dynamic(() => import("@/components/labs/Lab511"), { ssr: false, loading: LabLoading });
const Lab512 = dynamic(() => import("@/components/labs/Lab512"), { ssr: false, loading: LabLoading });
const Lab52 = dynamic(() => import("@/components/labs/Lab52"), { ssr: false, loading: LabLoading });
const Lab531 = dynamic(() => import("@/components/labs/Lab531"), { ssr: false, loading: LabLoading });
const Lab532 = dynamic(() => import("@/components/labs/Lab532"), { ssr: false, loading: LabLoading });
const Lab541 = dynamic(() => import("@/components/labs/Lab541"), { ssr: false, loading: LabLoading });
const Lab542 = dynamic(() => import("@/components/labs/Lab542"), { ssr: false, loading: LabLoading });
// fase 5: Klasse 6
const Lab611 = dynamic(() => import("@/components/labs/Lab611"), { ssr: false, loading: LabLoading });
const Lab612 = dynamic(() => import("@/components/labs/Lab612"), { ssr: false, loading: LabLoading });
const Lab613 = dynamic(() => import("@/components/labs/Lab613"), { ssr: false, loading: LabLoading });
const Lab614 = dynamic(() => import("@/components/labs/Lab614"), { ssr: false, loading: LabLoading });
const Lab615 = dynamic(() => import("@/components/labs/Lab615"), { ssr: false, loading: LabLoading });
const Lab621 = dynamic(() => import("@/components/labs/Lab621"), { ssr: false, loading: LabLoading });
const Lab622 = dynamic(() => import("@/components/labs/Lab622"), { ssr: false, loading: LabLoading });
const Lab63 = dynamic(() => import("@/components/labs/Lab63"), { ssr: false, loading: LabLoading });

const LABS: Record<string, React.ComponentType<{ lang: "de" | "it" | "en"; onComplete: () => void }>> = {
  "5.1.1": Lab511,
  "5.1.2": Lab512,
  "5.2": Lab52,
  "5.3.1": Lab531,
  "5.3.2": Lab532,
  "5.4.1": Lab541,
  "5.4.2": Lab542,
  "6.1.1": Lab611,
  "6.1.2": Lab612,
  "6.1.3": Lab613,
  "6.1.4": Lab614,
  "6.1.5": Lab615,
  "6.2.1": Lab621,
  "6.2.2": Lab622,
  "6.3": Lab63,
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
