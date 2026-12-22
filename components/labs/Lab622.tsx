"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDecimalDE, parseGermanNumber } from "@/lib/math";
import {
  rat, ratEq, decimalToRat, formatRat, convertVolume, type Rational,
} from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  // Runde 1
  r1: {
    de: "Füllstation: Fülle den Quader ({a} cm × {b} cm Grundfläche, {c} cm hoch) Schicht für Schicht mit 1-cm³-Würfeln. Schiebe den Regler bis ganz oben und berechne: Würfel pro Schicht und Volumen gesamt.",
    it: "Stazione di riempimento: riempi il Quader (base {a} cm × {b} cm, alto {c} cm) strato per strato con cubetti da 1 cm³. Porta il cursore fino in cima e calcola: cubetti per strato e volume totale.",
    en: "Filling station: fill the cuboid ({a} cm × {b} cm base, {c} cm tall) layer by layer with 1 cm³ cubes. Push the slider all the way up and calculate: cubes per layer and total volume.",
  } as L,
  layers: { de: "Schichten", it: "Strati", en: "Layers" } as L,
  cubesSoFar: { de: "Würfel bisher", it: "Cubetti finora", en: "Cubes so far" } as L,
  perLayer: { de: "Würfel pro Schicht", it: "Cubetti per strato", en: "Cubes per layer" } as L,
  volume: { de: "Volumen V", it: "Volume V", en: "Volume V" } as L,
  r1FillFirst: {
    de: "Der Quader ist noch nicht voll — schiebe den Regler bis zur letzten Schicht und zähle mit, wie die Würfelzahl wächst.",
    it: "Il Quader non è ancora pieno — porta il cursore fino all'ultimo strato e conta come cresce il numero di cubetti.",
    en: "The cuboid is not full yet — push the slider to the last layer and count how the cube number grows.",
  } as L,
  r1LayerWrong: {
    de: "Pro Schicht zählt die Grundfläche: a·b Würfel liegen nebeneinander (Reihen mal Spalten) — nicht a + b.",
    it: "Per strato conta la base: a·b cubetti stanno uno accanto all'altro (righe per colonne) — non a + b.",
    en: "Per layer the base counts: a·b cubes sit side by side (rows times columns) — not a + b.",
  } as L,
  r1Surface: {
    de: "Das ist die Oberfläche (Haut außen, cm²). Gefragt ist das Volumen — der Platz innen: Grundfläche mal Höhe, V = a·b·c in cm³.",
    it: "Questa è la superficie (pelle fuori, cm²). È richiesto il volume — lo spazio dentro: base per altezza, V = a·b·c in cm³.",
    en: "That is the surface (skin outside, cm²). The volume is asked for — the space inside: base times height, V = a·b·c in cm³.",
  } as L,
  r1Sum: {
    de: "Du hast die Kanten addiert (a + b + c). Volumen heißt füllen: Würfel pro Schicht mal Anzahl der Schichten.",
    it: "Hai sommato gli spigoli (a + b + c). Volume significa riempire: cubetti per strato per numero di strati.",
    en: "You added the edges (a + b + c). Volume means filling: cubes per layer times number of layers.",
  } as L,
  r1VolWrong: {
    de: "Das Volumen stimmt noch nicht: V = Würfel pro Schicht mal Schichten, also a·b·c.",
    it: "Il volume non è ancora giusto: V = cubetti per strato per strati, cioè a·b·c.",
    en: "The volume is not right yet: V = cubes per layer times layers, that is a·b·c.",
  } as L,
  r1Ok: {
    de: "Voll! {per} Würfel pro Schicht × {c} Schichten = {v} cm³. Volumen ist Schichten zählen.",
    it: "Pieno! {per} cubetti per strato × {c} strati = {v} cm³. Il volume è contare gli strati.",
    en: "Full! {per} cubes per layer × {c} layers = {v} cm³. Volume is counting layers.",
  } as L,
  // Runde 2
  r2: {
    de: "Liter-Werkstatt: Fülle zuerst den 1-Liter-Messbecher genau bis {target} ml. Rechne dann um — Merksatz: 1 l = 1 dm³ = 1000 ml. Bei Volumen springt die Umrechnungszahl in Tausendern, nicht in Hundertern!",
    it: "Officina dei litri: prima riempi il misurino da 1 litro esattamente fino a {target} ml. Poi converti — regola: 1 l = 1 dm³ = 1000 ml. Per i volumi il fattore salta di mille in mille, non di cento!",
    en: "Litre workshop: first fill the 1-litre measuring jug exactly to {target} ml. Then convert — remember: 1 l = 1 dm³ = 1000 ml. For volume the conversion jumps in thousands, not hundreds!",
  } as L,
  fillJug: { de: "Messbecher füllen", it: "Riempi il misurino", en: "Fill the jug" } as L,
  r2FillFirst: {
    de: "Der Messbecher steht noch nicht auf {target} ml. Schiebe den Regler, bis die Füllhöhe genau an der Markierung ist.",
    it: "Il misurino non è ancora a {target} ml. Muovi il cursore finché il livello è esattamente sul segno.",
    en: "The jug is not at {target} ml yet. Move the slider until the fill level is exactly at the marker.",
  } as L,
  r2Factor100: {
    de: "Faktor-100-Falle: Bei Flächen (cm²→dm²) ist es 100, bei Volumen ist es 1000 — weil drei Richtungen umgerechnet werden: 10·10·10 = 1000.",
    it: "Trappola del fattore 100: per le aree (cm²→dm²) è 100, per i volumi è 1000 — perché si convertono tre direzioni: 10·10·10 = 1000.",
    en: "Factor-100 trap: for areas (cm²→dm²) it is 100, for volumes it is 1000 — because three directions convert: 10·10·10 = 1000.",
  } as L,
  r2Dm3: {
    de: "1 dm³ ist genau 1 Liter — ein Würfel mit 10 cm Kante fasst einen Liter. Die Zahl bleibt also gleich, nur die Einheit wechselt.",
    it: "1 dm³ è esattamente 1 litro — un cubo con spigolo 10 cm contiene un litro. Il numero resta uguale, cambia solo l'unità.",
    en: "1 dm³ is exactly 1 litre — a cube with 10 cm edges holds one litre. So the number stays the same, only the unit changes.",
  } as L,
  r2Wrong: {
    de: "Eine Umrechnung stimmt nicht. Kette: 1 l = 1000 ml, 1 dm³ = 1 l, 1 m³ = 1000 l. Von groß nach klein mal 1000, von klein nach groß durch 1000.",
    it: "Una conversione non è giusta. Catena: 1 l = 1000 ml, 1 dm³ = 1 l, 1 m³ = 1000 l. Da grande a piccolo per 1000, da piccolo a grande diviso 1000.",
    en: "One conversion is not right. Chain: 1 l = 1000 ml, 1 dm³ = 1 l, 1 m³ = 1000 l. Big to small times 1000, small to big divide by 1000.",
  } as L,
  r2Ok: {
    de: "Alles richtig umgerechnet — und der Becher steht auf {target} ml. 1 l = 1 dm³ = 1000 ml sitzt!",
    it: "Tutto convertito giusto — e il misurino è a {target} ml. 1 l = 1 dm³ = 1000 ml è tuo!",
    en: "All conversions correct — and the jug stands at {target} ml. 1 l = 1 dm³ = 1000 ml mastered!",
  } as L,
  // Runde 3
  r3: {
    de: "Zusammengesetzter Körper: Ein Turm aus zwei Quadern. Ziehe sie mit dem Regler auseinander, berechne beide Teilvolumen und das Gesamtvolumen — auch in Litern. Unterer Quader: {a1}×{b1}×{c1} cm, oberer: {a2}×{b2}×{c2} cm.",
    it: "Corpo composto: una torre di due Quader. Separali con il cursore, calcola i due volumi parziali e il volume totale — anche in litri. Quader sotto: {a1}×{b1}×{c1} cm, sopra: {a2}×{b2}×{c2} cm.",
    en: "Composite body: a tower of two cuboids. Pull them apart with the slider, calculate both part volumes and the total volume — in litres too. Bottom cuboid: {a1}×{b1}×{c1} cm, top: {a2}×{b2}×{c2} cm.",
  } as L,
  explode: { de: "Auseinanderziehen", it: "Separa", en: "Pull apart" } as L,
  part1: { de: "Volumen unten", it: "Volume sotto", en: "Volume bottom" } as L,
  part2: { de: "Volumen oben", it: "Volume sopra", en: "Volume top" } as L,
  totalCm3: { de: "Gesamtvolumen", it: "Volume totale", en: "Total volume" } as L,
  totalL: { de: "Gesamt in Litern", it: "Totale in litri", en: "Total in litres" } as L,
  r3PartWrong: {
    de: "Ein Teilvolumen stimmt nicht: Jeder Quader einzeln V = a·b·c. Die Maße stehen in der Aufgabe und der Zeichnung.",
    it: "Un volume parziale non è giusto: ogni Quader da solo V = a·b·c. Le misure sono nel testo e nel disegno.",
    en: "One part volume is not right: each cuboid on its own V = a·b·c. The measurements are in the task and the drawing.",
  } as L,
  r3Bounding: {
    de: "Das ist der große Hüll-Quader um den ganzen Turm — die Luft neben dem oberen Quader zählt nicht mit. Addiere nur die beiden echten Teile.",
    it: "Questo è il grande Quader che avvolge tutta la torre — l'aria accanto al Quader sopra non conta. Somma solo le due parti vere.",
    en: "That is the big bounding cuboid around the whole tower — the air next to the top cuboid does not count. Add only the two real parts.",
  } as L,
  r3SumWrong: {
    de: "Die Teile stimmen — Gesamtvolumen ist ihre Summe.",
    it: "Le parti sono giuste — il volume totale è la loro somma.",
    en: "The parts are right — the total volume is their sum.",
  } as L,
  r3Litre: {
    de: "cm³ stimmt, Liter noch nicht: 1000 cm³ = 1 l, also durch 1000 teilen (Komma drei Stellen nach links).",
    it: "I cm³ sono giusti, i litri no: 1000 cm³ = 1 l, quindi dividi per 1000 (virgola tre posti a sinistra).",
    en: "The cm³ are right, the litres are not: 1000 cm³ = 1 l, so divide by 1000 (decimal point three places left).",
  } as L,
  r3Ok: {
    de: "Genau: {v1} + {v2} = {total} cm³ = {litres} l. Zerlegen, einzeln rechnen, addieren — wie bei Flächen.",
    it: "Esatto: {v1} + {v2} = {total} cm³ = {litres} l. Scomporre, calcolare separatamente, sommare — come per le aree.",
    en: "Exactly: {v1} + {v2} = {total} cm³ = {litres} l. Split, calculate separately, add — just like areas.",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du füllst Quader Schicht für Schicht (V = a·b·c), rechnest sicher zwischen l, ml und dm³ um und zerlegst zusammengesetzte Körper. Das ist Block 6.2.2.",
    it: "Riempi Quader strato per strato (V = a·b·c), converti con sicurezza tra l, ml e dm³ e scomponi corpi composti. Questo è il blocco 6.2.2.",
    en: "You fill cuboids layer by layer (V = a·b·c), convert confidently between l, ml and dm³ and split composite bodies. That is block 6.2.2.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(arr: T[]): T => arr[ri(0, arr.length - 1)];
const f = formatDecimalDE;
const btnStyle = { minHeight: 44 } as const;

const parseRat = (sIn: string): Rational | null => {
  const t = sIn.trim().replace("−", "-");
  const m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[2]) !== 0 ? rat(Number(m[1]), Number(m[2])) : null;
  if (!Number.isFinite(parseGermanNumber(t))) return null;
  try { return decimalToRat(t.replace(".", ",")); } catch { return null; }
};
const eqInput = (sIn: string, target: Rational) => {
  const g = parseRat(sIn);
  return g !== null && ratEq(g, target);
};

// ---------- Runde 1: Schicht für Schicht ----------
function Round1({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => ({ a: ri(4, 6), b: ri(3, 5), c: ri(3, 5) }), []);
  const { a, b, c } = dims;
  const [layers, setLayers] = useState(0);
  const [inputs, setInputs] = useState(["", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const perLayer = a * b;
  const volume = perLayer * c;
  const surface = 2 * (a * b + a * c + b * c);

  // Schrägbild: jede Schicht als Platte mit Raster, Tiefenversatz pro b
  const s = Math.min(360 / a, 300 / (c + b * 0.5));
  const dx = 0.45 * s, dy = -0.3 * s;
  const x0 = 90, yBase = 330;
  const layerPoly = (k: number): string => {
    const y = yBase - k * s;
    return [
      [x0, y], [x0 + a * s, y], [x0 + a * s + b * dx, y + b * dy],
      [x0 + b * dx, y + b * dy],
    ].map((p) => p.join(",")).join(" ");
  };
  const frontRect = (k: number) => ({ x: x0, y: yBase - (k + 1) * s, w: a * s, h: s });

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (layers < c) return fail(txt.r1FillFirst[lang]);
    if (!eqInput(inputs[0], rat(perLayer))) return fail(txt.r1LayerWrong[lang]);
    if (!eqInput(inputs[1], rat(volume))) {
      if (eqInput(inputs[1], rat(surface))) return fail(txt.r1Surface[lang]);
      if (eqInput(inputs[1], rat(a + b + c))) return fail(txt.r1Sum[lang]);
      return fail(txt.r1VolWrong[lang]);
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r1Ok[lang], { per: perLayer, c, v: volume }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const labels = [txt.perLayer[lang], txt.volume[lang]];
  return (
    <div>
      <p>{fill(txt.r1[lang], { a, b, c })}</p>
      <svg viewBox="0 0 560 380" className="numberline" role="img"
        aria-label={`Quader ${a}×${b}×${c}`}>
        {/* Umriss des leeren Quaders */}
        <polygon points={layerPoly(c)} fill="none" stroke="#22304a" strokeWidth={2} strokeDasharray="6 5" />
        <line x1={x0} y1={yBase} x2={x0} y2={yBase - c * s} stroke="#22304a" strokeWidth={2} strokeDasharray="6 5" />
        <line x1={x0 + a * s} y1={yBase} x2={x0 + a * s} y2={yBase - c * s} stroke="#22304a" strokeWidth={2} strokeDasharray="6 5" />
        <line x1={x0 + a * s + b * dx} y1={yBase + b * dy} x2={x0 + a * s + b * dx} y2={yBase - c * s + b * dy}
          stroke="#22304a" strokeWidth={2} strokeDasharray="6 5" />
        {Array.from({ length: layers }, (_, k) => {
          const fr = frontRect(k);
          return (
            <g key={k}>
              <rect x={fr.x} y={fr.y} width={fr.w} height={fr.h}
                fill={k === layers - 1 ? "#8fd0b8" : "#bfe3d6"} stroke="#0e7c66" strokeWidth={2} />
              {Array.from({ length: a - 1 }, (_, i) => (
                <line key={i} x1={x0 + (i + 1) * s} y1={fr.y} x2={x0 + (i + 1) * s} y2={fr.y + s}
                  stroke="#0e7c66" strokeWidth={1.2} />
              ))}
              <polygon points={`${x0 + a * s},${fr.y + s} ${x0 + a * s + b * dx},${fr.y + s + b * dy} ${x0 + a * s + b * dx},${fr.y + b * dy} ${x0 + a * s},${fr.y}`}
                fill="#9fd4c0" stroke="#0e7c66" strokeWidth={2} strokeLinejoin="round" />
              {k === layers - 1 && (
                <polygon points={layerPoly(k + 1)} fill="#fdeecb" stroke="#b3541e" strokeWidth={2.5} strokeLinejoin="round" />
              )}
            </g>
          );
        })}
        <text x={x0 + (a * s) / 2} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          a = {a} cm
        </text>
        <text x={x0 + a * s + b * dx + 16} y={yBase + b * dy + 6} fontSize={17} fontWeight={700} fill="#22304a">
          b = {b} cm
        </text>
        <text x={x0 - 14} y={yBase - (c * s) / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a"
          transform={`rotate(-90 ${x0 - 14} ${yBase - (c * s) / 2})`}>c = {c} cm</text>
      </svg>
      <div className="slider-row">
        <b>{txt.layers[lang]}</b>
        <input type="range" min={0} max={c} step={1} value={layers}
          onChange={(e) => { setLayers(Number(e.target.value)); setMsg(null); }} aria-label={txt.layers[lang]} />
        <span style={{ fontWeight: 800, minWidth: 64 }}>{layers} / {c}</span>
      </div>
      <p aria-live="polite" style={{ fontWeight: 700 }}>
        {txt.cubesSoFar[lang]}: {layers} × {perLayer} = {layers * perLayer} cm³
      </p>
      <div style={{ display: "grid", gap: 10 }}>
        {labels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 190 }}>{label} =</b>
            <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="numeric"
              value={inputs[i]} aria-label={label}
              onChange={(e) => setInputs((p) => p.map((o, j) => (j === i ? e.target.value : o)))} />
            {i === 1 ? "cm³" : ""}
          </label>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------- Runde 2: l / ml / dm³ ----------
function Round2({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const task = useMemo(() => {
    const target = pick([250, 400, 600, 750]);
    const litres = pick([rat(3, 2), rat(5, 2), rat(3, 4), rat(2)]);       // l -> ml
    const dm3 = ri(3, 9);                                                  // dm³ -> l
    const ml = pick([1500, 2500, 750, 1250]);                              // ml -> l
    return { target, litres, dm3, ml };
  }, []);
  const [fillMl, setFillMl] = useState(0);
  const [inputs, setInputs] = useState(["", "", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const answers = [
    convertVolume(task.litres, "l", "ml"),
    convertVolume(rat(task.dm3), "dm³", "l"),
    convertVolume(rat(task.ml), "ml", "l"),
  ];
  const labels = [
    `${formatRat(task.litres)} l =`,
    `${task.dm3} dm³ =`,
    `${task.ml} ml =`,
  ];
  const units = ["ml", "l", "l"];

  const jugH = 240, jugY = 30, jugX = 210, jugW = 140;
  const level = (fillMl / 1000) * jugH;
  const targetY = jugY + jugH - (task.target / 1000) * jugH;

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (fillMl !== task.target) return fail(fill(txt.r2FillFirst[lang], { target: task.target }));
    for (let i = 0; i < 3; i++) {
      if (!eqInput(inputs[i], answers[i])) {
        const given = parseRat(inputs[i]);
        if (i === 1 && given && !ratEq(given, rat(task.dm3))) return fail(txt.r2Dm3[lang]);
        if (given) {
          const ratio = (given.n / given.d) / (answers[i].n / answers[i].d);
          if (Math.abs(ratio - 0.1) < 0.001 || Math.abs(ratio - 10) < 0.01)
            return fail(txt.r2Factor100[lang]);
        }
        return fail(txt.r2Wrong[lang]);
      }
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2Ok[lang], { target: task.target }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  return (
    <div>
      <p>{fill(txt.r2[lang], { target: task.target })}</p>
      <svg viewBox="0 0 560 320" className="numberline" role="img"
        aria-label={`Messbecher ${fillMl} ml`}>
        <rect x={jugX} y={jugY + jugH - level} width={jugW} height={level} fill="#7fc4e8" />
        <rect x={jugX} y={jugY} width={jugW} height={jugH} fill="none" stroke="#22304a" strokeWidth={3.5} />
        {[0, 250, 500, 750, 1000].map((v) => {
          const y = jugY + jugH - (v / 1000) * jugH;
          return (
            <g key={v}>
              <line x1={jugX} y1={y} x2={jugX + 26} y2={y} stroke="#22304a" strokeWidth={2} />
              <text x={jugX - 10} y={y + 6} textAnchor="end" fontSize={16} fontWeight={700} fill="#22304a">
                {v}
              </text>
            </g>
          );
        })}
        <line x1={jugX - 6} y1={targetY} x2={jugX + jugW + 40} y2={targetY}
          stroke="#d9534f" strokeWidth={3} strokeDasharray="8 5" />
        <text x={jugX + jugW + 48} y={targetY + 6} fontSize={17} fontWeight={800} fill="#d9534f">
          {task.target} ml
        </text>
        <text x={jugX + jugW / 2} y={jugY + jugH + 34} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          1 l = 1000 ml
        </text>
      </svg>
      <div className="slider-row">
        <b>{txt.fillJug[lang]}</b>
        <input type="range" min={0} max={1000} step={50} value={fillMl}
          onChange={(e) => { setFillMl(Number(e.target.value)); setMsg(null); }} aria-label={txt.fillJug[lang]} />
        <span style={{ fontWeight: 800, minWidth: 76 }}>{fillMl} ml</span>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {labels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 110 }}>{label}</b>
            <input className="answer-input" style={{ width: 130, minHeight: 44 }} inputMode="decimal"
              value={inputs[i]} aria-label={label}
              onChange={(e) => setInputs((p) => p.map((o, j) => (j === i ? e.target.value : o)))} />
            {units[i]}
          </label>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------- Runde 3: Turm aus zwei Quadern ----------
function Round3({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => ({
    a1: ri(14, 20), b1: ri(10, 14), c1: ri(8, 12),
    a2: ri(8, 12), b2: ri(8, 10), c2: ri(10, 16),
  }), []);
  const { a1, b1, c1, a2, b2, c2 } = dims;
  const [explode, setExplode] = useState(0);
  const [inputs, setInputs] = useState(["", "", "", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const v1 = a1 * b1 * c1, v2 = a2 * b2 * c2, total = v1 + v2;
  const litres = convertVolume(rat(total), "cm³", "l");
  const bounding = Math.max(a1, a2) * Math.max(b1, b2) * (c1 + c2);

  const s = Math.min(340 / a1, 280 / (c1 + c2 + 6));
  const dxF = 0.35, dyF = -0.22;
  const x0 = 110, yBase = 350;
  const gap = (explode / 100) * 5 * s;
  const cuboid = (x: number, yBottom: number, a: number, b: number, c: number, fillC: string, key: string) => (
    <g key={key}>
      <polygon points={`${x + a * s},${yBottom} ${x + a * s + b * dxF * s},${yBottom + b * dyF * s} ${x + a * s + b * dxF * s},${yBottom - c * s + b * dyF * s} ${x + a * s},${yBottom - c * s}`}
        fill={fillC} opacity={0.65} stroke="#22304a" strokeWidth={2.5} strokeLinejoin="round" />
      <rect x={x} y={yBottom - c * s} width={a * s} height={c * s}
        fill={fillC} stroke="#22304a" strokeWidth={2.5} />
      <polygon points={`${x},${yBottom - c * s} ${x + a * s},${yBottom - c * s} ${x + a * s + b * dxF * s},${yBottom - c * s + b * dyF * s} ${x + b * dxF * s},${yBottom - c * s + b * dyF * s}`}
        fill={fillC} opacity={0.45} stroke="#22304a" strokeWidth={2.5} strokeLinejoin="round" />
      <text x={x + (a * s) / 2} y={yBottom - (c * s) / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#22304a">
        {a}×{b}×{c}
      </text>
    </g>
  );

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (!eqInput(inputs[0], rat(v1)) || !eqInput(inputs[1], rat(v2)))
      return fail(txt.r3PartWrong[lang]);
    if (!eqInput(inputs[2], rat(total))) {
      if (eqInput(inputs[2], rat(bounding))) return fail(txt.r3Bounding[lang]);
      return fail(txt.r3SumWrong[lang]);
    }
    if (!eqInput(inputs[3], litres)) return fail(txt.r3Litre[lang]);
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r3Ok[lang], {
      v1, v2, total, litres: f(litres.n / litres.d, 3) }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const labels = [txt.part1[lang], txt.part2[lang], txt.totalCm3[lang], txt.totalL[lang]];
  const units = ["cm³", "cm³", "cm³", "l"];
  return (
    <div>
      <p>{fill(txt.r3[lang], { a1, b1, c1, a2, b2, c2 })}</p>
      <svg viewBox="0 0 560 390" className="numberline" role="img"
        aria-label={`${a1}×${b1}×${c1} + ${a2}×${b2}×${c2}`}>
        {cuboid(x0, yBase, a1, b1, c1, "#bfe3d6", "bottom")}
        {cuboid(x0 + ((a1 - a2) * s) / 2, yBase - c1 * s - gap, a2, b2, c2, "#fdeecb", "top")}
      </svg>
      <div className="slider-row">
        <b>{txt.explode[lang]}</b>
        <input type="range" min={0} max={100} step={1} value={explode}
          onChange={(e) => setExplode(Number(e.target.value))} aria-label={txt.explode[lang]} />
        <span style={{ fontWeight: 800, minWidth: 52 }}>{explode} %</span>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {labels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 190 }}>{label} =</b>
            <input className="answer-input" style={{ width: 130, minHeight: 44 }} inputMode="decimal"
              value={inputs[i]} aria-label={label}
              onChange={(e) => setInputs((p) => p.map((o, j) => (j === i ? e.target.value : o)))} />
            {units[i]}
          </label>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

export default function Lab622({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const completedRef = useRef(false);

  const restart = () => { setGameKey((k) => k + 1); setRound(1); setTotalMistakes(0); };
  const advance = (mistakes: number, next: number) => {
    setTotalMistakes((t) => t + mistakes);
    if (next === 4 && !completedRef.current) { completedRef.current = true; onComplete(); }
    setRound(next);
  };

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>
      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <Round1 key={`r1-${gameKey}`} lang={lang} onDone={(m) => advance(m, 2)} />
        </div>
      )}
      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <Round2 key={`r2-${gameKey}`} lang={lang} onDone={(m) => advance(m, 3)} />
        </div>
      )}
      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <Round3 key={`r3-${gameKey}`} lang={lang} onDone={(m) => advance(m, 4)} />
        </div>
      )}
      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{fill(txt.mistakes[lang], { n: totalMistakes })}</p>
          <div className="cta-row">
            <Link className="btn primary" style={btnStyle} href="/uebungen?block=6.2.2">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" style={btnStyle} onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" style={btnStyle} href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
