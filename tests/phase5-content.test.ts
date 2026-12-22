// Fase 5: contenuto Klasse 6, architettura multi-classe, Schulaufgabe K6.
import { test } from "node:test";
import assert from "node:assert/strict";
import { blocks } from "../lib/content.ts";
import { blocksForGrade, gradeOfBlock, parseGradeParam } from "../lib/classes.ts";
import { ALL_DEFS, defsForBlock, defsForGrade } from "../lib/gen/index.ts";
import { checkGenExercise, generateAtLevel } from "../lib/exercise-types.ts";
import { seededRng } from "../lib/math.ts";
import { lessonInteractions } from "../lib/lesson-interactions.ts";
import { evaluateManip } from "../lib/lesson-interactions.ts";
import { pickCalcDefs, makeSachPairK6 } from "../lib/schulaufgabe.ts";
import { reviewDefs, weakestTagsForGrade } from "../lib/adaptive.ts";
import { emptyProgress } from "../lib/progress-types.ts";

const K6_CODES = ["6.1.1", "6.1.2", "6.1.3", "6.1.4", "6.1.5", "6.2.1", "6.2.2", "6.3"];

test("architettura multi-classe: Klasse 5 intatta, Klasse 6 completa", () => {
  assert.equal(blocksForGrade(5).length, 7);
  assert.equal(blocksForGrade(5).reduce((n, b) => n + b.lessons.length, 0), 28);
  const k6 = blocksForGrade(6);
  assert.deepEqual(k6.map((b) => b.code), K6_CODES);
  assert.equal(k6.reduce((n, b) => n + b.lessons.length, 0), 32);
  assert.equal(k6.reduce((n, b) => n + b.hours, 0), 112);
  assert.equal(blocks.length, 15);
  const ids = blocks.flatMap((b) => b.lessons.map((l) => l.id));
  assert.equal(new Set(ids).size, ids.length, "id lezione duplicati");
  for (const b of k6) {
    assert.equal(b.grade, 6);
    assert.equal(b.lessons.length, 4, b.code);
    assert.ok(b.labXp > 0 && b.labTitle.de && b.labGoal.it && b.labGoal.en, b.code);
  }
  assert.equal(gradeOfBlock("6.3"), 6);
  assert.equal(gradeOfBlock("5.2"), 5);
  assert.equal(parseGradeParam("6"), 6);
  assert.equal(parseGradeParam("99", 5), 5);
  assert.equal(parseGradeParam(null, 6), 6);
});

test("ogni lezione Klasse 6 ha interazione completa e manipolazione raggiungibile", () => {
  for (const b of blocksForGrade(6)) {
    for (const lesson of b.lessons) {
      const inter = lessonInteractions[lesson.id];
      assert.ok(inter, `interazione mancante ${lesson.id}`);
      for (const lang of ["de", "it", "en"] as const) {
        assert.ok(inter.mission[lang] && inter.tryIt[lang], lesson.id);
        assert.ok(inter.predict.question[lang] && inter.checkpoint.question[lang], lesson.id);
      }
      const initial = inter.manip.controls.map((c) => c.initial);
      assert.equal(evaluateManip(inter.manip, initial).reached, false,
        `${lesson.id}: obiettivo già raggiunto all'inizio`);
      // esiste una combinazione dei controlli che raggiunge l'obiettivo
      const grids = inter.manip.controls.map((c) => {
        const vals: number[] = [];
        for (let v = c.min; v <= c.max + 1e-9; v += c.step) vals.push(Math.round(v * 1e6) / 1e6);
        return vals;
      });
      let reachable = false;
      const combos = grids.reduce<number[][]>(
        (acc, vals) => acc.flatMap((a) => vals.map((v) => [...a, v])), [[]]);
      for (const combo of combos.slice(0, 20000)) {
        if (evaluateManip(inter.manip, combo).reached) { reachable = true; break; }
      }
      assert.ok(reachable, `${lesson.id}: obiettivo manipolazione irraggiungibile`);
    }
  }
});

test("esercizi Klasse 6: >=5 tipi + Boss + Sach per blocco, generati validi", () => {
  for (const code of K6_CODES) {
    const defs = defsForBlock(code);
    const base = defs.filter((d) => !d.boss && !d.sach);
    assert.ok(base.length >= 5, `${code}: solo ${base.length} tipi base`);
    assert.ok(defs.some((d) => d.boss), `${code}: Boss mancante`);
    assert.ok(defs.some((d) => d.sach), `${code}: Sachaufgabe mancante`);
    for (const def of defs) {
      for (const level of [1, 2, 3, 4] as const) {
        for (let seed = 0; seed < 60; seed++) {
          const ex = generateAtLevel(def, level, seededRng(seed * 7919 + level));
          const problem = checkGenExercise(ex);
          assert.equal(problem, null, `${def.type} L${level} seed ${seed}: ${problem}`);
          assert.equal(ex.block, code);
        }
      }
    }
  }
  const types = ALL_DEFS.map((d) => d.type);
  assert.equal(new Set(types).size, types.length, "tipi esercizio duplicati");
  assert.ok(defsForGrade(6).length >= 56, `tipi K6: ${defsForGrade(6).length}`);
  assert.ok(defsForGrade(5).length >= 60, `tipi K5: ${defsForGrade(5).length}`);
});

test("Schulaufgabe Klasse 6: Sach garantita, niente Boss, coppia K6 valida", () => {
  for (const code of [...K6_CODES, "mixed"]) {
    const pool = code === "mixed" ? defsForGrade(6) : defsForBlock(code);
    for (let seed = 0; seed < 100; seed++) {
      const picked = pickCalcDefs(pool, seededRng(seed * 31 + 7), 5);
      assert.equal(picked.length, 5, code);
      assert.ok(picked.every((d) => !d.boss), code);
      assert.ok(picked.some((d) => d.sach), `${code} seed ${seed}: Sach mancante`);
      assert.ok(picked.every((d) => parseInt(d.block, 10) === 6), code);
    }
  }
  for (let seed = 0; seed < 200; seed++) {
    const pair = makeSachPairK6("6.3", seededRng(seed));
    assert.equal(checkGenExercise(pair.reasoning), null);
    assert.equal(checkGenExercise(pair.numeric), null);
    assert.ok(pair.numeric.sach && pair.reasoning.sach);
  }
});

test("ripasso adattivo filtrato per classe", () => {
  const p = {
    ...emptyProgress, currentGrade: 6,
    errors: { "fraction-add-denominators": 5, "negative-order": 9 },
    attempts: { "fraction-add-denominators": 6, "negative-order": 10 },
  };
  const weak6 = weakestTagsForGrade(p, 6);
  assert.ok(weak6.some((w) => w.tag === "fraction-add-denominators"));
  assert.ok(!weak6.some((w) => w.tag === "negative-order"));
  const defs = reviewDefs(p, 6, 6);
  assert.ok(defs.length > 0);
  assert.ok(defs.every((d) => parseInt(d.block, 10) === 6));
});
