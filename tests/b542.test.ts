// Test blocco 5.4.2 Flächeninhalt: generazione massiva (≥200 per tipo×livello),
// controlli strutturali e ricalcolo indipendente dai params.
import { test } from "node:test";
import assert from "node:assert/strict";
import { seededRng } from "../lib/math.ts";
import { checkGenExercise, type GenExercise } from "../lib/exercise-types.ts";
import { defs542 } from "../lib/gen/b542.ts";
import { block542 } from "../lib/blocks/b542.ts";

const PER_COMBO = 250;

// Fattori area verso m², scritti qui indipendentemente da lib/math.ts.
const AREA_TO_M2: Record<string, number> = {
  "mm²": 0.000001, "cm²": 0.0001, "dm²": 0.01, "m²": 1,
  a: 100, ha: 10000, "km²": 1000000,
};

function expected(ex: GenExercise): number {
  const p = ex.params as Record<string, number | string>;
  switch (ex.type) {
    case "areaRect":
      return (p.w as number) * (p.h as number);
    case "perimeterRect":
      return 2 * ((p.w as number) + (p.h as number));
    case "areaUnits":
      return ((p.value as number) * AREA_TO_M2[p.from as string]) / AREA_TO_M2[p.to as string];
    case "areaComposite": {
      const w = p.w as number, h = p.h as number;
      const cutW = p.cutW as number, cutH = p.cutH as number;
      // due strade indipendenti: completamento e scomposizione devono coincidere
      const byComplete = w * h - cutW * cutH;
      const bySplit = (w - cutW) * h + cutW * (h - cutH);
      assert.equal(byComplete, bySplit, "completamento ≠ scomposizione");
      return byComplete;
    }
    case "cuboidSurface": {
      const a = p.a as number, b = p.b as number, c = p.c as number;
      return 2 * (a * b + a * c + b * c);
    }
    default:
      throw new Error(`tipo sconosciuto ${ex.type}`);
  }
}

test("defs542: 5 tipi esatti del blocco 5.4.2", () => {
  assert.deepEqual(
    defs542.map((d) => d.type).sort(),
    ["areaComposite", "areaRect", "areaUnits", "cuboidSurface", "perimeterRect"]
  );
  for (const d of defs542) {
    assert.equal(d.block, "5.4.2");
    for (const lang of ["de", "it", "en"] as const) assert.ok(d.name[lang], `nome ${lang}`);
  }
});

for (const def of defs542) {
  for (const level of [1, 2, 3] as const) {
    test(`${def.type} livello ${level}: ${PER_COMBO} esercizi validi e ricalcolati`, () => {
      const rng = seededRng(542000 + level * 1000 + def.type.length * 77 + def.type.charCodeAt(0));
      for (let i = 0; i < PER_COMBO; i++) {
        const ex = def.generate(level, rng);
        assert.equal(ex.type, def.type);
        assert.equal(ex.block, "5.4.2");
        assert.equal(ex.level, level);
        const problem = checkGenExercise(ex);
        assert.equal(problem, null, `${def.type} L${level} #${i}: ${problem}`);
        const want = expected(ex);
        assert.ok(
          Math.abs(ex.answer - want) < 1e-9,
          `${def.type} L${level} #${i}: risposta ${ex.answer} ≠ ricalcolo ${want} params=${JSON.stringify(ex.params)}`
        );
        // trappole: mai uguali alla risposta, mai duplicate, tag del blocco
        const trapValues = ex.traps.map((t) => t.value);
        assert.equal(new Set(trapValues).size, trapValues.length, "trappole duplicate");
        for (const trap of ex.traps) {
          assert.ok(Math.abs(trap.value - ex.answer) > (ex.tolerance ?? 0), "trappola = risposta");
          assert.ok(
            ["area-perimeter", "area-unit-factor", "cuboid-double-count", "generic"].includes(trap.tag),
            `tag inatteso ${trap.tag}`
          );
        }
        assert.ok(ex.traps.length >= 2, "almeno 2 trappole diagnostiche");
      }
    });
  }
}

test("areaRect/perimeterRect: trappola incrociata area↔perimetro sempre presente", () => {
  const rng = seededRng(4242);
  for (const def of defs542.filter((d) => d.type === "areaRect" || d.type === "perimeterRect")) {
    for (let i = 0; i < 200; i++) {
      const ex = def.generate(((i % 3) + 1) as 1 | 2 | 3, rng);
      const p = ex.params as Record<string, number>;
      const cross = def.type === "areaRect" ? 2 * (p.w + p.h) : p.w * p.h;
      const trap = ex.traps.find((t) => t.value === cross);
      assert.ok(trap, `${def.type}: manca trappola incrociata ${cross}`);
      assert.equal(trap.tag, "area-perimeter");
      assert.equal(ex.visual?.kind, "rect");
      assert.ok(ex.unit === "cm²" || ex.unit === "cm" || ex.unit === "m");
    }
  }
});

test("areaUnits: trappola = fattore lineare (un gradino da 10 invece di 100)", () => {
  const def = defs542.find((d) => d.type === "areaUnits")!;
  const rng = seededRng(777);
  for (let i = 0; i < 300; i++) {
    const ex = def.generate(((i % 3) + 1) as 1 | 2 | 3, rng);
    const trap = ex.traps.find((t) => t.tag === "area-unit-factor");
    assert.ok(trap, "manca trappola area-unit-factor");
    // la trappola usa il fattore lineare: dista dalla risposta di 10 per gradino
    const ratio = Math.max(ex.answer, trap.value) / Math.min(ex.answer, trap.value);
    assert.ok([10, 100, 1000].some((r) => Math.abs(ratio - r) < 1e-9),
      `rapporto trappola/risposta ${ratio} non è una potenza di 10`);
    assert.equal(ex.visual?.kind, "ladder");
  }
});

test("areaComposite: trappola rettangolo intero senza taglio", () => {
  const def = defs542.find((d) => d.type === "areaComposite")!;
  const rng = seededRng(31337);
  for (let i = 0; i < 200; i++) {
    const ex = def.generate(((i % 3) + 1) as 1 | 2 | 3, rng);
    const p = ex.params as Record<string, number>;
    assert.ok(ex.traps.some((t) => t.value === p.w * p.h), "manca trappola rettangolo intero");
    assert.ok(p.cutW < p.w && p.cutH < p.h, "taglio fuori figura");
    assert.equal(ex.visual?.kind, "rect");
    if (ex.visual?.kind === "rect") {
      assert.equal(ex.visual.cutW, p.cutW);
      assert.equal(ex.visual.cutH, p.cutH);
    }
    assert.equal(ex.unit, "cm²");
  }
});

test("cuboidSurface: trappole coppia dimenticata, metà e volume", () => {
  const def = defs542.find((d) => d.type === "cuboidSurface")!;
  const rng = seededRng(2026);
  for (let i = 0; i < 300; i++) {
    const ex = def.generate(((i % 3) + 1) as 1 | 2 | 3, rng);
    const p = ex.params as Record<string, number>;
    const half = p.a * p.b + p.a * p.c + p.b * p.c;
    const missingPair = 2 * (p.a * p.b + p.a * p.c);
    const volume = p.a * p.b * p.c;
    assert.ok(ex.traps.some((t) => t.value === half && t.tag === "cuboid-double-count"), "manca trappola metà");
    assert.ok(ex.traps.some((t) => t.value === missingPair), "manca trappola coppia dimenticata");
    assert.ok(ex.traps.some((t) => t.value === volume), "manca trappola volume");
    assert.equal(ex.visual?.kind, "cuboid");
    assert.equal(ex.unit, "cm²");
  }
});

test("block542: struttura, 4 lezioni, animazioni da 5 passi, laboratorio", () => {
  assert.equal(block542.code, "5.4.2");
  assert.equal(block542.nameDe, "Flächeninhalt");
  assert.equal(block542.hours, 16);
  assert.equal(block542.available, true);
  assert.equal(block542.labXp, 70);
  assert.deepEqual(block542.prerequisites, ["5.4.1"]);
  assert.equal(block542.labTitle.de, "Fliese das Zimmer");
  assert.equal(block542.labTitle.it, "Pavimenta la stanza");
  assert.equal(block542.labTitle.en, "Tile the room");
  for (const lang of ["de", "it", "en"] as const) {
    assert.ok(block542.short[lang].length > 10, `short ${lang}`);
    assert.ok(block542.labGoal[lang].includes("70 XP"), `labGoal misurabile ${lang}`);
  }
  assert.equal(block542.lessons.length, 4);
  const ids = new Set<string>();
  for (const lesson of block542.lessons) {
    assert.ok(lesson.id.startsWith("542-"), `id ${lesson.id}`);
    assert.ok(!ids.has(lesson.id), "id duplicato");
    ids.add(lesson.id);
    assert.equal(lesson.animation.length, 5, `${lesson.id}: animazione ≠ 5 passi`);
    assert.equal(lesson.remember.length, 3);
    assert.ok(lesson.explain.length >= 3);
    assert.ok(lesson.terms.length >= 3);
    assert.ok(lesson.example.steps.length >= 3);
    assert.equal(lesson.check.options.length, 4);
    assert.ok(lesson.check.answer >= 0 && lesson.check.answer < 4);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(lesson.title[lang] && lesson.hook[lang] && lesson.mistake[lang], `${lesson.id} ${lang}`);
      for (const step of lesson.animation) assert.ok(step.caption[lang], `${lesson.id} caption ${lang}`);
    }
  }
});
