"use client";
import { useRef, useState } from "react";

// Satzbau-Werkstatt (Deutsch Klasse 5+6): Sätze aus Satzgliedern bauen,
// Umstellprobe machen. Ziel: 5 korrekte Sätze. Das Prädikat muss im
// Aussagesatz an zweiter Stelle bleiben, egal welches Satzglied vorn steht.

type Lang = "de" | "it" | "en";
type Role = "subjekt" | "praedikat" | "objekt" | "zeit" | "ort" | "mittel" | "art" | "nebensatz" | "partizip";

interface Part { id: string; text: string; role: Role }
interface Round {
  parts: Part[];
  /** Reihenfolge der Teile im Pool (Indizes in parts) */
  pool: number[];
  /** akzeptierte Reihenfolgen (Teil-IDs), inkl. Umstellprobe-Varianten */
  accepted: string[][];
  umstell: Record<Lang, string>;
}

const ROUNDS: Round[] = [
  {
    parts: [
      { id: "zeit", text: "morgen", role: "zeit" },
      { id: "praed", text: "fährt", role: "praedikat" },
      { id: "subj", text: "Lena", role: "subjekt" },
      { id: "mittel", text: "mit dem Bus", role: "mittel" },
      { id: "ort", text: "zur Schule", role: "ort" },
    ],
    pool: [2, 4, 0, 3, 1],
    accepted: [
      ["zeit", "praed", "subj", "mittel", "ort"],
      ["mittel", "praed", "subj", "zeit", "ort"],
      ["subj", "praed", "zeit", "mittel", "ort"],
    ],
    umstell: {
      de: "Umstellprobe: „Mit dem Bus fährt Lena morgen zur Schule.“ Zeit- oder Mittelangabe darf nach vorn — das Prädikat fährt bleibt an 2. Stelle.",
      it: "Umstellprobe: «Mit dem Bus fährt Lena morgen zur Schule.» Tempo o mezzo possono andare davanti — il Prädikat fährt resta al 2° posto.",
      en: "Umstellprobe: 'Mit dem Bus fährt Lena morgen zur Schule.' Time or means can move to the front — the Prädikat fährt stays in 2nd position.",
    },
  },
  {
    parts: [
      { id: "obj", text: "den Ball", role: "objekt" },
      { id: "praed", text: "wirft", role: "praedikat" },
      { id: "subj", text: "der Junge", role: "subjekt" },
      { id: "ort", text: "in den Korb", role: "ort" },
    ],
    pool: [2, 0, 3, 1],
    accepted: [
      ["obj", "praed", "subj", "ort"],
      ["subj", "praed", "obj", "ort"],
    ],
    umstell: {
      de: "Umstellprobe: „Den Ball wirft der Junge in den Korb.“ Das Objekt steht vorn, aber Wer wirft? — der Junge bleibt Subjekt.",
      it: "Umstellprobe: «Den Ball wirft der Junge in den Korb.» L'oggetto sta davanti, ma Wer wirft? — der Junge resta Subjekt.",
      en: "Umstellprobe: 'Den Ball wirft der Junge in den Korb.' The object is at the front, but Wer wirft? — der Junge stays the Subjekt.",
    },
  },
  {
    parts: [
      { id: "neben", text: "weil sie krank ist,", role: "nebensatz" },
      { id: "praed", text: "bleibt", role: "praedikat" },
      { id: "subj", text: "Lena", role: "subjekt" },
      { id: "ort", text: "zu Hause", role: "ort" },
    ],
    pool: [2, 3, 0, 1],
    accepted: [["neben", "praed", "subj", "ort"]],
    umstell: {
      de: "Der ganze Nebensatz „weil sie krank ist“ zählt als erstes Satzglied — deshalb folgt das Prädikat bleibt sofort nach dem Komma, vor dem Subjekt Lena.",
      it: "Tutto il Nebensatz «weil sie krank ist» conta come primo Satzglied — perciò il Prädikat bleibt segue subito dopo la virgola, prima del Subjekt Lena.",
      en: "The whole Nebensatz 'weil sie krank ist' counts as the first Satzglied — so the Prädikat bleibt follows right after the comma, before the Subjekt Lena.",
    },
  },
  {
    parts: [
      { id: "zeit", text: "gestern", role: "zeit" },
      { id: "praed", text: "hat", role: "praedikat" },
      { id: "subj", text: "Mia", role: "subjekt" },
      { id: "obj", text: "ein Buch", role: "objekt" },
      { id: "part", text: "gelesen", role: "partizip" },
    ],
    pool: [3, 0, 4, 2, 1],
    accepted: [
      ["zeit", "praed", "subj", "obj", "part"],
      ["subj", "praed", "zeit", "obj", "part"],
    ],
    umstell: {
      de: "Satzklammer: Das Hilfsverb hat steht an 2. Stelle, das Partizip II gelesen am Ende. Dazwischen darfst du Satzglieder umstellen.",
      it: "Satzklammer: l'ausiliare hat sta al 2° posto, il Partizip II gelesen alla fine. In mezzo puoi spostare i Satzglieder.",
      en: "Satzklammer: the auxiliary hat stands in 2nd position, the Partizip II gelesen at the end. In between you may move Satzglieder around.",
    },
  },
  {
    parts: [
      { id: "ort", text: "im Garten", role: "ort" },
      { id: "praed", text: "spielen", role: "praedikat" },
      { id: "subj", text: "die Kinder", role: "subjekt" },
      { id: "art", text: "laut", role: "art" },
    ],
    pool: [3, 2, 0, 1],
    accepted: [
      ["ort", "praed", "subj", "art"],
      ["subj", "praed", "ort", "art"],
    ],
    umstell: {
      de: "Umstellprobe: „Im Garten spielen die Kinder laut.“ Ortsangabe vorn, Prädikat spielen an 2. Stelle, Subjekt die Kinder dahinter.",
      it: "Umstellprobe: «Im Garten spielen die Kinder laut.» Luogo davanti, Prädikat spielen al 2° posto, Subjekt die Kinder dietro.",
      en: "Umstellprobe: 'Im Garten spielen die Kinder laut.' Place at the front, Prädikat spielen in 2nd position, Subjekt die Kinder behind it.",
    },
  },
];

const txt: Record<string, Record<Lang, string>> = {
  title: { de: "Satzbau-Werkstatt", it: "Satzbau-Werkstatt (officina della frase)", en: "Satzbau-Werkstatt (sentence workshop)" },
  goal: {
    de: "Baue 5 Sätze aus den Satzgliedern. Tippe die Bauteile in der richtigen Reihenfolge an. Regel: Das Prädikat steht im Aussagesatz an 2. Stelle.",
    it: "Costruisci 5 frasi con i Satzglieder. Tocca i pezzi nell'ordine giusto. Regola: il Prädikat nella frase affermativa sta al 2° posto.",
    en: "Build 5 sentences from the Satzglieder. Tap the parts in the right order. Rule: the Prädikat stands in 2nd position in a statement.",
  },
  progress: { de: "Satz {a} von {b} · richtig: {c}", it: "Frase {a} di {b} · giuste: {c}", en: "Sentence {a} of {b} · correct: {c}" },
  pool: { de: "Satzglieder (antippen):", it: "Satzglieder (tocca):", en: "Satzglieder (tap):" },
  yours: { de: "Dein Satz (antippen = zurücklegen):", it: "La tua frase (tocca = rimetti giù):", en: "Your sentence (tap = put back):" },
  empty: { de: "Noch leer — tippe unten ein Satzglied an.", it: "Ancora vuoto — tocca un Satzglied qui sotto.", en: "Still empty — tap a Satzglied below." },
  check: { de: "Satz prüfen", it: "Controlla la frase", en: "Check sentence" },
  clear: { de: "Leeren", it: "Svuota", en: "Clear" },
  next: { de: "Nächster Satz", it: "Frase successiva", en: "Next sentence" },
  finish: { de: "Fertig", it: "Finito", en: "Finish" },
  retry: { de: "Nochmal von vorn", it: "Ricomincia", en: "Start again" },
  correct: { de: "Richtig gebaut!", it: "Costruita bene!", en: "Built correctly!" },
  done: {
    de: "Challenge geschafft: 5 Sätze korrekt gebaut — mit Umstellprobe und Prädikat an 2. Stelle.",
    it: "Challenge superata: 5 frasi costruite bene — con Umstellprobe e Prädikat al 2° posto.",
    en: "Challenge cleared: 5 sentences built correctly — with Umstellprobe and Prädikat in 2nd position.",
  },
  verbPos: {
    de: "Diagnose: Das Prädikat steht nicht an 2. Stelle. Im Aussagesatz gilt Verbzweitstellung — ein Satzglied darf davor stehen, dann kommt sofort das Prädikat.",
    it: "Diagnosi: il Prädikat non sta al 2° posto. Nella frase affermativa vale la Verbzweitstellung — un Satzglied può stare davanti, poi viene subito il Prädikat.",
    en: "Diagnosis: the Prädikat is not in 2nd position. Statements use Verbzweitstellung — one Satzglied may come first, then the Prädikat follows at once.",
  },
  order: {
    de: "Diagnose: Das Prädikat sitzt richtig, aber die Reihenfolge der anderen Satzglieder stimmt noch nicht. Prüfe mit W-Fragen: Wer tut etwas (Subjekt)? Wen/was (Objekt)? Wann/wo (Zeit/Ort)?",
    it: "Diagnosi: il Prädikat è al posto giusto, ma l'ordine degli altri Satzglieder non va ancora. Verifica con le W-Fragen: Wer? (Subjekt) Wen/was? (oggetto) Wann/wo? (tempo/luogo)",
    en: "Diagnosis: the Prädikat is in place, but the order of the other Satzglieder is not right yet. Check with W-questions: Wer? (Subjekt) Wen/was? (object) Wann/wo? (time/place)",
  },
  attempts: { de: "Fehlversuche in dieser Runde: {n}", it: "Tentativi sbagliati in questo round: {n}", en: "Wrong attempts this round: {n}" },
};

const roleName: Record<Role, Record<Lang, string>> = {
  subjekt: { de: "Subjekt", it: "Subjekt (soggetto)", en: "Subjekt (subject)" },
  praedikat: { de: "Prädikat", it: "Prädikat (predicato)", en: "Prädikat (predicate)" },
  objekt: { de: "Objekt", it: "Objekt (oggetto)", en: "Objekt (object)" },
  zeit: { de: "Zeitangabe", it: "Zeitangabe (tempo)", en: "Zeitangabe (time)" },
  ort: { de: "Ortsangabe", it: "Ortsangabe (luogo)", en: "Ortsangabe (place)" },
  mittel: { de: "Mittelangabe", it: "Mittelangabe (mezzo)", en: "Mittelangabe (means)" },
  art: { de: "Art und Weise", it: "Art und Weise (modo)", en: "Art und Weise (manner)" },
  nebensatz: { de: "Nebensatz", it: "Nebensatz (subordinata)", en: "Nebensatz (subordinate clause)" },
  partizip: { de: "Partizip II", it: "Partizip II (participio)", en: "Partizip II (participle)" },
};

const fill = (s: string, vars: Record<string, number>) =>
  s.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ""));

export default function DeutschChallenge({
  lang, onComplete,
}: {
  lang: Lang;
  onComplete: () => void;
}) {
  const [roundIdx, setRoundIdx] = useState(0);
  const [placed, setPlaced] = useState<string[]>([]);
  const [solved, setSolved] = useState(0);
  const [feedback, setFeedback] = useState<"correct" | "verb" | "order" | null>(null);
  const [attempts, setAttempts] = useState(0);
  const [done, setDone] = useState(false);
  const fired = useRef(false);

  const round = ROUNDS[roundIdx];
  const byId = new Map(round.parts.map((p) => [p.id, p]));
  const poolParts = round.pool.map((i) => round.parts[i]).filter((p) => !placed.includes(p.id));
  const placedParts = placed.map((id) => byId.get(id)!).filter(Boolean);
  const sentence = placedParts.length
    ? placedParts.map((p, i) => (i === 0 ? p.text.charAt(0).toUpperCase() + p.text.slice(1) : p.text)).join(" ")
      + (placedParts.length === round.parts.length ? "." : " …")
    : "";

  const resetRound = (idx: number) => {
    setRoundIdx(idx);
    setPlaced([]);
    setFeedback(null);
    setAttempts(0);
  };

  const check = () => {
    const ok = round.accepted.some(
      (seq) => seq.length === placed.length && seq.every((id, i) => id === placed[i]),
    );
    if (ok) {
      setFeedback("correct");
      setSolved((n) => n + 1);
      return;
    }
    setAttempts((n) => n + 1);
    const praedIdx = placed.findIndex((id) => byId.get(id)?.role === "praedikat");
    setFeedback(praedIdx !== 1 ? "verb" : "order");
  };

  const next = () => {
    if (roundIdx + 1 >= ROUNDS.length) {
      setDone(true);
      if (!fired.current) {
        fired.current = true;
        onComplete();
      }
      return;
    }
    resetRound(roundIdx + 1);
  };

  const retry = () => {
    setSolved(0);
    setDone(false);
    resetRound(0);
  };

  const chip = (part: Part, onTap: () => void, active: boolean) => (
    <button
      key={part.id}
      type="button"
      onClick={onTap}
      disabled={feedback === "correct" || done}
      style={{
        minHeight: 44, minWidth: 44, padding: "8px 12px", borderRadius: 12,
        border: "2px solid currentColor", cursor: "pointer",
        background: active ? "#2563eb" : "transparent",
        color: active ? "#fff" : "inherit",
        fontSize: 16, lineHeight: 1.25, textAlign: "center",
        boxSizing: "border-box", maxWidth: "100%", overflowWrap: "anywhere",
      }}
    >
      <span style={{ display: "block", fontWeight: 600 }}>{part.text}</span>
      <span style={{ display: "block", fontSize: 11, opacity: 0.8 }}>{roleName[part.role][lang]}</span>
    </button>
  );

  const btn = {
    minHeight: 44, padding: "10px 16px", borderRadius: 12, fontSize: 16,
    border: "2px solid currentColor", cursor: "pointer", boxSizing: "border-box" as const,
  };

  return (
    <section
      style={{
        boxSizing: "border-box", width: "100%", maxWidth: 720, margin: "0 auto",
        padding: 16, display: "flex", flexDirection: "column", gap: 14,
      }}
    >
      <h2 style={{ margin: 0, fontSize: 22 }}>{txt.title[lang]}</h2>
      <p style={{ margin: 0 }}>{txt.goal[lang]}</p>
      <p style={{ margin: 0, fontWeight: 600 }} aria-live="polite">
        {fill(txt.progress[lang], { a: Math.min(roundIdx + 1, ROUNDS.length), b: ROUNDS.length, c: solved })}
      </p>

      {done ? (
        <>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>{txt.done[lang]}</p>
          <button type="button" onClick={retry} style={{ ...btn, background: "transparent", color: "inherit", alignSelf: "flex-start" }}>
            {txt.retry[lang]}
          </button>
        </>
      ) : (
        <>
          <div>
            <p style={{ margin: "0 0 8px", fontWeight: 600 }}>{txt.yours[lang]}</p>
            <div
              style={{
                display: "flex", flexWrap: "wrap", gap: 8, minHeight: 56,
                padding: 10, border: "2px dashed currentColor", borderRadius: 12,
                boxSizing: "border-box", alignItems: "center",
              }}
            >
              {placedParts.length === 0
                ? <span style={{ opacity: 0.75 }}>{txt.empty[lang]}</span>
                : placedParts.map((p) => chip(p, () => {
                    setPlaced(placed.filter((id) => id !== p.id));
                    setFeedback(null);
                  }, true))}
            </div>
            {sentence && (
              <p style={{ margin: "10px 0 0", fontSize: 19, fontWeight: 600, overflowWrap: "anywhere" }}>
                {sentence}
              </p>
            )}
          </div>

          <div>
            <p style={{ margin: "0 0 8px", fontWeight: 600 }}>{txt.pool[lang]}</p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {poolParts.map((p) => chip(p, () => {
                setPlaced([...placed, p.id]);
                setFeedback(null);
              }, false))}
            </div>
          </div>

          {feedback === "correct" && (
            <div aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <p style={{ margin: 0, fontWeight: 700 }}>{txt.correct[lang]}</p>
              <p style={{ margin: 0 }}>{round.umstell[lang]}</p>
            </div>
          )}
          {(feedback === "verb" || feedback === "order") && (
            <div aria-live="polite" style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <p style={{ margin: 0 }}>{feedback === "verb" ? txt.verbPos[lang] : txt.order[lang]}</p>
              <p style={{ margin: 0, opacity: 0.8 }}>{fill(txt.attempts[lang], { n: attempts })}</p>
            </div>
          )}

          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            {feedback === "correct" ? (
              <button type="button" onClick={next} style={{ ...btn, background: "#2563eb", color: "#fff", borderColor: "#2563eb" }}>
                {roundIdx + 1 >= ROUNDS.length ? txt.finish[lang] : txt.next[lang]}
              </button>
            ) : (
              <button
                type="button"
                onClick={check}
                disabled={placed.length !== round.parts.length}
                style={{
                  ...btn, background: "#2563eb", color: "#fff", borderColor: "#2563eb",
                  opacity: placed.length !== round.parts.length ? 0.45 : 1,
                }}
              >
                {txt.check[lang]}
              </button>
            )}
            <button
              type="button"
              onClick={() => { setPlaced([]); setFeedback(null); }}
              disabled={feedback === "correct"}
              style={{ ...btn, background: "transparent", color: "inherit" }}
            >
              {txt.clear[lang]}
            </button>
            <button
              type="button"
              onClick={retry}
              style={{ ...btn, background: "transparent", color: "inherit" }}
            >
              {txt.retry[lang]}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
