// Test blocco 5.3.2: generazione massiva (≥200 per tipo×livello),
// ricalcolo indipendente con evalTerm(params.expr), trappole e opzioni.
import { test } from "node:test";
import assert from "node:assert/strict";
import { evalTerm, seededRng } from "../lib/math.ts";
import { checkGenExercise } from "../lib/exercise-types.ts";
import { defs532 } from "../lib/gen/b532.ts";
import { block532 } from "../lib/blocks/b532.ts";

const N = 250; // per tipo × livello
const parseDE = (s: string) => Number(s.replace(/\./g, "").replace("−", "-"));

test("blocco 5.3.2: struttura", () => {
  assert.equal(block532.code, "5.3.2");
  assert.equal(block532.hours, 14);
  assert.equal(block532.available, true);
  assert.equal(block532.labXp, 60);
  assert.deepEqual(block532.prerequisites, ["5.1.2", "5.3.1"]);
  assert.equal(block532.lessons.length, 4);
  for (const lang of ["de", "it", "en"] as const) {
    assert.ok(block532.labTitle[lang].length > 0);
    assert.ok(block532.labGoal[lang].length > 0);
    assert.ok(block532.short[lang].length > 0);
  }
  for (const lesson of block532.lessons) {
    assert.ok(lesson.id.startsWith("532-"), lesson.id);
    assert.equal(lesson.animation.length, 5, lesson.id);
    assert.equal(lesson.remember.length, 3, lesson.id);
    for (const step of lesson.animation) {
      assert.equal(step.visual.kind, "term", lesson.id);
      if (step.visual.kind === "term" && step.visual.highlight) {
        assert.ok(
          step.visual.expr.includes(step.visual.highlight),
          `${lesson.id}: highlight "${step.visual.highlight}" non in "${step.visual.expr}"`,
        );
      }
      for (const lang of ["de", "it", "en"] as const) assert.ok(step.caption[lang]);
    }
    assert.ok(lesson.check.answer >= 0 && lesson.check.answer < lesson.check.options.length);
    assert.equal(new Set(lesson.check.options).size, lesson.check.options.length);
  }
});

test("defs532: tipi esatti", () => {
  assert.deepEqual(
    defs532.map((d) => d.type),
    ["precedence", "termBrackets", "distributive", "estimate", "backward"],
  );
  for (const d of defs532) assert.equal(d.block, "5.3.2");
});

for (const def of defs532) {
  for (const level of [1, 2, 3] as const) {
    test(`${def.type} livello ${level}: ${N} esercizi validi e ricalcolati`, () => {
      let optionsSeen = 0;
      let numericSeen = 0;
      for (let seed = 1; seed <= N; seed++) {
        const ex = def.generate(level, seededRng(seed * 7919 + level * 131));
        assert.equal(ex.type, def.type);
        assert.equal(ex.block, "5.3.2");
        assert.equal(ex.level, level);
        const problem = checkGenExercise(ex);
        assert.equal(problem, null, `seed ${seed}: ${problem} — ${JSON.stringify(ex.params)}`);

        const expr = ex.params.expr as string;
        assert.equal(typeof expr, "string", `seed ${seed}: params.expr mancante`);
        const recomputed = evalTerm(expr);
        assert.ok(Number.isFinite(recomputed), `seed ${seed}: evalTerm(${expr}) non finito`);

        if (ex.options) {
          optionsSeen++;
          // Con opzioni answer è l'indice; expr valuta al valore dell'opzione giusta.
          assert.equal(recomputed, ex.params.value, `seed ${seed}: evalTerm(${expr})=${recomputed} ≠ value`);
          assert.equal(new Set(ex.options).size, ex.options.length, `seed ${seed}: opzioni duplicate`);
          if (typeof ex.params.correctOption === "string") {
            assert.equal(ex.options[ex.answer], ex.params.correctOption, `seed ${seed}`);
          } else {
            assert.equal(parseDE(ex.options[ex.answer]), ex.params.value, `seed ${seed}`);
          }
        } else {
          numericSeen++;
          assert.equal(recomputed, ex.answer, `seed ${seed}: evalTerm(${expr})=${recomputed} ≠ answer ${ex.answer}`);
          assert.ok(Number.isInteger(ex.answer), `seed ${seed}: risposta non intera`);
        }

        // Trappole: mai uguali alla risposta, tag nella tassonomia del blocco.
        for (const trap of ex.traps) {
          assert.notEqual(trap.value, ex.answer, `seed ${seed}: trappola = risposta`);
          assert.ok(
            ["precedence-left-right", "distribute-minus", "sign-bracket", "generic"].includes(trap.tag),
            `seed ${seed}: tag ${trap.tag}`,
          );
        }
        assert.ok(
          ["precedence-left-right", "distribute-minus", "sign-bracket", "generic"].includes(ex.defaultTag),
        );

        if (def.type === "precedence") {
          // La trappola sinistra→destra esiste, è calcolata e diversa.
          const trap = ex.traps.find((tr) => tr.tag === "precedence-left-right");
          assert.ok(trap, `seed ${seed}: manca trappola sinistra→destra`);
          assert.equal(trap.value, ex.params.leftRight);
          assert.notEqual(trap.value, ex.answer, `seed ${seed}: sinistra→destra = risposta`);
          // Niente parentesi di raggruppamento (quelle di segno (−13) sono ok).
          assert.ok(!/\((?![−-]\d+\))/.test(expr), `seed ${seed}: precedence senza parentesi: ${expr}`);
        }
        if (def.type === "termBrackets") {
          assert.ok(expr.includes("("), `seed ${seed}: attese parentesi in ${expr}`);
          assert.ok(ex.traps.length >= 1, `seed ${seed}: manca trappola`);
        }
        if (def.type === "estimate") {
          const exact = ex.params.exact as number;
          const estimate = ex.params.value as number;
          assert.ok(estimate > 0, `seed ${seed}`);
          // La stima deve essere sensata: entro il 35% del valore esatto.
          assert.ok(
            Math.abs(estimate - exact) <= 0.35 * Math.abs(exact),
            `seed ${seed}: stima ${estimate} troppo lontana da ${exact} (${ex.params.origExpr})`,
          );
          if (ex.options) {
            // L'opzione giusta è la più vicina al valore esatto.
            const values = ex.options.map(parseDE);
            const best = values.reduce((bi, v, i) =>
              Math.abs(v - exact) < Math.abs(values[bi] - exact) ? i : bi, 0);
            assert.equal(ex.answer, best, `seed ${seed}: stima scelta non è la migliore`);
          }
        }
        if (def.type === "backward") {
          assert.equal(ex.sach, true, `seed ${seed}: backward deve essere sach`);
        }
      }
      // Entrambe le varianti (opzioni / numerica) compaiono dove previste.
      if (def.type === "distributive" || def.type === "estimate") {
        assert.ok(optionsSeen > 0 && numericSeen > 0, `${def.type}: varianti viste opt=${optionsSeen} num=${numericSeen}`);
      }
    });
  }
}
