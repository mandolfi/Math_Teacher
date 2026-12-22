import { test } from "node:test";
import assert from "node:assert/strict";
import { blocks } from "../lib/content.ts";
import { ALL_DEFS, defsForBlock, TAG_TO_TYPES } from "../lib/gen/index.ts";
import { checkGenExercise } from "../lib/exercise-types.ts";
import { seededRng } from "../lib/math.ts";
import { errorFeedback, errorNames } from "../lib/i18n.ts";

test("curriculum: 15 blocchi Klasse 5+6 in ordine, ore ufficiali, totale 224", () => {
  assert.deepEqual(blocks.map((b) => b.code),
    ["5.1.1", "5.1.2", "5.2", "5.3.1", "5.3.2", "5.4.1", "5.4.2",
     "6.1.1", "6.1.2", "6.1.3", "6.1.4", "6.1.5", "6.2.1", "6.2.2", "6.3"]);
  assert.deepEqual(blocks.map((b) => b.hours),
    [12, 18, 14, 20, 14, 18, 16, 13, 11, 15, 14, 15, 12, 12, 20]);
  assert.equal(blocks.reduce((s, b) => s + b.hours, 0), 224);
  for (const b of blocks) {
    assert.equal(b.available, true, b.code);
    assert.ok(b.nameDe.length > 5, b.code);
    assert.ok(b.labXp >= 40 && b.labXp <= 80, `${b.code} labXp`);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(b.short[lang] && b.labTitle[lang] && b.labGoal[lang], `${b.code} ${lang}`);
    }
  }
});

test("60 lezioni con struttura fissa completa", () => {
  const ids = new Set<string>();
  let total = 0;
  for (const b of blocks) {
    assert.equal(b.lessons.length, 4, b.code);
    for (const l of b.lessons) {
      total++;
      assert.ok(!ids.has(l.id), `id duplicato ${l.id}`);
      ids.add(l.id);
      assert.ok(l.minutes >= 8 && l.minutes <= 20, l.id);
      assert.ok(l.explain.length >= 3, l.id);
      assert.ok(l.terms.length >= 3, l.id);
      assert.ok(l.animation.length >= 4, l.id); // fase 5: 4-5 step con numeri veri
      assert.ok(l.example.steps.length >= 2, l.id);
      assert.equal(l.remember.length, 3, l.id);
      assert.ok(l.check.options.length >= 3, l.id);
      assert.ok(l.check.answer >= 0 && l.check.answer < l.check.options.length, l.id);
      assert.equal(new Set(l.check.options).size, l.check.options.length, l.id);
      for (const lang of ["de", "it", "en"] as const) {
        assert.ok(l.title[lang] && l.hook[lang] && l.mistake[lang], `${l.id} ${lang}`);
        assert.ok(l.explain.every((e) => e[lang]), `${l.id} explain ${lang}`);
        assert.ok(l.animation.every((a) => a.caption[lang]), `${l.id} anim ${lang}`);
        assert.ok(l.check.question[lang] && l.check.explain[lang], `${l.id} check ${lang}`);
      }
    }
  }
  assert.equal(total, 60);
});

test("esercizi: ogni blocco ha tipi propri, generazione valida", () => {
  const types = new Set<string>();
  for (const b of blocks) {
    const defs = defsForBlock(b.code);
    assert.ok(defs.length >= 5, `${b.code}: solo ${defs.length} tipi`);
    for (const d of defs) {
      assert.ok(!types.has(d.type), `tipo duplicato ${d.type}`);
      types.add(d.type);
      for (const level of [1, 2, 3] as const) {
        const rng = seededRng(level * 1000 + d.type.length);
        for (let i = 0; i < 60; i++) {
          const ex = d.generate(level, rng);
          assert.equal(ex.block, b.code);
          assert.equal(checkGenExercise(ex), null, `${d.type} L${level}: ${JSON.stringify(ex)}`);
        }
      }
    }
  }
  assert.ok(ALL_DEFS.length >= 35, `tipi totali ${ALL_DEFS.length}`);
});

test("tassonomia: ogni tag usato ha feedback e nome in 3 lingue", () => {
  const used = new Set<string>();
  for (const d of ALL_DEFS) {
    const ex = d.generate(2, seededRng(7));
    used.add(ex.defaultTag);
    for (const t of ex.traps) used.add(t.tag);
  }
  for (const tag of used) {
    assert.ok(errorFeedback[tag], `feedback mancante ${tag}`);
    assert.ok(errorNames[tag], `nome mancante ${tag}`);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(errorFeedback[tag][lang].length > 20, `${tag} ${lang}`);
    }
  }
  // mappa ripasso: tipi referenziati esistono
  for (const [tag, types] of Object.entries(TAG_TO_TYPES)) {
    for (const t of types ?? []) {
      assert.ok(ALL_DEFS.some((d) => d.type === t), `${tag} -> tipo inesistente ${t}`);
    }
  }
});
