// Test blocco 5.4.1: generazione massiva (200 per tipo x livello),
// ricalcolo indipendente dai params, valori puliti, trappole, struttura blocco.
import { test } from "node:test";
import assert from "node:assert/strict";
import { convertUnit, dreisatz, scaleToMap, scaleToReal, seededRng } from "../lib/math.ts";
import { checkGenExercise, type GenExercise } from "../lib/exercise-types.ts";
import { defs541 } from "../lib/gen/b541.ts";
import { block541 } from "../lib/blocks/b541.ts";

const TYPES = ["unitConvert", "moneyCalc", "timeConvert", "dreisatz", "mapScale", "estimateSize"];
const approx = (a: number, b: number, eps = 1e-9) => Math.abs(a - b) <= eps;
const isClean = (n: number) => approx(Math.round(n * 100) / 100, n, 1e-9);
// punto decimale inglese (es. 1.5 o 1.50) — il punto delle migliaia (1.500) è ok
const DECIMAL_POINT = /\d\.\d{1,2}(?!\d)/;

function recalc(ex: GenExercise): number {
  const p = ex.params;
  const num = (k: string) => p[k] as number;
  const str = (k: string) => p[k] as string;
  switch (ex.type) {
    case "unitConvert":
      return p.variant === "mixed"
        ? convertUnit(num("a"), str("kind"), str("from"), str("to"))
          + convertUnit(num("b"), str("kind"), str("sub"), str("to"))
        : convertUnit(num("value"), str("kind"), str("from"), str("to"));
    case "moneyCalc":
      switch (p.variant) {
        case "twoItems": return num("price") + num("price2");
        case "change": return num("bill") - num("price");
        case "total": return num("n") * num("price");
        case "twoStep": return num("bill") - num("n") * num("price");
        case "kgTotal": return num("qty") * num("price");
        default: throw new Error(`variante moneyCalc sconosciuta: ${p.variant}`);
      }
    case "timeConvert":
      switch (p.variant) {
        case "hToMin": return num("value") * 60;
        case "minToH": return num("value") / 60;
        case "minToS": return num("value") * 60;
        case "sToMin": return num("value") / 60;
        case "hmToMin": return num("h") * 60 + num("m");
        case "duration": return num("end") - num("start");
        case "remainder": return num("value") - num("h") * 60;
        case "daysToH": return num("value") * 24;
        default: throw new Error(`variante timeConvert sconosciuta: ${p.variant}`);
      }
    case "dreisatz":
      return p.variant === "reverse"
        ? dreisatz(num("b"), num("a"), num("money"))
        : dreisatz(num("a"), num("b"), num("c"));
    case "mapScale":
      return p.direction === "toReal"
        ? convertUnit(scaleToReal(num("mapCm"), num("k")), "length", "cm", str("realUnit"))
        : scaleToMap(convertUnit(num("realValue"), "length", str("realUnit"), "cm"), num("k"));
    case "estimateSize":
      return ex.options!.indexOf(str("correct"));
    default:
      throw new Error(`tipo sconosciuto: ${ex.type}`);
  }
}

test("defs541: i 6 tipi esatti del blocco 5.4.1", () => {
  assert.deepEqual(defs541.map((d) => d.type), TYPES);
  for (const d of defs541) {
    assert.equal(d.block, "5.4.1");
    for (const lang of ["de", "it", "en"] as const) assert.ok(d.name[lang], `${d.type} nome ${lang}`);
  }
});

const variantsSeen = new Map<string, Set<string>>();
const tagsSeen = new Map<string, Set<string>>();

for (const def of defs541) {
  for (const level of [1, 2, 3] as const) {
    test(`generazione ${def.type} livello ${level}: 200 esercizi validi, puliti, ricalcolati`, () => {
      const rng = seededRng(54100 + level * 1000 + TYPES.indexOf(def.type) * 77);
      for (let i = 0; i < 200; i++) {
        const ex = def.generate(level, rng);
        const ctx = `${def.type} L${level} #${i}: ${JSON.stringify(ex.params)}`;
        assert.equal(ex.type, def.type, ctx);
        assert.equal(ex.block, "5.4.1", ctx);
        assert.equal(ex.level, level, ctx);
        assert.equal(checkGenExercise(ex), null, ctx);

        // ricalcolo indipendente dai params
        assert.ok(approx(recalc(ex), ex.answer), `${ctx} ricalcolo ${recalc(ex)} != ${ex.answer}`);

        // valori puliti: risposta con max 2 decimali (indice opzioni escluso)
        if (!ex.options) assert.ok(isClean(ex.answer), `${ctx} risposta non pulita ${ex.answer}`);
        for (const [k, v] of Object.entries(ex.params)) {
          if (typeof v === "number") assert.ok(isClean(v), `${ctx} param ${k}=${v} non pulito`);
        }

        // unità impostata (estimateSize: unità dentro le opzioni) e tolerance decimali
        if (ex.type === "estimateSize") {
          assert.equal(ex.options!.length, 4, ctx);
          assert.ok(ex.options!.every((o) => /\d/.test(o) && /[a-zA-Z€]/.test(o)), `${ctx} opzioni con unità`);
        } else {
          assert.ok(ex.unit, `${ctx} unità mancante`);
          assert.ok((ex.tolerance ?? 0) > 0, `${ctx} tolerance mancante`);
        }
        if (ex.type === "moneyCalc") {
          assert.equal(ex.unit, "€", ctx);
          assert.equal(ex.tolerance, 0.001, ctx);
        }

        // trappole: pulite, diverse dalla risposta oltre la tolerance
        const tol = ex.tolerance ?? 0;
        for (const trap of ex.traps) {
          assert.ok(Math.abs(trap.value - ex.answer) > tol, `${ctx} trappola = risposta`);
          if (!ex.options) assert.ok(isClean(trap.value), `${ctx} trappola non pulita ${trap.value}`);
        }
        assert.ok(ex.traps.length >= 1, `${ctx} nessuna trappola`);

        // virgola decimale tedesca in tutti i testi, mai punto decimale
        const texts = [
          ex.prompt.de, ex.prompt.it, ex.prompt.en,
          ex.hint.de, ex.hint.it, ex.hint.en,
          ...ex.solution.flatMap((s) => [s.de, s.it, s.en]),
          ...(ex.options ?? []),
        ];
        for (const text of texts) {
          assert.ok(!DECIMAL_POINT.test(text), `${ctx} punto decimale in: ${text}`);
        }

        // copertura varianti/tag per i controlli finali
        const variant = String(ex.params.template ?? ex.params.variant ?? ex.params.direction ?? "");
        if (!variantsSeen.has(def.type)) variantsSeen.set(def.type, new Set());
        variantsSeen.get(def.type)!.add(variant);
        if (!tagsSeen.has(def.type)) tagsSeen.set(def.type, new Set());
        for (const trap of ex.traps) tagsSeen.get(def.type)!.add(trap.tag);
        tagsSeen.get(def.type)!.add(ex.defaultTag);
      }
    });
  }
}

test("copertura varianti e tag diagnostici PRD", () => {
  for (const type of TYPES) {
    assert.ok((variantsSeen.get(type)?.size ?? 0) >= 2, `${type}: poche varianti ${[...(variantsSeen.get(type) ?? [])]}`);
  }
  assert.ok((variantsSeen.get("estimateSize")?.size ?? 0) >= 8, "estimateSize: pochi scenari");
  assert.ok(tagsSeen.get("unitConvert")!.has("unit-factor"));
  assert.ok(tagsSeen.get("timeConvert")!.has("time-base100"));
  assert.ok(tagsSeen.get("dreisatz")!.has("dreisatz-inverse"));
  assert.ok(tagsSeen.get("mapScale")!.has("scale-factor"));
});

test("blocco 5.4.1: struttura, 4 lezioni, laboratorio", () => {
  assert.equal(block541.code, "5.4.1");
  assert.equal(block541.nameDe, "Geld, Länge, Masse und Zeit");
  assert.equal(block541.hours, 18);
  assert.equal(block541.available, true);
  assert.equal(block541.labXp, 70);
  assert.deepEqual(block541.prerequisites, ["5.1.1"]);
  assert.equal(block541.labTitle.de, "Markt und Maße");
  assert.equal(block541.labTitle.it, "Mercato e misure");
  assert.equal(block541.labTitle.en, "Market and measures");
  for (const lang of ["de", "it", "en"] as const) {
    assert.ok(block541.short[lang].length > 20, `short ${lang}`);
    assert.ok(block541.labGoal[lang].includes("20,00 €"), `labGoal budget ${lang}`);
    assert.ok(block541.labGoal[lang].includes("70 XP"), `labGoal XP ${lang}`);
  }

  assert.equal(block541.lessons.length, 4);
  const ids = new Set<string>();
  for (const lesson of block541.lessons) {
    assert.ok(lesson.id.startsWith("541-"), `id ${lesson.id}`);
    assert.ok(!ids.has(lesson.id), `id duplicato ${lesson.id}`);
    ids.add(lesson.id);
    assert.ok(lesson.minutes > 0);
    assert.equal(lesson.animation.length, 5, `${lesson.id}: animazione 5 passi`);
    assert.equal(lesson.remember.length, 3, `${lesson.id}: remember 3`);
    assert.ok(lesson.explain.length >= 3, `${lesson.id}: explain`);
    assert.ok(lesson.terms.length >= 3, `${lesson.id}: terms`);
    assert.ok(lesson.example.steps.length >= 2, `${lesson.id}: example steps`);
    assert.equal(lesson.check.options.length, 4, `${lesson.id}: check opzioni`);
    assert.ok(lesson.check.answer >= 0 && lesson.check.answer < 4, `${lesson.id}: check answer`);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(lesson.title[lang] && lesson.hook[lang] && lesson.mistake[lang], `${lesson.id} testi ${lang}`);
      assert.ok(lesson.check.question[lang] && lesson.check.explain[lang], `${lesson.id} check ${lang}`);
      for (const step of lesson.animation) assert.ok(step.caption[lang], `${lesson.id} caption ${lang}`);
      for (const opt of lesson.check.options) {
        assert.ok(!DECIMAL_POINT.test(opt), `${lesson.id} punto decimale in opzione: ${opt}`);
      }
    }
  }
  // visual richiesti per lezione: ladder, clock, table, bars/table
  const kinds = block541.lessons.map((l) => l.animation.map((s) => s.visual.kind));
  assert.ok(kinds[0].includes("ladder"), "L1 ladder");
  assert.ok(kinds[1].includes("clock") && kinds[1].includes("ladder"), "L2 clock+ladder");
  assert.ok(kinds[2].includes("table"), "L3 table");
  assert.ok(kinds[3].includes("bars") && kinds[3].includes("table"), "L4 bars+table");
});
