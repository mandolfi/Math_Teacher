// Generatori blocco 5.1.2 — Addition und Subtraktion ganzer Zahlen.
// Ogni esercizio porta params per la verifica indipendente nei test,
// trappole diagnostiche (errori PRD) e soluzione passo passo in DE/IT/EN.
import { formatDE, ri2, type ErrorTag, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, GenExercise } from "../exercise-types.ts";

/** Numero con meno tipografico: -1234 -> "−1.234" */
const fmt = (n: number) => (n < 0 ? `−${formatDE(-n)}` : formatDE(n));
/** Negativo tra parentesi: -5 -> "(−5)", 5 -> "5" */
const par = (n: number) => (n < 0 ? `(−${formatDE(-n)})` : formatDE(n));
const opSym = (op: string) => (op === "-" ? "−" : "+");

type Trap = { value: number; tag: ErrorTag };
function cleanTraps(answer: number, traps: Trap[]): Trap[] {
  const seen = new Set<number>();
  return traps.filter((tr) => {
    if (!Number.isFinite(tr.value) || tr.value === answer || seen.has(tr.value)) return false;
    seen.add(tr.value);
    return true;
  });
}

/** Espressione come scritta: 7 − (−4) + 3 */
function exprOf(terms: number[], ops: string): string {
  let s = fmt(terms[0]);
  for (let i = 1; i < terms.length; i++) s += ` ${opSym(ops[i - 1])} ${par(terms[i])}`;
  return s;
}
/** Contributi con segno: [7, +4, +3] per 7 − (−4) + 3 */
function contributions(terms: number[], ops: string): number[] {
  return terms.map((term, i) => (i === 0 || ops[i - 1] === "+" ? term : -term));
}
/** Somma semplificata: 7 + 4 + 3 / −3 − 5 */
function sumExpr(contribs: number[]): string {
  let s = fmt(contribs[0]);
  for (let i = 1; i < contribs.length; i++) {
    const c = contribs[i];
    s += c >= 0 ? ` + ${formatDE(c)}` : ` − ${formatDE(-c)}`;
  }
  return s;
}

// ---------------------------------------------------------------- addSubSign
function genAddSubSign(level: 1 | 2 | 3, rng: Rng): GenExercise {
  let terms: number[];
  let ops: string;
  if (level === 1) {
    const a = rng() < 0.35 ? -ri2(rng, 2, 15) : ri2(rng, 2, 20);
    terms = [a, -ri2(rng, 2, 15)];
    ops = rng() < 0.5 ? "+" : "-";
  } else if (level === 2) {
    const a = rng() < 0.45 ? -ri2(rng, 12, 95) : ri2(rng, 12, 95);
    terms = [a, -ri2(rng, 8, 80)];
    ops = rng() < 0.5 ? "+" : "-";
  } else if (rng() < 0.7) {
    const a = rng() < 0.4 ? -ri2(rng, 20, 180) : ri2(rng, 20, 180);
    const c = rng() < 0.6 ? -ri2(rng, 10, 90) : ri2(rng, 10, 90);
    terms = [a, -ri2(rng, 15, 120), c];
    ops = (rng() < 0.5 ? "+" : "-") + (rng() < 0.5 ? "+" : "-");
  } else {
    const a = rng() < 0.4 ? -ri2(rng, 150, 450) : ri2(rng, 150, 450);
    terms = [a, -ri2(rng, 120, 400)];
    ops = rng() < 0.5 ? "+" : "-";
  }
  const contribs = contributions(terms, ops);
  const answer = contribs.reduce((s, c) => s + c, 0);
  const expr = exprOf(terms, ops);
  const hasDoubleMinus = terms.some((term, i) => i > 0 && ops[i - 1] === "-" && term < 0);
  const hasAddNegative = terms.some((term, i) => i > 0 && ops[i - 1] === "+" && term < 0);

  // Errore PRD: −(−b) trattato come −b. Errore gemello: +(−b) trattato come +b.
  const wrongDouble = terms.reduce((s, term, i) => {
    if (i === 0) return s + term;
    if (ops[i - 1] === "-" && term < 0) return s + term; // sbaglia: sottrae b
    return s + contribs[i];
  }, 0);
  const wrongAddNeg = terms.reduce((s, term, i) => {
    if (i === 0) return s + term;
    if (ops[i - 1] === "+" && term < 0) return s + Math.abs(term); // sbaglia: aggiunge b
    return s + contribs[i];
  }, 0);

  return {
    type: "addSubSign", block: "5.1.2", level,
    params: { terms, ops },
    prompt: t(`Berechne: ${expr} = ?`, `Calcola: ${expr} = ?`, `Calculate: ${expr} = ?`),
    answer,
    traps: cleanTraps(answer, [
      ...(hasDoubleMinus ? [{ value: wrongDouble, tag: "sign-subtract-negative" as ErrorTag }] : []),
      ...(hasAddNegative ? [{ value: wrongAddNeg, tag: "generic" as ErrorTag }] : []),
      ...(answer < 0 ? [{ value: -answer, tag: "negative-order" as ErrorTag }] : []),
      { value: -answer, tag: "generic" as ErrorTag },
    ]),
    defaultTag: hasDoubleMinus ? "sign-subtract-negative" : "generic",
    hint: hasDoubleMinus
      ? t(
          "Minus minus wird plus: Schulden wegnehmen macht dich reicher. Aus − (−b) wird + b.",
          "Meno meno fa più: togliere un debito ti rende più ricco. Da − (−b) diventa + b.",
          "Minus minus makes plus: removing a debt makes you richer. − (−b) becomes + b."
        )
      : t(
          "Eine negative Zahl addieren heißt: Schulden kommen dazu, es geht nach links. Aus + (−b) wird − b.",
          "Addizionare un numero negativo significa: arrivano debiti, si va a sinistra. Da + (−b) diventa − b.",
          "Adding a negative number means: debts arrive, you move left. + (−b) becomes − b."
        ),
    solution: [
      t(
        `Vorzeichen vereinfachen: ${expr} = ${sumExpr(contribs)}`,
        `Semplifica i segni: ${expr} = ${sumExpr(contribs)}`,
        `Simplify the signs: ${expr} = ${sumExpr(contribs)}`
      ),
      t(
        `Von links nach rechts: ${sumExpr(contribs)} = ${fmt(answer)}`,
        `Da sinistra a destra: ${sumExpr(contribs)} = ${fmt(answer)}`,
        `Left to right: ${sumExpr(contribs)} = ${fmt(answer)}`
      ),
    ],
  };
}

// --------------------------------------------------------------- bracketSign
function genBracketSign(level: 1 | 2 | 3, rng: Rng): GenExercise {
  let a: number, b: number, c: number;
  if (level === 1) {
    a = ri2(rng, 15, 60); b = ri2(rng, 5, 40); c = ri2(rng, 3, 35);
  } else if (level === 2) {
    a = rng() < 0.3 ? -ri2(rng, 10, 60) : ri2(rng, 30, 120);
    b = ri2(rng, 10, 80); c = ri2(rng, 10, 80);
  } else {
    a = rng() < 0.35 ? -ri2(rng, 20, 90) : ri2(rng, 20, 150);
    b = -ri2(rng, 10, 70);
    c = rng() < 0.4 ? -ri2(rng, 10, 60) : ri2(rng, 10, 80);
  }
  if (b === c) c += 3;
  const outer = rng() < 0.75 ? "-" : "+";
  const inner = rng() < 0.5 ? "+" : "-";
  const innerVal = inner === "+" ? b + c : b - c;
  const answer = outer === "+" ? a + innerVal : a - innerVal;
  const expr = `${par(a)} ${opSym(outer)} (${fmt(b)} ${opSym(inner)} ${par(c)})`;

  // Klammer aufgelöst: Beiträge von b und c mit umgedrehten Vorzeichen bei Minus davor.
  const sOuter = outer === "+" ? 1 : -1;
  const sInner = inner === "+" ? 1 : -1;
  const contribs = [a, sOuter * b, sOuter * sInner * c];
  const partial = contribs[0] + contribs[1];

  // Fehler: Minus nur auf den ersten Teil verteilt / Klammer ignoriert.
  const naive = (outer === "+" ? a + b : a - b) + (inner === "+" ? c : -c);
  const ignoreOuter = a + innerVal;
  const flipAll = a - b + (inner === "+" ? -c : c);

  return {
    type: "bracketSign", block: "5.1.2", level,
    params: { a, b, c, outer, inner },
    prompt: t(`Berechne: ${expr} = ?`, `Calcola: ${expr} = ?`, `Calculate: ${expr} = ?`),
    answer,
    traps: cleanTraps(answer, [
      { value: naive, tag: "sign-bracket" },
      { value: ignoreOuter, tag: "sign-bracket" },
      { value: flipAll, tag: "sign-bracket" },
      { value: -answer, tag: "generic" },
    ]),
    defaultTag: "sign-bracket",
    hint: outer === "-"
      ? t(
          "Vor der Klammer steht ein Minus: Jedes Vorzeichen in der Klammer dreht sich um. Kein Zeichen darf verloren gehen.",
          "Davanti alla parentesi c'è un meno: ogni segno dentro si ribalta. Nessun segno deve perdersi.",
          "There is a minus in front of the bracket: every sign inside flips. No sign may get lost."
        )
      : t(
          "Vor der Klammer steht ein Plus: Die Vorzeichen in der Klammer bleiben, wie sie sind. Du darfst die Klammer einfach weglassen.",
          "Davanti alla parentesi c'è un più: i segni dentro restano come sono. Puoi semplicemente togliere la parentesi.",
          "There is a plus in front of the bracket: the signs inside stay as they are. You may simply drop the bracket."
        ),
    solution: [
      t(
        `Klammer auflösen: ${expr} = ${sumExpr(contribs)}`,
        `Sciogli la parentesi: ${expr} = ${sumExpr(contribs)}`,
        `Remove the bracket: ${expr} = ${sumExpr(contribs)}`
      ),
      t(
        `Von links nach rechts: ${fmt(contribs[0])} ${contribs[1] >= 0 ? "+" : "−"} ${formatDE(Math.abs(contribs[1]))} = ${fmt(partial)}, dann ${fmt(partial)} ${contribs[2] >= 0 ? "+" : "−"} ${formatDE(Math.abs(contribs[2]))} = ${fmt(answer)}`,
        `Da sinistra a destra: ${fmt(contribs[0])} ${contribs[1] >= 0 ? "+" : "−"} ${formatDE(Math.abs(contribs[1]))} = ${fmt(partial)}, poi ${fmt(partial)} ${contribs[2] >= 0 ? "+" : "−"} ${formatDE(Math.abs(contribs[2]))} = ${fmt(answer)}`,
        `Left to right: ${fmt(contribs[0])} ${contribs[1] >= 0 ? "+" : "−"} ${formatDE(Math.abs(contribs[1]))} = ${fmt(partial)}, then ${fmt(partial)} ${contribs[2] >= 0 ? "+" : "−"} ${formatDE(Math.abs(contribs[2]))} = ${fmt(answer)}`
      ),
      t(
        `Probe über die Klammer: ${fmt(b)} ${opSym(inner)} ${par(c)} = ${fmt(innerVal)}, also ${par(a)} ${opSym(outer)} ${par(innerVal)} = ${fmt(answer)}`,
        `Prova con la parentesi: ${fmt(b)} ${opSym(inner)} ${par(c)} = ${fmt(innerVal)}, quindi ${par(a)} ${opSym(outer)} ${par(innerVal)} = ${fmt(answer)}`,
        `Check via the bracket: ${fmt(b)} ${opSym(inner)} ${par(c)} = ${fmt(innerVal)}, so ${par(a)} ${opSym(outer)} ${par(innerVal)} = ${fmt(answer)}`
      ),
    ],
  };
}

// ------------------------------------------------------------ equationAddSub
const FORMS = ["a+x=b", "x-a=b", "a-x=b"] as const;
function genEquationAddSub(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const form = FORMS[ri2(rng, 0, 2)];
  let a: number, x: number;
  if (level === 1) {
    a = ri2(rng, 8, 30);
    x = form === "a-x=b" ? ri2(rng, 2, a - 1) : ri2(rng, 2, 30);
  } else if (level === 2) {
    a = rng() < 0.4 ? -ri2(rng, 5, 80) : ri2(rng, 5, 80);
    x = rng() < 0.4 ? -ri2(rng, 3, 80) : ri2(rng, 3, 80);
  } else {
    a = rng() < 0.45 ? -ri2(rng, 25, 260) : ri2(rng, 25, 260);
    x = rng() < 0.45 ? -ri2(rng, 15, 260) : ri2(rng, 15, 260);
  }
  let b = form === "a+x=b" ? a + x : form === "x-a=b" ? x - a : a - x;
  if (b === 0) { x += 7; b = form === "a+x=b" ? a + x : form === "x-a=b" ? x - a : a - x; }

  const equation =
    form === "a+x=b" ? `${par(a)} + x = ${fmt(b)}`
    : form === "x-a=b" ? `x − ${par(a)} = ${fmt(b)}`
    : `${par(a)} − x = ${fmt(b)}`;
  const probe =
    form === "a+x=b" ? `${par(a)} + ${par(x)} = ${fmt(b)}`
    : form === "x-a=b" ? `${par(x)} − ${par(a)} = ${fmt(b)}`
    : `${par(a)} − ${par(x)} = ${fmt(b)}`;
  const inverse =
    form === "a+x=b" ? `x = ${fmt(b)} − ${par(a)} = ${fmt(x)}`
    : form === "x-a=b" ? `x = ${fmt(b)} + ${par(a)} = ${fmt(x)}`
    : `x = ${par(a)} − ${par(b)} = ${fmt(x)}`;

  const traps: Trap[] =
    form === "a+x=b"
      ? [{ value: b + a, tag: "equation-inverse" }, { value: a - b, tag: "equation-inverse" }]
      : form === "x-a=b"
        ? [{ value: b - a, tag: "equation-inverse" }, { value: a - b, tag: "equation-inverse" }]
        : // PRD-Fehler: a − x = b wie x = a + b gelöst
          [{ value: a + b, tag: "equation-inverse" }, { value: b - a, tag: "equation-inverse" }];

  const hint =
    form === "a+x=b"
      ? t("Denk rückwärts: x ist das, was zu a dazukommt. Also x = b − a.",
          "Pensa al contrario: x è ciò che si aggiunge ad a. Quindi x = b − a.",
          "Think backwards: x is what is added to a. So x = b − a.")
      : form === "x-a=b"
        ? t("Denk rückwärts: Von x wurde a weggenommen. Um x zu bekommen, addierst du a wieder: x = b + a.",
            "Pensa al contrario: da x è stato tolto a. Per riavere x, aggiungi di nuovo a: x = b + a.",
            "Think backwards: a was taken away from x. To get x back, add a again: x = b + a.")
        : t("Vorsicht, der Klassiker: x ist das, was von a weggenommen wurde — also x = a − b, nicht a + b.",
            "Attenzione, è il classico: x è ciò che è stato tolto da a — quindi x = a − b, non a + b.",
            "Careful, this is the classic: x is what was taken away from a — so x = a − b, not a + b.");

  return {
    type: "equationAddSub", block: "5.1.2", level,
    params: { form, a, b },
    prompt: t(
      `Löse die Gleichung: ${equation}. Wie groß ist x?`,
      `Risolvi la Gleichung (equazione): ${equation}. Quanto vale x?`,
      `Solve the Gleichung (equation): ${equation}. What is x?`
    ),
    answer: x,
    traps: cleanTraps(x, [...traps, { value: -x, tag: "generic" }]),
    defaultTag: "equation-inverse",
    hint,
    solution: [
      t(`Rückwärts denken (Umkehraufgabe): ${inverse}`,
        `Pensa al contrario (operazione inversa): ${inverse}`,
        `Think backwards (inverse operation): ${inverse}`),
      t(`Probe: ${probe} ✓`, `Probe (prova): ${probe} ✓`, `Probe (check): ${probe} ✓`),
    ],
  };
}

// -------------------------------------------------------------- columnAddSub
const digitAtPos = (n: number, pos: number) => Math.floor(n / 10 ** pos) % 10;
function randDigits(rng: Rng, digits: number): number {
  let n = ri2(rng, 1, 9);
  for (let i = 1; i < digits; i++) n = n * 10 + ri2(rng, 0, 9);
  return n;
}
function carryPositions(a: number, b: number): number[] {
  const out: number[] = [];
  let carry = 0;
  for (let pos = 0; pos < 8; pos++) {
    const s = digitAtPos(a, pos) + digitAtPos(b, pos) + carry;
    if (s >= 10) out.push(pos);
    carry = s >= 10 ? 1 : 0;
  }
  return out;
}
function borrowPositions(a: number, b: number): number[] {
  const out: number[] = [];
  let borrow = 0;
  for (let pos = 0; pos < 8; pos++) {
    const d = digitAtPos(a, pos) - borrow - digitAtPos(b, pos);
    if (d < 0) out.push(pos);
    borrow = d < 0 ? 1 : 0;
  }
  return out;
}
const placeNames: [string, string, string][] = [
  ["Einer", "unità", "ones"], ["Zehner", "decine", "tens"], ["Hunderter", "centinaia", "hundreds"],
  ["Tausender", "migliaia", "thousands"], ["Zehntausender", "decine di migliaia", "ten-thousands"],
  ["Hunderttausender", "centinaia di migliaia", "hundred-thousands"],
];

function genColumnAddSub(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const op = rng() < 0.5 ? "+" : "-";
  const digits = level === 1 ? ri2(rng, 3, 4) : level === 2 ? 5 : 6;
  let a = 0, b = 0;
  for (let tries = 0; tries < 400; tries++) {
    a = randDigits(rng, digits);
    b = randDigits(rng, level === 1 && rng() < 0.4 ? digits - 1 : digits);
    if (op === "+") {
      const carries = carryPositions(a, b);
      if (level === 3 ? carries.length >= 3 : carries.length >= 1) break;
    } else {
      if (a <= b) continue;
      const borrows = borrowPositions(a, b);
      if (borrows.length === 0) continue;
      if (level === 3) {
        // Prestito attraverso uno zero: cifra 0 in a dove serve il prestito.
        const throughZero = borrows.some((pos) => pos >= 1 && digitAtPos(a, pos) === 0);
        if (!throughZero) continue;
      }
      break;
    }
    if (tries === 399) {
      // Fallback costruttivo: garantisce riporto/prestito.
      if (op === "+") { a = randDigits(rng, digits - 1) * 10 + 8; b = randDigits(rng, digits - 1) * 10 + 7; }
      else { a = randDigits(rng, digits - 1) * 10 + 2; b = randDigits(rng, digits - 2) * 10 + 9; }
    }
  }
  const answer = op === "+" ? a + b : a - b;

  // Fehler: ziffernweise ohne Übertrag / ohne Borgen.
  let digitwise = 0;
  for (let pos = 0; pos < digits; pos++) {
    const da = digitAtPos(a, pos), db = digitAtPos(b, pos);
    digitwise += (op === "+" ? (da + db) % 10 : Math.abs(da - db)) * 10 ** pos;
  }

  const spots = op === "+" ? carryPositions(a, b) : borrowPositions(a, b);
  const pos = spots[0] ?? 0;
  const [pDe, pIt, pEn] = placeNames[pos];
  const da = digitAtPos(a, pos), db = digitAtPos(b, pos);
  const columnStep = op === "+"
    ? t(
        `Stelle die Zahlen Stelle unter Stelle und rechne von rechts. Bei den ${pDe}n: ${da} + ${db} ist mehr als 9 — schreibe die Einerziffer und nimm 1 als Übertrag zur nächsten Stelle mit.`,
        `Metti i numeri posizione sotto posizione e calcola da destra. Nelle ${pIt}: ${da} + ${db} fa più di 9 — scrivi la cifra delle unità e porta 1 come Übertrag (riporto) alla posizione successiva.`,
        `Write the numbers place under place and calculate from the right. In the ${pEn}: ${da} + ${db} is more than 9 — write the ones digit and carry 1 (Übertrag) to the next place.`
      )
    : t(
        `Stelle die Zahlen Stelle unter Stelle und rechne von rechts. Bei den ${pDe}n ist ${da} kleiner als ${db} — du musst dir 1 von der nächsten Stelle borgen${digitAtPos(a, pos) === 0 ? " (Achtung: Dort steht eine 0, das Borgen geht über die 0 hinweg)" : ""}.`,
        `Metti i numeri posizione sotto posizione e calcola da destra. Nelle ${pIt}, ${da} è più piccolo di ${db} — devi prendere in prestito 1 dalla posizione successiva${digitAtPos(a, pos) === 0 ? " (attenzione: lì c'è uno 0, il prestito passa sopra lo zero)" : ""}.`,
        `Write the numbers place under place and calculate from the right. In the ${pEn}, ${da} is smaller than ${db} — you must borrow 1 from the next place${digitAtPos(a, pos) === 0 ? " (careful: there is a 0 there, the borrowing goes across the zero)" : ""}.`
      );

  return {
    type: "columnAddSub", block: "5.1.2", level,
    params: { a, b, op },
    prompt: t(
      `Rechne schriftlich: ${formatDE(a)} ${opSym(op)} ${formatDE(b)} = ?`,
      `Calcola in colonna (schriftlich): ${formatDE(a)} ${opSym(op)} ${formatDE(b)} = ?`,
      `Calculate in columns (schriftlich): ${formatDE(a)} ${opSym(op)} ${formatDE(b)} = ?`
    ),
    visual: { kind: "column", a, b, op: op as "+" | "-" },
    answer,
    traps: cleanTraps(answer, ([
      { value: digitwise, tag: "column-carry" },
      { value: op === "+" ? answer - 1000 : answer + 1000, tag: "generic" },
    ] as Trap[]).filter((tr) => tr.value > 0)),
    defaultTag: "column-carry",
    hint: op === "+"
      ? t("Einer unter Einer, Zehner unter Zehner — und bei jeder Stelle über 9 den Übertrag nicht vergessen.",
          "Unità sotto unità, decine sotto decine — e a ogni posizione sopra 9 non dimenticare il Übertrag (riporto).",
          "Ones under ones, tens under tens — and never forget the Übertrag (carry) when a place goes over 9.")
      : t("Einer unter Einer, Zehner unter Zehner — ist die obere Ziffer zu klein, borgst du dir 1 von der nächsten Stelle.",
          "Unità sotto unità, decine sotto decine — se la cifra sopra è troppo piccola, prendi in prestito 1 dalla posizione successiva.",
          "Ones under ones, tens under tens — if the top digit is too small, borrow 1 from the next place."),
    solution: [
      columnStep,
      t(`Ergebnis: ${formatDE(a)} ${opSym(op)} ${formatDE(b)} = ${formatDE(answer)}`,
        `Risultato: ${formatDE(a)} ${opSym(op)} ${formatDE(b)} = ${formatDE(answer)}`,
        `Result: ${formatDE(a)} ${opSym(op)} ${formatDE(b)} = ${formatDE(answer)}`),
      op === "+"
        ? t(`Probe: ${formatDE(answer)} − ${formatDE(b)} = ${formatDE(a)} ✓`,
            `Probe (prova): ${formatDE(answer)} − ${formatDE(b)} = ${formatDE(a)} ✓`,
            `Probe (check): ${formatDE(answer)} − ${formatDE(b)} = ${formatDE(a)} ✓`)
        : t(`Probe: ${formatDE(answer)} + ${formatDE(b)} = ${formatDE(a)} ✓`,
            `Probe (prova): ${formatDE(answer)} + ${formatDE(b)} = ${formatDE(a)} ✓`,
            `Probe (check): ${formatDE(answer)} + ${formatDE(b)} = ${formatDE(a)} ✓`),
    ],
  };
}

// --------------------------------------------------------------- sachAddSub
interface Movement { delta: number; kind: "in" | "out" | "erlassen" }
function movementText(m: Movement) {
  const amt = formatDE(Math.abs(m.delta));
  if (m.kind === "in") return t(
    `Du zahlst ${amt} € ein.`, `Versi ${amt} € sul conto.`, `You pay in ${amt} €.`);
  if (m.kind === "out") return t(
    `${amt} € werden abgebucht.`, `Vengono addebitati ${amt} €.`, `${amt} € are taken from the account.`);
  return t(
    `Die Bank erlässt dir Schulden von ${amt} €.`,
    `La banca ti cancella un debito di ${amt} €.`,
    `The bank cancels a debt of ${amt} € for you.`);
}

function genSachAddSub(level: 1 | 2 | 3, rng: Rng): GenExercise {
  const roll = rng();
  const scenario = level === 1
    ? (roll < 0.6 ? "account" : "temp")
    : level === 2
      ? (roll < 0.55 ? "account" : roll < 0.85 ? "temp" : "tempDiff")
      : (roll < 0.5 ? "account" : roll < 0.75 ? "temp" : "tempDiff");

  if (scenario === "tempDiff") {
    // Wie viel wärmer ist es in A als in B? (beide können negativ sein)
    const warm = level === 2 ? ri2(rng, -5, 18) : ri2(rng, -12, 8);
    const cold = warm - ri2(rng, 4, level === 2 ? 20 : 28);
    const answer = warm - cold;
    return {
      type: "sachAddSub", block: "5.1.2", level, sach: true,
      params: { scenario, a: warm, b: cold },
      prompt: t(
        `In München sind es ${fmt(warm)} °C, auf der Zugspitze ${fmt(cold)} °C. Um wie viel Grad ist es in München wärmer?`,
        `A Monaco ci sono ${fmt(warm)} °C, sullo Zugspitze ${fmt(cold)} °C. Di quanti gradi fa più caldo a Monaco?`,
        `In Munich it is ${fmt(warm)} °C, on the Zugspitze ${fmt(cold)} °C. How many degrees warmer is it in Munich?`
      ),
      answer, unit: "°C",
      traps: cleanTraps(answer, [
        { value: warm + cold, tag: "sign-subtract-negative" },
        { value: Math.abs(warm) - Math.abs(cold), tag: "negative-order" },
        { value: cold - warm, tag: "generic" },
      ]),
      defaultTag: "negative-order",
      hint: t(
        "Der Unterschied ist: wärmere Temperatur minus kältere Temperatur. Minus eine negative Zahl wird plus.",
        "La differenza è: temperatura più calda meno temperatura più fredda. Meno un numero negativo fa più.",
        "The difference is: warmer temperature minus colder temperature. Minus a negative number becomes plus."
      ),
      solution: [
        t(`Unterschied: ${par(warm)} − ${par(cold)} = ${par(warm)} + ${formatDE(Math.abs(cold))}`,
          `Differenza: ${par(warm)} − ${par(cold)} = ${par(warm)} + ${formatDE(Math.abs(cold))}`,
          `Difference: ${par(warm)} − ${par(cold)} = ${par(warm)} + ${formatDE(Math.abs(cold))}`),
        t(`= ${fmt(answer)} — in München ist es ${fmt(answer)} °C wärmer.`,
          `= ${fmt(answer)} — a Monaco fa ${fmt(answer)} °C più caldo.`,
          `= ${fmt(answer)} — Munich is ${fmt(answer)} °C warmer.`),
      ],
    };
  }

  if (scenario === "temp") {
    const maxChange = level === 1 ? 12 : level === 2 ? 18 : 26;
    const start = level === 1 ? ri2(rng, -8, 14) : ri2(rng, -16, 22);
    const change = (rng() < 0.5 ? -1 : 1) * ri2(rng, 3, maxChange);
    const answer = start + change;
    const amt = formatDE(Math.abs(change));
    return {
      type: "sachAddSub", block: "5.1.2", level, sach: true,
      params: { scenario, start, changes: [change] },
      prompt: change > 0
        ? t(`Morgens sind es ${fmt(start)} °C. Bis zum Mittag steigt die Temperatur um ${amt} Grad. Wie warm ist es mittags?`,
            `Al mattino ci sono ${fmt(start)} °C. Entro mezzogiorno la temperatura sale di ${amt} gradi. Quanti gradi ci sono a mezzogiorno?`,
            `In the morning it is ${fmt(start)} °C. By midday the temperature rises by ${amt} degrees. How warm is it at midday?`)
        : t(`Nachmittags sind es ${fmt(start)} °C. Bis zum Abend fällt die Temperatur um ${amt} Grad. Wie kalt ist es abends?`,
            `Nel pomeriggio ci sono ${fmt(start)} °C. Entro sera la temperatura scende di ${amt} gradi. Quanti gradi ci sono la sera?`,
            `In the afternoon it is ${fmt(start)} °C. By the evening the temperature falls by ${amt} degrees. How cold is it in the evening?`),
      answer, unit: "°C",
      traps: cleanTraps(answer, [
        { value: start - change, tag: "generic" },
        ...(answer < 0 ? [{ value: -answer, tag: "negative-order" as ErrorTag }] : []),
      ]),
      defaultTag: start < 0 ? "negative-order" : "generic",
      hint: t(
        "Stell dir das Thermometer als Zahlengerade vor: Steigen heißt nach rechts (plus), Fallen heißt nach links (minus) — auch über die Null hinweg.",
        "Immagina il termometro come una retta numerica: salire significa a destra (più), scendere a sinistra (meno) — anche attraversando lo zero.",
        "Picture the thermometer as a number line: rising means right (plus), falling means left (minus) — also across zero."
      ),
      solution: [
        t(`Rechnung: ${par(start)} ${change > 0 ? "+" : "−"} ${amt} = ${fmt(answer)}`,
          `Calcolo: ${par(start)} ${change > 0 ? "+" : "−"} ${amt} = ${fmt(answer)}`,
          `Calculation: ${par(start)} ${change > 0 ? "+" : "−"} ${amt} = ${fmt(answer)}`),
        t(`Es sind ${fmt(answer)} °C.`, `Ci sono ${fmt(answer)} °C.`, `It is ${fmt(answer)} °C.`),
      ],
    };
  }

  // Konto: Guthaben positiv, Schulden negativ.
  const count = level; // 1, 2 oder 3 Bewegungen
  const start = level === 1
    ? ri2(rng, 10, 80)
    : rng() < 0.45 ? -ri2(rng, 10, 90) : ri2(rng, 10, level === 2 ? 120 : 220);
  const maxAmt = level === 1 ? 90 : level === 2 ? 110 : 160;
  const movements: Movement[] = [];
  for (let i = 0; i < count; i++) {
    const kindRoll = rng();
    // „Schulden erlassen" ab Stufe 2 — das ist das −(−b) aus dem echten Leben.
    const kind: Movement["kind"] = level >= 2 && kindRoll < 0.3 ? "erlassen" : kindRoll < 0.62 ? "out" : "in";
    const amt = ri2(rng, 8, maxAmt);
    movements.push({ delta: kind === "out" ? -amt : amt, kind });
  }
  const changes = movements.map((m) => m.delta);
  const answer = start + changes.reduce((s, c) => s + c, 0);
  const hasErlassen = movements.some((m) => m.kind === "erlassen");

  const startText = start >= 0
    ? t(`Auf deinem Konto sind ${formatDE(start)} € Guthaben.`,
        `Sul tuo conto hai un Guthaben (credito) di ${formatDE(start)} €.`,
        `Your account has a Guthaben (credit) of ${formatDE(start)} €.`)
    : t(`Dein Konto ist im Minus: Kontostand ${fmt(start)} €, also ${formatDE(-start)} € Schulden.`,
        `Il tuo conto è in rosso: saldo ${fmt(start)} €, cioè ${formatDE(-start)} € di Schulden (debiti).`,
        `Your account is overdrawn: balance ${fmt(start)} €, that is ${formatDE(-start)} € of Schulden (debts).`);
  const movesDe = movements.map((m) => movementText(m).de).join(" ");
  const movesIt = movements.map((m) => movementText(m).it).join(" ");
  const movesEn = movements.map((m) => movementText(m).en).join(" ");

  // Term mit −(−b) für erlassene Schulden, sonst + (−b) / + b.
  let term = fmt(start);
  const balances: number[] = [];
  let bal = start;
  for (const m of movements) {
    term += m.kind === "erlassen"
      ? ` − (−${formatDE(m.delta)})`
      : ` + ${par(m.delta)}`;
    bal += m.delta;
    balances.push(bal);
  }

  return {
    type: "sachAddSub", block: "5.1.2", level, sach: true,
    params: { scenario, start, changes },
    prompt: t(
      `${startText.de} ${movesDe} Wie hoch ist dein neuer Kontostand?`,
      `${startText.it} ${movesIt} Qual è il nuovo saldo del conto?`,
      `${startText.en} ${movesEn} What is your new account balance?`
    ),
    visual: { kind: "account", balance: start, min: -250, max: 250 },
    answer, unit: "€",
    traps: cleanTraps(answer, [
      { value: start - changes.reduce((s, c) => s + c, 0), tag: hasErlassen ? "sign-subtract-negative" : "generic" },
      ...(count >= 2 ? [{ value: start + changes.slice(0, -1).reduce((s, c) => s + c, 0), tag: "generic" as ErrorTag }] : []),
      ...(answer < 0 ? [{ value: -answer, tag: "negative-order" as ErrorTag }] : []),
    ]),
    defaultTag: hasErlassen ? "sign-subtract-negative" : "generic",
    hint: t(
      "Guthaben ist plus, Schulden sind minus. Einzahlen geht nach rechts, Abbuchungen nach links — und erlassene Schulden machen den Stand größer: −(−b) = +b.",
      "Guthaben (credito) è più, Schulden (debiti) sono meno. Versare va a destra, gli addebiti a sinistra — e un debito cancellato fa crescere il saldo: −(−b) = +b.",
      "Guthaben (credit) is plus, Schulden (debts) are minus. Paying in goes right, charges go left — and a cancelled debt makes the balance grow: −(−b) = +b."
    ),
    solution: [
      t(`Als Term: ${term}`, `Come termine: ${term}`, `As a term: ${term}`),
      t(`Schritt für Schritt: ${fmt(start)} → ${balances.map(fmt).join(" → ")}`,
        `Passo dopo passo: ${fmt(start)} → ${balances.map(fmt).join(" → ")}`,
        `Step by step: ${fmt(start)} → ${balances.map(fmt).join(" → ")}`),
      t(answer >= 0
          ? `Neuer Kontostand: ${fmt(answer)} € Guthaben.`
          : `Neuer Kontostand: ${fmt(answer)} €, also ${formatDE(-answer)} € Schulden.`,
        answer >= 0
          ? `Nuovo saldo: ${fmt(answer)} € di Guthaben (credito).`
          : `Nuovo saldo: ${fmt(answer)} €, cioè ${formatDE(-answer)} € di Schulden (debiti).`,
        answer >= 0
          ? `New balance: ${fmt(answer)} € Guthaben (credit).`
          : `New balance: ${fmt(answer)} €, that is ${formatDE(-answer)} € of Schulden (debts).`),
    ],
  };
}

export const defs512: ExerciseDef[] = [
  {
    type: "addSubSign", block: "5.1.2",
    name: t("Plus und Minus mit Vorzeichen", "Più e meno con i segni", "Plus and minus with signs"),
    generate: genAddSubSign,
  },
  {
    type: "bracketSign", block: "5.1.2",
    name: t("Klammern und Vorzeichen", "Parentesi e segni", "Brackets and signs"),
    generate: genBracketSign,
  },
  {
    type: "equationAddSub", block: "5.1.2",
    name: t("Gleichungen rückwärts lösen", "Equazioni al contrario", "Solving equations backwards"),
    generate: genEquationAddSub,
  },
  {
    type: "columnAddSub", block: "5.1.2",
    name: t("Schriftlich addieren und subtrahieren", "Addizioni e sottrazioni in colonna", "Column addition and subtraction"),
    generate: genColumnAddSub,
  },
  {
    type: "sachAddSub", block: "5.1.2",
    name: t("Sachaufgaben: Konto und Temperatur", "Problemi: conto e temperatura", "Word problems: account and temperature"),
    generate: genSachAddSub,
  },
];
