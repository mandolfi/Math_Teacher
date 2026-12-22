"use client";
// Carta esercizio materie generica: choice/input/order/match, diagnosi
// con hint+explain, secondo tentativo guidato.
import { useMemo, useState } from "react";
import {
  checkSubjectAnswer, shuffleExercise, type SubjectExercise,
} from "@/lib/subject-engine";
import type { L, Lang } from "@/lib/i18n";

const txt = {
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  right: { de: "Richtig! ⭐", it: "Giusto! ⭐", en: "Correct! ⭐" } as L,
  wrong: { de: "Nicht ganz — Tipp lesen und noch einmal!", it: "Non proprio: leggi il suggerimento e riprova!", en: "Not quite — read the hint and try again!" } as L,
  solution: { de: "Lösung", it: "Soluzione", en: "Solution" } as L,
  tapOrder: { de: "Tippe in der richtigen Reihenfolge:", it: "Tocca nell'ordine giusto:", en: "Tap in the correct order:" } as L,
  undo: { de: "↩ Letzte zurück", it: "↩ Annulla ultima", en: "↩ Undo last" } as L,
  matchHint: { de: "Tippe links, dann den passenden Partner rechts.", it: "Tocca a sinistra, poi il compagno giusto a destra.", en: "Tap left, then the matching partner on the right." } as L,
  typeHere: { de: "Deine Antwort", it: "La tua risposta", en: "Your answer" } as L,
};

const btn: React.CSSProperties = {
  minHeight: 48, padding: "10px 16px", borderRadius: 12, cursor: "pointer",
  border: "2px solid var(--line, #ccc)", background: "var(--card, #fff)",
  fontSize: 17, textAlign: "left",
};

export default function SubjectExerciseCard({
  ex, lang, seed, onDone,
}: {
  ex: SubjectExercise;
  lang: Lang;
  seed: number;
  onDone: (solved: boolean, firstTry: boolean) => void;
}) {
  const shown = useMemo(() => shuffleExercise(ex, seed), [ex, seed]);
  const [attempts, setAttempts] = useState(0);
  const [state, setState] = useState<"open" | "right" | "wrong" | "revealed">("open");
  const [input, setInput] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const [matchLeft, setMatchLeft] = useState<string | null>(null);
  const [pairs, setPairs] = useState<string[]>([]);

  const pairsList = useMemo(
    () => (ex.kind === "match" ? (ex.options ?? []).map((p) => p.split("|")) : []),
    [ex],
  );
  const rights = useMemo(
    () => pairsList.map((p) => p[1]).slice().sort((a, b) => a.localeCompare(b)),
    [pairsList],
  );
  const orderPool = useMemo(
    () => (ex.kind === "order"
      ? [...(ex.options ?? [])].sort((a, b) => ((a.length * 7 + seed) % 5) - ((b.length * 7 + seed) % 5))
      : []),
    [ex, seed],
  );

  const submit = (given: number | string | string[]) => {
    if (state === "right" || state === "revealed") return;
    if (checkSubjectAnswer(shown, given)) {
      setState("right");
      onDone(true, attempts === 0);
    } else if (attempts === 0) {
      setAttempts(1);
      setState("wrong");
      setPicked([]);
      setPairs([]);
    } else {
      setState("revealed");
      onDone(false, false);
    }
  };

  return (
    <div className="lab-stage" style={{ display: "grid", gap: 14 }}>
      <p style={{ fontSize: 19, margin: 0 }}>{shown.prompt[lang]}</p>

      {shown.kind === "choice" && (
        <div style={{ display: "grid", gap: 10 }}>
          {shown.options?.map((o, i) => (
            <button key={o} type="button" style={btn} onClick={() => submit(i)}>{o}</button>
          ))}
        </div>
      )}

      {shown.kind === "input" && (
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
          <input
            value={input} onChange={(e) => setInput(e.target.value)}
            placeholder={txt.typeHere[lang]} aria-label={txt.typeHere[lang]}
            style={{ minHeight: 48, fontSize: 18, padding: "8px 14px", borderRadius: 12, flex: "1 1 200px" }}
            onKeyDown={(e) => { if (e.key === "Enter") submit(input); }}
          />
          <button type="button" style={btn} onClick={() => submit(input)}>{txt.check[lang]}</button>
        </div>
      )}

      {shown.kind === "order" && (
        <div style={{ display: "grid", gap: 10 }}>
          <p style={{ margin: 0 }}>{txt.tapOrder[lang]}</p>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {orderPool.filter((o) => !picked.includes(o)).map((o) => (
              <button key={o} type="button" style={btn} onClick={() => setPicked([...picked, o])}>{o}</button>
            ))}
          </div>
          <p aria-live="polite" style={{ fontSize: 18, margin: 0 }}>{picked.join(" → ") || "…"}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <button type="button" style={btn} onClick={() => setPicked(picked.slice(0, -1))}>{txt.undo[lang]}</button>
            <button type="button" style={btn} disabled={picked.length !== (ex.options?.length ?? 0)}
              onClick={() => submit(picked)}>{txt.check[lang]}</button>
          </div>
        </div>
      )}

      {shown.kind === "match" && (
        <div style={{ display: "grid", gap: 10 }}>
          <p style={{ margin: 0 }}>{txt.matchHint[lang]}</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ display: "grid", gap: 8 }}>
              {pairsList.map(([a]) => (
                <button key={a} type="button"
                  style={{ ...btn, outline: matchLeft === a ? "3px solid currentColor" : undefined }}
                  disabled={pairs.some((p) => p.startsWith(`${a}|`))}
                  onClick={() => setMatchLeft(a)}>{a}</button>
              ))}
            </div>
            <div style={{ display: "grid", gap: 8 }}>
              {rights.map((b) => (
                <button key={b} type="button" style={btn}
                  disabled={!matchLeft || pairs.some((p) => p.endsWith(`|${b}`))}
                  onClick={() => {
                    if (matchLeft) { setPairs([...pairs, `${matchLeft}|${b}`]); setMatchLeft(null); }
                  }}>{b}</button>
              ))}
            </div>
          </div>
          <button type="button" style={btn} disabled={pairs.length !== pairsList.length}
            onClick={() => submit(pairs)}>{txt.check[lang]}</button>
        </div>
      )}

      {state === "wrong" && (
        <p role="status" style={{ margin: 0 }}>💡 {txt.wrong[lang]} {shown.hint[lang]}</p>
      )}
      {state === "right" && <p role="status" style={{ margin: 0 }}>{txt.right[lang]} {shown.explain[lang]}</p>}
      {state === "revealed" && (
        <p role="status" style={{ margin: 0 }}>{txt.solution[lang]}: {shown.explain[lang]}</p>
      )}
    </div>
  );
}
