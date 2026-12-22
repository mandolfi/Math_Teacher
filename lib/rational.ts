// Aritmetica razionale esatta (fase 5, Klasse 6).
// Le frazioni non passano mai da float: numeratore/denominatore interi,
// sempre ridotti (Kürzen) e con denominatore positivo.
import { gcd } from "./math.ts";

export interface Rational {
  /** Zähler (può essere negativo) */
  n: number;
  /** Nenner (sempre > 0) */
  d: number;
}

export function rat(n: number, d = 1): Rational {
  if (!Number.isInteger(n) || !Number.isInteger(d)) throw new Error("rat: interi richiesti");
  if (d === 0) throw new Error("rat: Nenner 0");
  if (d < 0) { n = -n; d = -d; }
  if (n === 0) return { n: 0, d: 1 };
  const g = gcd(Math.abs(n), d);
  return { n: n / g, d: d / g };
}

export const ratAdd = (a: Rational, b: Rational): Rational => rat(a.n * b.d + b.n * a.d, a.d * b.d);
export const ratSub = (a: Rational, b: Rational): Rational => rat(a.n * b.d - b.n * a.d, a.d * b.d);
export const ratMul = (a: Rational, b: Rational): Rational => rat(a.n * b.n, a.d * b.d);
export function ratDiv(a: Rational, b: Rational): Rational {
  if (b.n === 0) throw new Error("ratDiv: divisione per 0");
  return rat(a.n * b.d, a.d * b.n);
}
export const ratNeg = (a: Rational): Rational => ({ n: -a.n, d: a.d });
export const ratAbs = (a: Rational): Rational => ({ n: Math.abs(a.n), d: a.d });
export const ratReciprocal = (a: Rational): Rational => ratDiv(rat(1), a);
export function ratPow(a: Rational, exp: number): Rational {
  if (!Number.isInteger(exp) || exp < 0) throw new Error("ratPow: esponente naturale");
  return rat(a.n ** exp, a.d ** exp);
}
/** Confronto esatto: -1, 0, 1. */
export function ratCmp(a: Rational, b: Rational): number {
  const lhs = a.n * b.d, rhs = b.n * a.d;
  return lhs < rhs ? -1 : lhs > rhs ? 1 : 0;
}
export const ratEq = (a: Rational, b: Rational): boolean => a.n === b.n && a.d === b.d;
export const ratToNumber = (a: Rational): number => a.n / a.d;

/** Parte intera + resto proprio: 7/3 -> { whole: 2, rest: 1/3 }; -7/3 -> -2 e -1/3. */
export function ratToMixed(a: Rational): { whole: number; rest: Rational } {
  const whole = Math.trunc(a.n / a.d);
  return { whole, rest: rat(a.n - whole * a.d, a.d) };
}
export const mixedToRat = (whole: number, n: number, d: number): Rational =>
  rat(whole * d + (whole < 0 ? -Math.abs(n) : n), d);

/** "3/4", "-5/6", intero se d=1. Notazione tedesca/scolastica con slash. */
export function formatRat(a: Rational): string {
  return a.d === 1 ? String(a.n).replace("-", "−") : `${String(a.n).replace("-", "−")}/${a.d}`;
}
/** Gemischte Zahl: "2 1/3", "-1 2/5", altrimenti formatRat. */
export function formatMixed(a: Rational): string {
  const { whole, rest } = ratToMixed(a);
  if (whole === 0 || rest.n === 0) return formatRat(a);
  return `${String(whole).replace("-", "−")} ${Math.abs(rest.n)}/${rest.d}`;
}

/**
 * Dezimalbruch esatto se il denominatore ridotto ha solo fattori 2 e 5,
 * altrimenti null (periodico). Ritorna stringa DE con virgola.
 */
export function ratToDecimalDE(a: Rational): string | null {
  let d = a.d;
  while (d % 2 === 0) d /= 2;
  while (d % 5 === 0) d /= 5;
  if (d !== 1) return null;
  const neg = a.n < 0;
  let rem = Math.abs(a.n);
  const whole = Math.floor(rem / a.d);
  rem %= a.d;
  let frac = "";
  while (rem !== 0) {
    rem *= 10;
    frac += Math.floor(rem / a.d);
    rem %= a.d;
  }
  return `${neg ? "−" : ""}${whole}${frac ? "," + frac : ""}`;
}
export const isTerminating = (a: Rational): boolean => ratToDecimalDE(a) !== null;

/** Da Dezimalbruch (stringa DE o EN) a frazione ridotta esatta: "0,75" -> 3/4. */
export function decimalToRat(s: string): Rational {
  const clean = s.trim().replace("−", "-").replace(",", ".");
  const m = clean.match(/^(-?)(\d+)(?:\.(\d+))?$/);
  if (!m) throw new Error(`decimalToRat: ${s}`);
  const frac = m[3] ?? "";
  const scale = 10 ** frac.length;
  const n = (Number(m[2]) * scale + Number(frac || 0)) * (m[1] === "-" ? -1 : 1);
  return rat(n, scale);
}

/** Prozent: p % di G, esatto. percentOf(20, 150) = 30. */
export const percentOf = (p: number, grundwert: Rational): Rational =>
  ratMul(rat(p, 100), grundwert);
/** Prozentsatz: W/G in %, esatto. */
export const percentRate = (wert: Rational, grundwert: Rational): Rational =>
  ratMul(ratDiv(wert, grundwert), rat(100));

/** Volumeneinheiten: fattori verso cm³. 1 l = 1 dm³ = 1000 cm³. */
export const VOLUME_TO_CM3: Record<string, number> = {
  "mm³": 0.001, "cm³": 1, "dm³": 1000, "m³": 1_000_000,
  ml: 1, cl: 10, l: 1000, hl: 100_000,
};
export function convertVolume(value: Rational, from: string, to: string): Rational {
  const f = VOLUME_TO_CM3[from], t = VOLUME_TO_CM3[to];
  if (!f || !t) throw new Error(`convertVolume: ${from}->${to}`);
  // fattori come frazioni esatte (mm³ = 1/1000)
  const asRat = (x: number) => (x < 1 ? rat(1, Math.round(1 / x)) : rat(x));
  return ratDiv(ratMul(value, asRat(f)), asRat(t));
}
