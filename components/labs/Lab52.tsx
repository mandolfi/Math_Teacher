"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { angleAt, distance, formatDecimalDE } from "@/lib/math";
import { ui, type L, type Lang } from "@/lib/i18n";

// Labor 5.2 „Dynamische Geometrie“: 3 Runden mit echter Konstruktion.
// 1) Punkt auf Ziel-Koordinaten ziehen. 2) Parallelogramm auf 70° ziehen
// (Winkel live aus den Koordinaten). 3) Gerade zur Tangente drehen
// (Abstand Mittelpunkt–Gerade live, Ziel: Abstand = Radius).

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  r1Title: {
    de: "Bring den Punkt P genau auf die Ziel-Koordinaten!",
    it: "Porta il punto P esattamente sulle coordinate obiettivo!",
    en: "Move point P exactly onto the target coordinates!",
  } as L,
  r1How: {
    de: "Ziehe P mit Finger oder Maus — oder nutze die Schritt-Knöpfe und die Pfeiltasten. Erst rechts (x), dann hoch (y)!",
    it: "Trascina P con il dito o il mouse — oppure usa i pulsanti passo e le frecce della tastiera. Prima a destra (x), poi in alto (y)!",
    en: "Drag P with finger or mouse — or use the step buttons and arrow keys. Right first (x), then up (y)!",
  } as L,
  target: { de: "Ziel", it: "Obiettivo", en: "Target" } as L,
  now: { de: "Jetzt", it: "Ora", en: "Now" } as L,
  r1Right: {
    de: "Genau getroffen! P steht auf den Ziel-Koordinaten.",
    it: "Colpito esattamente! P è sulle coordinate obiettivo.",
    en: "Spot on! P is on the target coordinates.",
  } as L,
  r1Swap: {
    de: "Fast — aber du hast x und y vertauscht! Erst rechts, dann hoch.",
    it: "Quasi — ma hai scambiato x e y! Prima a destra, poi in alto.",
    en: "Close — but you swapped x and y! Right first, then up.",
  } as L,
  r1Off: {
    de: "Noch nicht. Schau dir die Live-Koordinaten an: Wie weit musst du noch in x- und in y-Richtung?",
    it: "Non ancora. Guarda le coordinate live: quanto devi ancora muoverti in direzione x e y?",
    en: "Not yet. Look at the live coordinates: how far do you still need to go in x and y?",
  } as L,
  stepsRight: { de: "noch {n} nach rechts", it: "ancora {n} a destra", en: "{n} more to the right" } as L,
  stepsLeft: { de: "noch {n} nach links", it: "ancora {n} a sinistra", en: "{n} more to the left" } as L,
  stepsUp: { de: "noch {n} nach oben", it: "ancora {n} in alto", en: "{n} more up" } as L,
  stepsDown: { de: "noch {n} nach unten", it: "ancora {n} in basso", en: "{n} more down" } as L,
  r2Title: {
    de: "Ziehe die Ecke D, bis der Winkel bei A genau 70° beträgt (±3°)!",
    it: "Trascina il vertice D finché l'angolo in A è esattamente 70° (±3°)!",
    en: "Drag corner D until the angle at A is exactly 70° (±3°)!",
  } as L,
  r2How: {
    de: "C wandert automatisch mit, damit es ein Parallelogramm bleibt: Gegenüberliegende Seiten sind immer parallel. Alternativ: Winkel-Regler oder Pfeiltasten.",
    it: "C si muove automaticamente, così resta un parallelogramma: i lati opposti sono sempre paralleli. In alternativa: cursore dell'angolo o frecce della tastiera.",
    en: "C moves automatically so it stays a parallelogram: opposite sides are always parallel. Alternatively: angle slider or arrow keys.",
  } as L,
  angleAtA: { de: "Winkel bei A", it: "Angolo in A", en: "Angle at A" } as L,
  tooSmall: {
    de: "Noch zu spitz — der Winkel muss größer werden. Ziehe D weiter nach links.",
    it: "Ancora troppo acuto — l'angolo deve crescere. Trascina D più a sinistra.",
    en: "Still too acute — the angle must grow. Drag D further left.",
  } as L,
  tooBig: {
    de: "Zu stumpf — der Winkel muss kleiner werden. Ziehe D weiter nach rechts.",
    it: "Troppo ottuso — l'angolo deve diminuire. Trascina D più a destra.",
    en: "Too obtuse — the angle must shrink. Drag D further right.",
  } as L,
  inZone: {
    de: "Im grünen Bereich (70° ±3°) — drück auf Prüfen!",
    it: "Nella zona verde (70° ±3°) — premi Controlla!",
    en: "In the green zone (70° ±3°) — press Check!",
  } as L,
  r2Right: {
    de: "Perfekt! Dein Parallelogramm hat bei A einen Winkel von 70° (±3°). Gegenüber bei C ist er genauso groß.",
    it: "Perfetto! Il tuo parallelogramma ha in A un angolo di 70° (±3°). Di fronte, in C, è uguale.",
    en: "Perfect! Your parallelogram has an angle of 70° (±3°) at A. Opposite at C it is exactly the same.",
  } as L,
  oppSides: {
    de: "Gegenseiten: AB ∥ DC und AD ∥ BC — immer, egal wohin du D ziehst.",
    it: "Lati opposti: AB ∥ DC e AD ∥ BC — sempre, ovunque trascini D.",
    en: "Opposite sides: AB ∥ DC and AD ∥ BC — always, wherever you drag D.",
  } as L,
  r3Title: {
    de: "Drehe die Gerade um P, bis sie Tangente an den Kreis ist!",
    it: "Ruota la retta intorno a P finché è tangente al cerchio!",
    en: "Rotate the line around P until it is tangent to the circle!",
  } as L,
  r3How: {
    de: "Ziehe den Griff am Ende der Geraden — oder nutze den Winkel-Regler. Tangente heißt: Der Abstand vom Mittelpunkt M zur Geraden ist genau der Radius r.",
    it: "Trascina la maniglia all'estremità della retta — oppure usa il cursore dell'angolo. Tangente significa: la distanza dal centro M alla retta è esattamente il raggio r.",
    en: "Drag the handle at the end of the line — or use the angle slider. Tangent means: the distance from centre M to the line is exactly the radius r.",
  } as L,
  distLabel: { de: "Abstand M–Gerade", it: "Distanza M–retta", en: "Distance M–line" } as L,
  radiusLabel: { de: "Radius r", it: "Raggio r", en: "Radius r" } as L,
  secant: {
    de: "Sekante: Abstand < r — die Gerade schneidet den Kreis in 2 Punkten.",
    it: "Secante: distanza < r — la retta taglia il cerchio in 2 punti.",
    en: "Secant: distance < r — the line cuts the circle at 2 points.",
  } as L,
  passante: {
    de: "Passante: Abstand > r — die Gerade verfehlt den Kreis ganz.",
    it: "Esterna: distanza > r — la retta manca del tutto il cerchio.",
    en: "Missing line: distance > r — the line misses the circle completely.",
  } as L,
  tangentZone: {
    de: "Abstand ≈ r — das ist (fast) eine Tangente. Drück auf Prüfen!",
    it: "Distanza ≈ r — è (quasi) una tangente. Premi Controlla!",
    en: "Distance ≈ r — that is (almost) a tangent. Press Check!",
  } as L,
  r3Right: {
    de: "Tangente! Die Gerade berührt den Kreis in genau einem Punkt, und der Radius dorthin steht senkrecht auf ihr.",
    it: "Tangente! La retta tocca il cerchio in un solo punto, e il raggio verso quel punto è perpendicolare a lei.",
    en: "Tangent! The line touches the circle at exactly one point, and the radius to that point is perpendicular to it.",
  } as L,
  r3Off: {
    de: "Noch keine Tangente: Vergleiche Abstand und Radius — sie müssen gleich sein (Toleranz 0,10 LE).",
    it: "Non è ancora una tangente: confronta distanza e raggio — devono essere uguali (tolleranza 0,10 LE).",
    en: "Not a tangent yet: compare distance and radius — they must be equal (tolerance 0,10 LE).",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst Punkte auf Koordinaten setzen, ein Parallelogramm mit Zielwinkel bauen und eine Tangente an einen Kreis legen. Das ist der ganze Block 5.2 in einer Challenge.",
    it: "Sai posizionare punti sulle coordinate, costruire un parallelogramma con un angolo obiettivo e tracciare una tangente a un cerchio. È tutto il blocco 5.2 in una challenge.",
    en: "You can place points on coordinates, build a parallelogram with a target angle and lay a tangent to a circle. That's the whole block 5.2 in one challenge.",
  } as L,
  retry: { de: "Nochmal spielen (neue Werte)", it: "Gioca ancora (valori nuovi)", en: "Play again (new values)" } as L,
};

const fill = (s: string, n: number) => s.replace("{n}", String(n));
const fmt1 = (n: number) => formatDecimalDE(Math.round(n * 10) / 10);
const fmt2 = (n: number) =>
  n.toLocaleString("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Pointer-Position in SVG-Koordinaten umrechnen. */
function svgPoint(e: React.PointerEvent, ref: React.RefObject<SVGSVGElement | null>, w: number, h: number) {
  const rect = ref.current?.getBoundingClientRect();
  if (!rect) return { x: 0, y: 0 };
  return {
    x: ((e.clientX - rect.left) / rect.width) * w,
    y: ((e.clientY - rect.top) / rect.height) * h,
  };
}

// ---------------------------------------------------------------- Runde 1
function Round1({
  lang, target, start, onDone,
}: {
  lang: Lang; target: [number, number]; start: [number, number];
  onDone: (mistakes: number) => void;
}) {
  const [p, setP] = useState<[number, number]>(start);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const dragRef = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 560, H = 520, pad = 56, cell = 72, max = 6;
  const X = (v: number) => pad + v * cell;
  const Y = (v: number) => H - pad - v * cell;
  const clamp = (v: number) => Math.min(max, Math.max(0, Math.round(v)));

  const moveTo = (e: React.PointerEvent) => {
    const s = svgPoint(e, svgRef, W, H);
    setP([clamp((s.x - pad) / cell), clamp((H - pad - s.y) / cell)]);
    setMsg(null);
  };
  const step = (dx: number, dy: number) => {
    setP(([x, y]) => [clamp(x + dx), clamp(y + dy)]);
    setMsg(null);
  };
  const check = () => {
    if (done) return;
    if (p[0] === target[0] && p[1] === target[1]) {
      setDone(true);
      setMsg({ ok: true, text: txt.r1Right[lang] });
      setTimeout(() => onDone(mistakes), 900);
    } else {
      setMistakes((m) => m + 1);
      const swapped = p[0] === target[1] && p[1] === target[0] && target[0] !== target[1];
      setMsg({ ok: false, text: swapped ? txt.r1Swap[lang] : txt.r1Off[lang] });
    }
  };
  const dx = target[0] - p[0], dy = target[1] - p[1];
  const liveHints = [
    dx > 0 ? fill(txt.stepsRight[lang], dx) : dx < 0 ? fill(txt.stepsLeft[lang], -dx) : null,
    dy > 0 ? fill(txt.stepsUp[lang], dy) : dy < 0 ? fill(txt.stepsDown[lang], -dy) : null,
  ].filter(Boolean).join(" · ");

  return (
    <div>
      <p><b>{txt.r1Title[lang]}</b></p>
      <p className="small">{txt.r1How[lang]}</p>
      <p className="exercise-q">
        {txt.target[lang]}: P({target[0]}|{target[1]}) · {txt.now[lang]}: P({p[0]}|{p[1]})
        {liveHints && <span className="small"> — {liveHints}</span>}
      </p>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="numberline" role="img"
        aria-label={`Koordinatensystem, Ziel P(${target[0]}|${target[1]}), aktuell P(${p[0]}|${p[1]})`}
        onPointerMove={(e) => { if (dragRef.current) moveTo(e); }}
        onPointerUp={() => { dragRef.current = false; }}
        style={{ touchAction: "none" }}>
        {Array.from({ length: max + 1 }, (_, i) => (
          <g key={i}>
            <line x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(max)} stroke="#e4dcc9" />
            <line x1={X(0)} y1={Y(i)} x2={X(max)} y2={Y(i)} stroke="#e4dcc9" />
            <text x={X(i)} y={Y(0) + 24} textAnchor="middle" fontSize={15} fill="#5b6a82">{i}</text>
            <text x={X(0) - 16} y={Y(i) + 5} textAnchor="middle" fontSize={15} fill="#5b6a82">{i}</text>
          </g>
        ))}
        <line x1={X(0)} y1={Y(0)} x2={X(max) + 18} y2={Y(0)} stroke="#22304a" strokeWidth={2.5} />
        <line x1={X(0)} y1={Y(0)} x2={X(0)} y2={Y(max) - 18} stroke="#22304a" strokeWidth={2.5} />
        <text x={X(max) + 6} y={Y(0) - 10} fontSize={17} fontWeight={700} fill="#22304a">x</text>
        <text x={X(0) + 10} y={Y(max) - 10} fontSize={17} fontWeight={700} fill="#22304a">y</text>
        <circle cx={X(target[0])} cy={Y(target[1])} r={20} fill="none" stroke="#0e7c66"
          strokeWidth={3} strokeDasharray="6 5" />
        <text x={X(target[0])} y={Y(target[1]) - 28} textAnchor="middle" fontSize={16}
          fontWeight={800} fill="#0a5f4f">({target[0]}|{target[1]})</text>
        <g tabIndex={0} role="slider" aria-label={`P(${p[0]}|${p[1]})`}
          aria-valuetext={`P(${p[0]}|${p[1]})`}
          onKeyDown={(e) => {
            const k: Record<string, [number, number]> = {
              ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1],
            };
            if (k[e.key]) { e.preventDefault(); step(...k[e.key]); }
          }}
          onPointerDown={(e) => {
            dragRef.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            moveTo(e);
          }}
          style={{ cursor: "grab", touchAction: "none" }}>
          <circle cx={X(p[0])} cy={Y(p[1])} r={30} fill="transparent" />
          <circle cx={X(p[0])} cy={Y(p[1])} r={16}
            fill={done ? "#0e7c66" : "#d9534f"} stroke="#fff" strokeWidth={3} />
          <text x={X(p[0])} y={Y(p[1]) + 6} textAnchor="middle" fontSize={16}
            fontWeight={800} fill="#fff" pointerEvents="none">P</text>
        </g>
      </svg>
      <div className="slider-row" aria-label="x / y">
        <span className="stepper">
          <b>x</b>
          <button onClick={() => step(-1, 0)} aria-label="x −1">−</button>
          <span className="val">{p[0]}</span>
          <button onClick={() => step(1, 0)} aria-label="x +1">+</button>
        </span>
        <span className="stepper">
          <b>y</b>
          <button onClick={() => step(0, -1)} aria-label="y −1">−</button>
          <span className="val">{p[1]}</span>
          <button onClick={() => step(0, 1)} aria-label="y +1">+</button>
        </span>
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], mistakes)}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Runde 2
function Round2({
  lang, startAngle, onDone,
}: {
  lang: Lang; startAngle: number; onDone: (mistakes: number) => void;
}) {
  const A: [number, number] = [1, 1];
  const B: [number, number] = [5, 1];
  const [D, setD] = useState<[number, number]>(() => {
    const rad = (startAngle * Math.PI) / 180;
    return [A[0] + 2.8 * Math.cos(rad), A[1] + 2.8 * Math.sin(rad)];
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const dragRef = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 640, H = 460, pad = 44, cell = 68;
  const X = (v: number) => pad + v * cell;
  const Y = (v: number) => H - pad - v * cell;
  const C: [number, number] = [B[0] + D[0] - A[0], D[1]];
  const angle = angleAt(D[0], D[1], A[0], A[1], B[0], B[1]);
  const inZone = Math.abs(angle - 70) <= 3;

  const clampD = (x: number, y: number): [number, number] => [
    Math.min(4.2, Math.max(0, x)),
    Math.min(4.9, Math.max(2, y)),
  ];
  const moveTo = (e: React.PointerEvent) => {
    const s = svgPoint(e, svgRef, W, H);
    setD(clampD((s.x - pad) / cell, (H - pad - s.y) / cell));
    setMsg(null);
  };
  const setAngle = (deg: number) => {
    const len = Math.min(3.4, Math.max(2, distance(A[0], A[1], D[0], D[1])));
    const rad = (deg * Math.PI) / 180;
    setD(clampD(A[0] + len * Math.cos(rad), A[1] + len * Math.sin(rad)));
    setMsg(null);
  };
  const check = () => {
    if (done) return;
    if (inZone) {
      setDone(true);
      setMsg({ ok: true, text: txt.r2Right[lang] });
      setTimeout(() => onDone(mistakes), 1100);
    } else {
      setMistakes((m) => m + 1);
      setMsg({ ok: false, text: angle < 70 ? txt.tooSmall[lang] : txt.tooBig[lang] });
    }
  };
  // Winkelbogen bei A
  const arcR = 52;
  const arcEnd: [number, number] = [
    X(A[0]) + arcR * Math.cos((angle * Math.PI) / 180),
    Y(A[1]) - arcR * Math.sin((angle * Math.PI) / 180),
  ];

  return (
    <div>
      <p><b>{txt.r2Title[lang]}</b></p>
      <p className="small">{txt.r2How[lang]}</p>
      <p className="exercise-q">
        {txt.angleAtA[lang]}: {fmt1(angle)}°{" "}
        <span className="small">
          {inZone ? `✓ ${txt.inZone[lang]}` : angle < 70 ? txt.tooSmall[lang] : txt.tooBig[lang]}
        </span>
      </p>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="numberline" role="img"
        aria-label={`Parallelogramm, Winkel bei A ${fmt1(angle)} Grad, Ziel 70 Grad`}
        onPointerMove={(e) => { if (dragRef.current) moveTo(e); }}
        onPointerUp={() => { dragRef.current = false; }}
        style={{ touchAction: "none" }}>
        {Array.from({ length: 9 }, (_, i) => (
          <line key={`v${i}`} x1={X(i)} y1={Y(0)} x2={X(i)} y2={Y(5.5)} stroke="#efe7d2" />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <line key={`h${i}`} x1={X(0)} y1={Y(i)} x2={X(8)} y2={Y(i)} stroke="#efe7d2" />
        ))}
        <polygon
          points={[A, B, C, D].map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}
          fill={inZone ? "#d9efe4" : "#e7f3ee"} stroke="#0e7c66" strokeWidth={3} strokeLinejoin="round" />
        <line x1={X(A[0])} y1={Y(A[1])} x2={X(C[0])} y2={Y(C[1])} stroke="#e8a13a" strokeWidth={2} strokeDasharray="6 5" />
        <line x1={X(B[0])} y1={Y(B[1])} x2={X(D[0])} y2={Y(D[1])} stroke="#e8a13a" strokeWidth={2} strokeDasharray="6 5" />
        <path d={`M ${X(A[0]) + arcR} ${Y(A[1])} A ${arcR} ${arcR} 0 0 0 ${arcEnd[0]} ${arcEnd[1]}`}
          fill="none" stroke={inZone ? "#0e7c66" : "#d9534f"} strokeWidth={3.5} />
        <text x={X(A[0]) + 66} y={Y(A[1]) - 14} fontSize={19} fontWeight={800}
          fill={inZone ? "#0a5f4f" : "#d9534f"}>{fmt1(angle)}°</text>
        {([["A", A], ["B", B], ["C", C]] as [string, [number, number]][]).map(([lab, [x, y]]) => (
          <g key={lab}>
            <circle cx={X(x)} cy={Y(y)} r={7} fill="#22304a" />
            <text x={X(x) + 12} y={Y(y) - 10} fontSize={17} fontWeight={800} fill="#22304a">{lab}</text>
          </g>
        ))}
        <g tabIndex={0} role="slider" aria-label={`D, ${txt.angleAtA[lang]} ${fmt1(angle)}°`}
          aria-valuemin={25} aria-valuemax={145} aria-valuenow={Math.round(angle)}
          onKeyDown={(e) => {
            if (e.key === "ArrowLeft") { e.preventDefault(); setD(([x, y]) => clampD(x - 0.1, y)); setMsg(null); }
            if (e.key === "ArrowRight") { e.preventDefault(); setD(([x, y]) => clampD(x + 0.1, y)); setMsg(null); }
            if (e.key === "ArrowUp") { e.preventDefault(); setD(([x, y]) => clampD(x, y + 0.1)); setMsg(null); }
            if (e.key === "ArrowDown") { e.preventDefault(); setD(([x, y]) => clampD(x, y - 0.1)); setMsg(null); }
          }}
          onPointerDown={(e) => {
            dragRef.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            moveTo(e);
          }}
          style={{ cursor: "grab", touchAction: "none" }}>
          <circle cx={X(D[0])} cy={Y(D[1])} r={32} fill="transparent" />
          <circle cx={X(D[0])} cy={Y(D[1])} r={16} fill="#d9534f" stroke="#fff" strokeWidth={3} />
          <text x={X(D[0])} y={Y(D[1]) + 6} textAnchor="middle" fontSize={16}
            fontWeight={800} fill="#fff" pointerEvents="none">D</text>
        </g>
      </svg>
      <div className="slider-row">
        <b>{txt.angleAtA[lang]}</b>
        <input type="range" min={25} max={145} step={1} value={Math.round(angle)}
          onChange={(e) => setAngle(Number(e.target.value))}
          aria-label={txt.angleAtA[lang]} />
        <span className="slider-val">{fmt1(angle)}°</span>
      </div>
      <p className="small">
        {txt.oppSides[lang]} |AD| = |BC| = {fmt1(distance(A[0], A[1], D[0], D[1]))} LE · |AB| = |DC| = 4 LE
      </p>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], mistakes)}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Runde 3
function Round3({
  lang, startTheta, onDone,
}: {
  lang: Lang; startTheta: number; onDone: (mistakes: number) => void;
}) {
  const M: [number, number] = [3.2, 3];
  const P: [number, number] = [6.8, 3];
  const r = 1.8;
  const [theta, setTheta] = useState(startTheta); // Grad, Richtung der Geraden
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [done, setDone] = useState(false);
  const dragRef = useRef(false);
  const svgRef = useRef<SVGSVGElement>(null);

  const W = 640, H = 460, pad = 40, cell = 64;
  const X = (v: number) => pad + v * cell;
  const Y = (v: number) => H - pad - v * cell;
  const rad = (theta * Math.PI) / 180;
  const dir: [number, number] = [Math.cos(rad), Math.sin(rad)];
  // Abstand Mittelpunkt–Gerade: |(M−P) × dir|
  const dist = Math.abs((M[0] - P[0]) * dir[1] - (M[1] - P[1]) * dir[0]);
  const inZone = Math.abs(dist - r) <= 0.1;
  // Lotfußpunkt von M auf die Gerade
  const tProj = (M[0] - P[0]) * dir[0] + (M[1] - P[1]) * dir[1];
  const foot: [number, number] = [P[0] + tProj * dir[0], P[1] + tProj * dir[1]];
  const handle: [number, number] = [P[0] + 2.3 * dir[0], P[1] + 2.3 * dir[1]];
  const lineA: [number, number] = [P[0] - 6 * dir[0], P[1] - 6 * dir[1]];
  const lineB: [number, number] = [P[0] + 6 * dir[0], P[1] + 6 * dir[1]];

  const clampTheta = (deg: number) => Math.min(80, Math.max(-80, deg));
  const moveTo = (e: React.PointerEvent) => {
    const s = svgPoint(e, svgRef, W, H);
    const mx = (s.x - pad) / cell, my = (H - pad - s.y) / cell;
    let deg = (Math.atan2(my - P[1], mx - P[0]) * 180) / Math.PI;
    if (deg > 90) deg -= 180;
    if (deg < -90) deg += 180;
    setTheta(clampTheta(Math.round(deg * 2) / 2));
    setMsg(null);
  };
  const check = () => {
    if (done) return;
    if (inZone) {
      setDone(true);
      setMsg({ ok: true, text: txt.r3Right[lang] });
      setTimeout(() => onDone(mistakes), 1100);
    } else {
      setMistakes((m) => m + 1);
      setMsg({ ok: false, text: txt.r3Off[lang] });
    }
  };
  const status = inZone ? txt.tangentZone[lang] : dist < r ? txt.secant[lang] : txt.passante[lang];

  return (
    <div>
      <p><b>{txt.r3Title[lang]}</b></p>
      <p className="small">{txt.r3How[lang]}</p>
      <p className="exercise-q">
        {txt.distLabel[lang]}: {fmt2(dist)} LE · {txt.radiusLabel[lang]}: {fmt2(r)} LE
      </p>
      <p className="small" aria-live="polite">{status}</p>
      <svg ref={svgRef} viewBox={`0 0 ${W} ${H}`} className="numberline" role="img"
        aria-label={`Kreis mit Radius ${fmt2(r)}, Abstand der Geraden ${fmt2(dist)}`}
        onPointerMove={(e) => { if (dragRef.current) moveTo(e); }}
        onPointerUp={() => { dragRef.current = false; }}
        style={{ touchAction: "none" }}>
        <circle cx={X(M[0])} cy={Y(M[1])} r={r * cell} fill="#e7f3ee"
          stroke="#0e7c66" strokeWidth={3} />
        <line x1={X(lineA[0])} y1={Y(lineA[1])} x2={X(lineB[0])} y2={Y(lineB[1])}
          stroke={inZone ? "#0e7c66" : "#d9534f"} strokeWidth={3.5} />
        <line x1={X(M[0])} y1={Y(M[1])} x2={X(foot[0])} y2={Y(foot[1])}
          stroke="#22304a" strokeWidth={2.5} strokeDasharray="6 5" />
        <circle cx={X(foot[0])} cy={Y(foot[1])} r={6} fill="#22304a" />
        <text x={(X(M[0]) + X(foot[0])) / 2 + 8} y={(Y(M[1]) + Y(foot[1])) / 2}
          fontSize={16} fontWeight={800} fill="#22304a">d = {fmt2(dist)}</text>
        <circle cx={X(M[0])} cy={Y(M[1])} r={7} fill="#22304a" />
        <text x={X(M[0]) - 24} y={Y(M[1]) + 6} fontSize={17} fontWeight={800} fill="#22304a">M</text>
        <circle cx={X(P[0])} cy={Y(P[1])} r={7} fill="#22304a" />
        <text x={X(P[0]) + 12} y={Y(P[1]) + 22} fontSize={17} fontWeight={800} fill="#22304a">P</text>
        <g tabIndex={0} role="slider" aria-label={`${txt.distLabel[lang]} ${fmt2(dist)} LE`}
          aria-valuemin={-80} aria-valuemax={80} aria-valuenow={Math.round(theta)}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowRight") {
              e.preventDefault(); setTheta((v) => clampTheta(v + 1)); setMsg(null);
            }
            if (e.key === "ArrowDown" || e.key === "ArrowLeft") {
              e.preventDefault(); setTheta((v) => clampTheta(v - 1)); setMsg(null);
            }
          }}
          onPointerDown={(e) => {
            dragRef.current = true;
            (e.target as Element).setPointerCapture?.(e.pointerId);
            moveTo(e);
          }}
          style={{ cursor: "grab", touchAction: "none" }}>
          <circle cx={X(handle[0])} cy={Y(handle[1])} r={32} fill="transparent" />
          <circle cx={X(handle[0])} cy={Y(handle[1])} r={16}
            fill={inZone ? "#0e7c66" : "#d9534f"} stroke="#fff" strokeWidth={3} />
          <text x={X(handle[0])} y={Y(handle[1]) + 6} textAnchor="middle" fontSize={15}
            fontWeight={800} fill="#fff" pointerEvents="none">↻</text>
        </g>
      </svg>
      <div className="slider-row">
        <b>∠</b>
        <input type="range" min={-80} max={80} step={0.5} value={theta}
          onChange={(e) => { setTheta(Number(e.target.value)); setMsg(null); }}
          aria-label="Winkel der Geraden" />
        <span className="slider-val">{fmt1(theta)}°</span>
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], mistakes)}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Shell
export default function Lab52({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1); // 1..3, 4 won (intro/goal: shell)
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const completedRef = useRef(false);

  const setup = useMemo(() => {
    void gameKey;
    const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
    let tx = ri(1, 6), ty = ri(1, 6);
    if (tx === ty) ty = ty === 6 ? ty - 2 : ty + 1;
    // Start: der vertauschte Punkt — die klassische Falle als Ausgangslage
    const start: [number, number] = [ty, tx];
    const startAngle = Math.random() < 0.5 ? ri(32, 42) : ri(102, 112);
    const startTheta = (Math.random() < 0.5 ? -1 : 1) * ri(52, 68);
    return { target: [tx, ty] as [number, number], start, startAngle, startTheta };
  }, [gameKey]);

  const restart = () => {
    setGameKey((k) => k + 1);
    setRound(1);
    setTotalMistakes(0);
  };
  const finish = (m: number) => {
    setTotalMistakes((t) => t + m);
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
    setRound(4);
  };

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>

      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <Round1 key={`r1-${gameKey}`} lang={lang} target={setup.target} start={setup.start}
            onDone={(m) => { setTotalMistakes((t) => t + m); setRound(2); }} />
        </div>
      )}
      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <Round2 key={`r2-${gameKey}`} lang={lang} startAngle={setup.startAngle}
            onDone={(m) => { setTotalMistakes((t) => t + m); setRound(3); }} />
        </div>
      )}
      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <Round3 key={`r3-${gameKey}`} lang={lang} startTheta={setup.startTheta}
            onDone={finish} />
        </div>
      )}
      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{fill(txt.mistakes[lang], totalMistakes)}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=5.2">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
