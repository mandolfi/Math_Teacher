// Test blocco 5.3.1: generazione massiva + ricalcolo indipendente dai params.
import { test } from "node:test";
import assert from "node:assert/strict";
import { digitSum, isPrime, primeFactors, seededRng } from "../lib/math.ts";
import { checkGenExercise, type GenExercise } from "../lib/exercise-types.ts";
import { defs531 } from "../lib/gen/b531.ts";
import { block531 } from "../lib/blocks/b531.ts";

const N = 250; // ≥200 per tipo × livello

function verify(ex: GenExercise) {
  const p = ex.params;
  switch (ex.type) {
    case "mulDivSign": {
      const a = p.a as number, b = p.b as number, op = p.op as string;
      assert.ok(a < 0 || b < 0, "almeno un negativo");
      if (op === "·") assert.equal(ex.answer, a * b);
      else {
        assert.ok(a % b === 0, "divisione esatta");
        assert.equal(ex.answer, a / b);
        assert.equal(ex.answer * b, a, "prova");
      }
      // segno: uguali -> +, diversi -> -
      assert.equal(Math.sign(ex.answer), Math.sign(a) === Math.sign(b) ? 1 : -1);
      assert.ok(ex.traps.some((t) => t.value === -ex.answer && t.tag === "sign-product"));
      break;
    }
    case "columnMulDiv": {
      const a = p.a as number, b = p.b as number, op = p.op as string;
      assert.equal(ex.visual?.kind, "column");
      if (op === "·") assert.equal(ex.answer, a * b);
      else {
        assert.ok(a % b === 0, "divisione esatta");
        assert.equal(ex.answer, a / b);
        assert.equal(ex.answer * b, a, "Probe");
      }
      assert.ok(ex.traps.length > 0);
      break;
    }
    case "divisibility": {
      if (p.variant === 1) {
        const n = p.n as number;
        // Quersumme ricalcolata a mano
        const qs = String(n).split("").reduce((s, c) => s + Number(c), 0);
        assert.equal(ex.answer, qs);
        assert.equal(qs, digitSum(n));
        assert.equal(n % 3 === 0, qs % 3 === 0, "regola Quersumme");
      } else {
        const d = p.d as number;
        const candidates = p.candidates as number[];
        assert.equal(candidates.length, 4);
        assert.equal(new Set(candidates).size, 4);
        const divisible = candidates.filter((c) => c % d === 0);
        assert.equal(divisible.length, 1, "esattamente un candidato divisibile");
        assert.equal(candidates[ex.answer], divisible[0]);
        assert.equal(p.correctValue, divisible[0]);
        if (d === 3) {
          // la trappola ultima cifra esiste ed è diagnosticata
          const trap = ex.traps.find((t) => t.tag === "divisibility-3");
          assert.ok(trap, "trappola con tag divisibility-3");
          const trapCand = candidates[trap.value];
          assert.ok(
            [3, 6, 9].includes(trapCand % 10) && trapCand % 3 !== 0,
            "trappola = ultima cifra 3/6/9 ma non divisibile per 3"
          );
          // Quersumme del corretto divisibile per 3
          assert.equal(digitSum(divisible[0]) % 3, 0);
        }
      }
      break;
    }
    case "primeFactor": {
      const n = p.n as number;
      const factors = p.factors as number[];
      assert.ok(factors.every(isPrime), "tutti i fattori primi");
      assert.equal(factors.reduce((x, y) => x * y, 1), n, "prodotto = n");
      assert.deepEqual(factors, primeFactors(n));
      // opzione corretta = scomposizione completa
      const chosen = ex.options![ex.answer].split(" · ").map((s) => Number(s.replace(/\./g, "")));
      assert.deepEqual([...chosen].sort((x, y) => x - y), [...factors].sort((x, y) => x - y));
      // ogni altra opzione: o prodotto ≠ n, o contiene un fattore non primo
      ex.options!.forEach((opt, i) => {
        if (i === ex.answer) return;
        const fs = opt.split(" · ").map((s) => Number(s.replace(/\./g, "")));
        const prod = fs.reduce((x, y) => x * y, 1);
        assert.ok(prod !== n || !fs.every(isPrime), `opzione ${opt} non deve essere valida`);
      });
      // trappola incompleta: prodotto = n ma fattore composto
      const incomplete = p.incomplete as number[];
      assert.equal(incomplete.reduce((x, y) => x * y, 1), n);
      assert.ok(!incomplete.every(isPrime));
      assert.ok(ex.traps.some((t) => t.tag === "prime-factor-incomplete"));
      break;
    }
    case "counting": {
      const counts = p.counts as number[];
      const prod = counts.reduce((x, y) => x * y, 1);
      const sum = counts.reduce((x, y) => x + y, 0);
      assert.equal(ex.answer, prod);
      assert.notEqual(prod, sum);
      assert.ok(ex.traps.some((t) => t.value === sum && t.tag === "counting-principle"),
        "trappola somma");
      break;
    }
    case "powers": {
      const base = p.base as number, exp = p.exp as number;
      if (p.variant === 3) {
        // inverso quadrato
        assert.equal(ex.answer * ex.answer, p.square);
        assert.ok((p.square as number) <= 400);
      } else {
        assert.equal(ex.answer, base ** exp);
        if (p.variant === 1) {
          assert.equal(base, 10);
          assert.equal(String(ex.answer), "1" + "0".repeat(exp), "Zehnerpotenz: zeri = esponente");
        }
        if (p.variant === 2) assert.ok(ex.answer <= 400, "quadrati fino a 400");
        // trappola base×esponente
        assert.ok(ex.traps.some((t) => t.value === base * exp && t.tag === "power-as-multiply"));
        assert.notEqual(base * exp, ex.answer);
      }
      break;
    }
    case "equationMulDiv": {
      const form = p.form as number, a = p.a as number, b = p.b as number, x = p.x as number;
      assert.equal(ex.answer, x);
      // prova indipendente sostituendo x
      if (form === 0) assert.equal(a * x, b, "Probe a·x=b");
      else if (form === 1) { assert.ok(x % a === 0); assert.equal(x / a, b, "Probe x:a=b"); }
      else {
        assert.ok(a % x === 0);
        assert.equal(a / x, b, "Probe a:x=b");
        assert.equal(x, a / b);
        // trappola inversa a·b
        assert.ok(ex.traps.some((t) => t.value === a * b && t.tag === "equation-division-inverse"));
        assert.notEqual(a * b, x);
      }
      break;
    }
    default:
      assert.fail(`tipo sconosciuto ${ex.type}`);
  }
}

test("defs531: 7 tipi esatti del blocco 5.3.1", () => {
  assert.deepEqual(
    defs531.map((d) => d.type),
    ["mulDivSign", "columnMulDiv", "divisibility", "primeFactor", "counting", "powers", "equationMulDiv"]
  );
  for (const d of defs531) {
    assert.equal(d.block, "5.3.1");
    for (const lang of ["de", "it", "en"] as const) assert.ok(d.name[lang].length > 0);
  }
});

for (const def of defs531) {
  for (const level of [1, 2, 3] as const) {
    test(`generazione ${def.type} livello ${level}: ${N} esercizi validi`, () => {
      const rng = seededRng(531_000 + level * 100 + def.type.length);
      for (let i = 0; i < N; i++) {
        const ex = def.generate(level, rng);
        assert.equal(ex.type, def.type);
        assert.equal(ex.block, "5.3.1");
        assert.equal(ex.level, level);
        const err = checkGenExercise(ex);
        assert.equal(err, null, `${def.type} L${level}: ${err} in ${JSON.stringify(ex.params)}`);
        for (const t of ex.traps) assert.notEqual(t.value, ex.answer, "trappola ≠ risposta");
        verify(ex);
      }
    });
  }
}

test("copertura varianti: forme equazioni, Zehnerpotenzen, divisori", () => {
  const rng = seededRng(99);
  const forms = new Set<number>();
  const eq = defs531.find((d) => d.type === "equationMulDiv")!;
  for (let i = 0; i < 300; i++) forms.add(eq.generate(2, rng).params.form as number);
  assert.deepEqual([...forms].sort(), [0, 1, 2]);

  const variants = new Set<number>();
  const pw = defs531.find((d) => d.type === "powers")!;
  for (let i = 0; i < 400; i++) variants.add(pw.generate(2, rng).params.variant as number);
  assert.ok(variants.has(0) && variants.has(1) && variants.has(2), "potenze/Zehner/quadrati");

  const ds = new Set<number>();
  const dv = defs531.find((d) => d.type === "divisibility")!;
  for (let i = 0; i < 400; i++) {
    const ex = dv.generate(2, rng);
    if (ex.params.variant === 0) ds.add(ex.params.d as number);
  }
  assert.deepEqual([...ds].sort((x, y) => x - y), [2, 3, 5, 10]);
});

test("block531: struttura, 4 lezioni complete DE/IT/EN", () => {
  assert.equal(block531.code, "5.3.1");
  assert.equal(block531.nameDe, "Multiplikation und Division ganzer Zahlen");
  assert.equal(block531.hours, 20);
  assert.equal(block531.available, true);
  assert.equal(block531.labXp, 70);
  assert.deepEqual(block531.prerequisites, ["5.1.2"]);
  assert.equal(block531.labTitle.de, "Die Primzahlen-Fabrik");
  assert.equal(block531.labTitle.it, "Fabbrica dei numeri primi");
  assert.equal(block531.labTitle.en, "The prime factory");
  for (const lang of ["de", "it", "en"] as const) {
    assert.ok(block531.short[lang].length > 10);
    assert.ok(block531.labGoal[lang].includes("70 XP"));
  }
  assert.equal(block531.lessons.length, 4);
  const kinds: string[] = [];
  for (const lesson of block531.lessons) {
    assert.ok(lesson.id.startsWith("531-"), lesson.id);
    assert.equal(lesson.explain.length, 3);
    assert.equal(lesson.terms.length, 3);
    assert.equal(lesson.animation.length, 5);
    assert.equal(lesson.example.steps.length, 3);
    assert.equal(lesson.remember.length, 3);
    assert.ok(lesson.check.answer >= 0 && lesson.check.answer < lesson.check.options.length);
    assert.equal(new Set(lesson.check.options).size, lesson.check.options.length);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(lesson.title[lang] && lesson.hook[lang] && lesson.mistake[lang]);
      assert.ok(lesson.explain.every((e) => e[lang].length > 20));
      assert.ok(lesson.animation.every((s) => s.caption[lang].length > 10));
      assert.ok(lesson.example.question[lang] && lesson.example.steps.every((s) => s[lang]));
      assert.ok(lesson.remember.every((r) => r[lang]));
      assert.ok(lesson.check.question[lang] && lesson.check.explain[lang]);
      assert.ok(lesson.terms.every((term) => term.de && term.gloss[lang]));
    }
    kinds.push(...lesson.animation.map((s) => s.visual.kind));
  }
  // visual richiesti: column (L1), tree (L2/L4), power/bars (L3)
  assert.ok(kinds.includes("column") && kinds.includes("tree"));
  assert.ok(kinds.includes("power") && kinds.includes("bars"));
  const perLesson = block531.lessons.map((l) => l.animation.map((s) => s.visual.kind));
  assert.ok(perLesson[0].includes("column"));
  assert.ok(perLesson[1].includes("tree"));
  assert.ok(perLesson[2].includes("power"));
  assert.ok(perLesson[3].includes("tree"));
});
