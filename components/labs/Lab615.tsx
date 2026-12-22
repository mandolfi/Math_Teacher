"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDecimalDE, parseGermanNumber } from "@/lib/math";
import {
  rat, ratAdd, ratSub, ratMul, ratDiv, ratEq, formatRat, decimalToRat,
  type Rational,
} from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  // Runde 1
  r1: {
    de: "Term-Maschine: Tippe auf die Rechenoperation, die als Nächstes drankommt. Regeln: Klammern zuerst, Punkt vor Strich, sonst von links nach rechts. Die Maschine führt jeden richtigen Schritt aus — vereinfache beide Terme ganz.",
    it: "Macchina dei termini: tocca l'operazione che viene per prima. Regole: prima le parentesi, moltiplicazione/divisione prima di addizione/sottrazione, altrimenti da sinistra a destra. La macchina esegue ogni passo giusto — semplifica entrambi i termini fino in fondo.",
    en: "Term machine: tap the operation that comes next. Rules: brackets first, multiplication/division before addition/subtraction, otherwise left to right. The machine carries out every correct step — simplify both terms completely.",
  } as L,
  termOf: { de: "Term {i} von 2", it: "Termine {i} di 2", en: "Term {i} of 2" } as L,
  nextOp: { de: "Welche Operation zuerst?", it: "Quale operazione per prima?", en: "Which operation first?" } as L,
  stepOk: {
    de: "Richtig: {step}. Weiter — was kommt jetzt?",
    it: "Giusto: {step}. Avanti — cosa viene ora?",
    en: "Correct: {step}. Keep going — what is next?",
  } as L,
  termDone: {
    de: "Term fertig: Ergebnis {v}. {next}",
    it: "Termine finito: risultato {v}. {next}",
    en: "Term finished: result {v}. {next}",
  } as L,
  nextTerm: { de: "Jetzt der zweite Term.", it: "Ora il secondo termine.", en: "Now the second term." } as L,
  diagBracket: {
    de: "Stopp: In der Klammer steht noch eine Rechnung. Klammern kommen immer zuerst — rechne erst innen, dann außen.",
    it: "Stop: dentro la parentesi c'è ancora un calcolo. Le parentesi vengono sempre per prime — prima dentro, poi fuori.",
    en: "Stop: there is still a calculation inside the brackets. Brackets always come first — inside before outside.",
  } as L,
  diagPunkt: {
    de: "Stopp: Punkt vor Strich! Multiplikation und Division werden vor Addition und Subtraktion gerechnet — auch wenn sie weiter rechts stehen.",
    it: "Stop: moltiplicazione e divisione prima di addizione e sottrazione — anche se stanno più a destra.",
    en: "Stop: multiplication and division before addition and subtraction — even if they stand further right.",
  } as L,
  diagLeftRight: {
    de: "Stopp: Gleich starke Operationen rechnest du von links nach rechts. Die linke Operation kommt zuerst dran.",
    it: "Stop: operazioni di pari forza si calcolano da sinistra a destra. Prima quella di sinistra.",
    en: "Stop: operations of equal strength are done left to right. The left one comes first.",
  } as L,
  // Runde 2
  r2: {
    de: "Distributivgesetz als Fläche: Stelle die Maschine auf den Term {term} ein (Regler für a, b und c). Das Rechteck zeigt: a·(b + c) = a·b + a·c. Berechne dann die beiden Teilflächen und die Gesamtfläche.",
    it: "Proprietà distributiva come area: imposta la macchina sul termine {term} (cursori per a, b e c). Il rettangolo mostra: a·(b + c) = a·b + a·c. Poi calcola le due aree parziali e l'area totale.",
    en: "Distributive law as area: set the machine to the term {term} (sliders for a, b and c). The rectangle shows: a·(b + c) = a·b + a·c. Then calculate the two part areas and the total area.",
  } as L,
  partAB: { de: "Teilfläche a·b", it: "Area parziale a·b", en: "Part area a·b" } as L,
  partAC: { de: "Teilfläche a·c", it: "Area parziale a·c", en: "Part area a·c" } as L,
  total: { de: "Gesamt a·(b + c)", it: "Totale a·(b + c)", en: "Total a·(b + c)" } as L,
  r2SetFirst: {
    de: "Die Maschine steht noch nicht auf {term}. Stelle a, b und c erst genau so ein — dann passt das Bild zum Term.",
    it: "La macchina non è ancora impostata su {term}. Imposta prima a, b e c esattamente così — poi l'immagine corrisponde al termine.",
    en: "The machine is not set to {term} yet. Set a, b and c exactly like that first — then the picture matches the term.",
  } as L,
  r2ForgotA: {
    de: "Du hast a nur einmal verteilt: a·b + c ist falsch. Das a steht vor der ganzen Klammer, also bekommt JEDER Teil in der Klammer ein a: a·b + a·c.",
    it: "Hai distribuito a una sola volta: a·b + c è sbagliato. La a sta davanti a tutta la parentesi, quindi OGNI parte dentro riceve una a: a·b + a·c.",
    en: "You distributed a only once: a·b + c is wrong. The a stands in front of the whole bracket, so EVERY part inside gets an a: a·b + a·c.",
  } as L,
  r2PartWrong: {
    de: "Eine Teilfläche stimmt nicht. Teilfläche = Höhe a mal ihre Breite (b bzw. c). Schau dir die beiden Rechtecke an.",
    it: "Un'area parziale non è giusta. Area parziale = altezza a per la sua larghezza (b oppure c). Guarda i due rettangoli.",
    en: "One part area is not right. Part area = height a times its width (b or c). Look at the two rectangles.",
  } as L,
  r2SumWrong: {
    de: "Die Teilflächen stimmen — die Gesamtfläche ist ihre Summe: a·b + a·c. (Probe: erst b + c, dann mal a — muss dasselbe geben.)",
    it: "Le aree parziali sono giuste — l'area totale è la loro somma: a·b + a·c. (Prova: prima b + c, poi per a — deve dare lo stesso.)",
    en: "The part areas are right — the total is their sum: a·b + a·c. (Check: b + c first, then times a — must give the same.)",
  } as L,
  r2Ok: {
    de: "Genau: {term} = {ab} + {ac} = {total}. Ausmultiplizieren heißt: jeder Teil bekommt das a.",
    it: "Esatto: {term} = {ab} + {ac} = {total}. Distribuire significa: ogni parte riceve la a.",
    en: "Exactly: {term} = {ab} + {ac} = {total}. Expanding means: every part gets the a.",
  } as L,
  // Runde 3
  r3: {
    de: "Überschlag-Challenge: Schätze den Term {term}, OHNE genau zu rechnen. Runde die Faktoren mit den Reglern auf glatte Zahlen — die Maschine zeigt deine Schätzung. Wähle dann das Ergebnis, das dem echten Wert am nächsten liegt.",
    it: "Sfida di stima (Überschlag): stima il termine {term} SENZA calcolare esattamente. Arrotonda i fattori con i cursori a numeri comodi — la macchina mostra la tua stima. Poi scegli il risultato più vicino al valore vero.",
    en: "Estimation challenge (Überschlag): estimate the term {term} WITHOUT calculating exactly. Round the factors to friendly numbers with the sliders — the machine shows your estimate. Then choose the result closest to the true value.",
  } as L,
  roundA: { de: "Faktor 1 runden", it: "Arrotonda fattore 1", en: "Round factor 1" } as L,
  roundB: { de: "Faktor 2 runden", it: "Arrotonda fattore 2", en: "Round factor 2" } as L,
  estimate: { de: "Dein Überschlag", it: "La tua stima", en: "Your estimate" } as L,
  closest: { de: "Welcher Wert liegt am nächsten am echten Ergebnis?", it: "Quale valore è più vicino al risultato vero?", en: "Which value is closest to the true result?" } as L,
  r3Sign: {
    de: "Vorzeichen-Falle: Minus mal Plus ergibt Minus. Dein Überschlag muss negativ sein — prüfe das Vorzeichen, bevor du die Größe schätzt.",
    it: "Trappola del segno: meno per più dà meno. La tua stima deve essere negativa — controlla il segno prima della grandezza.",
    en: "Sign trap: minus times plus gives minus. Your estimate must be negative — check the sign before the size.",
  } as L,
  r3Place: {
    de: "Stellenwert-Falle: Das ist um den Faktor 10 daneben. Zähle die Stellen: Zehner mal Einer gibt Hunderter, nicht Tausender.",
    it: "Trappola del valore posizionale: sei fuori di un fattore 10. Conta le cifre: decine per unità dà centinaia, non migliaia.",
    en: "Place-value trap: that is off by a factor of 10. Count the digits: tens times ones gives hundreds, not thousands.",
  } as L,
  r3Added: {
    de: "Das sieht nach Addieren statt Multiplizieren aus. Beim Überschlag rundest du die Faktoren und multiplizierst sie dann — du addierst sie nicht.",
    it: "Sembra un'addizione invece di una moltiplicazione. Nella stima arrotondi i fattori e poi li moltiplichi — non li sommi.",
    en: "That looks like adding instead of multiplying. For an estimate you round the factors and then multiply them — you do not add them.",
  } as L,
  r3Far: {
    de: "Zu weit weg. Nutze deinen Überschlag {est}: Das echte Ergebnis liegt in seiner Nähe, nicht weit davon entfernt.",
    it: "Troppo lontano. Usa la tua stima {est}: il risultato vero è vicino a essa, non lontano.",
    en: "Too far away. Use your estimate {est}: the true result is near it, not far away.",
  } as L,
  r3Ok: {
    de: "Stark geschätzt: Echter Wert ist {exact} — dein Überschlag {est} lag nah dran. So fängst du Rechenfehler, bevor sie passieren.",
    it: "Ottima stima: il valore vero è {exact} — la tua stima {est} era vicina. Così intercetti gli errori prima che accadano.",
    en: "Great estimate: the true value is {exact} — your estimate {est} was close. That is how you catch calculation errors before they happen.",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du vereinfachst Terme mit rationalen Zahlen Schritt für Schritt (Klammern, Punkt vor Strich, links nach rechts), verteilst mit dem Distributivgesetz und schlägst Ergebnisse per Überschlag ab. Das ist Block 6.1.5.",
    it: "Semplifichi termini con numeri razionali passo passo (parentesi, moltiplicazione prima, sinistra-destra), distribuisci con la proprietà distributiva e stimi i risultati. Questo è il blocco 6.1.5.",
    en: "You simplify terms with rational numbers step by step (brackets, multiplication first, left to right), expand with the distributive law and estimate results. That is block 6.1.5.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(arr: T[]): T => arr[ri(0, arr.length - 1)];
const f = formatDecimalDE;
const btnStyle = { minHeight: 44 } as const;

// ---------- Runde 1: AST-Term-Maschine ----------
type Op = "+" | "−" | "·" | ":";
type Node =
  | { kind: "val"; v: Rational }
  | { kind: "op"; id: number; op: Op; l: Node; r: Node; bracket?: boolean };
const val = (v: Rational): Node => ({ kind: "val", v });
let nextId = 1;
const opNode = (op: Op, l: Node, r: Node, bracket = false): Node =>
  ({ kind: "op", id: nextId++, op, l, r, bracket });
const prec = (op: Op) => (op === "·" || op === ":" ? 2 : 1);
const applyOp = (op: Op, a: Rational, b: Rational): Rational =>
  op === "+" ? ratAdd(a, b) : op === "−" ? ratSub(a, b) : op === "·" ? ratMul(a, b) : ratDiv(a, b);
const fmtVal = (v: Rational) => (v.n < 0 ? `(${formatRat(v)})` : formatRat(v));

function renderTokens(node: Node, tokens: { text: string; opId?: number }[] = []) {
  if (node.kind === "val") { tokens.push({ text: fmtVal(node.v) }); return tokens; }
  if (node.bracket) tokens.push({ text: "(" });
  renderTokens(node.l, tokens);
  tokens.push({ text: node.op, opId: node.id });
  renderTokens(node.r, tokens);
  if (node.bracket) tokens.push({ text: ")" });
  return tokens;
}
function collectOps(node: Node, acc: Extract<Node, { kind: "op" }>[] = []) {
  if (node.kind === "op") { collectOps(node.l, acc); acc.push(node); collectOps(node.r, acc); }
  return acc;
}
function replaceNode(node: Node, id: number): Node {
  if (node.kind === "val") return node;
  if (node.id === id && node.l.kind === "val" && node.r.kind === "val")
    return val(applyOp(node.op, node.l.v, node.r.v));
  return { ...node, l: replaceNode(node.l, id), r: replaceNode(node.r, id) };
}
function makeTerm(template: number): Node {
  const frac = () => pick([rat(1, 2), rat(3, 4), rat(2, 3), rat(5, 6), rat(1, 4), rat(3, 2)]);
  const negFrac = () => pick([rat(-1, 2), rat(-3, 4), rat(-2, 3), rat(-1, 4)]);
  const small = () => rat(ri(2, 6));
  switch (template) {
    case 0: // a − b·c + d  (Punkt vor Strich, dann links→rechts)
      return opNode("+", opNode("−", val(rat(ri(3, 8))), opNode("·", val(frac()), val(small()))), val(frac()));
    case 1: // (a + b)·c − d  (Klammer zuerst)
      return opNode("−", opNode("·", opNode("+", val(frac()), val(frac()), true), val(small())), val(negFrac()));
    case 2: // a : b − c·d  (zwei Punkt-Operationen, Reihenfolge frei)
      return opNode("−", opNode(":", val(rat(pick([3, 4, 6, 8]))), val(rat(pick([2, 4])))),
        opNode("·", val(negFrac()), val(small())));
    default: // a·(b − c) + d
      return opNode("+", opNode("·", val(small()), opNode("−", val(rat(ri(2, 5))), val(frac()), true)), val(negFrac()));
  }
}

function Round1({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const templates = useMemo(() => {
    const a = ri(0, 3); let b = ri(0, 3); if (b === a) b = (b + 1) % 4;
    return [a, b];
  }, []);
  const [termIdx, setTermIdx] = useState(0);
  const [tree, setTree] = useState<Node>(() => makeTerm(templates[0]));
  const [history, setHistory] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const tokens = renderTokens(tree);
  const ops = collectOps(tree);
  const circled = ["①", "②", "③", "④"];
  const opIndex = new Map(ops.map((o, i) => [o.id, i]));

  const choose = (node: Extract<Node, { kind: "op" }>) => {
    if (done) return;
    const ready = node.l.kind === "val" && node.r.kind === "val";
    if (!ready) {
      setMistakes((m) => m + 1);
      const childOps = [node.l, node.r].filter((c): c is Extract<Node, { kind: "op" }> => c.kind === "op");
      const reason = childOps.some((c) => c.bracket) ? txt.diagBracket[lang]
        : childOps.some((c) => prec(c.op) > prec(node.op)) ? txt.diagPunkt[lang]
        : txt.diagLeftRight[lang];
      setMsg({ ok: false, text: reason });
      return;
    }
    const l = (node.l as { v: Rational }).v, r = (node.r as { v: Rational }).v;
    const result = applyOp(node.op, l, r);
    const step = `${fmtVal(l)} ${node.op} ${fmtVal(r)} = ${formatRat(result)}`;
    const newTree = replaceNode(tree, node.id);
    setHistory((h) => [...h, step]);
    if (newTree.kind === "val") {
      if (termIdx === 0) {
        setMsg({ ok: true, text: fill(txt.termDone[lang], { v: formatRat(newTree.v), next: txt.nextTerm[lang] }) });
        setTimeout(() => {
          setTermIdx(1); setTree(makeTerm(templates[1])); setHistory([]); setMsg(null);
        }, 1300);
      } else {
        setTree(newTree); setDone(true);
        setMsg({ ok: true, text: fill(txt.termDone[lang], { v: formatRat(newTree.v), next: "" }) });
        setTimeout(() => onDone(mistakes), 1200);
      }
    } else {
      setTree(newTree);
      setMsg({ ok: true, text: fill(txt.stepOk[lang], { step }) });
    }
  };

  return (
    <div>
      <p>{txt.r1[lang]}</p>
      <p className="small">{fill(txt.termOf[lang], { i: termIdx + 1 })}</p>
      <div className="card" style={{ textAlign: "center", fontSize: "1.6rem", fontWeight: 800, overflowWrap: "anywhere" }}
        aria-live="polite">
        {tokens.map((t, i) => t.opId !== undefined
          ? <span key={i}> <sup style={{ color: "#b3541e", fontSize: "0.95rem" }}>{circled[opIndex.get(t.opId) ?? 0]}</sup>{t.text} </span>
          : <span key={i}>{t.text}</span>)}
      </div>
      {history.length > 0 && (
        <p className="small" style={{ marginTop: 8 }}>{history.map((h) => `= … (${h})`).join("  ")}</p>
      )}
      {ops.length > 0 && (
        <>
          <p style={{ fontWeight: 700, marginBottom: 6 }}>{txt.nextOp[lang]}</p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            {ops.map((o, i) => (
              <button key={o.id} type="button" className="btn ghost" style={{ ...btnStyle, fontSize: "1.25rem", minWidth: 72 }}
                onClick={() => choose(o)} disabled={done}
                aria-label={`${circled[i]} ${o.op}`}>
                {circled[i]} {o.op}
              </button>
            ))}
          </div>
        </>
      )}
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <p className="small">{fill(txt.mistakes[lang], { n: mistakes })}</p>
    </div>
  );
}

// ---------- Runde 2: Distributiv-Fläche ----------
function Round2({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const target = useMemo(() => ({
    a: ri(3, 6),
    b: pick([rat(2), rat(5, 2), rat(3), rat(7, 2)]),
    c: pick([rat(1, 2), rat(1), rat(3, 2), rat(2)]),
  }), []);
  const [a, setA] = useState(2);
  const [bHalf, setBHalf] = useState(2); // b in Halben: 1..4
  const [cHalf, setCHalf] = useState(1); // c in Halben: 0,5..2,5
  const [inputs, setInputs] = useState(["", "", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const b = rat(bHalf, 2), c = rat(cHalf, 2);
  const termStr = `${target.a}·(${formatRat(target.b)} + ${formatRat(target.c)})`;
  const ab = ratMul(rat(target.a), target.b);
  const ac = ratMul(rat(target.a), target.c);
  const total = ratAdd(ab, ac);
  const setRight = a === target.a && ratEq(b, target.b) && ratEq(c, target.c);

  // SVG: Rechteck a hoch, b+c breit, Trennlinie bei b
  const bw = bHalf / 2, cw = cHalf / 2;
  const s = Math.min(440 / (bw + cw), 220 / a);
  const x0 = (560 - (bw + cw) * s) / 2, y0 = 30;
  const svgH = y0 + a * s + 46;

  const parseRat = (sIn: string): Rational | null => {
    const t = sIn.trim().replace("−", "-");
    const m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/);
    if (m) return Number(m[2]) !== 0 ? rat(Number(m[1]), Number(m[2])) : null;
    const n = parseGermanNumber(t);
    if (!Number.isFinite(n)) return null;
    try { return decimalToRat(t.replace(".", ",")); } catch { return null; }
  };

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (!setRight) return fail(fill(txt.r2SetFirst[lang], { term: termStr }));
    const [gAB, gAC, gTotal] = inputs.map(parseRat);
    if (!gAB || !ratEq(gAB, ab) || !gAC || !ratEq(gAC, ac)) {
      if (gTotal && ratEq(gTotal, ratAdd(ab, target.c))) return fail(txt.r2ForgotA[lang]);
      return fail(txt.r2PartWrong[lang]);
    }
    if (!gTotal || !ratEq(gTotal, total)) {
      if (gTotal && ratEq(gTotal, ratAdd(ab, target.c))) return fail(txt.r2ForgotA[lang]);
      return fail(txt.r2SumWrong[lang]);
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2Ok[lang], { term: termStr, ab: formatRat(ab), ac: formatRat(ac), total: formatRat(total) }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const slider = (label: string, value: number, min: number, max: number, display: string,
    onChange: (v: number) => void) => (
    <div className="slider-row">
      <b style={{ minWidth: 44 }}>{label}</b>
      <input type="range" min={min} max={max} step={1} value={value}
        onChange={(e) => { onChange(Number(e.target.value)); setMsg(null); }} aria-label={label} />
      <span className="slider-val" style={{ fontWeight: 800, minWidth: 44 }}>{display}</span>
    </div>
  );

  const labels = [txt.partAB[lang], txt.partAC[lang], txt.total[lang]];
  return (
    <div>
      <p>{fill(txt.r2[lang], { term: termStr })}</p>
      <svg viewBox={`0 0 560 ${svgH}`} className="numberline" role="img"
        aria-label={`${a}·(${formatRat(b)} + ${formatRat(c)})`}>
        <rect x={x0} y={y0} width={bw * s} height={a * s} fill="#bfe3d6" stroke="#0e7c66" strokeWidth={2.5} />
        <rect x={x0 + bw * s} y={y0} width={cw * s} height={a * s} fill="#fdeecb" stroke="#b3541e" strokeWidth={2.5} />
        {Array.from({ length: a - 1 }, (_, i) => (
          <line key={i} x1={x0} y1={y0 + (i + 1) * s} x2={x0 + (bw + cw) * s} y2={y0 + (i + 1) * s}
            stroke="#0e7c66" strokeWidth={1} strokeDasharray="4 4" opacity={0.55} />
        ))}
        <text x={x0 + (bw * s) / 2} y={y0 + (a * s) / 2 + 7} textAnchor="middle" fontSize={19} fontWeight={800} fill="#22304a">
          a·b
        </text>
        <text x={x0 + bw * s + (cw * s) / 2} y={y0 + (a * s) / 2 + 7} textAnchor="middle" fontSize={19} fontWeight={800} fill="#22304a">
          a·c
        </text>
        <text x={x0 - 14} y={y0 + (a * s) / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a"
          transform={`rotate(-90 ${x0 - 14} ${y0 + (a * s) / 2})`}>a = {a}</text>
        <text x={x0 + (bw * s) / 2} y={y0 + a * s + 30} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          b = {formatRat(b)}
        </text>
        <text x={x0 + bw * s + (cw * s) / 2} y={y0 + a * s + 30} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          c = {formatRat(c)}
        </text>
      </svg>
      {slider("a", a, 2, 7, String(a), setA)}
      {slider("b", bHalf, 2, 8, formatRat(b), setBHalf)}
      {slider("c", cHalf, 1, 5, formatRat(c), setCHalf)}
      <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
        {labels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 170 }}>{label} =</b>
            <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
              value={inputs[i]} aria-label={label}
              onChange={(e) => setInputs((p) => p.map((o, j) => (j === i ? e.target.value : o)))} />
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

// ---------- Runde 3: Überschlag ----------
function Round3({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const task = useMemo(() => {
    const aDec = -(ri(62, 98) / 10);          // z. B. −8,7
    const bDec = ri(32, 68) / 10;             // z. B. 4,6
    const exact = ratMul(decimalToRat(String(aDec).replace(".", ",")),
      decimalToRat(String(bDec).replace(".", ",")));
    const exactN = exact.n / exact.d;
    const rounded = Math.round(exactN);
    const options = [
      { v: rounded, kind: "ok" as const },
      { v: -rounded, kind: "sign" as const },
      { v: rounded * 10, kind: "place" as const },
      { v: Math.round(aDec + bDec), kind: "added" as const },
    ].sort(() => Math.random() - 0.5);
    return { aDec, bDec, exact, options };
  }, []);
  const [rA, setRA] = useState(-5);
  const [rB, setRB] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const est = rA * rB;
  const termStr = `(${f(task.aDec, 1)}) · ${f(task.bDec, 1)}`;

  const choose = (opt: { v: number; kind: string }) => {
    if (done) return;
    if (opt.kind === "ok") {
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r3Ok[lang], { exact: f(task.exact.n / task.exact.d, 2), est }) });
      setTimeout(() => onDone(mistakes), 1200);
      return;
    }
    setMistakes((m) => m + 1);
    setMsg({
      ok: false,
      text: opt.kind === "sign" ? txt.r3Sign[lang]
        : opt.kind === "place" ? txt.r3Place[lang]
        : opt.kind === "added" ? txt.r3Added[lang]
        : fill(txt.r3Far[lang], { est }),
    });
  };

  return (
    <div>
      <p>{fill(txt.r3[lang], { term: termStr })}</p>
      <div className="card" style={{ textAlign: "center", fontSize: "1.5rem", fontWeight: 800 }}>{termStr}</div>
      <div className="slider-row">
        <b>{txt.roundA[lang]}</b>
        <input type="range" min={-12} max={0} step={1} value={rA}
          onChange={(e) => setRA(Number(e.target.value))} aria-label={txt.roundA[lang]} />
        <span style={{ fontWeight: 800, minWidth: 40 }}>{rA}</span>
      </div>
      <div className="slider-row">
        <b>{txt.roundB[lang]}</b>
        <input type="range" min={0} max={10} step={1} value={rB}
          onChange={(e) => setRB(Number(e.target.value))} aria-label={txt.roundB[lang]} />
        <span style={{ fontWeight: 800, minWidth: 40 }}>{rB}</span>
      </div>
      <p aria-live="polite" style={{ fontWeight: 700 }}>
        {txt.estimate[lang]}: ({rA}) · {rB} ≈ {est}
      </p>
      <p style={{ fontWeight: 700 }}>{txt.closest[lang]}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {task.options.map((o) => (
          <button key={o.v} type="button" className="btn ghost" style={{ ...btnStyle, fontSize: "1.2rem", minWidth: 92 }}
            onClick={() => choose(o)} disabled={done}>
            ≈ {f(o.v, 0)}
          </button>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <p className="small">{fill(txt.mistakes[lang], { n: mistakes })}</p>
    </div>
  );
}

export default function Lab615({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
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
            <Link className="btn primary" style={btnStyle} href="/uebungen?block=6.1.5">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" style={btnStyle} onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" style={btnStyle} href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
