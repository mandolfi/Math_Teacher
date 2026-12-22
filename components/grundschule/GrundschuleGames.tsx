"use client";
// Grundschule Klasse 1 (6–7 anni): giochi quasi senza testo.
// Scelta XP: i giochi NON usano useProgress; ricevono `onXp(type)` dalla
// pagina, che chiama recordExercise(true, true, undefined,
// { type: "grundschule-<gioco>", block: "1" }) una volta per sessione
// riuscita (anti-farming già nel provider). `lang` serve solo alle piccole
// etichette per i genitori: per il bambino tutto è immagini + TTS tedesco.
// Niente Boss/timer/combo: sessioni brevi (5–6 compiti), stelle e lodi,
// un tocco sbagliato incoraggia e si riprova, senza penalità.
import { useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/i18n";
import {
  AMPEL, BODY_PARTS, COLORS, ENCOURAGE, NUMBERS, PRAISE, SEASONS, SHAPES,
  additionRound, countingRound, letterRound, makeChoices, pickRound,
} from "@/lib/grundschule-content";
import LetterTrace, { speakDe } from "./LetterTrace";

export type GrundschuleGameId = "letters" | "trace" | "counting" | "shapes" | "hsu";

export const GRUNDSCHULE_GAMES: {
  id: GrundschuleGameId; icon: string; label: Record<Lang, string>;
}[] = [
  { id: "letters", icon: "🔤", label: { de: "Buchstaben", it: "Lettere", en: "Letters" } },
  { id: "trace", icon: "✏️", label: { de: "Nachmalen", it: "Traccia la lettera", en: "Trace letters" } },
  { id: "counting", icon: "🔢", label: { de: "Zählen", it: "Contare", en: "Counting" } },
  { id: "shapes", icon: "🔺", label: { de: "Formen & Farben", it: "Forme e colori", en: "Shapes & colours" } },
  { id: "hsu", icon: "🌳", label: { de: "Natur & Straße", it: "Natura e strada", en: "Nature & road safety" } },
];

const choiceBtn: React.CSSProperties = {
  minWidth: 104, minHeight: 110, fontSize: 64, borderRadius: 30, lineHeight: 1,
  border: "4px solid var(--ink)", background: "#fff", padding: 10,
};
const speakerBtn: React.CSSProperties = {
  minWidth: 88, minHeight: 88, fontSize: 44, borderRadius: 28, lineHeight: 1,
  border: "4px solid var(--ink)", background: "#e7f3ee",
};

function Stars({ stars, total }: { stars: number; total: number }) {
  return (
    <div style={{ fontSize: 40, textAlign: "center", minHeight: 56 }} aria-hidden>
      {"⭐".repeat(stars)}{"☆".repeat(Math.max(0, total - stars))}
    </div>
  );
}

function Celebration({ stars, onRestart }: { stars: number; onRestart: () => void }) {
  return (
    <div style={{ textAlign: "center", padding: 24 }}>
      <div style={{ fontSize: 96 }} aria-hidden>🎉</div>
      <div style={{ fontSize: 56 }} aria-label={`${stars} Sterne`}>{"⭐".repeat(stars)}</div>
      <button type="button" onClick={onRestart} aria-label="Noch einmal"
        style={{ ...speakerBtn, background: "#fdeecb" }}>↻</button>
    </div>
  );
}

/** Sessione breve: avanza a ogni risposta giusta, XP una sola volta alla fine. */
function useSession(total: number, type: string, onXp: (type: string) => void) {
  const [index, setIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [done, setDone] = useState(false);
  const [message, setMessage] = useState("");
  const xpSent = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const succeed = (extraSpeak = "") => {
    setStars((s) => s + 1);
    setMessage("⭐");
    speakDe(`${PRAISE[index % PRAISE.length]} ${extraSpeak}`.trim());
    timer.current = setTimeout(() => {
      setMessage("");
      if (index + 1 >= total) {
        setDone(true);
        if (!xpSent.current) { xpSent.current = true; onXp(type); }
      } else setIndex(index + 1);
    }, 1100);
  };
  const encourage = () => {
    setMessage("💪");
    speakDe(ENCOURAGE[index % ENCOURAGE.length]);
  };
  const restart = () => {
    xpSent.current = false;
    setIndex(0); setStars(0); setDone(false); setMessage("");
  };
  return { index, stars, done, message, succeed, encourage, restart };
}

interface Choice { id: string; node: React.ReactNode; label: string; correct: boolean }

/** Griglia di scelte enormi: sbagliata = si spegne e si riprova, senza punizioni. */
function Choices({ choices, roundKey, onCorrect, onWrong }: {
  choices: Choice[]; roundKey: string;
  onCorrect: () => void; onWrong: () => void;
}) {
  const [wrong, setWrong] = useState<Set<string>>(new Set());
  const [right, setRight] = useState<string | null>(null);
  useEffect(() => { setWrong(new Set()); setRight(null); }, [roundKey]);
  return (
    <div style={{ display: "flex", justifyContent: "center", gap: 18, flexWrap: "wrap", marginTop: 18 }}>
      {choices.map((c) => (
        <button key={c.id} type="button" aria-label={c.label} disabled={wrong.has(c.id) || right !== null}
          style={{
            ...choiceBtn,
            opacity: wrong.has(c.id) ? 0.25 : 1,
            background: right === c.id ? "#c8ecd9" : "#fff",
            borderColor: right === c.id ? "var(--teal)" : "var(--ink)",
          }}
          onClick={() => {
            if (c.correct) { setRight(c.id); onCorrect(); }
            else { setWrong((w) => new Set(w).add(c.id)); onWrong(); }
          }}>
          {c.node}
        </button>
      ))}
    </div>
  );
}

function Prompt({ children, speakText }: { children: React.ReactNode; speakText: string }) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 18, flexWrap: "wrap" }}>
      {children}
      <button type="button" style={speakerBtn} aria-label="Anhören"
        onClick={() => speakDe(speakText)}>🔊</button>
    </div>
  );
}

const TOTAL = 6;

// 1) Deutsch Buchstaben: lettera grande + TTS, tocca la figura giusta.
function LettersGame({ seed, onXp }: { seed: number; onXp: (t: string) => void }) {
  const s = useSession(TOTAL, "grundschule-letters", onXp);
  const [roundSeed, setRoundSeed] = useState(seed);
  if (s.done) return <Celebration stars={s.stars} onRestart={() => { setRoundSeed((v) => v + 211); s.restart(); }} />;
  const round = letterRound(roundSeed + s.index * 31);
  const speakText = `${round.target.letter}. ${round.target.letter} wie ${round.target.word}. Finde: ${round.target.word}!`;
  return (
    <div style={{ textAlign: "center" }}>
      <Stars stars={s.stars} total={TOTAL} />
      <Prompt speakText={speakText}>
        <span style={{ fontSize: 110, fontWeight: 800, lineHeight: 1 }}>{round.target.letter}</span>
      </Prompt>
      <Choices roundKey={`${roundSeed}-${s.index}`}
        choices={round.choices.map((l) => ({
          id: l.letter, node: l.emoji, label: l.word, correct: l.letter === round.target.letter,
        }))}
        onCorrect={() => s.succeed(`${round.target.letter} wie ${round.target.word}.`)}
        onWrong={s.encourage} />
      <div style={{ fontSize: 52, minHeight: 68 }} aria-live="polite">{s.message}</div>
    </div>
  );
}

// 3) Mathe Zählen: tocca gli oggetti uno a uno, poi il numero giusto;
//    addizioni entro 10 con due gruppi toccabili.
function CountingGame({ seed, onXp }: { seed: number; onXp: (t: string) => void }) {
  const s = useSession(TOTAL, "grundschule-counting", onXp);
  const [roundSeed, setRoundSeed] = useState(seed);
  const [tapped, setTapped] = useState<Set<string>>(new Set());
  useEffect(() => { setTapped(new Set()); }, [s.index, roundSeed]);
  if (s.done) return <Celebration stars={s.stars} onRestart={() => { setRoundSeed((v) => v + 307); s.restart(); }} />;

  const isAddition = s.index % 2 === 1;
  const add = additionRound(roundSeed + s.index * 41);
  const cnt = countingRound(roundSeed + s.index * 41);
  const groups = isAddition ? [add.a, add.b] : [cnt.count];
  const object = isAddition ? add.object : cnt.object;
  const answer = isAddition ? add.sum : cnt.count;
  const choices = isAddition ? add.choices : cnt.choices;
  const totalObjects = groups.reduce((n, g) => n + g, 0);
  const allTapped = tapped.size >= totalObjects;
  const speakText = isAddition
    ? `Zähle alle ${object.name}. Wie viele sind es zusammen?`
    : `Zähle die ${object.name}. Wie viele sind es?`;

  const tap = (id: string) => {
    if (tapped.has(id)) return;
    const next = new Set(tapped).add(id);
    setTapped(next);
    const word = NUMBERS.find((n) => n.value === next.size)?.word;
    if (word) speakDe(word);
  };

  return (
    <div style={{ textAlign: "center" }}>
      <Stars stars={s.stars} total={TOTAL} />
      <Prompt speakText={speakText}>
        <span style={{ fontSize: 72 }} aria-hidden>{isAddition ? "➕" : "👆"}</span>
      </Prompt>
      <div style={{ display: "flex", justifyContent: "center", gap: 34, flexWrap: "wrap", marginTop: 14 }}>
        {groups.map((size, gi) => (
          <div key={gi} style={{
            display: "flex", gap: 8, flexWrap: "wrap", justifyContent: "center",
            maxWidth: 340, padding: 12, borderRadius: 26,
            background: gi === 0 ? "#fff7e6" : "#eef4f1", border: "3px dashed var(--amber)",
          }}>
            {Array.from({ length: size }, (_, i) => {
              const id = `${gi}-${i}`;
              const on = tapped.has(id);
              return (
                <button key={id} type="button" aria-label={object.name} aria-pressed={on}
                  onClick={() => tap(id)}
                  style={{
                    minWidth: 76, minHeight: 76, fontSize: 50, borderRadius: 22, lineHeight: 1,
                    border: on ? "4px solid var(--teal)" : "3px solid var(--line)",
                    background: on ? "#c8ecd9" : "#fff",
                    transform: on ? "scale(1.08)" : "none",
                  }}>
                  {object.emoji}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      <div style={{ fontSize: 44, minHeight: 60 }} aria-live="polite">
        {s.message || (allTapped ? "❓" : "👆")}
      </div>
      <div style={{ display: "flex", justifyContent: "center", gap: 18, flexWrap: "wrap" }}>
        {choices.map((n) => (
          <button key={n} type="button" disabled={!allTapped} aria-label={`Zahl ${n}`}
            style={{ ...choiceBtn, opacity: allTapped ? 1 : 0.35, fontWeight: 800 }}
            onClick={() => (n === answer
              ? s.succeed(`${NUMBERS.find((x) => x.value === answer)?.word ?? answer}!`)
              : s.encourage())}>
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

// 4) Formen & Farben: match forma o colore.
function ShapesGame({ seed, onXp }: { seed: number; onXp: (t: string) => void }) {
  const s = useSession(TOTAL, "grundschule-shapes", onXp);
  const [roundSeed, setRoundSeed] = useState(seed);
  if (s.done) return <Celebration stars={s.stars} onRestart={() => { setRoundSeed((v) => v + 401); s.restart(); }} />;

  const isColor = s.index % 2 === 1;
  const rs = roundSeed + s.index * 53;
  let promptNode: React.ReactNode;
  let speakText: string;
  let choices: Choice[];
  if (isColor) {
    const [target] = pickRound(COLORS.filter((c) => c.id !== "weiss"), 1, rs);
    promptNode = <span style={{ fontSize: 110, lineHeight: 1, color: target.hex }}>★</span>;
    speakText = `Finde die Farbe ${target.name}!`;
    choices = makeChoices(target, COLORS, rs, 3, (c) => c.id).map((c) => ({
      id: c.id, label: c.name, correct: c.id === target.id,
      node: <span style={{
        display: "inline-block", width: 72, height: 72, borderRadius: "50%",
        background: c.hex, border: "3px solid var(--line)", verticalAlign: "middle",
      }} />,
    }));
  } else {
    const [target] = pickRound(SHAPES, 1, rs);
    const [ink] = pickRound(COLORS.filter((c) => c.id !== "weiss" && c.id !== "gelb"), 1, rs + 3);
    promptNode = <span style={{ fontSize: 110, lineHeight: 1, color: "var(--ink)" }}>{target.symbol}</span>;
    speakText = `Finde: ${target.name}!`;
    choices = makeChoices(target, SHAPES, rs, 3, (sh) => sh.id).map((sh) => ({
      id: sh.id, label: sh.name, correct: sh.id === target.id,
      node: <span style={{ color: ink.hex }}>{sh.symbol}</span>,
    }));
  }
  return (
    <div style={{ textAlign: "center" }}>
      <Stars stars={s.stars} total={TOTAL} />
      <Prompt speakText={speakText}>{promptNode}</Prompt>
      <Choices roundKey={`${roundSeed}-${s.index}`} choices={choices}
        onCorrect={() => s.succeed()} onWrong={s.encourage} />
      <div style={{ fontSize: 52, minHeight: 68 }} aria-live="polite">{s.message}</div>
    </div>
  );
}

// 5) HSU: stagioni, Ampel (sicurezza stradale), corpo via TTS.
function HsuGame({ seed, onXp }: { seed: number; onXp: (t: string) => void }) {
  const s = useSession(TOTAL, "grundschule-hsu", onXp);
  const [roundSeed, setRoundSeed] = useState(seed);
  if (s.done) return <Celebration stars={s.stars} onRestart={() => { setRoundSeed((v) => v + 503); s.restart(); }} />;

  const rs = roundSeed + s.index * 67;
  const kind = s.index % 3;
  let promptNode: React.ReactNode;
  let speakText: string;
  let choices: Choice[];
  if (kind === 0) {
    const [season] = pickRound(SEASONS, 1, rs);
    promptNode = <span style={{ fontSize: 110, lineHeight: 1 }}>{season.emoji}</span>;
    speakText = `Es ist ${season.name}. Was passt zum ${season.name}?`;
    choices = makeChoices(season, SEASONS, rs, 3, (x) => x.id).map((x) => ({
      id: x.id, node: x.match.emoji, label: x.match.label, correct: x.id === season.id,
    }));
  } else if (kind === 1) {
    const goMode = Math.floor(s.index / 3) % 2 === 0;
    if (goMode) {
      promptNode = <span style={{ fontSize: 110, lineHeight: 1 }}>🚶</span>;
      speakText = "Du willst über die Straße gehen. Bei welcher Ampelfarbe darfst du gehen?";
      const opts = [
        { id: "rot", label: "Rot", hex: AMPEL.rot.hex, correct: false },
        { id: "gelb", label: "Gelb", hex: "#fdd835", correct: false },
        { id: "gruen", label: "Grün", hex: AMPEL.gruen.hex, correct: true },
      ];
      choices = makeChoices(opts[2], opts, rs, 3, (o) => o.id).map((o) => ({
        id: o.id, label: o.label, correct: o.correct,
        node: <span style={{
          display: "inline-block", width: 72, height: 72, borderRadius: "50%",
          background: o.hex, border: "3px solid var(--line)", verticalAlign: "middle",
        }} />,
      }));
    } else {
      promptNode = (
        <span aria-hidden style={{
          display: "inline-grid", gap: 8, background: "#212121", borderRadius: 24, padding: 14,
        }}>
          <span style={{ width: 56, height: 56, borderRadius: "50%", background: AMPEL.rot.hex }} />
          <span style={{ width: 56, height: 56, borderRadius: "50%", background: "#424242" }} />
        </span>
      );
      speakText = "Die Ampel ist rot. Was machst du?";
      choices = [
        { id: "stopp", node: AMPEL.rot.emoji, label: "Stopp, warten", correct: true },
        { id: "gehen", node: AMPEL.gruen.emoji, label: "Gehen", correct: false },
        { id: "rennen", node: "🏃", label: "Rennen", correct: false },
      ];
      choices = makeChoices(choices[0], choices, rs, 3, (c) => c.id);
    }
  } else {
    const [part] = pickRound(BODY_PARTS, 1, rs);
    promptNode = <span style={{ fontSize: 110, lineHeight: 1 }}>🧒</span>;
    speakText = `Zeig mir: ${part.name}!`;
    choices = makeChoices(part, BODY_PARTS, rs, 3, (b) => b.id).map((b) => ({
      id: b.id, node: b.emoji, label: b.name, correct: b.id === part.id,
    }));
  }
  return (
    <div style={{ textAlign: "center" }}>
      <Stars stars={s.stars} total={TOTAL} />
      <Prompt speakText={speakText}>{promptNode}</Prompt>
      <Choices roundKey={`${roundSeed}-${s.index}`} choices={choices}
        onCorrect={() => s.succeed()} onWrong={s.encourage} />
      <div style={{ fontSize: 52, minHeight: 68 }} aria-live="polite">{s.message}</div>
    </div>
  );
}

export default function GrundschuleGame({ game, lang, onXp }: {
  game: GrundschuleGameId;
  lang: Lang;
  onXp: (type: string) => void;
}) {
  const [seed, setSeed] = useState(11);
  useEffect(() => { setSeed(Date.now() % 100000); }, [game]);
  const meta = GRUNDSCHULE_GAMES.find((g) => g.id === game);
  return (
    <section aria-label={meta?.label[lang]}>
      {game === "letters" && <LettersGame key={seed} seed={seed} onXp={onXp} />}
      {game === "trace" && <LetterTrace onXp={onXp} />}
      {game === "counting" && <CountingGame key={seed} seed={seed} onXp={onXp} />}
      {game === "shapes" && <ShapesGame key={seed} seed={seed} onXp={onXp} />}
      {game === "hsu" && <HsuGame key={seed} seed={seed} onXp={onXp} />}
    </section>
  );
}
