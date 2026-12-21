// Fase 4 filone 1 — lezioni interattive: copertura dati, validità
// predict/checkpoint, valutazione pura delle manipolazioni, testi DE/IT/EN.
import { test } from "node:test";
import assert from "node:assert/strict";
import { blocks } from "../lib/content.ts";
import {
  SESSION_XP, SESSION_XP_MAX, evaluateManip, formatNum,
  lessonInteractions, lessonUi, type Choice, type Manip,
} from "../lib/lesson-interactions.ts";

const LANGS = ["de", "it", "en"] as const;
const lessons = blocks.flatMap((b) => b.lessons.map((l) => ({ block: b, lesson: l })));

function assertL(text: Record<string, string>, where: string) {
  for (const lang of LANGS) {
    assert.ok(typeof text[lang] === "string" && text[lang].trim().length > 0,
      `${where}: testo ${lang} vuoto`);
  }
}

function assertChoice(choice: Choice, where: string) {
  assertL(choice.question, `${where} question`);
  assertL(choice.hint, `${where} hint`);
  assertL(choice.feedback, `${where} feedback`);
  assert.ok(choice.options.length >= 3 && choice.options.length <= 5,
    `${where}: ${choice.options.length} opzioni`);
  assert.ok(Number.isInteger(choice.answer)
    && choice.answer >= 0 && choice.answer < choice.options.length,
  `${where}: answer ${choice.answer} fuori range`);
  for (const lang of LANGS) {
    const opts = choice.options.map((o) => o[lang].trim());
    assert.ok(opts.every((o) => o.length > 0), `${where}: opzione ${lang} vuota`);
    assert.equal(new Set(opts).size, opts.length, `${where}: opzioni ${lang} duplicate`);
  }
}

/** Tutti i valori raggiungibili di un controllo (griglia min..max a passo step). */
function controlValues(manip: Manip, i: number): number[] {
  const c = manip.controls[i];
  const values: number[] = [];
  const n = Math.round((c.max - c.min) / c.step);
  for (let k = 0; k <= n; k++) values.push(Math.round((c.min + k * c.step) * 1e6) / 1e6);
  return values;
}

test("copertura: 28 lezioni, ognuna con missione/predict/checkpoint/manipolazione/prova-tu", () => {
  assert.equal(lessons.length, 28);
  assert.equal(Object.keys(lessonInteractions).length, 28);
  let withManip = 0;
  for (const b of blocks) {
    const complete = b.lessons.filter((l) => lessonInteractions[l.id]?.manip).length;
    assert.ok(complete >= 2, `${b.code}: solo ${complete} lezioni complete (minimo 2)`);
    for (const l of b.lessons) {
      const inter = lessonInteractions[l.id];
      assert.ok(inter, `${l.id}: overlay mancante`);
      assertL(inter.mission, `${l.id} mission`);
      assertL(inter.tryIt, `${l.id} tryIt`);
      assertChoice(inter.predict, `${l.id} predict`);
      assertChoice(inter.checkpoint, `${l.id} checkpoint`);
      if (inter.manip) withManip++;
    }
  }
  assert.ok(withManip >= 14, `manipolazioni: ${withManip} (minimo 14)`);
  assert.equal(withManip, 28, "manipolazione sensata su tutte le 28 lezioni");
  // Nessuna chiave orfana nell'overlay.
  const ids = new Set(lessons.map(({ lesson }) => lesson.id));
  for (const key of Object.keys(lessonInteractions)) assert.ok(ids.has(key), `chiave orfana ${key}`);
});

test("manipolazioni: obiettivo raggiungibile, non già raggiunto all'avvio, controlli validi", () => {
  for (const { lesson } of lessons) {
    const manip = lessonInteractions[lesson.id].manip;
    assert.ok(manip.controls.length >= 1 && manip.controls.length <= 2, lesson.id);
    for (const c of manip.controls) {
      assertL(c.label, `${lesson.id} control label`);
      assert.ok(c.min <= c.initial && c.initial <= c.max, `${lesson.id}: initial fuori range`);
      assert.ok(c.step > 0 && c.max >= c.min, `${lesson.id}: step/range non validi`);
      const steps = (c.initial - c.min) / c.step;
      assert.ok(Math.abs(steps - Math.round(steps)) < 1e-9,
        `${lesson.id}: initial non sulla griglia dello step`);
    }
    assertL(manip.title, `${lesson.id} manip title`);
    assertL(manip.instruction, `${lesson.id} manip instruction`);
    assertL(manip.resultLabel, `${lesson.id} resultLabel`);
    assertL(manip.targetLabel, `${lesson.id} targetLabel`);
    assertL(manip.success, `${lesson.id} success`);
    assertL(manip.hint, `${lesson.id} manip hint`);

    const initial = manip.controls.map((c) => c.initial);
    assert.equal(evaluateManip(manip, initial).reached, false,
      `${lesson.id}: obiettivo già raggiunto all'avvio`);

    // Brute-force sulla griglia dei controlli: l'obiettivo deve essere raggiungibile.
    const grids = manip.controls.map((_, i) => controlValues(manip, i));
    let reachable = false;
    const combos = grids.length === 1
      ? grids[0].map((a) => [a])
      : grids[0].flatMap((a) => grids[1].map((b) => [a, b]));
    for (const values of combos) {
      if (evaluateManip(manip, values).reached) { reachable = true; break; }
    }
    assert.ok(reachable, `${lesson.id}: obiettivo non raggiungibile`);
  }
});

test("evaluateManip: calcolo reale per ogni tipo (raggiunto / non raggiunto)", () => {
  const base = {
    title: { de: "t", it: "t", en: "t" }, instruction: { de: "i", it: "i", en: "i" },
    resultLabel: { de: "r", it: "r", en: "r" }, targetLabel: { de: "z", it: "z", en: "z" },
    success: { de: "s", it: "s", en: "s" }, hint: { de: "h", it: "h", en: "h" },
  };
  const ctrl = (initial: number) => ({
    label: { de: "x", it: "x", en: "x" }, min: -100, max: 10000, step: 1, initial,
  });

  // scale: 30 + (-45) = -15 (saldo), 3,45 € -> 345 ct
  const balance: Manip = { ...base, kind: "scale", controls: [ctrl(0)], factor: 1, offset: 30, target: -15 };
  assert.deepEqual(evaluateManip(balance, [-45]), { result: -15, reached: true });
  assert.equal(evaluateManip(balance, [0]).reached, false);
  const cents: Manip = { ...base, kind: "scale", controls: [ctrl(2)], factor: 100, target: 345 };
  assert.equal(evaluateManip(cents, [3.45]).reached, true);

  // sum / product (piastrelle)
  const sum: Manip = { ...base, kind: "sum", controls: [ctrl(37), ctrl(58)], target: 100 };
  assert.deepEqual(evaluateManip(sum, [37, 63]), { result: 100, reached: true });
  assert.equal(evaluateManip(sum, [37, 58]).reached, false);
  const tiles: Manip = { ...base, kind: "product", controls: [ctrl(4), ctrl(4)], target: 21 };
  assert.deepEqual(evaluateManip(tiles, [7, 3]), { result: 21, reached: true });
  assert.equal(evaluateManip(tiles, [4, 4]).reached, false);

  // line / angle
  const line: Manip = { ...base, kind: "line", controls: [ctrl(10)], target: 35 };
  assert.equal(evaluateManip(line, [35]).reached, true);
  assert.equal(evaluateManip(line, [30]).reached, false);
  const angle: Manip = { ...base, kind: "angle", controls: [ctrl(120)], target: 65 };
  assert.deepEqual(evaluateManip(angle, [65]), { result: 65, reached: true });

  // round: 8.349 -> 8.300 (non raggiunto), 8.350 -> 8.400 (raggiunto)
  const round: Manip = { ...base, kind: "round", controls: [ctrl(8320)], place: 100, target: 8400 };
  assert.deepEqual(evaluateManip(round, [8349]), { result: 8300, reached: false });
  assert.deepEqual(evaluateManip(round, [8350]), { result: 8400, reached: true });

  // abs: Betrag |-9| = 9; Abstand |7-3| = 4
  const betrag: Manip = { ...base, kind: "abs", controls: [ctrl(-3)], offset: 0, target: 9 };
  assert.deepEqual(evaluateManip(betrag, [-9]), { result: 9, reached: true });
  assert.equal(evaluateManip(betrag, [-3]).reached, false);
  const abstand: Manip = { ...base, kind: "abs", controls: [ctrl(5)], offset: 3, target: 4 };
  assert.deepEqual(evaluateManip(abstand, [7]), { result: 4, reached: true });

  // digitsum + multipleOf: start non conta, nuovo valore divisibile sì
  const digi: Manip = { ...base, kind: "digitsum", controls: [ctrl(216)], multipleOf: 3, target: 0 };
  assert.deepEqual(evaluateManip(digi, [216]), { result: 9, reached: false }); // è lo start
  assert.deepEqual(evaluateManip(digi, [219]), { result: 12, reached: true });
  assert.equal(evaluateManip(digi, [214]).reached, false);

  // power: 2^5 = 32
  const power: Manip = { ...base, kind: "power", controls: [ctrl(3)], base: 2, target: 32 };
  assert.deepEqual(evaluateManip(power, [5]), { result: 32, reached: true });
  assert.equal(evaluateManip(power, [4]).reached, false);

  // coord: entrambe le coordinate devono combaciare
  const coord: Manip = { ...base, kind: "coord", controls: [ctrl(0), ctrl(0)], target: 3, target2: 2 };
  assert.equal(evaluateManip(coord, [3, 2]).reached, true);
  assert.equal(evaluateManip(coord, [2, 3]).reached, false);
  assert.equal(evaluateManip(coord, [3, 0]).reached, false);
});

test("XP di sessione: 4 tappe da 5 = 20, inclusi nei +20 di completamento", () => {
  assert.deepEqual({ ...SESSION_XP }, { predict: 5, manip: 5, checkpoint: 5, miniCheck: 5 });
  assert.equal(SESSION_XP_MAX, 20);
});

test("testi UI locali completi DE/IT/EN e formatNum con virgola DE/IT", () => {
  const walk = (v: unknown, where: string) => {
    if (v && typeof v === "object") {
      const rec = v as Record<string, unknown>;
      if (LANGS.every((l) => typeof rec[l] === "string")) assertL(rec as Record<string, string>, where);
      else for (const [k, sub] of Object.entries(rec)) walk(sub, `${where}.${k}`);
    }
  };
  walk(lessonUi, "lessonUi");
  assert.equal(formatNum(1234.5, "de", 1), "1.234,5");
  assert.equal(formatNum(1234.5, "it", 1), "1.234,5");
  assert.equal(formatNum(1234.5, "en", 1), "1,234.5");
  assert.equal(formatNum(-15, "de"), "−15");
});
