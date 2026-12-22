"use client";
// Grundschule Klasse 1 — Buchstaben nachmalen (tracciamento con dito/mouse).
// Lettera guida semitrasparente sul canvas, riconoscimento tollerante
// (scoreTrace: copertura dei punti guida, soglia gentile 55%): se non basta,
// solo incoraggiamento e si continua a disegnare sopra. Niente timer/Boss.
// Sessione breve: 5 lettere, poi stelle e onXp una sola volta.
import { useEffect, useRef, useState } from "react";
import {
  ENCOURAGE, LETTERS, PRAISE, pickRound, scoreTrace,
  type LetterItem, type Point,
} from "@/lib/grundschule-content";

/** TTS tedesco del browser; fallback silenzioso se non disponibile. */
export function speakDe(text: string): void {
  try {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.85;
    const voice = window.speechSynthesis.getVoices()
      .find((v) => v.lang.toLowerCase().startsWith("de"));
    if (voice) u.voice = voice;
    window.speechSynthesis.speak(u);
  } catch { /* niente audio: il gioco funziona lo stesso */ }
}

const SIZE = 600;
const FONT = `800 470px "Avenir Next", "Segoe UI", system-ui, sans-serif`;

/** Punti della lettera guida, campionati da un canvas fuori schermo. */
function guidePoints(letter: string): Point[] {
  const c = document.createElement("canvas");
  c.width = SIZE; c.height = SIZE;
  const ctx = c.getContext("2d");
  if (!ctx) return [];
  ctx.font = FONT;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(letter, SIZE / 2, SIZE / 2 + 10);
  const data = ctx.getImageData(0, 0, SIZE, SIZE).data;
  const points: Point[] = [];
  const step = 14;
  for (let y = 0; y < SIZE; y += step) {
    for (let x = 0; x < SIZE; x += step) {
      if (data[(y * SIZE + x) * 4 + 3] > 40) points.push({ x: x / SIZE, y: y / SIZE });
    }
  }
  return points;
}

const bigBtn: React.CSSProperties = {
  minWidth: 88, minHeight: 88, fontSize: 44, borderRadius: 28,
  border: "4px solid var(--ink)", background: "#fff", lineHeight: 1,
};

export default function LetterTrace({ onXp }: { onXp?: (type: string) => void }) {
  const [seed, setSeed] = useState(5);
  const [index, setIndex] = useState(0);
  const [stars, setStars] = useState(0);
  const [message, setMessage] = useState("✏️");
  const [done, setDone] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const strokesRef = useRef<Point[][]>([]);
  const drawingRef = useRef(false);
  const xpSentRef = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => { setSeed(Date.now() % 100000); }, []);
  useEffect(() => () => { if (timerRef.current) clearTimeout(timerRef.current); }, []);

  const letters: LetterItem[] = pickRound(LETTERS, 5, seed);
  const current = letters[Math.min(index, letters.length - 1)];

  const draw = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx || !current) return;
    ctx.clearRect(0, 0, SIZE, SIZE);
    ctx.font = FONT;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "rgba(232,161,58,0.28)";
    ctx.fillText(current.letter, SIZE / 2, SIZE / 2 + 10);
    ctx.strokeStyle = "#0e7c66";
    ctx.lineWidth = 34;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    for (const stroke of strokesRef.current) {
      if (stroke.length === 0) continue;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x * SIZE, stroke[0].y * SIZE);
      for (const p of stroke.slice(1)) ctx.lineTo(p.x * SIZE, p.y * SIZE);
      if (stroke.length === 1) ctx.lineTo(stroke[0].x * SIZE + 1, stroke[0].y * SIZE + 1);
      ctx.stroke();
    }
  };

  useEffect(() => { strokesRef.current = []; setMessage("✏️"); draw(); },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [index, seed]);

  const pos = (e: React.PointerEvent): Point => {
    const rect = canvasRef.current!.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width)),
      y: Math.min(1, Math.max(0, (e.clientY - rect.top) / rect.height)),
    };
  };

  const check = () => {
    if (!current) return;
    const flat = strokesRef.current.flat();
    const result = scoreTrace(guidePoints(current.letter), flat);
    if (result.passed) {
      const praise = PRAISE[index % PRAISE.length];
      setMessage("⭐");
      setStars((s) => s + 1);
      speakDe(`${praise} Das ist ein ${current.letter} wie ${current.word}.`);
      timerRef.current = setTimeout(() => {
        if (index + 1 >= letters.length) {
          setDone(true);
          if (!xpSentRef.current) { xpSentRef.current = true; onXp?.("grundschule-trace"); }
        } else {
          setIndex(index + 1);
        }
      }, 1300);
    } else {
      // Mai punire: incoraggia, il tratto resta e si può aggiungere.
      setMessage("💪");
      speakDe(ENCOURAGE[index % ENCOURAGE.length]);
    }
  };

  const restart = () => {
    xpSentRef.current = false;
    setSeed((s) => s + 137);
    setIndex(0); setStars(0); setDone(false);
  };

  if (done) {
    return (
      <div style={{ textAlign: "center", padding: 24 }}>
        <div style={{ fontSize: 96 }} aria-hidden>🎉</div>
        <div style={{ fontSize: 56 }} aria-label={`${stars} Sterne`}>{"⭐".repeat(stars)}</div>
        <button type="button" onClick={restart} style={{ ...bigBtn, background: "#fdeecb" }}
          aria-label="Noch einmal">↻</button>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center" }}>
      <div style={{ fontSize: 40, minHeight: 56 }} aria-hidden>
        {"⭐".repeat(stars)}{"☆".repeat(Math.max(0, letters.length - stars))}
      </div>
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
        <span style={{ fontSize: 84, fontWeight: 800, lineHeight: 1 }}>{current?.letter}</span>
        <span style={{ fontSize: 72 }} aria-hidden>{current?.emoji}</span>
        <button type="button" style={{ ...bigBtn, background: "#e7f3ee" }} aria-label="Anhören"
          onClick={() => current && speakDe(
            `${current.letter}. ${current.letter} wie ${current.word}. Mal das ${current.letter} nach!`)}>
          🔊
        </button>
      </div>
      <canvas
        ref={canvasRef} width={SIZE} height={SIZE}
        aria-label={current ? `Buchstabe ${current.letter} nachmalen` : "Buchstabe nachmalen"}
        style={{
          width: "min(92vw, 440px)", aspectRatio: "1", touchAction: "none",
          background: "#fff", border: "4px dashed var(--amber)", borderRadius: 28,
          margin: "14px auto", display: "block", cursor: "crosshair",
        }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture(e.pointerId);
          drawingRef.current = true;
          strokesRef.current = [...strokesRef.current, [pos(e)]];
          draw();
        }}
        onPointerMove={(e) => {
          if (!drawingRef.current) return;
          const strokes = strokesRef.current;
          strokes[strokes.length - 1] = [...strokes[strokes.length - 1], pos(e)];
          draw();
        }}
        onPointerUp={() => { drawingRef.current = false; }}
        onPointerCancel={() => { drawingRef.current = false; }}
      />
      <div style={{ fontSize: 56, minHeight: 72 }} aria-live="polite">{message}</div>
      <div style={{ display: "flex", justifyContent: "center", gap: 18 }}>
        <button type="button" style={bigBtn} aria-label="Löschen"
          onClick={() => { strokesRef.current = []; setMessage("✏️"); draw(); }}>🧽</button>
        <button type="button" style={{ ...bigBtn, background: "#fdeecb" }}
          aria-label="Fertig" onClick={check}>⭐</button>
      </div>
    </div>
  );
}
