"use client";
// Challenge Englisch (Klasse 5+6): Word Builder / Vocabulary Arena.
// Aus Buchstaben-Kacheln 8 englische Wörter zum Hinweis bauen.
// onComplete genau einmal (auch nach Retry), Touch-Ziele >= 44px,
// kein horizontales Overflow bei 360px (flex-wrap + box-sizing).
import { useMemo, useRef, useState } from "react";
import type { L, Lang } from "@/lib/i18n";

const GOAL = 8;

interface Word { en: string; clue: L }
const POOL: Word[] = [
  { en: "pencil", clue: { de: "der Bleistift", it: "la matita", en: "you write and draw with it" } },
  { en: "teacher", clue: { de: "der Lehrer / die Lehrerin", it: "l'insegnante", en: "this person helps you learn at school" } },
  { en: "brother", clue: { de: "der Bruder", it: "il fratello", en: "a boy in your family, your parents' son" } },
  { en: "breakfast", clue: { de: "das Frühstück", it: "la colazione", en: "the first meal in the morning" } },
  { en: "football", clue: { de: "Fußball", it: "il calcio", en: "a ball game with two teams" } },
  { en: "library", clue: { de: "die Bibliothek", it: "la biblioteca", en: "you borrow books here" } },
  { en: "bridge", clue: { de: "die Brücke", it: "il ponte", en: "it goes over a river" } },
  { en: "holiday", clue: { de: "die Ferien / der Urlaub", it: "la vacanza", en: "free time, no school, often a trip" } },
  { en: "suitcase", clue: { de: "der Koffer", it: "la valigia", en: "your clothes for a trip go in it" } },
  { en: "cheese", clue: { de: "der Käse", it: "il formaggio", en: "yellow food made from milk" } },
  { en: "elephant", clue: { de: "der Elefant", it: "l'elefante", en: "a very big animal with a trunk" } },
  { en: "forest", clue: { de: "der Wald", it: "la foresta", en: "many trees together" } },
  { en: "exciting", clue: { de: "spannend", it: "avvincente", en: "a film you cannot stop watching is ..." } },
  { en: "tomorrow", clue: { de: "morgen", it: "domani", en: "the day after today" } },
  { en: "mountain", clue: { de: "der Berg", it: "la montagna", en: "very high, sometimes with snow on top" } },
  { en: "swimming", clue: { de: "Schwimmen", it: "il nuoto", en: "moving through water, a sport" } },
];

const txt = {
  title: { de: "Wort-Baumeister: Vocabulary Arena", it: "Costruttore di parole: Vocabulary Arena", en: "Word Builder: Vocabulary Arena" } as L,
  goal: {
    de: `Baue ${GOAL} englische Wörter aus den Buchstaben-Kacheln. Der Hinweis hilft dir. Zwei Buchstaben sind extra — Vorsicht!`,
    it: `Costruisci ${GOAL} parole inglesi con le tessere delle lettere. L'indizio ti aiuta. Due lettere sono in più — attenzione!`,
    en: `Build ${GOAL} English words from the letter tiles. The clue helps you. Two letters are extra — careful!`,
  } as L,
  clue: { de: "Hinweis", it: "Indizio", en: "Clue" } as L,
  word: { de: "Wort", it: "Parola", en: "Word" } as L,
  of: { de: "von", it: "di", en: "of" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  clear: { de: "Löschen", it: "Cancella", en: "Clear" } as L,
  back: { de: "Letzten Buchstaben weg", it: "Togli l'ultima lettera", en: "Remove last letter" } as L,
  next: { de: "Nächstes Wort", it: "Parola successiva", en: "Next word" } as L,
  right: { de: "Richtig gebaut!", it: "Costruita bene!", en: "Built correctly!" } as L,
  wrong: {
    de: "Noch nicht. Tipp: Sprich das Wort langsam und prüfe jeden Buchstaben. Du kannst Buchstaben wieder antippen, um sie zurückzulegen.",
    it: "Non ancora. Consiglio: pronuncia la parola lentamente e controlla ogni lettera. Tocca una lettera costruita per rimetterla indietro.",
    en: "Not yet. Tip: say the word slowly and check every letter. Tap a built letter to put it back.",
  } as L,
  mistakes: { de: "Fehlversuche", it: "Tentativi sbagliati", en: "Wrong attempts" } as L,
  won: { de: "Challenge geschafft!", it: "Challenge superata!", en: "Challenge cleared!" } as L,
  wonSub: {
    de: `${GOAL} Wörter richtig gebaut. Stark — so bleibt Vokabular im Kopf: Buchstabe für Buchstabe.`,
    it: `${GOAL} parole costruite bene. Bravo — così il vocabolario resta in testa: lettera per lettera.`,
    en: `${GOAL} words built correctly. Great — that is how vocabulary sticks: letter by letter.`,
  } as L,
  retry: { de: "Nochmal spielen (neue Wörter)", it: "Gioca ancora (parole nuove)", en: "Play again (new words)" } as L,
  tapHint: {
    de: "Tippe die Buchstaben in der richtigen Reihenfolge an.",
    it: "Tocca le lettere nell'ordine giusto.",
    en: "Tap the letters in the right order.",
  } as L,
};

/** Deterministischer Shuffle (kein Hydration-Mismatch, Retry = neuer Seed). */
function shuffled<T>(items: T[], seed: number): T[] {
  const out = [...items];
  let s = seed * 2654435761 % 4294967296;
  const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

interface Tile { id: number; letter: string }

function tilesFor(word: string, seed: number): Tile[] {
  const extra = shuffled("abcdefghijklmnopqrstuvwxyz".split(""), seed + 7)
    .filter((c) => !word.includes(c)).slice(0, 2);
  const letters = shuffled([...word.split(""), ...extra], seed + 13);
  // Nie schon gelöst anzeigen: falls die ersten Buchstaben das Wort ergeben, rotieren.
  if (letters.slice(0, word.length).join("") === word) letters.push(letters.shift()!);
  return letters.map((letter, id) => ({ id, letter }));
}

const btn: React.CSSProperties = {
  minHeight: 44, minWidth: 44, padding: "10px 16px", borderRadius: 12,
  border: "2px solid var(--line, #d8d8d8)", background: "var(--card, #fff)",
  color: "var(--ink, #1a1a1a)", fontWeight: 700, cursor: "pointer",
  boxSizing: "border-box", fontSize: "1rem",
};

export default function EnglischChallenge(
  { lang, onComplete }: { lang: Lang; onComplete: () => void },
) {
  const [seed, setSeed] = useState(1);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number[]>([]); // Tile-Ids in Bau-Reihenfolge
  const [feedback, setFeedback] = useState<"ok" | "wrong" | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [finished, setFinished] = useState(false);
  const completedRef = useRef(false);

  const words = useMemo(() => shuffled(POOL, seed).slice(0, GOAL), [seed]);
  const current = words[Math.min(idx, GOAL - 1)];
  const tiles = useMemo(
    () => tilesFor(current.en, seed * 100 + idx), [current.en, seed, idx]);
  const built = picked.map((id) => tiles.find((t) => t.id === id)?.letter ?? "").join("");
  const solved = feedback === "ok";

  const resetWord = () => { setPicked([]); setFeedback(null); };

  const check = () => {
    if (built === current.en) {
      setFeedback("ok");
      if (idx === GOAL - 1) {
        setFinished(true);
        if (!completedRef.current) { completedRef.current = true; onComplete(); }
      }
    } else {
      setFeedback("wrong");
      setMistakes((m) => m + 1);
    }
  };

  const retry = () => {
    // completedRef bleibt: onComplete() genau einmal, auch nach Retry.
    setSeed((s) => s + 1); setIdx(0); setMistakes(0); setFinished(false); resetWord();
  };

  return (
    <section style={{
      boxSizing: "border-box", width: "100%", maxWidth: 640, margin: "0 auto",
      padding: 16, borderRadius: 16, border: "2px solid var(--line, #d8d8d8)",
      background: "var(--card, #fff)", color: "var(--ink, #1a1a1a)",
      overflowWrap: "break-word",
    }}>
      <h3 style={{ margin: "0 0 6px", fontSize: "1.15rem" }}>{txt.title[lang]}</h3>
      <p style={{ margin: "0 0 12px", color: "var(--muted, #555)" }}>{txt.goal[lang]}</p>

      <div aria-hidden style={{
        height: 12, borderRadius: 999, background: "var(--line, #e5e5e5)",
        overflow: "hidden", marginBottom: 12,
      }}>
        <div style={{
          height: "100%", borderRadius: 999, background: "var(--teal, #0f766e)",
          width: `${((finished ? GOAL : idx + (solved ? 1 : 0)) / GOAL) * 100}%`,
          transition: "width .3s",
        }} />
      </div>
      <p style={{ margin: "0 0 12px", fontWeight: 700 }}>
        {txt.word[lang]} {Math.min(idx + 1, GOAL)} {txt.of[lang]} {GOAL}
        {" · "}{txt.mistakes[lang]}: {mistakes}
      </p>

      {finished ? (
        <div>
          <p style={{ fontSize: "1.25rem", fontWeight: 800, margin: "8px 0" }}>{txt.won[lang]}</p>
          <p style={{ margin: "0 0 16px" }}>{txt.wonSub[lang]}</p>
          <button type="button" style={btn} onClick={retry}>{txt.retry[lang]}</button>
        </div>
      ) : (
        <>
          <p style={{ margin: "0 0 4px" }}>
            <strong>{txt.clue[lang]}:</strong> {current.clue[lang]}
          </p>
          <p style={{ margin: "0 0 12px", color: "var(--muted, #555)" }}>{txt.tapHint[lang]}</p>

          {/* Gebautes Wort: Slots, antippen legt den Buchstaben zurück */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }} aria-label={built}>
            {current.en.split("").map((_, i) => {
              const tileId = picked[i];
              const letter = tileId === undefined ? "" : tiles.find((t) => t.id === tileId)?.letter ?? "";
              return (
                <button key={i} type="button" disabled={tileId === undefined || solved}
                  aria-label={letter ? `${letter} — ${txt.back[lang]}` : "·"}
                  onClick={() => { setPicked(picked.filter((_, j) => j !== i)); setFeedback(null); }}
                  style={{
                    ...btn, width: 44, padding: 0, fontSize: "1.2rem", textTransform: "uppercase",
                    borderStyle: letter ? "solid" : "dashed",
                    background: solved ? "var(--teal, #0f766e)" : "var(--card, #fff)",
                    color: solved ? "#fff" : "var(--ink, #1a1a1a)",
                    cursor: letter && !solved ? "pointer" : "default",
                  }}>
                  {letter || "·"}
                </button>
              );
            })}
          </div>

          {/* Buchstaben-Kacheln */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 14 }}>
            {tiles.map((tile) => {
              const used = picked.includes(tile.id);
              return (
                <button key={tile.id} type="button" disabled={used || solved || picked.length >= current.en.length}
                  aria-label={tile.letter}
                  onClick={() => { setPicked([...picked, tile.id]); setFeedback(null); }}
                  style={{
                    ...btn, width: 44, padding: 0, fontSize: "1.2rem", textTransform: "uppercase",
                    opacity: used ? 0.25 : 1,
                  }}>
                  {tile.letter}
                </button>
              );
            })}
          </div>

          <div aria-live="polite" style={{ minHeight: 24, marginBottom: 10, fontWeight: 700 }}>
            {feedback === "ok" && <span>{txt.right[lang]} <em>{current.en}</em></span>}
            {feedback === "wrong" && <span>{txt.wrong[lang]}</span>}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            {!solved && (
              <>
                <button type="button"
                  style={{ ...btn, background: "var(--teal, #0f766e)", color: "#fff", borderColor: "var(--teal, #0f766e)" }}
                  disabled={picked.length !== current.en.length} onClick={check}>
                  {txt.check[lang]}
                </button>
                <button type="button" style={btn} disabled={picked.length === 0}
                  onClick={() => { setPicked(picked.slice(0, -1)); setFeedback(null); }}>
                  {txt.back[lang]}
                </button>
                <button type="button" style={btn} disabled={picked.length === 0}
                  onClick={resetWord}>
                  {txt.clear[lang]}
                </button>
              </>
            )}
            {solved && idx < GOAL - 1 && (
              <button type="button"
                style={{ ...btn, background: "var(--teal, #0f766e)", color: "#fff", borderColor: "var(--teal, #0f766e)" }}
                onClick={() => { setIdx(idx + 1); resetWord(); }}>
                {txt.next[lang]}
              </button>
            )}
            <button type="button" style={btn} onClick={retry}>{txt.retry[lang]}</button>
          </div>
        </>
      )}
    </section>
  );
}
