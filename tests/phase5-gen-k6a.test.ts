// Fase 5, filone A: generatori Klasse 6 blocchi 6.1.1-6.1.4 (lib/gen/k6a.ts).
// Struttura per blocco, generazione massiva livelli 1-4 (clamp) e ricalcolo
// indipendente della risposta dai params con aritmetica razionale esatta.
import { test } from "node:test";
import assert from "node:assert/strict";
import { seededRng } from "../lib/math.ts";
import {
  checkGenExercise, generateAtLevel, type ExerciseLevel, type GenExercise,
} from "../lib/exercise-types.ts";
import {
  rat, ratAdd, ratSub, ratMul, ratDiv, ratCmp, ratEq, ratToNumber,
  ratReciprocal, formatRat, type Rational,
} from "../lib/rational.ts";
import { defsK6A } from "../lib/gen/k6a.ts";

const BLOCKS = ["6.1.1", "6.1.2", "6.1.3", "6.1.4"];

/** Parsa un'opzione testuale: "−1 2/5", "3/4", "−0,75", "5". null se non numerica. */
function parseOption(s: string): Rational | null {
  const clean = s.trim().replace(/−/g, "-");
  let m = clean.match(/^(-?)(\d+) (\d+)\/(\d+)$/);
  if (m) {
    const v = rat(Number(m[2]) * Number(m[4]) + Number(m[3]), Number(m[4]));
    return m[1] ? rat(-v.n, v.d) : v;
  }
  m = clean.match(/^(-?\d+)\/(\d+)$/);
  if (m) return rat(Number(m[1]), Number(m[2]));
  m = clean.match(/^(-?)(\d+)(?:,(\d+))?$/);
  if (m) {
    const frac = m[3] ?? "";
    const scale = 10 ** frac.length;
    const n = (Number(m[2]) * scale + Number(frac || 0)) * (m[1] ? -1 : 1);
    return rat(n, scale);
  }
  return null;
}

const num = (ex: GenExercise, k: string): number => {
  const v = ex.params[k];
  assert.equal(typeof v, "number", `${ex.type}: params.${k} non numerico`);
  return v as number;
};
const frac = (ex: GenExercise, p: string): Rational =>
  rat(num(ex, `${p}n`), num(ex, `${p}d`));

/** Risposta attesa ricalcolata dai params (null = interazione, verificata a parte). */
function expected(ex: GenExercise): Rational | null {
  const p = ex.params;
  switch (ex.type) {
    case "k6FractionOfWhole":
      return ratMul(rat(num(ex, "n"), num(ex, "d")), rat(num(ex, "whole")));
    case "k6ExpandReduce":
      return rat(num(ex, "a"), num(ex, "b"));
    case "k6FractionCompare":
    case "k6DecimalCompare": {
      const x = frac(ex, "a"), y = frac(ex, "b");
      return ratCmp(x, y) > 0 ? x : y;
    }
    case "k6MixedNumber": {
      const w = num(ex, "whole");
      return ratAdd(rat(w), rat((w < 0 ? -1 : 1) * num(ex, "n"), num(ex, "d")));
    }
    case "k6BossFractionRest": {
      const whole = rat(num(ex, "whole"));
      const rest = ratSub(whole, ratMul(frac(ex, "a"), whole));
      return ratSub(rest, ratMul(frac(ex, "c"), rest));
    }
    case "k6SachRecipe":
      return ratSub(rat(num(ex, "whole")), ratMul(frac(ex, "a"), rat(num(ex, "whole"))));
    case "k6DecimalFromFraction":
      return rat(num(ex, "n"), num(ex, "d"));
    case "k6FractionFromDecimal":
      return rat(num(ex, "milli"), 10 ** num(ex, "places"));
    case "k6DecimalPlaceValue": {
      const places = num(ex, "places"), pos = num(ex, "pos");
      const digit = Math.floor(num(ex, "milli") / 10 ** (places - pos)) % 10;
      assert.ok(digit > 0, "cifra Stellenwert deve essere != 0");
      return rat(digit, 10 ** pos);
    }
    case "k6BossDecimalShopping":
      return rat(
        num(ex, "bill") * 100 - (num(ex, "priceCents") * num(ex, "count") - num(ex, "voucherCents")),
        100
      );
    case "k6SachRibbon":
      return rat(num(ex, "aCm") + num(ex, "bCm"));
    case "k6AddFractions":
      return ratAdd(frac(ex, "a"), frac(ex, "b"));
    case "k6SubtractFractions":
      return ratSub(frac(ex, "a"), frac(ex, "b"));
    case "k6MixedAddSub": {
      const x = ratAdd(rat(num(ex, "w1")), rat(num(ex, "pn"), num(ex, "pd")));
      const y = ratAdd(rat(num(ex, "w2")), rat(num(ex, "qn"), num(ex, "qd")));
      return p.sub === 1 ? ratSub(x, y) : ratAdd(x, y);
    }
    case "k6MissingAddend":
      return ratSub(rat(num(ex, "tn"), num(ex, "td")), frac(ex, "a"));
    case "k6FractionPlusDecimal": {
      const y = rat(num(ex, "cents"), 100);
      return p.sub === 1 ? ratSub(frac(ex, "a"), y) : ratAdd(frac(ex, "a"), y);
    }
    case "k6BossThreeFractions":
      return ratSub(ratAdd(frac(ex, "a"), frac(ex, "b")), frac(ex, "c"));
    case "k6SachPizza":
      return ratSub(rat(1), ratAdd(frac(ex, "a"), frac(ex, "b")));
    case "k6MultiplyFractionInt":
      return ratMul(frac(ex, "a"), rat(num(ex, "n")));
    case "k6MultiplyFractions":
      return ratMul(frac(ex, "a"), frac(ex, "b"));
    case "k6DivideByInt":
      return p.intFirst === 1
        ? ratDiv(rat(num(ex, "n")), frac(ex, "a"))
        : ratDiv(frac(ex, "a"), rat(num(ex, "n")));
    case "k6DivideFractions":
      return ratDiv(frac(ex, "a"), frac(ex, "b"));
    case "k6Reciprocal":
      return ratReciprocal(frac(ex, "a"));
    case "k6BossMulDiv":
      return ratDiv(ratMul(frac(ex, "a"), frac(ex, "b")), frac(ex, "c"));
    case "k6SachBottles": {
      const bottles = ratDiv(rat(num(ex, "totalN"), num(ex, "totalD")), frac(ex, "b"));
      assert.equal(bottles.d, 1, "numero bottiglie intero");
      return num(ex, "priceCents") > 0
        ? ratMul(bottles, rat(num(ex, "priceCents"), 100))
        : bottles;
    }
    case "k6FractionOrder":
    case "k6DecimalMatch":
      return null;
    default:
      assert.fail(`tipo senza ricalcolo nel test: ${ex.type}`);
  }
}

function verifyInteraction(ex: GenExercise): void {
  const ix = ex.interaction;
  assert.ok(ix, `${ex.type}: interazione mancante`);
  const nums = ex.params.nums as number[];
  const dens = ex.params.dens as number[];
  const vals = nums.map((n, i) => rat(n, dens[i]));
  assert.equal(new Set(vals.map((v) => `${v.n}/${v.d}`)).size, vals.length,
    `${ex.type}: valori duplicati`);
  if (ix.kind === "order") {
    const byId = new Map(vals.map((v, i) => [`f${i}`, v]));
    const ordered = ix.correctOrder.map((id) => byId.get(id)!);
    for (let i = 1; i < ordered.length; i++) {
      assert.ok(ratCmp(ordered[i - 1], ordered[i]) < 0,
        `${ex.type}: correctOrder non crescente`);
    }
    for (const item of ix.items) {
      const v = parseOption(item.label.de);
      assert.ok(v && ratEq(v, byId.get(item.id)!), `${ex.type}: label ${item.id}`);
    }
  } else if (ix.kind === "match") {
    const leftById = new Map(ix.left.map((l) => [l.id, l.label.de]));
    const rightById = new Map(ix.right.map((r) => [r.id, r.label.de]));
    for (const [lid, rid] of Object.entries(ix.pairs)) {
      const lv = parseOption(leftById.get(lid)!);
      const rv = parseOption(rightById.get(rid)!);
      assert.ok(lv && rv && ratEq(lv, rv), `${ex.type}: coppia ${lid}-${rid} non uguale`);
    }
  } else {
    assert.fail(`${ex.type}: interazione inattesa ${ix.kind}`);
  }
}

test("k6a struttura: >=28 def, per blocco 5 base + 1 Boss + 1 Sach, type univoci k6", () => {
  assert.ok(defsK6A.length >= 28, `solo ${defsK6A.length} def`);
  assert.equal(new Set(defsK6A.map((d) => d.type)).size, defsK6A.length, "type duplicati");
  for (const d of defsK6A) {
    assert.ok(d.type.startsWith("k6"), `${d.type}: prefisso k6 mancante`);
    assert.ok(BLOCKS.includes(d.block), `${d.type}: blocco ${d.block} fuori filone A`);
    for (const lang of ["de", "it", "en"] as const) assert.ok(d.name[lang], `${d.type}: nome ${lang}`);
    if (d.boss || d.sach) assert.equal(d.maxLevel, 4, `${d.type}: maxLevel deve essere 4`);
  }
  for (const block of BLOCKS) {
    const defs = defsK6A.filter((d) => d.block === block);
    const boss = defs.filter((d) => d.boss);
    const sach = defs.filter((d) => d.sach && !d.boss);
    const base = defs.filter((d) => !d.boss && !d.sach);
    assert.ok(base.length >= 5, `${block}: solo ${base.length} tipi base`);
    assert.equal(boss.length, 1, `${block}: ${boss.length} Boss`);
    assert.equal(sach.length, 1, `${block}: ${sach.length} Sachaufgaben`);
  }
  // almeno 2 interazioni (order/match/line/table) nel filone
  let interactions = 0;
  for (const d of defsK6A) {
    if (generateAtLevel(d, 2, seededRng(7)).interaction) interactions++;
  }
  assert.ok(interactions >= 2, `solo ${interactions} interazioni`);
});

test("k6a generazione massiva: livelli 1-4 (clamp) x 200 seed, check + ricalcolo", () => {
  for (const def of defsK6A) {
    for (const level of [1, 2, 3, 4] as ExerciseLevel[]) {
      for (let seed = 0; seed < 200; seed++) {
        const ex = generateAtLevel(def, level, seededRng(seed * 31 + level * 1009));
        const where = `${def.type} L${level} seed ${seed}`;
        assert.equal(ex.type, def.type, where);
        assert.equal(ex.block, def.block, where);
        assert.equal(ex.level, Math.min(level, def.maxLevel ?? 3), `${where}: clamp livello`);
        if (def.boss && level === 4) assert.equal(ex.boss, true, `${where}: flag boss`);
        if (def.sach) assert.equal(ex.sach, true, `${where}: flag sach`);
        assert.equal(checkGenExercise(ex), null, where);
        for (const trap of ex.traps) {
          assert.notEqual(trap.value, ex.answer, `${where}: trappola = risposta`);
        }
        const exp = expected(ex);
        if (exp === null) {
          verifyInteraction(ex);
          continue;
        }
        if (ex.options) {
          assert.ok(ex.options.length >= 3, `${where}: meno di 3 opzioni`);
          assert.equal(new Set(ex.options).size, ex.options.length, `${where}: opzioni duplicate`);
          const chosen = parseOption(ex.options[ex.answer]);
          assert.ok(chosen && ratEq(chosen, exp),
            `${where}: opzione corretta ${ex.options[ex.answer]} != attesa ${formatRat(exp)}`);
          // forma esatta per Erweitern/Kürzen (valore giusto non basta)
          if (ex.type === "k6ExpandReduce") {
            const a = num(ex, "a"), b = num(ex, "b"), f = num(ex, "f");
            const want = ex.params.mode === "expand" ? `${a * f}/${b * f}` : formatRat(rat(a, b));
            assert.equal(ex.options[ex.answer], want, `${where}: forma Erweitern/Kürzen`);
          }
          ex.options.forEach((opt, i) => {
            if (i === ex.answer) return;
            const v = parseOption(opt);
            if (v) assert.ok(!ratEq(v, exp), `${where}: opzione sbagliata ${opt} = risposta`);
            assert.ok(ex.traps.some((t) => t.value === i),
              `${where}: opzione sbagliata ${i} senza trappola diagnostica`);
          });
        } else {
          assert.ok(Math.abs(ex.answer - ratToNumber(exp)) <= 1e-9,
            `${where}: risposta ${ex.answer} != attesa ${formatRat(exp)}`);
        }
      }
    }
  }
});
