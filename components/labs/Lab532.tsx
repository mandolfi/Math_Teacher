"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { ui, type L, type Lang } from "@/lib/i18n";

// Laboratorio 5.3.2 "Die Term-Maschine": ridurre un termine passo passo
// scegliendo quale pezzo calcolare per primo. Modello: albero strutturato
// da template (niente parsing libero); le regole di precedenza decidono
// quali mosse sono ammesse: parentesi > Punkt (· :) > Strich (+ −).

type Op = "+" | "−" | "·" | ":";
type Node =
  | { id: number; kind: "num"; v: number }
  | { id: number; kind: "bin"; op: Op; left: Node; right: Node; bracket?: boolean }
  | { id: number; kind: "neg"; child: Node };

let nextId = 1;
const num = (v: number): Node => ({ id: nextId++, kind: "num", v });
const bin = (op: Op, left: Node, right: Node, bracket = false): Node => ({
  id: nextId++, kind: "bin", op, left, right, bracket,
});
const neg = (child: Node): Node => ({ id: nextId++, kind: "neg", child });
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

function value(n: Node): number {
  if (n.kind === "num") return n.v;
  if (n.kind === "neg") return -value(n.child);
  const l = value(n.left), r = value(n.right);
  return n.op === "+" ? l + r : n.op === "−" ? l - r : n.op === "·" ? l * r : l / r;
}

function str(n: Node, root = false): string {
  if (n.kind === "num") return n.v < 0 ? (root ? `−${-n.v}` : `(−${-n.v})`) : `${n.v}`;
  if (n.kind === "neg") {
    return n.child.kind === "num" ? `−${str(n.child)}` : `−${str(n.child)}`;
  }
  const inner = `${str(n.left)} ${n.op} ${str(n.right)}`;
  return n.bracket && !root ? `(${inner})` : inner;
}

const isReady = (n: Node) =>
  n.kind === "neg"
    ? n.child.kind === "num"
    : n.kind === "bin" && n.left.kind === "num" && n.right.kind === "num";

interface Found { node: Node; depth: number }
function collect(n: Node, depth: number, out: Found[]) {
  const own = depth + (n.kind === "bin" && n.bracket ? 1 : 0);
  if (n.kind === "bin") {
    collect(n.left, own, out);
    out.push({ node: n, depth: own });
    collect(n.right, own, out);
  } else if (n.kind === "neg") {
    out.push({ node: n, depth });
    collect(n.child, depth, out);
  }
}

function replace(n: Node, id: number, fresh: Node): Node {
  if (n.id === id) return fresh;
  if (n.kind === "bin") return { ...n, left: replace(n.left, id, fresh), right: replace(n.right, id, fresh) };
  if (n.kind === "neg") return { ...n, child: replace(n.child, id, fresh) };
  return n;
}

function hasBracketInside(n: Node): boolean {
  if (n.kind === "bin")
    return (n.bracket === true && !isReady(n)) || hasBracketInside(n.left) || hasBracketInside(n.right);
  if (n.kind === "neg") return !isReady(n) || hasBracketInside(n.child);
  return false;
}

/** Mossa distributiva possibile su questo nodo? Ritorna il nuovo sottoalbero. */
function distribute(n: Node): { next: Node; minus: boolean } | null {
  const bracketBin = (x: Node) =>
    x.kind === "bin" && x.bracket && (x.op === "+" || x.op === "−") &&
    x.left.kind === "num" && x.right.kind === "num" ? x : null;
  if (n.kind === "neg") {
    const b = bracketBin(n.child);
    if (!b) return null;
    // −(y − z) = −y + z ; −(y + z) = −y − z
    return { next: bin(b.op === "−" ? "+" : "−", num(-value(b.left)), b.right), minus: true };
  }
  if (n.kind !== "bin") return null;
  if (n.op === "−") {
    const b = bracketBin(n.right);
    if (!b) return null;
    // x − (y − z) = x − y + z ; x − (y + z) = x − y − z
    return { next: bin(b.op === "−" ? "+" : "−", bin("−", n.left, b.left), b.right), minus: true };
  }
  if (n.op === "·") {
    const b = bracketBin(n.right);
    if (b && n.left.kind === "num") {
      // a · (y ± z) = a · y ± a · z
      return {
        next: bin(b.op, bin("·", n.left, b.left), bin("·", num(n.left.v), b.right)),
        minus: false,
      };
    }
  }
  return null;
}

// ------------------------------------------------------------ termini round
function makeRound1(): Node {
  const kind = ri(0, 3);
  const a = ri(3, 25), b = ri(2, 9), c = ri(2, 9), d = ri(2, 18);
  if (kind === 0) return bin("−", bin("+", num(a), bin("·", num(b), num(c))), num(d));
  if (kind === 1) {
    const q = ri(2, 9);
    return bin("+", bin("−", bin("·", num(a % 12 + 2), num(b)), bin(":", num(c * q), num(c))), num(d));
  }
  if (kind === 2) return bin("+", bin("−", num(a + b * c), bin("·", num(b), num(c))), num(d));
  const q = ri(2, 9);
  return bin("−", bin("+", bin(":", num(b * q), num(b)), bin("·", num(c), num(ri(2, 9)))), num(d));
}

function makeRound2(): Node {
  const kind = ri(0, 3);
  const a = ri(15, 60), b = ri(6, 30), c = ri(2, 20), d = ri(2, 9);
  if (kind === 0) return bin("−", num(a), bin("·", bin("−", num(b), num(c), true), num(d)));
  if (kind === 1) {
    const q = ri(2, 12);
    return bin("−", bin("·", bin("+", num(b), num(c), true), num(d)), bin(":", num(d * q), num(d)));
  }
  if (kind === 2) {
    const e = ri(2, 15);
    return bin("−", bin("+", num(a), bin("·", num(-ri(2, 9)), num(d))), bin("−", num(b), num(e), true));
  }
  return bin("+", bin("·", num(-ri(2, 12)), num(d)), bin("−", num(b), num(c), true));
}

function makeRound3(): Node {
  const kind = ri(0, 3);
  if (kind === 0) {
    const a = ri(3, 9), b = ri(12, 30), c = ri(2, 9), d = ri(2, 9), e = ri(2, 9);
    return bin("+", bin("·", num(a), bin("−", num(b), num(c), true)), bin("·", num(d), num(e)));
  }
  if (kind === 1) {
    const x = ri(40, 90), y = ri(8, 30), z = ri(2, 12), a = ri(2, 9), b = ri(2, 9);
    return bin("+", bin("−", num(x), bin("−", num(y), num(z), true)), bin("·", num(a), num(b)));
  }
  if (kind === 2) {
    const a = ri(8, 35), b = ri(2, 15), c = ri(2, 12), d = ri(2, 9);
    return bin("+", neg(bin("−", num(a), num(b), true)), bin("·", num(c), num(d)));
  }
  const a = ri(3, 9), b = ri(6, 20), c = ri(2, 12), d = ri(2, 25);
  return bin("−", bin("·", num(a), bin("+", num(b), num(c), true)), num(d));
}

const makeGame = (): Node[] => [makeRound1(), makeRound2(), makeRound3()];

// --------------------------------------------------------------------- testi
const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  r1: {
    de: "Punkt vor Strich: Welcher Teil des Terms ist zuerst dran? Tippe ihn an.",
    it: "Punkt vor Strich: quale pezzo del termine va calcolato per primo? Toccalo.",
    en: "Punkt vor Strich: which piece of the term comes first? Tap it.",
  } as L,
  r2: {
    de: "Jetzt mit Klammern und Vorzeichen: Klammern zuerst, dann Punkt, dann Strich.",
    it: "Ora con parentesi e segni: prima le parentesi, poi Punkt, poi Strich.",
    en: "Now with brackets and signs: brackets first, then Punkt, then Strich.",
  } as L,
  r3: {
    de: "Distributivgesetz und Minus vor der Klammer: Du darfst auch ausmultiplizieren (→) statt die Klammer auszurechnen.",
    it: "Distributività e meno davanti alla parentesi: puoi anche sviluppare (→) invece di calcolare la parentesi.",
    en: "Distributive law and minus before a bracket: you may also expand (→) instead of calculating the bracket.",
  } as L,
  choose: {
    de: "Welcher Teil ist jetzt dran?",
    it: "Quale pezzo tocca ora?",
    en: "Which piece is next?",
  } as L,
  ruleBracket: {
    de: "Klammern zuerst — was in der Klammer steht, wird vor allem anderen berechnet.",
    it: "Prima le parentesi (Klammern zuerst): ciò che sta dentro si calcola prima di tutto il resto.",
    en: "Brackets first (Klammern zuerst): what is inside is calculated before everything else.",
  } as L,
  rulePunkt: {
    de: "Punkt vor Strich: Mal und Geteilt kommen vor Plus und Minus.",
    it: "Punkt vor Strich: moltiplicazione e divisione vengono prima di addizione e sottrazione.",
    en: "Punkt vor Strich: multiplication and division come before addition and subtraction.",
  } as L,
  ruleStrich: {
    de: "Jetzt Plus und Minus — von links nach rechts.",
    it: "Ora addizione e sottrazione — da sinistra a destra.",
    en: "Now addition and subtraction — left to right.",
  } as L,
  ruleMinus: {
    de: "Das Minus vor der Klammer dreht jedes Vorzeichen in der Klammer um — es gehört zu jedem Teil.",
    it: "Il meno davanti alla parentesi ribalta ogni segno dentro: appartiene a ogni parte.",
    en: "The minus in front of the bracket flips every sign inside — it belongs to every part.",
  } as L,
  ruleDistributive: {
    de: "Distributivgesetz: Der Faktor gehört zu beiden Teilen in der Klammer.",
    it: "Distributività (Distributivgesetz): il fattore appartiene a entrambe le parti nella parentesi.",
    en: "Distributive law (Distributivgesetz): the factor belongs to both parts in the bracket.",
  } as L,
  wrongBracket: {
    de: "Noch nicht: Da steht eine Klammer. Klammern zuerst — rechne zuerst aus, was in der Klammer steht (oder löse sie mit → auf).",
    it: "Non ancora: c'è una parentesi. Prima le parentesi — calcola prima ciò che sta dentro (oppure scioglila con →).",
    en: "Not yet: there is a bracket. Brackets first — calculate what is inside first (or dissolve it with →).",
  } as L,
  wrongPunkt: {
    de: "Noch nicht: Punkt vor Strich! Eine Mal- oder Geteilt-Rechnung ist noch offen und kommt vor Plus und Minus.",
    it: "Non ancora: Punkt vor Strich! C'è ancora una moltiplicazione o divisione aperta, e viene prima di addizione e sottrazione.",
    en: "Not yet: Punkt vor Strich! A multiplication or division is still open and comes before addition and subtraction.",
  } as L,
  wrongInner: {
    de: "Dieser Teil ist noch zu groß: Darin steckt noch eine Rechnung. Nimm zuerst ein kleineres Stück.",
    it: "Questo pezzo è ancora troppo grande: dentro c'è ancora un calcolo. Prendi prima un pezzo più piccolo.",
    en: "That piece is still too big: there is another calculation inside it. Take a smaller piece first.",
  } as L,
  roundDone: {
    de: "Term fertig reduziert!",
    it: "Termine ridotto completamente!",
    en: "Term fully reduced!",
  } as L,
  next: { de: "Weiter zur nächsten Runde", it: "Avanti al prossimo round", en: "On to the next round" } as L,
  finish: { de: "Ergebnis ansehen", it: "Vedi il risultato", en: "See the result" } as L,
  won: { de: "Challenge geschafft! +60 XP", it: "Challenge superata! +60 XP", en: "Challenge cleared! +60 XP" } as L,
  wonSub: {
    de: "Du hast alle 3 Terme Schritt für Schritt reduziert: Klammern, Punkt, Strich — und das Minus vor der Klammer hast du auch im Griff.",
    it: "Hai ridotto tutti e 3 i termini passo dopo passo: parentesi, Punkt, Strich — e anche il meno davanti alla parentesi è sotto controllo.",
    en: "You reduced all 3 terms step by step: brackets, Punkt, Strich — and you have the minus in front of a bracket under control too.",
  } as L,
  retry: { de: "Nochmal spielen (neue Terme)", it: "Gioca ancora (termini nuovi)", en: "Play again (new terms)" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  expand: { de: "ausmultiplizieren / Klammer auflösen", it: "sviluppa / sciogli la parentesi", en: "expand / dissolve the bracket" } as L,
};

export default function Lab532({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [trees, setTrees] = useState<Node[]>(makeGame);
  const [round, setRound] = useState(1); // 1..3, 4 = vinto (intro/obiettivo: shell)
  const [tree, setTree] = useState<Node>(() => trees[0]);
  const [errors, setErrors] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [highlight, setHighlight] = useState<number | null>(null);
  const [roundDone, setRoundDone] = useState(false);
  const completedRef = useRef(false);

  const found: Found[] = [];
  collect(tree, 0, found);
  // La mossa distributiva (→) è il tema del round 3.
  const moves = (round === 3 ? found : [])
    .map((f) => ({ ...f, dist: distribute(f.node) }))
    .filter((f) => f.dist !== null);
  const transformable = new Set(moves.map((m) => m.node.id));
  const candidates = found.filter((f) => !transformable.has(f.node.id));

  const readyBins = candidates.filter((f) => f.node.kind === "bin" && isReady(f.node));
  const maxDepth = readyBins.length ? Math.max(...readyBins.map((f) => f.depth)) : -1;
  let allowed = readyBins.filter((f) => f.depth === maxDepth);
  if (allowed.some((f) => f.node.kind === "bin" && (f.node.op === "·" || f.node.op === ":")))
    allowed = allowed.filter((f) => f.node.kind === "bin" && (f.node.op === "·" || f.node.op === ":"));
  const allowedIds = new Set([
    ...allowed.map((f) => f.node.id),
    ...candidates.filter((f) => f.node.kind === "neg" && isReady(f.node)).map((f) => f.node.id),
  ]);

  const renderNode = (n: Node, root = false): React.ReactNode => {
    const cls = n.id === highlight ? "term-hl" : undefined;
    if (n.kind === "num") return <span key={n.id} className={cls}>{str(n, root)}</span>;
    if (n.kind === "neg")
      return (
        <span key={n.id} className={cls}>
          −{renderNode(n.child)}
        </span>
      );
    return (
      <span key={n.id} className={cls}>
        {n.bracket && !root ? "(" : ""}
        {renderNode(n.left)} {n.op} {renderNode(n.right)}
        {n.bracket && !root ? ")" : ""}
      </span>
    );
  };

  const applyTree = (next: Node, okText: string) => {
    setTree(next);
    setFeedback({ ok: true, text: okText });
    if (next.kind === "num") setRoundDone(true);
  };

  const choose = (f: Found) => {
    if (roundDone) return;
    const n = f.node;
    if (!allowedIds.has(n.id)) {
      setErrors((e) => e + 1);
      setHighlight(n.id);
      const bracketPending = readyBins.some((r) => r.depth > f.depth) || hasBracketInside(tree);
      const punktPending = allowed.some(
        (r) => r.node.kind === "bin" && (r.node.op === "·" || r.node.op === ":"),
      );
      const text = !isReady(n)
        ? hasBracketInside(n)
          ? txt.wrongBracket[lang]
          : punktPending
            ? txt.wrongPunkt[lang]
            : txt.wrongInner[lang]
        : bracketPending && f.depth < maxDepth
          ? txt.wrongBracket[lang]
          : txt.wrongPunkt[lang];
      setFeedback({ ok: false, text });
      return;
    }
    const v = value(n);
    const rule =
      n.kind === "neg"
        ? txt.ruleMinus[lang]
        : n.kind === "bin" && n.bracket
          ? txt.ruleBracket[lang]
          : n.kind === "bin" && (n.op === "·" || n.op === ":")
            ? txt.rulePunkt[lang]
            : txt.ruleStrich[lang];
    setHighlight(null);
    applyTree(replace(tree, n.id, num(v)), `${str(n)} = ${v < 0 ? `−${-v}` : v}. ${rule}`);
  };

  const chooseDistribute = (f: Found & { dist: { next: Node; minus: boolean } | null }) => {
    if (roundDone || !f.dist) return;
    setHighlight(null);
    const rule = f.dist.minus ? txt.ruleMinus[lang] : txt.ruleDistributive[lang];
    applyTree(
      replace(tree, f.node.id, f.dist.next),
      `${str(f.node)} = ${str(f.dist.next)}. ${rule}`,
    );
  };

  const nextRound = () => {
    if (round >= 3) {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
      setRound(4);
      return;
    }
    setRound(round + 1);
    setTree(trees[round]);
    setFeedback(null);
    setHighlight(null);
    setRoundDone(false);
  };

  const restart = () => {
    const fresh = makeGame();
    setTrees(fresh);
    setTree(fresh[0]);
    setRound(1);
    setErrors(0);
    setFeedback(null);
    setHighlight(null);
    setRoundDone(false);
    // completedRef non si resetta: onComplete() una sola volta.
  };

  const roundText = round === 1 ? txt.r1 : round === 2 ? txt.r2 : txt.r3;

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => (
          <span key={r} className={round >= r ? "on" : ""} />
        ))}
      </div>

      {round <= 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>
            {txt.round[lang]} {round}/3
          </h2>
          <p>{roundText[lang]}</p>

          <div className="term-expr" aria-label={str(tree, true)}>
            {renderNode(tree, true)}
          </div>

          {!roundDone && (
            <>
              <p className="small">{txt.choose[lang]}</p>
              <div className="chips">
                {candidates.map((f) => (
                  <button
                    key={f.node.id}
                    className="btn ghost"
                    style={{ fontSize: "1.1rem" }}
                    onClick={() => choose(f)}
                  >
                    {str(f.node)}
                  </button>
                ))}
                {moves.map((f) => (
                  <button
                    key={`dist-${f.node.id}`}
                    className="btn ghost"
                    style={{ fontSize: "1.1rem", borderStyle: "dashed" }}
                    aria-label={`${txt.expand[lang]}: ${str(f.node)}`}
                    onClick={() => chooseDistribute(f)}
                  >
                    → {f.dist ? str(f.dist.next) : ""}
                  </button>
                ))}
              </div>
            </>
          )}

          {feedback && (
            <div className={`feedback ${feedback.ok ? "ok" : "no"}`} aria-live="polite">
              <p>{feedback.text}</p>
            </div>
          )}

          {roundDone && (
            <div className="cta-row">
              <span className="small">{txt.roundDone[lang]}</span>
              <button className="btn primary" onClick={nextRound}>
                {round >= 3 ? txt.finish[lang] : txt.next[lang]} →
              </button>
            </div>
          )}
          <p className="small">{txt.mistakes[lang].replace("{n}", String(errors))}</p>
        </div>
      )}

      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{txt.mistakes[lang].replace("{n}", String(errors))}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=5.3.2">
              {ui.exercises[lang]} →
            </Link>
            <button className="btn ghost" onClick={restart}>
              {txt.retry[lang]}
            </button>
            <Link className="btn ghost" href="/kurs">
              {ui.backToMap[lang]}
            </Link>
          </div>
        </div>
      )}
    </>
  );
}
