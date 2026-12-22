"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDecimalDE, parseGermanNumber } from "@/lib/math";
import { rat, ratEq, decimalToRat, formatRat, type Rational } from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  // Runde 1
  r1: {
    de: "Scher das Parallelogramm! Grundseite g = {g} cm und Höhe h = {h} cm bleiben fest — nur die Schrägseite wird länger, wenn du scherst. Schere mindestens bis zur Markierung, berechne dann die Fläche und entscheide, was mit der Fläche beim Scheren passiert.",
    it: "Taglia (deforma) il parallelogramma! Base g = {g} cm e altezza h = {h} cm restano fisse — solo il lato obliquo si allunga quando deformi. Deforma almeno fino al segno, poi calcola l'area e decidi cosa succede all'area durante la deformazione.",
    en: "Shear the parallelogram! Base g = {g} cm and height h = {h} cm stay fixed — only the slanted side grows as you shear. Shear at least to the marker, then calculate the area and decide what happens to the area while shearing.",
  } as L,
  shear: { de: "Scherung", it: "Deformazione", en: "Shear" } as L,
  slantSide: { de: "Schrägseite", it: "Lato obliquo", en: "Slanted side" } as L,
  area: { de: "Fläche A", it: "Area A", en: "Area A" } as L,
  whatHappens: { de: "Was passiert mit der Fläche beim Scheren?", it: "Cosa succede all'area deformando?", en: "What happens to the area while shearing?" } as L,
  staysSame: { de: "Sie bleibt gleich (g·h)", it: "Resta uguale (g·h)", en: "It stays the same (g·h)" } as L,
  grows: { de: "Sie wächst mit der Schrägseite", it: "Cresce con il lato obliquo", en: "It grows with the slanted side" } as L,
  shrinks: { de: "Sie wird kleiner", it: "Diventa più piccola", en: "It gets smaller" } as L,
  r1ShearFirst: {
    de: "Schere erst weiter — bis zur Markierung oder darüber. Beobachte dabei: Was verändert sich, was nicht?",
    it: "Prima deforma di più — fino al segno o oltre. Osserva: cosa cambia e cosa no?",
    en: "Shear further first — to the marker or beyond. Watch: what changes and what does not?",
  } as L,
  r1Slant: {
    de: "Du hast mit der Schrägseite gerechnet statt mit der Höhe. Die Fläche zählt nur, wie hoch die Figur wirklich ist: A = g·h mit der senkrechten Höhe h (gestrichelt), nicht mit der schrägen Seite.",
    it: "Hai calcolato con il lato obliquo invece che con l'altezza. L'area conta solo quanto la figura è alta davvero: A = g·h con l'altezza perpendicolare h (tratteggiata), non con il lato obliquo.",
    en: "You calculated with the slanted side instead of the height. Area only counts how tall the figure really is: A = g·h with the perpendicular height h (dashed), not the slanted side.",
  } as L,
  r1AreaWrong: {
    de: "Die Fläche stimmt noch nicht: A = Grundseite mal Höhe, also g·h. Die beiden Zahlen stehen in der Zeichnung.",
    it: "L'area non è ancora giusta: A = base per altezza, cioè g·h. I due numeri sono nel disegno.",
    en: "The area is not right yet: A = base times height, g·h. Both numbers are in the drawing.",
  } as L,
  r1Choose: {
    de: "Die Fläche stimmt — aber deine Aussage zum Scheren noch nicht. Die Schrägseite wird länger, g und h bleiben: Was heißt das für g·h?",
    it: "L'area è giusta — ma la tua affermazione sulla deformazione no. Il lato obliquo si allunga, g e h restano: cosa significa per g·h?",
    en: "The area is right — but your statement about shearing is not. The slanted side grows, g and h stay: what does that mean for g·h?",
  } as L,
  r1Ok: {
    de: "Genau: A = {g}·{h} = {a} cm² — egal wie schräg. Scheren verändert die Form, nicht die Fläche.",
    it: "Esatto: A = {g}·{h} = {a} cm² — per quanto obliquo sia. Deformare cambia la forma, non l'area.",
    en: "Exactly: A = {g}·{h} = {a} cm² — however slanted. Shearing changes the shape, not the area.",
  } as L,
  // Runde 2
  r2a: {
    de: "Dreieck zerlegen: Drehe mit dem Regler ein zweites, gleiches Dreieck dazu — zusammen ergeben sie ein Parallelogramm mit g = {g} cm, h = {h} cm. Wie groß ist EIN Dreieck?",
    it: "Scomporre il triangolo: con il cursore ruota un secondo triangolo uguale — insieme formano un parallelogramma con g = {g} cm, h = {h} cm. Quanto è grande UN triangolo?",
    en: "Split the triangle: use the slider to rotate a second, identical triangle into place — together they make a parallelogram with g = {g} cm, h = {h} cm. How big is ONE triangle?",
  } as L,
  duplicate: { de: "Zweites Dreieck dazu", it: "Aggiungi il secondo triangolo", en: "Add the second triangle" } as L,
  r2aHalf: {
    de: "Das ist die Fläche des ganzen Parallelogramms (g·h). Ein Dreieck ist nur die Hälfte davon: A = g·h : 2.",
    it: "Questa è l'area di tutto il parallelogramma (g·h). Un triangolo ne è solo la metà: A = g·h : 2.",
    en: "That is the area of the whole parallelogram (g·h). One triangle is only half of it: A = g·h : 2.",
  } as L,
  r2aWrong: {
    de: "Noch nicht. Parallelogramm: g·h. Dreieck: die Hälfte davon. Rechne in zwei Schritten.",
    it: "Non ancora. Parallelogramma: g·h. Triangolo: la sua metà. Calcola in due passi.",
    en: "Not yet. Parallelogram: g·h. Triangle: half of that. Calculate in two steps.",
  } as L,
  r2aOk: { de: "Stimmt: A = {g}·{h} : 2 = {a} cm². Jetzt das Trapez!", it: "Esatto: A = {g}·{h} : 2 = {a} cm². Ora il trapezio!", en: "Correct: A = {g}·{h} : 2 = {a} cm². Now the trapezium!" } as L,
  r2b: {
    de: "Trapez zerlegen: Grundseiten a = {a} cm und c = {c} cm, Höhe h = {h} cm. Wähle mit dem Regler, wo der senkrechte Schnitt liegt, und berechne die beiden Teilflächen (Rechteck + Dreieck) und die Gesamtfläche.",
    it: "Scomporre il trapezio: basi a = {a} cm e c = {c} cm, altezza h = {h} cm. Scegli con il cursore dove sta il taglio verticale e calcola le due aree parziali (rettangolo + triangolo) e l'area totale.",
    en: "Split the trapezium: parallel sides a = {a} cm and c = {c} cm, height h = {h} cm. Use the slider to choose where the vertical cut goes, then calculate the two part areas (rectangle + triangle) and the total area.",
  } as L,
  cutAt: { de: "Schnitt bei", it: "Taglio a", en: "Cut at" } as L,
  rectPart: { de: "Rechteck-Teil", it: "Parte rettangolo", en: "Rectangle part" } as L,
  triPart: { de: "Dreieck-Teil", it: "Parte triangolo", en: "Triangle part" } as L,
  totalArea: { de: "Gesamtfläche", it: "Area totale", en: "Total area" } as L,
  r2bTriHalf: {
    de: "Beim Dreieck-Teil hast du das Halbieren vergessen: Dreieck = Grundseite·h : 2, nicht Grundseite·h.",
    it: "Nella parte triangolo hai dimenticato di dimezzare: triangolo = base·h : 2, non base·h.",
    en: "For the triangle part you forgot to halve: triangle = base·h : 2, not base·h.",
  } as L,
  r2bPartWrong: {
    de: "Eine Teilfläche stimmt nicht. Rechteck: Breite·h. Dreieck: (a − c)·h : 2 — seine Grundseite ist der Überstand a − c.",
    it: "Un'area parziale non è giusta. Rettangolo: larghezza·h. Triangolo: (a − c)·h : 2 — la sua base è lo sporgente a − c.",
    en: "One part area is not right. Rectangle: width·h. Triangle: (a − c)·h : 2 — its base is the overhang a − c.",
  } as L,
  r2bFormula: {
    de: "Die Teile stimmen, die Summe nicht. Probe mit der Formel: A = (a + c) : 2 · h muss dasselbe geben wie Rechteck + Dreieck.",
    it: "Le parti sono giuste, la somma no. Prova con la formula: A = (a + c) : 2 · h deve dare lo stesso di rettangolo + triangolo.",
    en: "The parts are right, the sum is not. Check with the formula: A = (a + c) : 2 · h must give the same as rectangle + triangle.",
  } as L,
  r2bOk: {
    de: "Genau: {rect} + {tri} = {total} cm². Und (a + c) : 2 · h gibt dasselbe — Zerlegen und Formel sind zwei Wege zum gleichen Ziel.",
    it: "Esatto: {rect} + {tri} = {total} cm². E (a + c) : 2 · h dà lo stesso — scomposizione e formula sono due vie per lo stesso risultato.",
    en: "Exactly: {rect} + {tri} = {total} cm². And (a + c) : 2 · h gives the same — splitting and formula are two ways to the same answer.",
  } as L,
  // Runde 3
  r3: {
    de: "Zusammengesetzte Figur: ein Haus mit Dach. Wähle einen Schnitt, der die Figur in bekannte Teile zerlegt, und berechne Teilflächen und Gesamtfläche. Maße: Breite {w} cm, Wandhöhe {wall} cm, Dachhöhe {roof} cm.",
    it: "Figura composta: una casa con tetto. Scegli un taglio che scomponga la figura in parti note e calcola aree parziali e totale. Misure: larghezza {w} cm, altezza parete {wall} cm, altezza tetto {roof} cm.",
    en: "Composite figure: a house with a roof. Choose a cut that splits the figure into known parts, then calculate the part areas and the total. Measurements: width {w} cm, wall height {wall} cm, roof height {roof} cm.",
  } as L,
  cutH: { de: "Waagerechter Schnitt (Rechteck + Dreieck)", it: "Taglio orizzontale (rettangolo + triangolo)", en: "Horizontal cut (rectangle + triangle)" } as L,
  cutV: { de: "Senkrechter Schnitt (2 Trapeze)", it: "Taglio verticale (2 trapezi)", en: "Vertical cut (2 trapezia)" } as L,
  cutD: { de: "Diagonaler Schnitt (2 Dreiecke)", it: "Taglio diagonale (2 triangoli)", en: "Diagonal cut (2 triangles)" } as L,
  part1: { de: "Teilfläche 1", it: "Area parziale 1", en: "Part area 1" } as L,
  part2: { de: "Teilfläche 2", it: "Area parziale 2", en: "Part area 2" } as L,
  r3Diag: {
    de: "Dieser Schnitt hilft nicht: Die beiden Dreiecke haben keine bekannte Grundseite mit passender Höhe — du kannst ihre Flächen mit den gegebenen Maßen nicht direkt berechnen. Wähle einen Schnitt in Rechteck/Dreieck oder Trapeze.",
    it: "Questo taglio non aiuta: i due triangoli non hanno una base nota con l'altezza corrispondente — non puoi calcolarne le aree direttamente con le misure date. Scegli un taglio in rettangolo/triangolo o trapezi.",
    en: "That cut does not help: the two triangles have no known base with matching height — you cannot calculate their areas directly from the given measurements. Choose a cut into rectangle/triangle or trapezia.",
  } as L,
  r3ChooseFirst: {
    de: "Wähle zuerst einen Schnitt — erst zerlegen, dann rechnen.",
    it: "Prima scegli un taglio — prima scomporre, poi calcolare.",
    en: "Choose a cut first — split first, then calculate.",
  } as L,
  r3RoofHalf: {
    de: "Beim Dach hast du das Halbieren vergessen: Dach-Dreieck = Breite·Dachhöhe : 2.",
    it: "Per il tetto hai dimenticato di dimezzare: triangolo del tetto = larghezza·altezza tetto : 2.",
    en: "For the roof you forgot to halve: roof triangle = width·roof height : 2.",
  } as L,
  r3PartWrong: {
    de: "Eine Teilfläche stimmt nicht. Rechteck: Breite·Wandhöhe. Dach: Breite·Dachhöhe : 2. Trapez: (Wandhöhe + Gesamthöhe) : 2 · halbe Breite.",
    it: "Un'area parziale non è giusta. Rettangolo: larghezza·altezza parete. Tetto: larghezza·altezza tetto : 2. Trapezio: (altezza parete + altezza totale) : 2 · mezza larghezza.",
    en: "One part area is not right. Rectangle: width·wall height. Roof: width·roof height : 2. Trapezium: (wall height + total height) : 2 · half width.",
  } as L,
  r3Bounding: {
    de: "Das ist das umschriebene Rechteck (Breite·Gesamthöhe) — die Ecken neben dem Dach gehören nicht zur Figur. Ziehe sie ab oder addiere die echten Teile.",
    it: "Questo è il rettangolo circoscritto (larghezza·altezza totale) — gli angoli accanto al tetto non fanno parte della figura. Sottraili o somma le parti vere.",
    en: "That is the bounding rectangle (width·total height) — the corners next to the roof are not part of the figure. Subtract them or add the real parts.",
  } as L,
  r3SumWrong: {
    de: "Die Teile stimmen — jetzt nur noch addieren: Gesamtfläche = Teil 1 + Teil 2.",
    it: "Le parti sono giuste — ora basta sommare: area totale = parte 1 + parte 2.",
    en: "The parts are right — now just add: total area = part 1 + part 2.",
  } as L,
  r3Ok: {
    de: "Genau: {p1} + {p2} = {total} cm². Zerlegen macht aus einer schwierigen Figur zwei leichte.",
    it: "Esatto: {p1} + {p2} = {total} cm². Scomporre trasforma una figura difficile in due facili.",
    en: "Exactly: {p1} + {p2} = {total} cm². Splitting turns one hard figure into two easy ones.",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du weißt, warum Scheren die Fläche nicht ändert (A = g·h), zerlegst Dreieck und Trapez und knackst zusammengesetzte Figuren mit dem richtigen Schnitt. Das ist Block 6.2.1.",
    it: "Sai perché deformare non cambia l'area (A = g·h), scomponi triangolo e trapezio e risolvi figure composte con il taglio giusto. Questo è il blocco 6.2.1.",
    en: "You know why shearing does not change area (A = g·h), you split triangles and trapezia and crack composite figures with the right cut. That is block 6.2.1.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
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

// ---------- Runde 1: Parallelogramm scheren ----------
function Round1({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => ({ g: ri(6, 9), h: ri(4, 6) }), []);
  const { g, h } = dims;
  const targetShear = 4;
  const [shear, setShear] = useState(0); // in cm, 0..6 in 0,5er-Schritten (x2)
  const [areaIn, setAreaIn] = useState("");
  const [choice, setChoice] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const offset = shear / 2;
  const slant = Math.sqrt(offset * offset + h * h);
  const area = g * h;

  const s = Math.min(440 / (g + 6), 240 / h);
  const x0 = 60, yBase = 40 + h * s;
  const pts = [
    [x0, yBase], [x0 + g * s, yBase],
    [x0 + (g + offset) * s, yBase - h * s], [x0 + offset * s, yBase - h * s],
  ];
  const svgH = yBase + 46;

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (offset < targetShear) return fail(txt.r1ShearFirst[lang]);
    if (!eqInput(areaIn, rat(area))) {
      const given = parseGermanNumber(areaIn);
      if (Number.isFinite(given) && Math.abs(given - g * slant) < 1.5) return fail(txt.r1Slant[lang]);
      return fail(txt.r1AreaWrong[lang]);
    }
    if (choice !== "same") return fail(txt.r1Choose[lang]);
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r1Ok[lang], { g, h, a: area }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const options = [
    { id: "same", label: txt.staysSame[lang] },
    { id: "grows", label: txt.grows[lang] },
    { id: "shrinks", label: txt.shrinks[lang] },
  ];
  return (
    <div>
      <p>{fill(txt.r1[lang], { g, h })}</p>
      <svg viewBox={`0 0 560 ${svgH}`} className="numberline" role="img"
        aria-label={`Parallelogramm g=${g} h=${h}`}>
        <polygon points={pts.map((p) => p.join(",")).join(" ")}
          fill="#bfe3d6" stroke="#0e7c66" strokeWidth={3} strokeLinejoin="round" />
        <line x1={x0 + offset * s} y1={yBase - h * s} x2={x0 + offset * s} y2={yBase}
          stroke="#b3541e" strokeWidth={3} strokeDasharray="7 5" />
        <text x={x0 + offset * s + 10} y={yBase - (h * s) / 2} fontSize={17} fontWeight={800} fill="#b3541e">
          h = {h} cm
        </text>
        <line x1={x0 + (targetShear) * s} y1={yBase - h * s - 14} x2={x0 + targetShear * s} y2={yBase + 8}
          stroke="#d9534f" strokeWidth={2.5} strokeDasharray="3 5" />
        <text x={x0 + targetShear * s} y={yBase - h * s - 20} textAnchor="middle" fontSize={15} fontWeight={800} fill="#d9534f">
          ▼
        </text>
        <text x={x0 + (g * s) / 2} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          g = {g} cm
        </text>
        <text x={x0 + ((g + offset / 2)) * s + 8} y={yBase - (h * s) / 2} fontSize={16} fontWeight={700} fill="#22304a">
          {txt.slantSide[lang]} ≈ {f(slant, 1)} cm
        </text>
      </svg>
      <div className="slider-row">
        <b>{txt.shear[lang]}</b>
        <input type="range" min={0} max={12} step={1} value={shear}
          onChange={(e) => { setShear(Number(e.target.value)); setMsg(null); }} aria-label={txt.shear[lang]} />
        <span style={{ fontWeight: 800, minWidth: 64 }}>{f(offset, 1)} cm</span>
      </div>
      <p aria-live="polite" className="small">
        g = {g} cm · h = {h} cm · {txt.slantSide[lang]} ≈ {f(slant, 1)} cm
      </p>
      <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <b>{txt.area[lang]} =</b>
        <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
          value={areaIn} onChange={(e) => setAreaIn(e.target.value)} aria-label={txt.area[lang]} /> cm²
      </label>
      <p style={{ fontWeight: 700 }}>{txt.whatHappens[lang]}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {options.map((o) => (
          <button key={o.id} type="button" className="btn ghost" style={btnStyle}
            aria-pressed={choice === o.id}
            onClick={() => setChoice(o.id)}
            {...(choice === o.id ? { "data-on": "1" } : {})}>
            {choice === o.id ? "● " : "○ "}{o.label}
          </button>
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

// ---------- Runde 2: Dreieck + Trapez ----------
function Round2({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => {
    const g = ri(6, 10), h = ri(4, 7);
    const c = ri(4, 6), over = ri(3, 5), th = ri(3, 6);
    return { g, h, a: c + over, c, th };
  }, []);
  const [phase, setPhase] = useState<"tri" | "trap">("tri");
  const [dup, setDup] = useState(0); // 0..100
  const [triIn, setTriIn] = useState("");
  const [cut, setCut] = useState(2);
  const [inputs, setInputs] = useState(["", "", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);
  const { g, h, a, c, th } = dims;

  const triArea = rat(g * h, 2);
  const rectArea = rat(c * th);
  const trapTri = rat((a - c) * th, 2);
  const trapTotal = rat((a + c) * th, 2);

  const checkTri = () => {
    if (eqInput(triIn, triArea)) {
      setMsg({ ok: true, text: fill(txt.r2aOk[lang], { g, h, a: formatRat(triArea) }) });
      setTimeout(() => { setPhase("trap"); setMsg(null); }, 1200);
      return;
    }
    setMistakes((m) => m + 1);
    setMsg({ ok: false, text: eqInput(triIn, rat(g * h)) ? txt.r2aHalf[lang] : txt.r2aWrong[lang] });
  };
  const checkTrap = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (!eqInput(inputs[0], rectArea) || !eqInput(inputs[1], trapTri)) {
      if (eqInput(inputs[1], rat((a - c) * th))) return fail(txt.r2bTriHalf[lang]);
      return fail(txt.r2bPartWrong[lang]);
    }
    if (!eqInput(inputs[2], trapTotal)) return fail(txt.r2bFormula[lang]);
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2bOk[lang], {
      rect: formatRat(rectArea), tri: formatRat(trapTri), total: formatRat(trapTotal) }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  if (phase === "tri") {
    const s = Math.min(420 / g, 220 / h);
    const x0 = (560 - g * s) / 2, yBase = 36 + h * s;
    const u = dup / 100;
    // zweites Dreieck: rotiert um Mittelpunkt der Hypotenuse ins Parallelogramm
    const ghost: [number, number][] = [
      [x0 + g * s * u, yBase - h * s * u],
      [x0 + g * s, yBase - h * s * u + 0],
      [x0 + g * s - (g * s) * (1 - u), yBase - h * s],
    ];
    return (
      <div>
        <p>{fill(txt.r2a[lang], { g, h })}</p>
        <svg viewBox={`0 0 560 ${yBase + 46}`} className="numberline" role="img"
          aria-label={`Dreieck g=${g} h=${h}`}>
          <polygon points={`${x0},${yBase} ${x0 + g * s},${yBase} ${x0},${yBase - h * s}`}
            fill="#bfe3d6" stroke="#0e7c66" strokeWidth={3} strokeLinejoin="round" />
          <polygon points={ghost.map((p) => p.join(",")).join(" ")}
            fill="#fdeecb" fillOpacity={0.25 + 0.75 * u} stroke="#b3541e" strokeWidth={3} strokeLinejoin="round" />
          <text x={x0 + (g * s) / 2} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
            g = {g} cm
          </text>
          <text x={x0 - 12} y={yBase - (h * s) / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a"
            transform={`rotate(-90 ${x0 - 12} ${yBase - (h * s) / 2})`}>h = {h} cm</text>
        </svg>
        <div className="slider-row">
          <b>{txt.duplicate[lang]}</b>
          <input type="range" min={0} max={100} step={1} value={dup}
            onChange={(e) => setDup(Number(e.target.value))} aria-label={txt.duplicate[lang]} />
          <span style={{ fontWeight: 800, minWidth: 52 }}>{dup} %</span>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <b>{txt.area[lang]} (1 {lang === "de" ? "Dreieck" : lang === "it" ? "triangolo" : "triangle"}) =</b>
          <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
            value={triIn} onChange={(e) => setTriIn(e.target.value)} aria-label={txt.area[lang]} /> cm²
        </label>
        {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
        <div className="cta-row">
          <button className="btn primary" style={btnStyle} onClick={checkTri}>{txt.check[lang]}</button>
          <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
        </div>
      </div>
    );
  }

  const s = Math.min(440 / a, 220 / th);
  const x0 = (560 - a * s) / 2, yBase = 36 + th * s;
  const labels = [txt.rectPart[lang], txt.triPart[lang], txt.totalArea[lang]];
  return (
    <div>
      <p>{fill(txt.r2b[lang], { a, c, h: th })}</p>
      <svg viewBox={`0 0 560 ${yBase + 46}`} className="numberline" role="img"
        aria-label={`Trapez a=${a} c=${c} h=${th}`}>
        <rect x={x0} y={yBase - th * s} width={cut * s} height={th * s}
          fill="#bfe3d6" stroke="#0e7c66" strokeWidth={2.5} />
        <rect x={x0 + cut * s} y={yBase - th * s} width={(c - cut) * s} height={th * s}
          fill="#d8efe4" stroke="#0e7c66" strokeWidth={2.5} />
        <polygon points={`${x0 + c * s},${yBase - th * s} ${x0 + a * s},${yBase} ${x0 + c * s},${yBase}`}
          fill="#fdeecb" stroke="#b3541e" strokeWidth={2.5} strokeLinejoin="round" />
        <line x1={x0 + cut * s} y1={yBase - th * s - 8} x2={x0 + cut * s} y2={yBase + 8}
          stroke="#e8a13a" strokeWidth={4} strokeDasharray="8 5" />
        <text x={x0 + (c * s) / 2} y={yBase - (th * s) / 2 + 6} textAnchor="middle" fontSize={16} fontWeight={800} fill="#22304a">
          {c}·{th}
        </text>
        <text x={x0 + c * s + ((a - c) * s) / 3} y={yBase - 12} textAnchor="middle" fontSize={16} fontWeight={800} fill="#22304a">
          {a - c}·{th}:2
        </text>
        <text x={x0 + (a * s) / 2} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          a = {a} cm
        </text>
        <text x={x0 + (c * s) / 2} y={yBase - th * s - 14} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          c = {c} cm
        </text>
      </svg>
      <div className="slider-row">
        <b>{txt.cutAt[lang]}</b>
        <input type="range" min={1} max={c} step={1} value={cut}
          onChange={(e) => { setCut(Number(e.target.value)); setMsg(null); }} aria-label={txt.cutAt[lang]} />
        <span style={{ fontWeight: 800, minWidth: 56 }}>{cut} cm</span>
      </div>
      <div style={{ display: "grid", gap: 10 }}>
        {labels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 160 }}>{label} =</b>
            <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
              value={inputs[i]} aria-label={label}
              onChange={(e) => setInputs((p) => p.map((o, j) => (j === i ? e.target.value : o)))} /> cm²
          </label>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={checkTrap} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------- Runde 3: Haus zerlegen ----------
function Round3({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => ({ w: ri(6, 10) * 2, wall: ri(4, 7), roof: ri(2, 5) }), []);
  const { w, wall, roof } = dims;
  const [cut, setCut] = useState<"h" | "v" | "d" | null>(null);
  const [inputs, setInputs] = useState(["", "", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const rect = rat(w * wall);
  const roofTri = rat(w * roof, 2);
  const trapHalf = rat((wall + wall + roof) * (w / 2), 2);
  const total = rat(w * wall + (w * roof) / 2);
  const parts = cut === "v" ? [trapHalf, trapHalf] : [rect, roofTri];

  const s = Math.min(400 / w, 260 / (wall + roof));
  const x0 = (560 - w * s) / 2, yBase = 36 + (wall + roof) * s;
  const yWall = yBase - wall * s, yTop = yBase - (wall + roof) * s, xMid = x0 + (w * s) / 2;

  const chooseCut = (cId: "h" | "v" | "d") => {
    setCut(cId);
    if (cId === "d") {
      setMistakes((m) => m + 1);
      setMsg({ ok: false, text: txt.r3Diag[lang] });
    } else setMsg(null);
  };
  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (!cut || cut === "d") return fail(cut === "d" ? txt.r3Diag[lang] : txt.r3ChooseFirst[lang]);
    if (!eqInput(inputs[0], parts[0]) || !eqInput(inputs[1], parts[1])) {
      if (cut === "h" && eqInput(inputs[1], rat(w * roof))) return fail(txt.r3RoofHalf[lang]);
      return fail(txt.r3PartWrong[lang]);
    }
    if (!eqInput(inputs[2], total)) {
      if (eqInput(inputs[2], rat(w * (wall + roof)))) return fail(txt.r3Bounding[lang]);
      return fail(txt.r3SumWrong[lang]);
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r3Ok[lang], {
      p1: formatRat(parts[0]), p2: formatRat(parts[1]), total: formatRat(total) }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const cutOptions = [
    { id: "h" as const, label: txt.cutH[lang] },
    { id: "v" as const, label: txt.cutV[lang] },
    { id: "d" as const, label: txt.cutD[lang] },
  ];
  const labels = [txt.part1[lang], txt.part2[lang], txt.totalArea[lang]];
  return (
    <div>
      <p>{fill(txt.r3[lang], { w, wall, roof })}</p>
      <svg viewBox={`0 0 560 ${yBase + 46}`} className="numberline" role="img"
        aria-label={`Haus ${w} × ${wall}+${roof}`}>
        <polygon points={`${x0},${yBase} ${x0 + w * s},${yBase} ${x0 + w * s},${yWall} ${xMid},${yTop} ${x0},${yWall}`}
          fill="#eef4fb" stroke="#22304a" strokeWidth={3} strokeLinejoin="round" />
        {cut === "h" && (
          <>
            <rect x={x0} y={yWall} width={w * s} height={wall * s} fill="#bfe3d6" opacity={0.8} />
            <polygon points={`${x0},${yWall} ${x0 + w * s},${yWall} ${xMid},${yTop}`} fill="#fdeecb" opacity={0.9} />
            <line x1={x0} y1={yWall} x2={x0 + w * s} y2={yWall} stroke="#e8a13a" strokeWidth={4} strokeDasharray="8 5" />
          </>
        )}
        {cut === "v" && (
          <>
            <polygon points={`${x0},${yBase} ${xMid},${yBase} ${xMid},${yTop} ${x0},${yWall}`} fill="#bfe3d6" opacity={0.8} />
            <polygon points={`${xMid},${yBase} ${x0 + w * s},${yBase} ${x0 + w * s},${yWall} ${xMid},${yTop}`} fill="#fdeecb" opacity={0.9} />
            <line x1={xMid} y1={yTop} x2={xMid} y2={yBase} stroke="#e8a13a" strokeWidth={4} strokeDasharray="8 5" />
          </>
        )}
        {cut === "d" && (
          <line x1={x0} y1={yBase} x2={x0 + w * s} y2={yWall} stroke="#d9534f" strokeWidth={4} strokeDasharray="8 5" />
        )}
        <text x={xMid} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          {w} cm
        </text>
        <text x={x0 - 12} y={(yBase + yWall) / 2} textAnchor="middle" fontSize={16} fontWeight={700} fill="#22304a"
          transform={`rotate(-90 ${x0 - 12} ${(yBase + yWall) / 2})`}>{wall} cm</text>
        <text x={x0 + w * s + 30} y={(yWall + yTop) / 2} textAnchor="middle" fontSize={16} fontWeight={700} fill="#22304a">
          {roof} cm
        </text>
      </svg>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {cutOptions.map((o) => (
          <button key={o.id} type="button" className="btn ghost" style={btnStyle}
            aria-pressed={cut === o.id} onClick={() => chooseCut(o.id)}>
            {cut === o.id ? "● " : "○ "}{o.label}
          </button>
        ))}
      </div>
      <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
        {labels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 160 }}>{label} =</b>
            <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
              value={inputs[i]} aria-label={label}
              onChange={(e) => setInputs((p) => p.map((old, j) => (j === i ? e.target.value : old)))} /> cm²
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

export default function Lab621({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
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
            <Link className="btn primary" style={btnStyle} href="/uebungen?block=6.2.1">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" style={btnStyle} onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" style={btnStyle} href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
