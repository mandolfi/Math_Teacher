// Blocco 5.3.2 — Verbindung der Grundrechenarten bei ganzen Zahlen.
// Termini da template con valori interi controllati (divisioni esatte);
// risposta e trappole calcolate davvero (evalTerm / calcolo sinistra→destra).
// params.expr è sempre presente: senza opzioni evalTerm(expr) === answer;
// con opzioni evalTerm(expr) === params.value (valore dell'opzione giusta).
import { evalTerm, formatDE, ri2, shuffleArr, type ErrorTag, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";

type Level = 1 | 2 | 3;
const BLOCK = "5.3.2";

/** Numero per la visualizzazione: formato tedesco, meno tipografico. */
const f = (n: number) => formatDE(n).replace("-", "−");
/** Operando in un termine: i negativi tra parentesi. */
const opnd = (n: number) => (n < 0 ? `(−${-n})` : `${n}`);

function dedupeTraps(
  traps: { value: number; tag: ErrorTag }[],
  answer: number,
): { value: number; tag: ErrorTag }[] {
  const seen = new Set<number>();
  return traps.filter((tr) => {
    if (tr.value === answer || !Number.isFinite(tr.value) || seen.has(tr.value)) return false;
    seen.add(tr.value);
    return true;
  });
}

/** Calcolo strettamente da sinistra a destra, ignorando Punkt vor Strich. */
function leftToRight(nums: number[], ops: string[]): number {
  let v = nums[0];
  for (let i = 0; i < ops.length; i++) {
    const r = nums[i + 1];
    v = ops[i] === "+" ? v + r : ops[i] === "−" ? v - r : ops[i] === "·" ? v * r : v / r;
  }
  return v;
}

const exprOf = (nums: number[], ops: string[]) =>
  nums.map((n, i) => (i === 0 ? `${n}`.replace("-", "−") : opnd(n))).reduce(
    (s, part, i) => (i === 0 ? part : `${s} ${ops[i - 1]} ${part}`),
    "",
  );

/** Passi di riduzione corretti: prima · e :, poi + e − da sinistra a destra. */
function reductionSteps(nums: number[], ops: string[]) {
  const ns = [...nums];
  const os = [...ops];
  const steps: { rule: "punkt" | "strich"; piece: string; value: number; rest: string }[] = [];
  while (os.length > 0) {
    let i = os.findIndex((o) => o === "·" || o === ":");
    const rule = i >= 0 ? "punkt" : "strich";
    if (i < 0) i = 0;
    const piece = `${opnd(ns[i])} ${os[i]} ${opnd(ns[i + 1])}`;
    const value =
      os[i] === "+" ? ns[i] + ns[i + 1]
      : os[i] === "−" ? ns[i] - ns[i + 1]
      : os[i] === "·" ? ns[i] * ns[i + 1]
      : ns[i] / ns[i + 1];
    ns.splice(i, 2, value);
    os.splice(i, 1);
    steps.push({ rule, piece, value, rest: exprOf(ns, os) });
  }
  return steps;
}

const ruleText = {
  punkt: t("Punkt vor Strich", "Punkt vor Strich (· e : prima)", "Punkt vor Strich (· and : first)"),
  strich: t("Jetzt Plus und Minus, von links nach rechts", "Ora + e −, da sinistra a destra", "Now + and −, left to right"),
  bracket: t("Klammern zuerst", "Prima le parentesi (Klammern zuerst)", "Brackets first (Klammern zuerst)"),
};

// ---------------------------------------------------------------- precedence
function genPrecedence(level: Level, rng: Rng): GenExercise {
  const build = (): { nums: number[]; ops: string[] } => {
    const kind = ri2(rng, 0, level === 1 ? 3 : level === 2 ? 5 : 7);
    if (level === 1) {
      const a = ri2(rng, 3, 30), b = ri2(rng, 2, 9), c = ri2(rng, 2, 9);
      if (kind === 0) return { nums: [a, b, c], ops: ["+", "·"] };
      if (kind === 1) return { nums: [a, b, c], ops: ["·", "−"] };
      if (kind === 2) return { nums: [a, b * c, c], ops: ["+", ":"] };
      return { nums: [b * c, c, a], ops: [":", "+"] };
    }
    if (level === 2) {
      const a = ri2(rng, 4, 40), b = ri2(rng, 2, 12), c = ri2(rng, 2, 12), d = ri2(rng, 2, 20);
      if (kind === 0) return { nums: [a, b, c, d], ops: ["+", "·", "−"] };
      if (kind === 1) return { nums: [a, b, c, d], ops: ["·", "+", "·"] };
      if (kind === 2) return { nums: [a, b * c, c, d], ops: ["−", ":", "+"] };
      if (kind === 3) return { nums: [a, b, c, d], ops: ["−", "·", "+"] };
      if (kind === 4) return { nums: [b * c, c, a, d], ops: [":", "−", "·"] };
      return { nums: [a, b, c, d], ops: ["+", "·", "+"] };
    }
    const a = ri2(rng, 5, 60), b = ri2(rng, 2, 15), c = ri2(rng, 2, 15), d = ri2(rng, 2, 15);
    if (kind === 0) return { nums: [a, -b, c, d], ops: ["+", "·", "−"] };
    if (kind === 1) return { nums: [-a, b, c, d], ops: ["·", "+", "·"] };
    if (kind === 2) return { nums: [b * c, c, d, a], ops: [":", "·", "−"] };
    if (kind === 3) return { nums: [a, b, c * d, d], ops: ["−", "+", ":"] };
    if (kind === 4) return { nums: [a, b, -c, d], ops: ["·", "−", "·"] };
    if (kind === 5) return { nums: [a, b * c, c, d], ops: ["+", ":", "·"] };
    if (kind === 6) return { nums: [-a, -b, c], ops: ["+", "·"] };
    return { nums: [a, b, c, d, ri2(rng, 2, 12)], ops: ["+", "·", "−", "·"] };
  };

  let nums: number[] = [], ops: string[] = [], expr = "", answer = 0, trap = 0;
  for (let tries = 0; tries < 100; tries++) {
    ({ nums, ops } = build());
    expr = exprOf(nums, ops);
    answer = evalTerm(expr);
    trap = leftToRight(nums, ops);
    if (Number.isInteger(answer) && Number.isInteger(trap) && trap !== answer) break;
  }

  const steps = reductionSteps(nums, ops);
  return {
    type: "precedence",
    block: BLOCK,
    level,
    params: { expr, nums, leftRight: trap, value: answer },
    prompt: t(
      `Berechne den Term. Achte auf Punkt vor Strich:  ${expr} = ?`,
      `Calcola il termine. Attenzione a Punkt vor Strich (· e : prima di + e −):  ${expr} = ?`,
      `Calculate the term. Mind Punkt vor Strich (· and : before + and −):  ${expr} = ?`,
    ),
    visual: { kind: "term", expr },
    answer,
    traps: dedupeTraps([{ value: trap, tag: "precedence-left-right" }], answer),
    defaultTag: "precedence-left-right",
    hint: t(
      "Suche zuerst alle Mal- und Geteilt-Aufgaben (Punkt) und rechne sie aus. Erst danach kommen Plus und Minus (Strich).",
      "Cerca prima tutte le moltiplicazioni e divisioni (Punkt) e calcolale. Solo dopo vengono addizioni e sottrazioni (Strich).",
      "First find all multiplications and divisions (Punkt) and work them out. Only then come additions and subtractions (Strich).",
    ),
    solution: [
      ...steps.map((s) =>
        t(
          `${ruleText[s.rule].de}: ${s.piece} = ${f(s.value)}  →  ${s.rest}`,
          `${ruleText[s.rule].it}: ${s.piece} = ${f(s.value)}  →  ${s.rest}`,
          `${ruleText[s.rule].en}: ${s.piece} = ${f(s.value)}  →  ${s.rest}`,
        ),
      ),
      t(
        `Ergebnis: ${expr} = ${f(answer)}. Von links nach rechts wären es ${f(trap)} — das ist der typische Fehler.`,
        `Risultato: ${expr} = ${f(answer)}. Da sinistra a destra verrebbe ${f(trap)}: è l'errore tipico.`,
        `Result: ${expr} = ${f(answer)}. Left to right would give ${f(trap)} — that is the typical mistake.`,
      ),
    ],
  };
}

// --------------------------------------------------------------- termBrackets
function genTermBrackets(level: Level, rng: Rng): GenExercise {
  interface Built {
    expr: string;
    traps: { value: number; tag: ErrorTag }[];
    steps: ReturnType<typeof t>[];
    hintKind: "minus" | "bracket";
  }
  const build = (): Built => {
    const kind = ri2(rng, 0, level === 1 ? 2 : level === 2 ? 4 : 5);
    if (level === 1) {
      const a = ri2(rng, 15, 60), b = ri2(rng, 4, 20), c = ri2(rng, 2, 15);
      if (kind === 0) {
        return {
          expr: `${a} − (${b} − ${c})`,
          traps: [{ value: a - b - c, tag: "distribute-minus" }],
          hintKind: "minus",
          steps: [
            t(`${ruleText.bracket.de}: ${b} − ${c} = ${f(b - c)}  →  ${a} − ${opnd(b - c)}`,
              `${ruleText.bracket.it}: ${b} − ${c} = ${f(b - c)}  →  ${a} − ${opnd(b - c)}`,
              `${ruleText.bracket.en}: ${b} − ${c} = ${f(b - c)}  →  ${a} − ${opnd(b - c)}`),
            t(`Oder Klammer auflösen: Das Minus dreht jedes Vorzeichen um: ${a} − ${b} + ${c}.`,
              `Oppure sciogli la parentesi: il meno ribalta ogni segno: ${a} − ${b} + ${c}.`,
              `Or dissolve the bracket: the minus flips every sign: ${a} − ${b} + ${c}.`),
          ],
        };
      }
      if (kind === 1) {
        return {
          expr: `${a} − (${b} + ${c})`,
          traps: [{ value: a - b + c, tag: "distribute-minus" }],
          hintKind: "minus",
          steps: [
            t(`${ruleText.bracket.de}: ${b} + ${c} = ${b + c}  →  ${a} − ${b + c}`,
              `${ruleText.bracket.it}: ${b} + ${c} = ${b + c}  →  ${a} − ${b + c}`,
              `${ruleText.bracket.en}: ${b} + ${c} = ${b + c}  →  ${a} − ${b + c}`),
            t(`Oder auflösen: ${a} − ${b} − ${c} — das Minus gilt für beide Teile.`,
              `Oppure sciogli: ${a} − ${b} − ${c} — il meno vale per entrambe le parti.`,
              `Or dissolve: ${a} − ${b} − ${c} — the minus applies to both parts.`),
          ],
        };
      }
      const d = ri2(rng, 2, 9);
      return {
        expr: `(${b} + ${c}) · ${d}`,
        traps: [{ value: b + c * d, tag: "precedence-left-right" }],
        hintKind: "bracket",
        steps: [
          t(`${ruleText.bracket.de}: ${b} + ${c} = ${b + c}  →  ${b + c} · ${d}`,
            `${ruleText.bracket.it}: ${b} + ${c} = ${b + c}  →  ${b + c} · ${d}`,
            `${ruleText.bracket.en}: ${b} + ${c} = ${b + c}  →  ${b + c} · ${d}`),
        ],
      };
    }
    if (level === 2) {
      const a = ri2(rng, 20, 90), b = ri2(rng, 5, 30), c = ri2(rng, 3, 20), d = ri2(rng, 2, 9);
      if (kind === 0) {
        return {
          expr: `${a} − (${b} − ${c}) · ${d}`,
          traps: [
            { value: a - b - c * d, tag: "distribute-minus" },
            { value: (a - (b - c)) * d, tag: "precedence-left-right" },
          ],
          hintKind: "bracket",
          steps: [
            t(`${ruleText.bracket.de}: ${b} − ${c} = ${f(b - c)}  →  ${a} − ${opnd(b - c)} · ${d}`,
              `${ruleText.bracket.it}: ${b} − ${c} = ${f(b - c)}  →  ${a} − ${opnd(b - c)} · ${d}`,
              `${ruleText.bracket.en}: ${b} − ${c} = ${f(b - c)}  →  ${a} − ${opnd(b - c)} · ${d}`),
            t(`${ruleText.punkt.de}: ${opnd(b - c)} · ${d} = ${f((b - c) * d)}  →  ${a} − ${opnd((b - c) * d)}`,
              `${ruleText.punkt.it}: ${opnd(b - c)} · ${d} = ${f((b - c) * d)}  →  ${a} − ${opnd((b - c) * d)}`,
              `${ruleText.punkt.en}: ${opnd(b - c)} · ${d} = ${f((b - c) * d)}  →  ${a} − ${opnd((b - c) * d)}`),
          ],
        };
      }
      if (kind === 1) {
        return {
          expr: `−(${b} − ${c}) + ${a}`,
          traps: [{ value: -b - c + a, tag: "distribute-minus" }],
          hintKind: "minus",
          steps: [
            t(`${ruleText.bracket.de}: ${b} − ${c} = ${f(b - c)}  →  −${opnd(b - c)} + ${a}`,
              `${ruleText.bracket.it}: ${b} − ${c} = ${f(b - c)}  →  −${opnd(b - c)} + ${a}`,
              `${ruleText.bracket.en}: ${b} − ${c} = ${f(b - c)}  →  −${opnd(b - c)} + ${a}`),
            t(`Oder auflösen: −${b} + ${c} + ${a} — beide Vorzeichen drehen sich um.`,
              `Oppure sciogli: −${b} + ${c} + ${a} — entrambi i segni si ribaltano.`,
              `Or dissolve: −${b} + ${c} + ${a} — both signs flip.`),
          ],
        };
      }
      if (kind === 2) {
        const e = ri2(rng, 2, 12);
        return {
          expr: `${a} − (${b} + ${c} − ${e})`,
          traps: [{ value: a - b + c - e, tag: "distribute-minus" }],
          hintKind: "minus",
          steps: [
            t(`${ruleText.bracket.de}: ${b} + ${c} − ${e} = ${f(b + c - e)}  →  ${a} − ${opnd(b + c - e)}`,
              `${ruleText.bracket.it}: ${b} + ${c} − ${e} = ${f(b + c - e)}  →  ${a} − ${opnd(b + c - e)}`,
              `${ruleText.bracket.en}: ${b} + ${c} − ${e} = ${f(b + c - e)}  →  ${a} − ${opnd(b + c - e)}`),
            t(`Oder auflösen: ${a} − ${b} − ${c} + ${e} — das Minus trifft jeden Teil.`,
              `Oppure sciogli: ${a} − ${b} − ${c} + ${e} — il meno colpisce ogni parte.`,
              `Or dissolve: ${a} − ${b} − ${c} + ${e} — the minus hits every part.`),
          ],
        };
      }
      if (kind === 3) {
        const q = ri2(rng, 3, 15);
        const inner = d * q;
        const x = inner + b;
        return {
          expr: `(${x} − ${b}) : ${d} + ${c}`,
          traps: [{ value: x - b / d + c, tag: "precedence-left-right" }],
          hintKind: "bracket",
          steps: [
            t(`${ruleText.bracket.de}: ${x} − ${b} = ${inner}  →  ${inner} : ${d} + ${c}`,
              `${ruleText.bracket.it}: ${x} − ${b} = ${inner}  →  ${inner} : ${d} + ${c}`,
              `${ruleText.bracket.en}: ${x} − ${b} = ${inner}  →  ${inner} : ${d} + ${c}`),
            t(`${ruleText.punkt.de}: ${inner} : ${d} = ${q}  →  ${q} + ${c}`,
              `${ruleText.punkt.it}: ${inner} : ${d} = ${q}  →  ${q} + ${c}`,
              `${ruleText.punkt.en}: ${inner} : ${d} = ${q}  →  ${q} + ${c}`),
          ],
        };
      }
      return {
        expr: `${d} · (${b} − ${c}) + ${a}`,
        traps: [{ value: d * b - c + a, tag: "distribute-minus" }],
        hintKind: "bracket",
        steps: [
          t(`${ruleText.bracket.de}: ${b} − ${c} = ${f(b - c)}  →  ${d} · ${opnd(b - c)} + ${a}`,
            `${ruleText.bracket.it}: ${b} − ${c} = ${f(b - c)}  →  ${d} · ${opnd(b - c)} + ${a}`,
            `${ruleText.bracket.en}: ${b} − ${c} = ${f(b - c)}  →  ${d} · ${opnd(b - c)} + ${a}`),
          t(`Mit Distributivgesetz ginge auch: ${d} · ${b} − ${d} · ${c} + ${a} — der Faktor gehört zu beiden Teilen.`,
            `Con la distributività andrebbe anche: ${d} · ${b} − ${d} · ${c} + ${a} — il fattore appartiene a entrambe le parti.`,
            `With the distributive law you could also write: ${d} · ${b} − ${d} · ${c} + ${a} — the factor belongs to both parts.`),
        ],
      };
    }
    const a = ri2(rng, 30, 99), b = ri2(rng, 10, 40), c = ri2(rng, 4, 25), d = ri2(rng, 2, 15), e = ri2(rng, 2, 9);
    if (kind === 0) {
      return {
        expr: `${a} − (${b} − (${c} − ${d}))`,
        traps: [{ value: a - b - c + d, tag: "distribute-minus" }],
        hintKind: "minus",
        steps: [
          t(`Innere Klammer zuerst: ${c} − ${d} = ${f(c - d)}  →  ${a} − (${b} − ${opnd(c - d)})`,
            `Prima la parentesi interna: ${c} − ${d} = ${f(c - d)}  →  ${a} − (${b} − ${opnd(c - d)})`,
            `Inner bracket first: ${c} − ${d} = ${f(c - d)}  →  ${a} − (${b} − ${opnd(c - d)})`),
          t(`Dann die äußere: ${b} − ${opnd(c - d)} = ${f(b - (c - d))}  →  ${a} − ${opnd(b - (c - d))}`,
            `Poi quella esterna: ${b} − ${opnd(c - d)} = ${f(b - (c - d))}  →  ${a} − ${opnd(b - (c - d))}`,
            `Then the outer one: ${b} − ${opnd(c - d)} = ${f(b - (c - d))}  →  ${a} − ${opnd(b - (c - d))}`),
        ],
      };
    }
    if (kind === 1) {
      return {
        expr: `(${a} − (${b} + ${c})) · ${e}`,
        traps: [{ value: (a - b + c) * e, tag: "distribute-minus" }],
        hintKind: "minus",
        steps: [
          t(`Innere Klammer zuerst: ${b} + ${c} = ${b + c}  →  (${a} − ${b + c}) · ${e}`,
            `Prima la parentesi interna: ${b} + ${c} = ${b + c}  →  (${a} − ${b + c}) · ${e}`,
            `Inner bracket first: ${b} + ${c} = ${b + c}  →  (${a} − ${b + c}) · ${e}`),
          t(`Dann: ${a} − ${b + c} = ${f(a - b - c)}  →  ${opnd(a - b - c)} · ${e}`,
            `Poi: ${a} − ${b + c} = ${f(a - b - c)}  →  ${opnd(a - b - c)} · ${e}`,
            `Then: ${a} − ${b + c} = ${f(a - b - c)}  →  ${opnd(a - b - c)} · ${e}`),
        ],
      };
    }
    if (kind === 2) {
      return {
        expr: `${a} + (−${b}) · (${c} − ${d})`,
        traps: [
          { value: a + b * (c - d), tag: "sign-bracket" },
          { value: (a - b) * (c - d), tag: "precedence-left-right" },
        ],
        hintKind: "bracket",
        steps: [
          t(`${ruleText.bracket.de}: ${c} − ${d} = ${f(c - d)}  →  ${a} + (−${b}) · ${opnd(c - d)}`,
            `${ruleText.bracket.it}: ${c} − ${d} = ${f(c - d)}  →  ${a} + (−${b}) · ${opnd(c - d)}`,
            `${ruleText.bracket.en}: ${c} − ${d} = ${f(c - d)}  →  ${a} + (−${b}) · ${opnd(c - d)}`),
          t(`${ruleText.punkt.de}: (−${b}) · ${opnd(c - d)} = ${f(-b * (c - d))}  →  ${a} + ${opnd(-b * (c - d))}`,
            `${ruleText.punkt.it}: (−${b}) · ${opnd(c - d)} = ${f(-b * (c - d))}  →  ${a} + ${opnd(-b * (c - d))}`,
            `${ruleText.punkt.en}: (−${b}) · ${opnd(c - d)} = ${f(-b * (c - d))}  →  ${a} + ${opnd(-b * (c - d))}`),
        ],
      };
    }
    if (kind === 3) {
      return {
        expr: `−(${a} − ${b} + ${c}) + ${d} · ${e}`,
        traps: [{ value: -a - b + c + d * e, tag: "distribute-minus" }],
        hintKind: "minus",
        steps: [
          t(`${ruleText.bracket.de}: ${a} − ${b} + ${c} = ${f(a - b + c)}  →  −${opnd(a - b + c)} + ${d} · ${e}`,
            `${ruleText.bracket.it}: ${a} − ${b} + ${c} = ${f(a - b + c)}  →  −${opnd(a - b + c)} + ${d} · ${e}`,
            `${ruleText.bracket.en}: ${a} − ${b} + ${c} = ${f(a - b + c)}  →  −${opnd(a - b + c)} + ${d} · ${e}`),
          t(`Oder auflösen: −${a} + ${b} − ${c} + ${d} · ${e} — jedes Vorzeichen dreht sich um.`,
            `Oppure sciogli: −${a} + ${b} − ${c} + ${d} · ${e} — ogni segno si ribalta.`,
            `Or dissolve: −${a} + ${b} − ${c} + ${d} · ${e} — every sign flips.`),
        ],
      };
    }
    if (kind === 4) {
      const q = ri2(rng, 3, 15);
      const inner = e * q;
      const x = inner + b;
      return {
        expr: `(${x} − ${b}) : ${e} − (${c} − ${d})`,
        traps: [
          { value: q - c - d, tag: "distribute-minus" },
          { value: x - b / e - (c - d), tag: "precedence-left-right" },
        ],
        hintKind: "bracket",
        steps: [
          t(`Beide Klammern zuerst: ${x} − ${b} = ${inner} und ${c} − ${d} = ${f(c - d)}  →  ${inner} : ${e} − ${opnd(c - d)}`,
            `Prima entrambe le parentesi: ${x} − ${b} = ${inner} e ${c} − ${d} = ${f(c - d)}  →  ${inner} : ${e} − ${opnd(c - d)}`,
            `Both brackets first: ${x} − ${b} = ${inner} and ${c} − ${d} = ${f(c - d)}  →  ${inner} : ${e} − ${opnd(c - d)}`),
          t(`${ruleText.punkt.de}: ${inner} : ${e} = ${q}  →  ${q} − ${opnd(c - d)}`,
            `${ruleText.punkt.it}: ${inner} : ${e} = ${q}  →  ${q} − ${opnd(c - d)}`,
            `${ruleText.punkt.en}: ${inner} : ${e} = ${q}  →  ${q} − ${opnd(c - d)}`),
        ],
      };
    }
    return {
      expr: `${a} − (${b} − ${c} · ${e})`,
      traps: [{ value: a - b - c * e, tag: "distribute-minus" }],
      hintKind: "minus",
      steps: [
        t(`In der Klammer gilt Punkt vor Strich: ${c} · ${e} = ${c * e}  →  ${a} − (${b} − ${c * e})`,
          `Dentro la parentesi vale Punkt vor Strich: ${c} · ${e} = ${c * e}  →  ${a} − (${b} − ${c * e})`,
          `Inside the bracket, Punkt vor Strich applies: ${c} · ${e} = ${c * e}  →  ${a} − (${b} − ${c * e})`),
        t(`Dann die Klammer: ${b} − ${c * e} = ${f(b - c * e)}  →  ${a} − ${opnd(b - c * e)}`,
          `Poi la parentesi: ${b} − ${c * e} = ${f(b - c * e)}  →  ${a} − ${opnd(b - c * e)}`,
          `Then the bracket: ${b} − ${c * e} = ${f(b - c * e)}  →  ${a} − ${opnd(b - c * e)}`),
      ],
    };
  };

  let built = build();
  let answer = evalTerm(built.expr);
  for (let tries = 0; tries < 100 && (!Number.isInteger(answer) || built.traps.every((tr) => tr.value === answer)); tries++) {
    built = build();
    answer = evalTerm(built.expr);
  }
  const traps = dedupeTraps(built.traps, answer);
  return {
    type: "termBrackets",
    block: BLOCK,
    level,
    params: { expr: built.expr, value: answer, trapValue: traps[0]?.value ?? answer + 1 },
    prompt: t(
      `Berechne den Term. Klammern zuerst:  ${built.expr} = ?`,
      `Calcola il termine. Prima le parentesi (Klammern zuerst):  ${built.expr} = ?`,
      `Calculate the term. Brackets first (Klammern zuerst):  ${built.expr} = ?`,
    ),
    visual: { kind: "term", expr: built.expr },
    answer,
    traps,
    defaultTag: built.hintKind === "minus" ? "distribute-minus" : "sign-bracket",
    hint:
      built.hintKind === "minus"
        ? t(
            "Vor der Klammer steht ein Minus: Es gehört zu jedem Teil in der Klammer und dreht jedes Vorzeichen um. Oder rechne zuerst die Klammer aus.",
            "Davanti alla parentesi c'è un meno: riguarda ogni parte dentro e ribalta ogni segno. Oppure calcola prima la parentesi.",
            "There is a minus in front of the bracket: it applies to every part inside and flips every sign. Or calculate the bracket first.",
          )
        : t(
            "Klammern kommen vor allem anderen — sogar vor Punkt vor Strich. Rechne zuerst aus, was in der Klammer steht.",
            "Le parentesi vengono prima di tutto — anche prima di Punkt vor Strich. Calcola prima ciò che sta dentro la parentesi.",
            "Brackets come before everything — even before Punkt vor Strich. First calculate what is inside the bracket.",
          ),
    solution: [
      ...built.steps,
      t(`Ergebnis: ${built.expr} = ${f(answer)}.`,
        `Risultato: ${built.expr} = ${f(answer)}.`,
        `Result: ${built.expr} = ${f(answer)}.`),
    ],
  };
}

// --------------------------------------------------------------- distributive
function genDistributive(level: Level, rng: Rng): GenExercise {
  const variant = ri2(rng, 0, 2);
  const near = level === 1 ? [19, 21, 29, 31, 39, 41, 49, 51]
    : level === 2 ? [48, 52, 98, 102, 99, 101, 198, 202]
    : [97, 103, 198, 205, 295, 305, 999, 1002];
  const a = ri2(rng, 3, level === 3 ? 19 : 12);
  const b = near[ri2(rng, 0, near.length - 1)];
  const place = b > 500 ? 1000 : b > 60 ? 100 : 10;
  const base = Math.round(b / place) * place;
  const diff = b - base;
  const sign = diff >= 0 ? "+" : "−";
  const decomposition = `${a} · ${f(base)} ${sign} ${a} · ${Math.abs(diff)}`;
  // expr senza punti delle migliaia: evalTerm leggerebbe 1.000 come decimale
  const decompositionExpr = `${a} · ${base} ${sign} ${a} · ${Math.abs(diff)}`;
  const value = a * b;

  if (variant === 2) {
    const x = ri2(rng, 2, level === 1 ? 8 : 47);
    const sum = [10, 20, 50, 100][ri2(rng, 0, level === 1 ? 1 : 3)];
    const y = sum - x;
    if (y > 0 && y !== x) {
      const expr = `${a} · ${x} + ${a} · ${y}`;
      const answer = evalTerm(expr);
      return {
        type: "distributive",
        block: BLOCK,
        level,
        params: { expr, a, x, y, value: answer },
        prompt: t(
          `Rechne clever: Klammere den gemeinsamen Faktor aus.  ${expr} = ?`,
          `Calcola in modo furbo: raccogli il fattore comune (Ausklammern).  ${expr} = ?`,
          `Calculate smartly: factor out the common factor (Ausklammern).  ${expr} = ?`,
        ),
        visual: { kind: "term", expr },
        answer,
        traps: dedupeTraps(
          [
            { value: a * (x + y) + a, tag: "generic" },
            { value: (a + a) * (x + y), tag: "generic" },
            { value: a * x + y, tag: "distribute-minus" },
          ],
          answer,
        ),
        defaultTag: "generic",
        hint: t(
          `In beiden Teilen steht der Faktor ${a}. Das Distributivgesetz rückwärts: ${a} · ${x} + ${a} · ${y} = ${a} · (${x} + ${y}).`,
          `In entrambe le parti c'è il fattore ${a}. La distributività al contrario: ${a} · ${x} + ${a} · ${y} = ${a} · (${x} + ${y}).`,
          `Both parts contain the factor ${a}. The distributive law backwards: ${a} · ${x} + ${a} · ${y} = ${a} · (${x} + ${y}).`,
        ),
        solution: [
          t(`Ausklammern: ${expr} = ${a} · (${x} + ${y})`,
            `Raccogli (Ausklammern): ${expr} = ${a} · (${x} + ${y})`,
            `Factor out (Ausklammern): ${expr} = ${a} · (${x} + ${y})`),
          t(`${x} + ${y} = ${sum}, also ${a} · ${sum} = ${f(answer)}.`,
            `${x} + ${y} = ${sum}, quindi ${a} · ${sum} = ${f(answer)}.`,
            `${x} + ${y} = ${sum}, so ${a} · ${sum} = ${f(answer)}.`),
        ],
      };
    }
  }

  if (variant === 0) {
    const wrongSign = `${a} · ${f(base)} ${diff >= 0 ? "−" : "+"} ${a} · ${Math.abs(diff)}`;
    const partial = `${a} · ${f(base)} ${sign} ${Math.abs(diff)}`;
    const wrongBase = `${a} · ${f(base + (diff >= 0 ? 10 : -10))} ${sign} ${a} · ${Math.abs(diff)}`;
    const options = shuffleArr([decomposition, wrongSign, partial, wrongBase], rng);
    const answer = options.indexOf(decomposition);
    const tagOf = (opt: string): ErrorTag => (opt === partial ? "distribute-minus" : "generic");
    return {
      type: "distributive",
      block: BLOCK,
      level,
      params: { expr: decompositionExpr, a, b, base, diff, value, correctOption: decomposition },
      prompt: t(
        `Welche Zerlegung hilft, ${a} · ${b} clever mit dem Distributivgesetz zu rechnen?`,
        `Quale scomposizione aiuta a calcolare ${a} · ${b} in modo furbo con la distributività (Distributivgesetz)?`,
        `Which decomposition helps you calculate ${a} · ${b} smartly with the distributive law (Distributivgesetz)?`,
      ),
      visual: { kind: "term", expr: `${a} · ${b}` },
      options,
      answer,
      traps: options
        .map((opt, i) => ({ value: i, tag: tagOf(opt) }))
        .filter((tr) => tr.value !== answer),
      defaultTag: "generic",
      hint: t(
        `${b} liegt nahe bei ${f(base)}: ${b} = ${f(base)} ${sign} ${Math.abs(diff)}. Der Faktor ${a} muss zu beiden Teilen gehören.`,
        `${b} è vicino a ${f(base)}: ${b} = ${f(base)} ${sign} ${Math.abs(diff)}. Il fattore ${a} deve appartenere a entrambe le parti.`,
        `${b} is close to ${f(base)}: ${b} = ${f(base)} ${sign} ${Math.abs(diff)}. The factor ${a} must belong to both parts.`,
      ),
      solution: [
        t(`${a} · ${b} = ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) = ${decomposition}`,
          `${a} · ${b} = ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) = ${decomposition}`,
          `${a} · ${b} = ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) = ${decomposition}`),
        t(`${f(a * base)} ${sign} ${a * Math.abs(diff)} = ${f(value)}. Der Faktor ${a} steht vor beiden Teilen — sonst fehlt etwas.`,
          `${f(a * base)} ${sign} ${a * Math.abs(diff)} = ${f(value)}. Il fattore ${a} sta davanti a entrambe le parti — altrimenti manca qualcosa.`,
          `${f(a * base)} ${sign} ${a * Math.abs(diff)} = ${f(value)}. The factor ${a} stands in front of both parts — otherwise something is missing.`),
      ],
    };
  }

  const expr = `${a} · ${b}`;
  return {
    type: "distributive",
    block: BLOCK,
    level,
    params: { expr, a, b, base, diff, value },
    prompt: t(
      `Rechne clever im Kopf mit dem Distributivgesetz:  ${expr} = ?`,
      `Calcola a mente in modo furbo con la distributività (Distributivgesetz):  ${expr} = ?`,
      `Calculate smartly in your head with the distributive law (Distributivgesetz):  ${expr} = ?`,
    ),
    visual: { kind: "term", expr },
    answer: value,
    traps: dedupeTraps(
      [
        { value: a * base + diff, tag: "distribute-minus" },
        { value: a * base - diff, tag: "distribute-minus" },
        { value: a * base + a * Math.abs(diff) * (diff >= 0 ? -1 : 1), tag: "generic" },
      ],
      value,
    ),
    defaultTag: "generic",
    hint: t(
      `Zerlege ${b}: ${b} = ${f(base)} ${sign} ${Math.abs(diff)}. Dann ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) ausmultiplizieren.`,
      `Scomponi ${b}: ${b} = ${f(base)} ${sign} ${Math.abs(diff)}. Poi sviluppa ${a} · (${f(base)} ${sign} ${Math.abs(diff)}).`,
      `Split ${b}: ${b} = ${f(base)} ${sign} ${Math.abs(diff)}. Then expand ${a} · (${f(base)} ${sign} ${Math.abs(diff)}).`,
    ),
    solution: [
      t(`${expr} = ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) = ${decomposition}`,
        `${expr} = ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) = ${decomposition}`,
        `${expr} = ${a} · (${f(base)} ${sign} ${Math.abs(diff)}) = ${decomposition}`),
      t(`${f(a * base)} ${sign} ${a * Math.abs(diff)} = ${f(value)}.`,
        `${f(a * base)} ${sign} ${a * Math.abs(diff)} = ${f(value)}.`,
        `${f(a * base)} ${sign} ${a * Math.abs(diff)} = ${f(value)}.`),
    ],
  };
}

// ------------------------------------------------------------------- estimate
const roundToPlace = (n: number, place: number) => Math.round(n / place) * place;

function genEstimate(level: Level, rng: Rng): GenExercise {
  const variant = ri2(rng, 0, 1);
  const kind = ri2(rng, 0, level === 1 ? 0 : 2);

  let origExpr = "", expr = "", exact = 0, estimate = 0;
  let roundInfo = { de: "", it: "", en: "" };
  for (let tries = 0; tries < 100; tries++) {
    if (kind === 0) {
      const a = ri2(rng, 12, level === 1 ? 89 : 98);
      const b = ri2(rng, 12, 89);
      const ra = roundToPlace(a, 10), rb = roundToPlace(b, 10);
      if (ra === a || rb === b) continue;
      origExpr = `${a} · ${b}`; expr = `${ra} · ${rb}`;
      exact = a * b; estimate = ra * rb;
      roundInfo = {
        de: `${a} ≈ ${ra} und ${b} ≈ ${rb} (auf Zehner gerundet)`,
        it: `${a} ≈ ${ra} e ${b} ≈ ${rb} (arrotondati alle decine)`,
        en: `${a} ≈ ${ra} and ${b} ≈ ${rb} (rounded to tens)`,
      };
    } else if (kind === 1) {
      const divisor = ri2(rng, 18, 89);
      const q = ri2(rng, 12, 60);
      const dividend = divisor * q + ri2(rng, -9, 9);
      const rd = roundToPlace(dividend, 100), rv = roundToPlace(divisor, 10);
      if (rd === dividend || rv === divisor || rd % rv !== 0) continue;
      origExpr = `${dividend} : ${divisor}`; expr = `${rd} : ${rv}`;
      exact = dividend / divisor; estimate = rd / rv;
      roundInfo = {
        de: `${f(dividend)} ≈ ${f(rd)} und ${divisor} ≈ ${rv}`,
        it: `${f(dividend)} ≈ ${f(rd)} e ${divisor} ≈ ${rv}`,
        en: `${f(dividend)} ≈ ${f(rd)} and ${divisor} ≈ ${rv}`,
      };
    } else if (level === 2) {
      const a = ri2(rng, 120, 980), b = ri2(rng, 120, 980), c = ri2(rng, 120, 980);
      const ra = roundToPlace(a, 100), rb = roundToPlace(b, 100), rc = roundToPlace(c, 100);
      if (ra === a && rb === b && rc === c) continue;
      origExpr = `${a} + ${b} + ${c}`; expr = `${ra} + ${rb} + ${rc}`;
      exact = a + b + c; estimate = ra + rb + rc;
      roundInfo = {
        de: `${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc} (auf Hunderter gerundet)`,
        it: `${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc} (arrotondati alle centinaia)`,
        en: `${a} ≈ ${ra}, ${b} ≈ ${rb}, ${c} ≈ ${rc} (rounded to hundreds)`,
      };
    } else {
      const a = ri2(rng, 120, 980), b = ri2(rng, 12, 89);
      const ra = roundToPlace(a, 100), rb = roundToPlace(b, 10);
      if (ra === a || rb === b) continue;
      origExpr = `${a} · ${b}`; expr = `${ra} · ${rb}`;
      exact = a * b; estimate = ra * rb;
      roundInfo = {
        de: `${a} ≈ ${ra} (Hunderter) und ${b} ≈ ${rb} (Zehner)`,
        it: `${a} ≈ ${ra} (centinaia) e ${b} ≈ ${rb} (decine)`,
        en: `${a} ≈ ${ra} (hundreds) and ${b} ≈ ${rb} (tens)`,
      };
    }
    // Stima sensata: diversa dal valore esatto ma non troppo lontana
    // (es. 15 · 15 -> 20 · 20 = 400 sarebbe una stima pessima).
    if (estimate > 0 && Math.abs(estimate - exact) > 0 &&
        Math.abs(estimate - exact) <= 0.3 * Math.abs(exact)) break;
  }

  const solution = [
    t(`Überschlag: ${roundInfo.de}.`, `Stima (Überschlag): ${roundInfo.it}.`, `Estimate (Überschlag): ${roundInfo.en}.`),
    t(`${expr} = ${f(estimate)}. Das genaue Ergebnis ${origExpr} = ${f(Math.round(exact * 100) / 100)} liegt in der Nähe — die Kontrolle passt.`,
      `${expr} = ${f(estimate)}. Il risultato esatto ${origExpr} = ${f(Math.round(exact * 100) / 100)} è vicino: il controllo torna.`,
      `${expr} = ${f(estimate)}. The exact result ${origExpr} = ${f(Math.round(exact * 100) / 100)} is close by — the check works.`),
  ];
  const hint = t(
    "Runde zuerst auf glatte Zahlen (Zehner oder Hunderter) und rechne dann mit den glatten Zahlen. Ein Überschlag ist absichtlich nicht genau.",
    "Prima arrotonda a numeri tondi (decine o centinaia), poi calcola con i numeri tondi. Una stima (Überschlag) non è precisa di proposito.",
    "First round to smooth numbers (tens or hundreds), then calculate with the smooth numbers. An estimate (Überschlag) is deliberately not exact.",
  );

  if (variant === 1) {
    // Distrattori sempre più lontani dal valore esatto della stima giusta.
    const distractors = [estimate / 2, estimate * 2, estimate * 1.5, estimate / 3, estimate * 3]
      .map((v) => Math.round(v / 10) * 10)
      .filter((v) => v > 0 && v !== estimate &&
        Math.abs(v - exact) > Math.abs(estimate - exact) + 0.05 * Math.abs(exact));
    const values = shuffleArr([estimate, ...new Set(distractors)].slice(0, 4), rng);
    const options = values.map((v) => f(v));
    const answer = values.indexOf(estimate);
    return {
      type: "estimate",
      block: BLOCK,
      level,
      params: { expr, origExpr, exact: Math.round(exact * 100) / 100, value: estimate },
      prompt: t(
        `Welcher Überschlag passt am besten zu ${origExpr}? Schätze zuerst, rechne nicht genau.`,
        `Quale stima (Überschlag) si adatta meglio a ${origExpr}? Prima stima, non calcolare esattamente.`,
        `Which estimate (Überschlag) fits ${origExpr} best? Estimate first, don't calculate exactly.`,
      ),
      visual: { kind: "term", expr: origExpr },
      options,
      answer,
      traps: values
        .map((_, i) => ({ value: i, tag: "generic" as ErrorTag }))
        .filter((tr) => tr.value !== answer),
      defaultTag: "generic",
      hint,
      solution,
    };
  }

  return {
    type: "estimate",
    block: BLOCK,
    level,
    params: { expr, origExpr, exact: Math.round(exact * 100) / 100, value: estimate },
    prompt: t(
      `Mache einen Überschlag zu ${origExpr}: ${roundInfo.de}. Rechne mit den glatten Zahlen — wie groß ist deine Schätzung?`,
      `Fai una stima (Überschlag) di ${origExpr}: ${roundInfo.it}. Calcola con i numeri tondi: quanto vale la tua stima?`,
      `Make an estimate (Überschlag) of ${origExpr}: ${roundInfo.en}. Calculate with the smooth numbers — how big is your estimate?`,
    ),
    visual: { kind: "term", expr: origExpr },
    answer: estimate,
    traps: dedupeTraps(
      [
        { value: Math.round(exact), tag: "generic" },
        { value: estimate / 10, tag: "generic" },
        { value: estimate * 10, tag: "generic" },
      ],
      estimate,
    ),
    defaultTag: "generic",
    hint: t(
      `${hint.de} Hier: ${roundInfo.de}.`,
      `${hint.it} Qui: ${roundInfo.it}.`,
      `${hint.en} Here: ${roundInfo.en}.`,
    ),
    solution,
  };
}

// ------------------------------------------------------------------- backward
function genBackward(level: Level, rng: Rng): GenExercise {
  const variant = ri2(rng, 0, level === 1 ? 1 : 2);
  const x = ri2(rng, 3, level === 1 ? 30 : 90);

  if (variant === 0) {
    const a = ri2(rng, 2, level === 1 ? 6 : 12);
    const b = ri2(rng, 2, 40);
    const form = ri2(rng, 0, level === 1 ? 1 : 2);
    let expr = "", result = 0, trap = 0;
    let steps: ReturnType<typeof t>[] = [];
    if (form === 0) {
      result = x * a + b;
      expr = `(${result} − ${b}) : ${a}`;
      trap = result * a + b;
      steps = [
        t(`Rückwärts: Die letzte Rechnung war + ${b}, also zuerst − ${b}: ${result} − ${b} = ${result - b}.`,
          `Al contrario (Rückwärtsarbeiten): l'ultima operazione era + ${b}, quindi prima − ${b}: ${result} − ${b} = ${result - b}.`,
          `Backwards (Rückwärtsarbeiten): the last step was + ${b}, so first − ${b}: ${result} − ${b} = ${result - b}.`),
        t(`Davor war · ${a}, also jetzt : ${a}: ${result - b} : ${a} = ${x}.`,
          `Prima c'era · ${a}, quindi ora : ${a}: ${result - b} : ${a} = ${x}.`,
          `Before that was · ${a}, so now : ${a}: ${result - b} : ${a} = ${x}.`),
      ];
    } else if (form === 1) {
      result = (x + b) * a;
      expr = `${result} : ${a} − ${b}`;
      trap = result / a + b;
      steps = [
        t(`Rückwärts: Die letzte Rechnung war · ${a}, also zuerst : ${a}: ${result} : ${a} = ${result / a}.`,
          `Al contrario (Rückwärtsarbeiten): l'ultima operazione era · ${a}, quindi prima : ${a}: ${result} : ${a} = ${result / a}.`,
          `Backwards (Rückwärtsarbeiten): the last step was · ${a}, so first : ${a}: ${result} : ${a} = ${result / a}.`),
        t(`Davor war + ${b}, also jetzt − ${b}: ${result / a} − ${b} = ${x}.`,
          `Prima c'era + ${b}, quindi ora − ${b}: ${result / a} − ${b} = ${x}.`,
          `Before that was + ${b}, so now − ${b}: ${result / a} − ${b} = ${x}.`),
      ];
    } else {
      result = x * a - b;
      expr = `(${result} + ${b}) : ${a}`;
      trap = result * a - b;
      steps = [
        t(`Rückwärts: Die letzte Rechnung war − ${b}, also zuerst + ${b}: ${result} + ${b} = ${result + b}.`,
          `Al contrario (Rückwärtsarbeiten): l'ultima operazione era − ${b}, quindi prima + ${b}: ${result} + ${b} = ${result + b}.`,
          `Backwards (Rückwärtsarbeiten): the last step was − ${b}, so first + ${b}: ${result} + ${b} = ${result + b}.`),
        t(`Davor war · ${a}, also jetzt : ${a}: ${result + b} : ${a} = ${x}.`,
          `Prima c'era · ${a}, quindi ora : ${a}: ${result + b} : ${a} = ${x}.`,
          `Before that was · ${a}, so now : ${a}: ${result + b} : ${a} = ${x}.`),
      ];
    }
    const forwardDe = form === 0
      ? `multipliziere sie mit ${a} und addiere dann ${b}`
      : form === 1 ? `addiere ${b} und multipliziere das Ergebnis mit ${a}`
      : `multipliziere sie mit ${a} und subtrahiere dann ${b}`;
    const forwardIt = form === 0
      ? `la moltiplico per ${a} e poi aggiungo ${b}`
      : form === 1 ? `aggiungo ${b} e moltiplico il risultato per ${a}`
      : `la moltiplico per ${a} e poi sottraggo ${b}`;
    const forwardEn = form === 0
      ? `multiply it by ${a} and then add ${b}`
      : form === 1 ? `add ${b} and multiply the result by ${a}`
      : `multiply it by ${a} and then subtract ${b}`;
    return {
      type: "backward",
      block: BLOCK,
      level,
      params: { expr, x, a, b, result, value: x },
      prompt: t(
        `Ich denke mir eine Zahl, ${forwardDe}. Ich erhalte ${f(result)}. Welche Zahl habe ich mir gedacht? Arbeite rückwärts.`,
        `Penso un numero, ${forwardIt}. Ottengo ${f(result)}. Che numero ho pensato? Lavora al contrario (Rückwärtsarbeiten).`,
        `I'm thinking of a number, ${forwardEn}. I get ${f(result)}. Which number am I thinking of? Work backwards (Rückwärtsarbeiten).`,
      ),
      answer: x,
      traps: dedupeTraps([{ value: trap, tag: "generic" }], x),
      defaultTag: "generic",
      hint: t(
        `Starte beim Ergebnis ${f(result)} und mache jede Rechnung rückgängig — in umgekehrter Reihenfolge: Aus + wird −, aus · wird :.`,
        `Parti dal risultato ${f(result)} e annulla ogni operazione in ordine inverso: + diventa −, · diventa :.`,
        `Start at the result ${f(result)} and undo each step in reverse order: + becomes −, · becomes :.`,
      ),
      solution: [
        ...steps,
        t(`Probe vorwärts: Mit ${x} kommt wirklich ${f(result)} heraus.`,
          `Prova in avanti (Probe): con ${x} viene davvero ${f(result)}.`,
          `Check forwards (Probe): with ${x} you really get ${f(result)}.`),
      ],
      sach: true,
    };
  }

  if (variant === 1) {
    const a = ri2(rng, 2, level === 1 ? 9 : 15);
    const b = ri2(rng, 2, level === 1 ? 12 : 25);
    const rest = ri2(rng, 3, 60);
    if (rng() < 0.5) {
      const start = a * b + rest;
      const expr = `${a} · ${b} + ${rest}`;
      return {
        type: "backward",
        block: BLOCK,
        level,
        params: { expr, a, b, rest, value: start },
        prompt: t(
          `Lena kauft ${a} Hefte zu je ${b} €. Danach hat sie noch ${rest} € übrig. Wie viel Geld hatte sie am Anfang?`,
          `Lena compra ${a} quaderni a ${b} € l'uno. Dopo le restano ${rest} €. Quanti soldi aveva all'inizio?`,
          `Lena buys ${a} notebooks at ${b} € each. Afterwards she has ${rest} € left. How much money did she have at the start?`,
        ),
        answer: start,
        unit: "€",
        traps: dedupeTraps(
          [
            { value: a * b - rest, tag: "generic" },
            { value: a + b + rest, tag: "generic" },
          ],
          start,
        ),
        defaultTag: "generic",
        hint: t(
          "Rückwärts denken: Am Anfang war das Geld für die Hefte plus der Rest noch da. Rechne erst, was die Hefte kosten.",
          "Pensa al contrario: all'inizio c'erano i soldi per i quaderni più il resto. Prima calcola quanto costano i quaderni.",
          "Think backwards: at the start, the money for the notebooks plus the rest was still there. First work out what the notebooks cost.",
        ),
        solution: [
          t(`Die Hefte kosten ${a} · ${b} € = ${f(a * b)} €.`,
            `I quaderni costano ${a} · ${b} € = ${f(a * b)} €.`,
            `The notebooks cost ${a} · ${b} € = ${f(a * b)} €.`),
          t(`Am Anfang: ${f(a * b)} € + ${rest} € = ${f(start)} €. Probe: ${f(start)} − ${f(a * b)} = ${rest}.`,
            `All'inizio: ${f(a * b)} € + ${rest} € = ${f(start)} €. Prova: ${f(start)} − ${f(a * b)} = ${rest}.`,
            `At the start: ${f(a * b)} € + ${rest} € = ${f(start)} €. Check: ${f(start)} − ${f(a * b)} = ${rest}.`),
        ],
        sach: true,
      };
    }
    const out = ri2(rng, 3, 25), into = ri2(rng, 3, 25), now = ri2(rng, 10, 60);
    const start = now + out - into;
    const expr = `${now} + ${out} − ${into}`;
    return {
      type: "backward",
      block: BLOCK,
      level,
      params: { expr, out, into, now, value: start },
      prompt: t(
        `In einem Bus steigen an einer Haltestelle ${out} Personen aus und ${into} Personen ein. Jetzt sind ${now} Personen im Bus. Wie viele waren es vor der Haltestelle?`,
        `In un autobus a una fermata scendono ${out} persone e ne salgono ${into}. Ora sul bus ci sono ${now} persone. Quante erano prima della fermata?`,
        `At a bus stop, ${out} people get off and ${into} people get on. Now there are ${now} people on the bus. How many were there before the stop?`,
      ),
      answer: start,
      traps: dedupeTraps(
        [
          { value: now - out + into, tag: "generic" },
          { value: now + out + into, tag: "generic" },
        ],
        start,
      ),
      defaultTag: "generic",
      hint: t(
        "Arbeite rückwärts: Wer ausgestiegen ist, war vorher da (also dazu zählen), wer eingestiegen ist, war vorher nicht da (also abziehen).",
        "Lavora al contrario: chi è sceso prima c'era (quindi aggiungi), chi è salito prima non c'era (quindi sottrai).",
        "Work backwards: people who got off were there before (so add them), people who got on were not (so subtract them).",
      ),
      solution: [
        t(`Rückwärts: ${now} + ${out} − ${into} = ${start}.`,
          `Al contrario: ${now} + ${out} − ${into} = ${start}.`,
          `Backwards: ${now} + ${out} − ${into} = ${start}.`),
        t(`Probe vorwärts: ${start} − ${out} + ${into} = ${now}. Stimmt.`,
          `Prova in avanti: ${start} − ${out} + ${into} = ${now}. Torna.`,
          `Check forwards: ${start} − ${out} + ${into} = ${now}. Correct.`),
      ],
      sach: true,
    };
  }

  const a = ri2(rng, 2, 9);
  const extra = ri2(rng, 2, 30);
  const total = a * x + extra;
  const expr = `(${total} − ${extra}) : ${a}`;
  return {
    type: "backward",
    block: BLOCK,
    level,
    params: { expr, a, extra, total, value: x },
    prompt: t(
      `${a} gleich schwere Kisten stehen mit ${extra} kg Verpackung auf einer Waage. Zusammen sind es ${f(total)} kg. Wie schwer ist eine Kiste? Arbeite rückwärts und mache zuerst einen Überschlag.`,
      `${a} casse dello stesso peso stanno su una bilancia con ${extra} kg di imballaggio. In totale sono ${f(total)} kg. Quanto pesa una cassa? Lavora al contrario e prima fai una stima.`,
      `${a} crates of equal weight stand on scales with ${extra} kg of packaging. Together they are ${f(total)} kg. How heavy is one crate? Work backwards and estimate first.`,
    ),
    answer: x,
    unit: "kg",
    traps: dedupeTraps(
      [
        { value: total / a, tag: "generic" },
        { value: (total + extra) / a, tag: "generic" },
        { value: total - extra, tag: "generic" },
      ],
      x,
    ),
    defaultTag: "generic",
    hint: t(
      `Überschlag: ${f(total)} : ${a} ist ungefähr ${Math.round(total / a)} — die Antwort muss etwas kleiner sein, weil die Verpackung weg muss. Rückwärts: erst − ${extra}, dann : ${a}.`,
      `Stima: ${f(total)} : ${a} è circa ${Math.round(total / a)} — la risposta deve essere un po' più piccola, perché l'imballaggio va tolto. Al contrario: prima − ${extra}, poi : ${a}.`,
      `Estimate: ${f(total)} : ${a} is about ${Math.round(total / a)} — the answer must be a bit smaller, because the packaging has to go. Backwards: first − ${extra}, then : ${a}.`,
    ),
    solution: [
      t(`Rückwärts Schritt 1: Verpackung weg: ${f(total)} − ${extra} = ${f(total - extra)} kg für alle Kisten.`,
        `Al contrario, passo 1: via l'imballaggio: ${f(total)} − ${extra} = ${f(total - extra)} kg per tutte le casse.`,
        `Backwards step 1: remove the packaging: ${f(total)} − ${extra} = ${f(total - extra)} kg for all crates.`),
      t(`Schritt 2: ${f(total - extra)} : ${a} = ${x} kg pro Kiste.`,
        `Passo 2: ${f(total - extra)} : ${a} = ${x} kg per cassa.`,
        `Step 2: ${f(total - extra)} : ${a} = ${x} kg per crate.`),
      t(`Probe: ${a} · ${x} + ${extra} = ${f(total)}. Stimmt — und der Überschlag lag in der Nähe.`,
        `Prova: ${a} · ${x} + ${extra} = ${f(total)}. Torna — e la stima era vicina.`,
        `Check: ${a} · ${x} + ${extra} = ${f(total)}. Correct — and the estimate was close.`),
    ],
    sach: true,
  };
}

export const defs532: ExerciseDef[] = [
  {
    type: "precedence",
    block: BLOCK,
    name: t("Punkt vor Strich", "Punkt vor Strich (precedenze)", "Punkt vor Strich (order of operations)"),
    generate: genPrecedence,
  },
  {
    type: "termBrackets",
    block: BLOCK,
    name: t("Klammern und Minus", "Parentesi e segno meno", "Brackets and minus signs"),
    generate: genTermBrackets,
  },
  {
    type: "distributive",
    block: BLOCK,
    name: t("Distributivgesetz", "Distributività (Distributivgesetz)", "Distributive law"),
    generate: genDistributive,
  },
  {
    type: "estimate",
    block: BLOCK,
    name: t("Überschlagsrechnung", "Stima (Überschlagsrechnung)", "Estimating (Überschlagsrechnung)"),
    generate: genEstimate,
  },
  {
    type: "backward",
    block: BLOCK,
    name: t("Rückwärtsarbeiten", "Lavorare al contrario (Rückwärtsarbeiten)", "Working backwards (Rückwärtsarbeiten)"),
    generate: genBackward,
  },
];
