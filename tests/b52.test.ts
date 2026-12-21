// Test blocco 5.2: generazione massiva (200 per tipo × livello) con
// ricalcolo indipendente dai params — non si fida del generatore.
import { test } from "node:test";
import assert from "node:assert/strict";
import { seededRng } from "../lib/math.ts";
import { checkGenExercise, type GenExercise } from "../lib/exercise-types.ts";
import { defs52 } from "../lib/gen/b52.ts";
import { block52 } from "../lib/blocks/b52.ts";

const N = 200;
const pt = (x: number, y: number) => `(${x}|${y})`;

function classifyIndependent(deg: number): string {
  if (deg < 90) return "spitz";
  if (deg === 90) return "recht";
  if (deg < 180) return "stumpf";
  if (deg === 180) return "gestreckt";
  if (deg < 360) return "ueberstumpf";
  return "voll";
}
const KIND_NAME: Record<string, string> = {
  spitz: "spitzer Winkel",
  recht: "rechter Winkel",
  stumpf: "stumpfer Winkel",
  gestreckt: "gestreckter Winkel",
  ueberstumpf: "überstumpfer Winkel",
  voll: "Vollwinkel",
};

// inclusioni attese (definizioni inclusive), tabella indipendente
const SUBSETS: Record<string, string[]> = {
  Quadrat: ["Quadrat", "Rechteck", "Raute", "Parallelogramm", "Trapez", "Viereck"],
  Rechteck: ["Rechteck", "Parallelogramm", "Trapez", "Viereck"],
  Raute: ["Raute", "Parallelogramm", "Trapez", "Viereck"],
  Parallelogramm: ["Parallelogramm", "Trapez", "Viereck"],
  Drachenviereck: ["Drachenviereck", "Viereck"],
  Trapez: ["Trapez", "Viereck"],
  Viereck: ["Viereck"],
};
const PROP_TRUE_FOR: Record<string, string[]> = {
  equalSides: ["Quadrat", "Raute"],
  rightAngles: ["Quadrat", "Rechteck"],
  oppParallel: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"],
  oppEqual: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"],
  oppAngles: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"],
  diagEqual: ["Quadrat", "Rechteck"],
  diagPerp: ["Quadrat", "Raute", "Drachenviereck"],
  diagBisect: ["Quadrat", "Rechteck", "Raute", "Parallelogramm"],
  onePairParallel: ["Quadrat", "Rechteck", "Raute", "Parallelogramm", "Trapez"],
  adjEqualPairs: ["Quadrat", "Raute", "Drachenviereck"],
  symmetryDiag: ["Quadrat", "Raute", "Drachenviereck"],
};

function verify(ex: GenExercise): void {
  const p = ex.params;
  assert.equal(checkGenExercise(ex), null, `${ex.type}: struttura`);
  assert.equal(ex.block, "5.2");
  for (const tr of ex.traps) assert.notEqual(tr.value, ex.answer, `${ex.type}: trappola = risposta`);
  if (ex.options) assert.equal(new Set(ex.options).size, ex.options.length, `${ex.type}: opzioni uniche`);

  switch (ex.type) {
    case "coordinates": {
      const x = p.x as number, y = p.y as number;
      assert.notEqual(x, y, "coordinate: x≠y così lo scambio è una vera trappola");
      if (p.variant === "read") {
        assert.equal(ex.options![ex.answer], pt(x, y));
        const trap = ex.traps.find((t) => t.tag === "coordinate-swap");
        assert.ok(trap, "trappola coordinate-swap presente");
        assert.equal(ex.options![trap.value], pt(y, x), "trappola = (y|x)");
        assert.deepEqual(
          ex.visual?.kind === "coord" ? [ex.visual.points[0].x, ex.visual.points[0].y] : null,
          [x, y]
        );
      } else if (p.variant === "place") {
        const cand = p.candidates as number[];
        assert.equal(cand.length, 8);
        const pairs = [0, 1, 2, 3].map((i) => [cand[2 * i], cand[2 * i + 1]]);
        assert.equal(new Set(pairs.map(([a, b]) => `${a},${b}`)).size, 4, "candidati distinti");
        assert.deepEqual(pairs[ex.answer], [x, y], "il candidato giusto è (x|y)");
        const trap = ex.traps.find((t) => t.tag === "coordinate-swap");
        assert.ok(trap);
        assert.deepEqual(pairs[trap.value], [y, x], "il candidato-trappola è (y|x)");
        assert.equal(ex.options![ex.answer], ["A", "B", "C", "D"][ex.answer]);
      } else {
        assert.equal(p.variant, "shift");
        const px = p.px as number, py = p.py as number;
        const dx = p.dx as number, dy = p.dy as number;
        assert.equal(x, px + dx, "Q.x = P.x + dx");
        assert.equal(y, py + dy, "Q.y = P.y + dy");
        assert.ok(x >= 0 && x <= 8 && y >= 0 && y <= 8, "Q nella griglia");
        assert.equal(ex.options![ex.answer], pt(x, y));
        const swapTraps = ex.traps.filter((t) => t.tag === "coordinate-swap");
        assert.ok(swapTraps.length >= 1, "trappola coordinate-swap presente");
        assert.ok(
          swapTraps.some((t) => ex.options![t.value] === pt(y, x)),
          "una trappola è Q scambiato (y|x)"
        );
      }
      break;
    }
    case "angleMeasure": {
      const deg = p.deg as number, trapDeg = p.trapDeg as number;
      assert.equal(ex.options![ex.answer], `${deg}°`);
      // supplementare ricalcolato: scala sbagliata del Geodreieck
      assert.equal(trapDeg, deg < 180 ? 180 - deg : 360 - deg, "trappola = supplementare");
      const trap = ex.traps.find((t) => t.tag === "angle-scale");
      assert.ok(trap);
      assert.equal(ex.options![trap.value], `${trapDeg}°`);
      assert.ok(![90, 180, 360].includes(deg), "niente angoli speciali ambigui");
      assert.equal(ex.visual?.kind === "angle" ? ex.visual.deg : null, deg);
      break;
    }
    case "angleTypes": {
      const deg = p.deg as number;
      const kind = classifyIndependent(deg);
      assert.equal(p.kind, kind, `classificazione di ${deg}°`);
      assert.equal(ex.options![ex.answer], KIND_NAME[kind]);
      // mai vicino ai confini, salvo gli angoli speciali esatti
      if (![90, 180, 360].includes(deg)) {
        for (const boundary of [90, 180, 360])
          assert.ok(Math.abs(deg - boundary) >= 15, `${deg}° troppo vicino a ${boundary}°`);
      }
      break;
    }
    case "quadrilaterals": {
      if (p.variant === "inclusion") {
        const a = p.a as string, b = p.b as string;
        assert.ok(SUBSETS[a].includes(b) && a !== b, `${a} ⊂ ${b} deve essere vero`);
        assert.ok(!SUBSETS[b].includes(a), `inclusione invertita ${b} ⊂ ${a} deve essere falsa`);
        const correct = ex.options![ex.answer];
        assert.ok(correct.includes(a) && correct.includes(b), "opzione giusta nomina a e b");
        assert.ok(correct.indexOf(a) < correct.indexOf(b), "direzione giusta: a prima di b");
        const trap = ex.traps.find((t) => t.tag === "quadrilateral-inclusion");
        assert.ok(trap, "trappola inclusione invertita presente");
        const trapText = ex.options![trap.value];
        assert.ok(trapText.indexOf(b) < trapText.indexOf(a), "trappola = inclusione invertita");
        // nessuna altra opzione vera: controllo via tabella indipendente
        for (const [i, opt] of ex.options!.entries()) {
          if (i === ex.answer) continue;
          const m = opt.match(/Jede[s]? (\w+) ist ein[e]? (\w+)\./);
          assert.ok(m, `opzione leggibile: ${opt}`);
          assert.ok(!SUBSETS[m[1]].includes(m[2]), `opzione falsa deve esserlo davvero: ${opt}`);
        }
      } else {
        assert.equal(p.variant, "property");
        const shape = p.shape as string, prop = p.prop as string;
        const optionProps = (p.optionProps as string).split(",");
        assert.equal(optionProps.length, ex.options!.length);
        assert.equal(optionProps[ex.answer], prop);
        assert.ok(PROP_TRUE_FOR[prop].includes(shape), `${prop} vera per ${shape}`);
        optionProps.forEach((id, i) => {
          if (i !== ex.answer)
            assert.ok(!PROP_TRUE_FOR[id].includes(shape), `${id} deve essere falsa per ${shape}`);
        });
      }
      break;
    }
    case "parallelPerp": {
      const ax = p.ax as number, ay = p.ay as number, bx = p.bx as number, by = p.by as number;
      const cx = p.cx as number, cy = p.cy as number, dx = p.dx as number, dy = p.dy as number;
      const u = [bx - ax, by - ay], v = [dx - cx, dy - cy];
      assert.ok(u[0] !== 0 || u[1] !== 0, "segmento AB non degenere");
      assert.ok(v[0] !== 0 || v[1] !== 0, "segmento CD non degenere");
      const cross = u[0] * v[1] - u[1] * v[0];
      const dot = u[0] * v[0] + u[1] * v[1];
      const expected = cross === 0 ? "parallel" : dot === 0 ? "senkrecht" : "weder";
      assert.equal(p.relation, expected, `relazione ricalcolata (cross=${cross}, dot=${dot})`);
      const expectedText = {
        parallel: "parallel zueinander (∥)",
        senkrecht: "senkrecht zueinander (⊥)",
        weder: "weder parallel noch senkrecht",
      }[expected];
      assert.equal(ex.options![ex.answer], expectedText);
      if (expected === "parallel")
        assert.notEqual((cx - ax) * u[1] - (cy - ay) * u[0], 0, "rette parallele distinte");
      const pts = [[ax, ay], [bx, by], [cx, cy], [dx, dy]].map(([x, y]) => `${x},${y}`);
      assert.equal(new Set(pts).size, 4, "punti distinti");
      break;
    }
    case "distancePointLine": {
      const px = p.px as number, py = p.py as number;
      const ax = p.ax as number, ay = p.ay as number, bx = p.bx as number, by = p.by as number;
      // formula generale punto-retta, indipendente dall'asse dichiarato
      const general = Math.abs((bx - ax) * (py - ay) - (by - ay) * (px - ax)) /
        Math.hypot(bx - ax, by - ay);
      assert.ok(Math.abs(general - ex.answer) < 1e-9, `distanza ricalcolata ${general} = risposta`);
      assert.ok(Number.isInteger(ex.answer) && ex.answer > 0, "distanza intera positiva");
      if (p.axis === "h") {
        assert.equal(ay, by);
        assert.equal(ex.answer, Math.abs(py - (p.k as number)));
        assert.ok(px >= Math.min(ax, bx) && px <= Math.max(ax, bx), "piede del Lot sul segmento");
      } else {
        assert.equal(ax, bx);
        assert.equal(ex.answer, Math.abs(px - (p.k as number)));
        assert.ok(py >= Math.min(ay, by) && py <= Math.max(ay, by), "piede del Lot sul segmento");
      }
      break;
    }
    default:
      assert.fail(`tipo inatteso: ${ex.type}`);
  }
}

test("defs52: i 6 tipi esatti del blocco 5.2", () => {
  assert.deepEqual(
    defs52.map((d) => d.type),
    ["coordinates", "angleMeasure", "angleTypes", "quadrilaterals", "parallelPerp", "distancePointLine"]
  );
  for (const d of defs52) {
    assert.equal(d.block, "5.2");
    for (const lang of ["de", "it", "en"] as const) assert.ok(d.name[lang].length > 0);
  }
});

for (const def of defs52) {
  for (const level of [1, 2, 3] as const) {
    test(`generazione ${def.type} livello ${level}: ${N} esercizi verificati indipendentemente`, () => {
      const rng = seededRng(5200 + level * 131 + def.type.length * 17);
      const answers = new Set<string>();
      for (let i = 0; i < N; i++) {
        const ex = def.generate(level, rng);
        assert.equal(ex.type, def.type);
        assert.equal(ex.level, level);
        verify(ex);
        answers.add(ex.options ? ex.options[ex.answer] : String(ex.answer));
      }
      assert.ok(answers.size >= 3, `${def.type} L${level}: varietà risposte (${answers.size})`);
    });
  }
}

test("block52: struttura, 4 lezioni complete, lab 70 XP", () => {
  assert.equal(block52.code, "5.2");
  assert.equal(block52.nameDe, "Geometrische Figuren und Lagebeziehungen");
  assert.equal(block52.hours, 14);
  assert.equal(block52.available, true);
  assert.equal(block52.labXp, 70);
  assert.deepEqual(block52.prerequisites, []);
  assert.equal(block52.labTitle.de, "Dynamische Geometrie");
  assert.equal(block52.labTitle.it, "Geometria dinamica");
  assert.equal(block52.labTitle.en, "Dynamic geometry");
  for (const lang of ["de", "it", "en"] as const) {
    assert.ok(block52.short[lang].length > 10, `short ${lang}`);
    assert.ok(block52.labGoal[lang].includes("70"), `labGoal ${lang} misurabile (70 XP)`);
  }
  assert.equal(block52.lessons.length, 4);
  const ids = new Set<string>();
  for (const lesson of block52.lessons) {
    assert.ok(lesson.id.startsWith("52-"), `id prefisso 52-: ${lesson.id}`);
    assert.ok(!ids.has(lesson.id), "id unici");
    ids.add(lesson.id);
    assert.ok(lesson.minutes >= 10 && lesson.minutes <= 25);
    assert.equal(lesson.explain.length, 3, `${lesson.id}: explain 3`);
    assert.equal(lesson.terms.length, 3, `${lesson.id}: terms 3`);
    assert.equal(lesson.animation.length, 5, `${lesson.id}: animation 5 passi`);
    assert.equal(lesson.example.steps.length, 3, `${lesson.id}: example 3 steps`);
    assert.equal(lesson.remember.length, 3, `${lesson.id}: remember 3`);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(lesson.title[lang] && lesson.hook[lang] && lesson.mistake[lang]);
      assert.ok(lesson.explain.every((e) => e[lang].length > 20));
      assert.ok(lesson.animation.every((s) => s.caption[lang].length > 10));
      assert.ok(lesson.example.question[lang] && lesson.example.steps.every((s) => s[lang]));
      assert.ok(lesson.remember.every((r) => r[lang]));
      assert.ok(lesson.check.question[lang] && lesson.check.explain[lang]);
      assert.ok(lesson.terms.every((term) => term.de && term.gloss[lang]));
    }
    assert.ok(lesson.check.answer >= 0 && lesson.check.answer < lesson.check.options.length);
    assert.equal(new Set(lesson.check.options).size, lesson.check.options.length);
    // visual con numeri veri: coord/angle/shape secondo la lezione
    for (const step of lesson.animation)
      assert.ok(["coord", "angle", "shape"].includes(step.visual.kind),
        `${lesson.id}: visual geometrico (${step.visual.kind})`);
  }
});
