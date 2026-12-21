"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { betrag, formatDE, linePosition, valueAtPosition } from "@/lib/math";
import { ui, type L } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { NumberLineSvg } from "@/components/Visual";

const txt = {
  title: { de: "Labor: Die lebendige Zahlengerade", it: "Laboratorio: La retta numerica viva", en: "Lab: The living number line" } as L,
  goalTitle: { de: "Deine Challenge", it: "La tua challenge", en: "Your challenge" } as L,
  goal: {
    de: "Bringe 6 Zahlen an ihren richtigen Platz auf der Zahlengeraden — auch die negativen. Danach vergleichst du Beträge und arbeitest mit einer anderen Skala. Schaffst du alle 3 Runden, gibt es 60 XP.",
    it: "Metti 6 numeri al posto giusto sulla retta — anche quelli negativi. Poi confronti i Betrag e lavori con una scala diversa. Se superi tutti e 3 i round, guadagni 60 XP.",
    en: "Put 6 numbers in their correct place on the number line — including the negatives. Then you compare Beträge and work with a different scale. Clear all 3 rounds to earn 60 XP.",
  } as L,
  how: {
    de: "Ziehe eine Zahl auf die Linie — oder tippe sie an und dann auf den Platz. Mit der Tastatur: Zahl auswählen, dann mit Tab zum Platz und Enter.",
    it: "Trascina un numero sulla retta — oppure toccalo e poi tocca il posto. Con la tastiera: scegli il numero, poi con Tab vai al posto e premi Invio.",
    en: "Drag a number onto the line — or tap it, then tap its place. With the keyboard: select a number, Tab to its place, press Enter.",
  } as L,
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  r1: { de: "Platziere alle 6 Zahlen richtig.", it: "Posiziona correttamente tutti e 6 i numeri.", en: "Place all 6 numbers correctly." } as L,
  r2: { de: "Betrag oder Zahl? Entscheide genau.", it: "Betrag o numero? Decidi con precisione.", en: "Betrag or number? Decide carefully." } as L,
  r3: { de: "Neue Skala: Jeder Strich ist 10 wert. Platziere die 3 Zahlen.", it: "Nuova scala: ogni segno vale 10. Posiziona i 3 numeri.", en: "New scale: each tick is worth 10. Place the 3 numbers." } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  allRight: { de: "Alles richtig! Weiter zur nächsten Runde.", it: "Tutto giusto! Avanti al prossimo round.", en: "All correct! On to the next round." } as L,
  someWrong: {
    de: "{n} Zahl(en) stehen noch falsch. Denk dran: Weiter links heißt kleiner — auch bei Negativen.",
    it: "{n} numero/i sono ancora al posto sbagliato. Ricorda: più a sinistra significa più piccolo — anche con i negativi.",
    en: "{n} number(s) are still in the wrong place. Remember: further left means smaller — also for negatives.",
  } as L,
  notAllPlaced: { de: "Platziere zuerst alle Zahlen.", it: "Prima posiziona tutti i numeri.", en: "Place all numbers first." } as L,
  biggerBetrag: { de: "Welche Zahl hat den größeren Betrag?", it: "Quale numero ha il Betrag più grande?", en: "Which number has the bigger Betrag?" } as L,
  smallerNumber: { de: "Welche Zahl ist kleiner?", it: "Quale numero è più piccolo?", en: "Which number is smaller?" } as L,
  betragOf: { de: "Wie groß ist |{n}|?", it: "Quanto vale |{n}|?", en: "What is |{n}|?" } as L,
  wrongTry: {
    de: "Nicht ganz. Betrag = Abstand zur Null. Die Zahl selbst steht links oder rechts auf der Geraden.",
    it: "Non proprio. Betrag = distanza dallo zero. Il numero stesso sta a sinistra o a destra sulla retta.",
    en: "Not quite. Betrag = distance from zero. The number itself sits left or right on the line.",
  } as L,
  won: { de: "Challenge geschafft! +60 XP", it: "Challenge superata! +60 XP", en: "Challenge cleared! +60 XP" } as L,
  wonSub: {
    de: "Du kannst Zahlen auf der Zahlengeraden ordnen, Beträge vergleichen und Skalen lesen. Das ist der ganze Block 5.1.1 in einer Challenge.",
    it: "Sai ordinare i numeri sulla retta, confrontare i Betrag e leggere le scale. È tutto il blocco 5.1.1 in una challenge.",
    en: "You can order numbers on the line, compare Beträge and read scales. That's the whole block 5.1.1 in one challenge.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
};

function sampleNumbers(count: number, min: number, max: number, step = 1): number[] {
  const pool: number[] = [];
  for (let v = min; v <= max; v += step) if (v !== 0) pool.push(v);
  const out: number[] = [];
  while (out.length < count && pool.length) {
    const i = Math.floor(Math.random() * pool.length);
    out.push(pool.splice(i, 1)[0]);
  }
  return out;
}

function Placement({
  values, min, max, step, onDone, lang,
}: {
  values: number[]; min: number; max: number; step: number;
  onDone: (mistakes: number) => void; lang: "de" | "it" | "en";
}) {
  const [placed, setPlaced] = useState<Record<number, number>>({}); // value -> slot value
  const [selected, setSelected] = useState<number | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [drag, setDrag] = useState<{ value: number; dx: number; dy: number } | null>(null);
  const lineRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<{ x: number; y: number } | null>(null);

  const ticks: number[] = [];
  for (let v = min; v <= max; v += step) ticks.push(v);
  const slotOwner = (slot: number) =>
    Object.entries(placed).find(([, s]) => s === slot)?.[0];

  const place = (value: number, slot: number) => {
    setPlaced((prev) => {
      const next = { ...prev };
      const owner = Object.entries(next).find(([, s]) => s === slot)?.[0];
      if (owner !== undefined && Number(owner) !== value) delete next[Number(owner)];
      next[value] = slot;
      return next;
    });
    setSelected(null);
    setMsg(null);
  };

  const chipPointerDown = (value: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    dragStart.current = { x: e.clientX, y: e.clientY };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ value, dx: 0, dy: 0 });
  };
  const chipPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!drag || !dragStart.current) return;
    setDrag({ ...drag, dx: e.clientX - dragStart.current.x, dy: e.clientY - dragStart.current.y });
  };
  const chipPointerUp = (value: number) => (e: React.PointerEvent<HTMLButtonElement>) => {
    const moved = drag ? Math.hypot(drag.dx, drag.dy) : 0;
    setDrag(null);
    if (moved < 8) {
      // tap: selezionare / rimuovere se già piazzato
      if (placed[value] !== undefined && selected === value) {
        setPlaced((prev) => { const n = { ...prev }; delete n[value]; return n; });
        setSelected(null);
      } else {
        setSelected(selected === value ? null : value);
      }
      return;
    }
    const rect = lineRef.current?.getBoundingClientRect();
    if (!rect) return;
    // la SVG ha padding interno 36/720 su entrambi i lati
    const padFrac = 36 / 720;
    const rel = (e.clientX - rect.left) / rect.width;
    const x = (rel - padFrac) / (1 - 2 * padFrac);
    if (x < -0.05 || x > 1.05) return;
    place(value, valueAtPosition(x, min, max, step));
  };

  const check = () => {
    if (Object.keys(placed).length < values.length) {
      setMsg({ ok: false, text: txt.notAllPlaced[lang] });
      return;
    }
    const wrong = values.filter((v) => placed[v] !== v).length;
    if (wrong === 0) {
      setMsg({ ok: true, text: txt.allRight[lang] });
      setTimeout(() => onDone(mistakes), 900);
    } else {
      setMistakes((m) => m + 1);
      setMsg({ ok: false, text: txt.someWrong[lang].replace("{n}", String(wrong)) });
    }
  };

  return (
    <div>
      <div className="chips">
        {values.map((v) => {
          const isPlaced = placed[v] !== undefined;
          const isDrag = drag?.value === v;
          return (
            <button key={v}
              className={`chip${selected === v ? " selected" : ""}${isPlaced ? " placed" : ""}`}
              style={isDrag ? { transform: `translate(${drag.dx}px, ${drag.dy}px)`, zIndex: 5, position: "relative" } : undefined}
              onPointerDown={chipPointerDown(v)}
              onPointerMove={chipPointerMove}
              onPointerUp={chipPointerUp(v)}
              aria-pressed={selected === v}
              aria-label={`${formatDE(v)}${isPlaced ? ` → ${formatDE(placed[v])}` : ""}`}>
              {formatDE(v)}
            </button>
          );
        })}
      </div>

      <div className="lab-line-wrap" ref={lineRef}>
        {ticks.map((slot) => {
          const owner = slotOwner(slot);
          const left = `${(36 / 720 + linePosition(slot, min, max) * (1 - 72 / 720)) * 100}%`;
          return (
            <button key={slot} className={`lab-slot${owner !== undefined ? " filled" : ""}`}
              style={{ left, width: `${Math.min(46, (900 / ticks.length) * 0.92)}px`, maxWidth: `${(100 / ticks.length) * 1.6}%` }}
              onClick={() => { if (selected !== null) place(selected, slot); }}
              aria-label={`${formatDE(slot)}${owner !== undefined ? `: ${owner}` : ""}`}>
              {owner !== undefined ? formatDE(Number(owner)) : ""}
            </button>
          );
        })}
        <NumberLineSvg min={min} max={max} step={step} markers={[]} />
      </div>

      {msg && (
        <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>
      )}
      <div className="cta-row">
        <button className="btn primary" onClick={check}>{txt.check[lang]}</button>
        <span className="small">{txt.mistakes[lang].replace("{n}", String(mistakes))}</span>
      </div>
    </div>
  );
}

interface CompareQ { question: string; options: number[]; answer: number }
function makeCompareQs(lang: "de" | "it" | "en"): CompareQ[] {
  const [a, b] = sampleNumbers(2, -15, -2);
  const [c, d] = [-(3 + Math.floor(Math.random() * 12)), 1 + Math.floor(Math.random() * 9)];
  const e = -(2 + Math.floor(Math.random() * 14));
  const [f, g] = sampleNumbers(2, -12, 12);
  const qs: CompareQ[] = [
    {
      question: txt.biggerBetrag[lang],
      options: [a, b],
      answer: betrag(a) > betrag(b) ? 0 : 1,
    },
    {
      question: txt.smallerNumber[lang],
      options: [a, b],
      answer: a < b ? 0 : 1,
    },
    {
      question: txt.betragOf[lang].replace("{n}", formatDE(e)),
      options: [e, betrag(e), betrag(e) + 1],
      answer: 1,
    },
    {
      question: txt.biggerBetrag[lang],
      options: [c, d],
      answer: betrag(c) > betrag(d) ? 0 : 1,
    },
    {
      question: txt.smallerNumber[lang],
      options: [f, g],
      answer: f < g ? 0 : 1,
    },
  ];
  return qs.map((q) => {
    const order = q.options.map((_, i) => i).sort(() => Math.random() - 0.5);
    return {
      question: q.question,
      options: order.map((i) => q.options[i]),
      answer: order.indexOf(q.answer),
    };
  });
}

export default function Labor() {
  const { p, completeLab } = useProgress();
  const lang = p.lang;
  const [round, setRound] = useState(0); // 0 intro, 1..3, 4 won
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const [qIndex, setQIndex] = useState(0);
  const [qMsg, setQMsg] = useState<string | null>(null);

  const round1Values = useMemo(() => {
    void gameKey;
    const negs = sampleNumbers(3, -9, -1);
    const poss = sampleNumbers(3, 1, 9);
    return [...negs, ...poss].sort(() => Math.random() - 0.5);
  }, [gameKey]);
  const round3Values = useMemo(() => {
    void gameKey;
    return sampleNumbers(3, -40, 90, 10).sort(() => Math.random() - 0.5);
  }, [gameKey]);
  const questions = useMemo(() => { void gameKey; return makeCompareQs(lang); }, [gameKey, lang]);

  const restart = () => {
    setGameKey((k) => k + 1);
    setRound(1); setTotalMistakes(0); setQIndex(0); setQMsg(null);
  };

  const answerQ = (i: number) => {
    const q = questions[qIndex];
    if (i === q.answer) {
      setQMsg(null);
      if (qIndex + 1 >= questions.length) setRound(3);
      else setQIndex(qIndex + 1);
    } else {
      setTotalMistakes((m) => m + 1);
      setQMsg(txt.wrongTry[lang]);
    }
  };

  return (
    <>
      <p className="eyebrow">5.1.1 · {ui.labChallenge[lang]} · 60 XP</p>
      <h1>{txt.title[lang]}</h1>

      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>

      {round === 0 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.goalTitle[lang]}</h2>
          <p>{txt.goal[lang]}</p>
          <p className="small">{txt.how[lang]}</p>
          {p.labDone && <p><b>✓ {txt.won[lang]}</b></p>}
          <button className="btn primary" onClick={restart}>
            {p.labDone ? txt.retry[lang] : `${ui.play[lang]} ▶`}
          </button>
        </div>
      )}

      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <p>{txt.r1[lang]}</p>
          <p className="small">{txt.how[lang]}</p>
          <Placement key={`r1-${gameKey}`} values={round1Values} min={-10} max={10} step={1}
            lang={lang} onDone={(m) => { setTotalMistakes((t) => t + m); setRound(2); }} />
        </div>
      )}

      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <p>{txt.r2[lang]} ({qIndex + 1}/{questions.length})</p>
          <p className="exercise-q">{questions[qIndex].question}</p>
          <div className="options">
            {questions[qIndex].options.map((opt, i) => (
              <button key={i} className="option" onClick={() => answerQ(i)}>{formatDE(opt)}</button>
            ))}
          </div>
          {qMsg && <div className="feedback no" aria-live="polite"><p>{qMsg}</p></div>}
          <p className="small">{txt.mistakes[lang].replace("{n}", String(totalMistakes))}</p>
        </div>
      )}

      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <p>{txt.r3[lang]}</p>
          <Placement key={`r3-${gameKey}`} values={round3Values} min={-50} max={100} step={10}
            lang={lang}
            onDone={(m) => { setTotalMistakes((t) => t + m); completeLab(); setRound(4); }} />
        </div>
      )}

      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{txt.mistakes[lang].replace("{n}", String(totalMistakes))}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
