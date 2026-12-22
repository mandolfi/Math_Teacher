"use client";
// Grundschule Klasse 1 (6–7 anni), binario separato dal Gymnasium.
// Selettore con icone enormi, quasi niente testo per il bambino; le piccole
// etichette per i genitori seguono p.lang (DE default), il TTS è tedesco.
// XP: onXp chiama recordExercise una volta per sessione riuscita.
import Link from "next/link";
import { useState } from "react";
import { useProgress } from "@/lib/progress";
import GrundschuleGame, {
  GRUNDSCHULE_GAMES, type GrundschuleGameId,
} from "@/components/grundschule/GrundschuleGames";

const PARENT_NOTE = {
  de: "Für Eltern: kurze Spiele für die 1. Klasse — tippen, zuhören (🔊), Sterne sammeln. Kein Zeitdruck.",
  it: "Per i genitori: giochi brevi per la 1ª classe — toccare, ascoltare (🔊), raccogliere stelle. Nessun timer.",
  en: "For parents: short games for Year 1 — tap, listen (🔊), collect stars. No timer.",
} as const;

const bigBtn: React.CSSProperties = {
  minWidth: 88, minHeight: 88, fontSize: 44, borderRadius: 28, lineHeight: 1,
  border: "4px solid var(--ink)", background: "#fff",
  display: "inline-flex", alignItems: "center", justifyContent: "center",
  textDecoration: "none",
};

export default function GrundschulePage() {
  const { p, recordExercise } = useProgress();
  const [game, setGame] = useState<GrundschuleGameId | null>(null);
  const [sessionStars, setSessionStars] = useState(0);

  const onXp = (type: string) => {
    recordExercise(true, true, undefined, { type, block: "1" });
    setSessionStars((n) => n + 1);
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <Link href="/" style={bigBtn} aria-label="Home">🏠</Link>
        {game && (
          <button type="button" style={bigBtn} aria-label="Spiele"
            onClick={() => setGame(null)}>⬅️</button>
        )}
        <div style={{ fontSize: 44, marginLeft: "auto" }} aria-label={`${sessionStars} Sterne`}>
          {"⭐".repeat(Math.min(sessionStars, 10)) || "☆"}
        </div>
      </div>

      {!game ? (
        <>
          <div style={{
            display: "grid", gap: 18, marginTop: 26,
            gridTemplateColumns: "repeat(auto-fit, minmax(min(150px, 100%), 1fr))",
          }}>
            {GRUNDSCHULE_GAMES.map((g) => (
              <button key={g.id} type="button" onClick={() => setGame(g.id)}
                aria-label={g.label[p.lang]}
                style={{
                  minHeight: 150, borderRadius: 32, border: "4px solid var(--ink)",
                  background: "#fff", display: "grid", placeItems: "center", gap: 6, padding: 14,
                }}>
                <span style={{ fontSize: 72, lineHeight: 1 }} aria-hidden>{g.icon}</span>
                <span style={{ fontSize: 15, fontWeight: 700, color: "var(--muted)" }}>
                  {g.label[p.lang]}
                </span>
              </button>
            ))}
          </div>
          <p className="small" style={{ marginTop: 22 }}>{PARENT_NOTE[p.lang]}</p>
        </>
      ) : (
        <div style={{ marginTop: 10 }}>
          <GrundschuleGame game={game} lang={p.lang} onXp={onXp} />
        </div>
      )}
    </div>
  );
}
