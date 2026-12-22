// Fase 5: aritmetica razionale esatta, parsing frazioni, migrazione
// progressi multi-classe senza perdita, merge sync.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  rat, ratAdd, ratSub, ratMul, ratDiv, ratCmp, ratPow, ratToMixed,
  mixedToRat, formatRat, formatMixed, ratToDecimalDE, decimalToRat,
  percentOf, percentRate, convertVolume, isTerminating,
} from "../lib/rational.ts";
import { parseGermanNumber, applyMathKey } from "../lib/math.ts";
import { emptyProgress, migrateProgress } from "../lib/progress-types.ts";
import { mergeProgress, parseProgress, progressXp } from "../lib/progress-merge.ts";

test("rat riduce e normalizza il segno", () => {
  assert.deepEqual(rat(6, 8), { n: 3, d: 4 });
  assert.deepEqual(rat(3, -4), { n: -3, d: 4 });
  assert.deepEqual(rat(-6, -8), { n: 3, d: 4 });
  assert.deepEqual(rat(0, 7), { n: 0, d: 1 });
  assert.throws(() => rat(1, 0));
});

test("operazioni razionali esatte", () => {
  assert.deepEqual(ratAdd(rat(1, 3), rat(1, 6)), rat(1, 2));
  assert.deepEqual(ratSub(rat(3, 4), rat(5, 6)), rat(-1, 12));
  assert.deepEqual(ratMul(rat(2, 3), rat(3, 4)), rat(1, 2));
  assert.deepEqual(ratDiv(rat(3, 4), rat(2, 5)), rat(15, 8));
  assert.deepEqual(ratDiv(rat(-2, 3), rat(4, 9)), rat(-3, 2));
  assert.deepEqual(ratPow(rat(2, 3), 3), rat(8, 27));
  assert.deepEqual(ratPow(rat(-1, 2), 2), rat(1, 4));
  assert.equal(ratCmp(rat(2, 3), rat(3, 4)), -1);
  assert.equal(ratCmp(rat(4, 6), rat(2, 3)), 0);
});

test("gemischte Zahlen e formattazione", () => {
  assert.deepEqual(ratToMixed(rat(7, 3)), { whole: 2, rest: rat(1, 3) });
  assert.deepEqual(mixedToRat(2, 1, 3), rat(7, 3));
  assert.deepEqual(mixedToRat(-1, 2, 5), rat(-7, 5));
  assert.equal(formatRat(rat(-3, 4)), "−3/4");
  assert.equal(formatMixed(rat(7, 3)), "2 1/3");
  assert.equal(formatMixed(rat(-7, 5)), "−1 2/5");
});

test("Dezimalbruch esatto o periodico", () => {
  assert.equal(ratToDecimalDE(rat(3, 4)), "0,75");
  assert.equal(ratToDecimalDE(rat(1, 8)), "0,125");
  assert.equal(ratToDecimalDE(rat(7, 2)), "3,5");
  assert.equal(ratToDecimalDE(rat(1, 3)), null);
  assert.equal(isTerminating(rat(1, 6)), false);
  assert.deepEqual(decimalToRat("0,75"), rat(3, 4));
  assert.deepEqual(decimalToRat("-2,4"), rat(-12, 5));
  assert.deepEqual(decimalToRat("3"), rat(3));
});

test("Prozent e volumi esatti", () => {
  assert.deepEqual(percentOf(20, rat(150)), rat(30));
  assert.deepEqual(percentOf(25, rat(80)), rat(20));
  assert.deepEqual(percentRate(rat(30), rat(150)), rat(20));
  assert.deepEqual(convertVolume(rat(1), "l", "ml"), rat(1000));
  assert.deepEqual(convertVolume(rat(2500), "cm³", "l"), rat(5, 2));
  assert.deepEqual(convertVolume(rat(1), "m³", "l"), rat(1000));
  assert.deepEqual(convertVolume(rat(3, 2), "dm³", "cm³"), rat(1500));
});

test("parsing input frazioni + tastiera slash", () => {
  assert.equal(parseGermanNumber("3/4"), 0.75);
  assert.equal(parseGermanNumber("-5/6"), -5 / 6);
  assert.equal(parseGermanNumber("1 1/2"), 1.5);
  assert.equal(parseGermanNumber("-1 1/2"), -1.5);
  assert.ok(Number.isNaN(parseGermanNumber("3/0")));
  assert.ok(Number.isNaN(parseGermanNumber("3/4/5")));
  assert.equal(applyMathKey("3", "slash"), "3/");
  assert.equal(applyMathKey("3/4", "slash"), "3/4");
  assert.equal(applyMathKey("", "slash"), "");
  assert.equal(applyMathKey("3,5", "slash"), "3,5");
});

test("migrazione progressi Klasse 5 -> multi-classe senza perdita", () => {
  const legacy = {
    lang: "it",
    lessonsDone: ["grosse-zahlen", "zahlengerade"],
    labsDone: ["5.1.1"],
    labsXp: { "5.1.1": 60 },
    exerciseXp: 145,
    solved: 40,
    errors: { "negative-order": 3 },
    attempts: { "negative-order": 5 },
    schulaufgaben: [{ date: "2026-12-21", block: "5.1.1", score: 16, maxScore: 20, errors: {} }],
    bossBadges: ["5.1.1"],
  };
  const migrated = migrateProgress(legacy);
  assert.equal(migrated.currentGrade, 5);
  assert.deepEqual(migrated.lessonsDone, legacy.lessonsDone);
  assert.equal(progressXp(migrated), 2 * 20 + 60 + 145);
  const parsed = parseProgress(legacy);
  assert.ok(parsed);
  assert.equal(parsed.currentGrade, 5);
  assert.equal(progressXp(parsed), progressXp(migrated));
});

test("merge locale/remoto con classi diverse: unione, niente perdita, idempotente", () => {
  const local = {
    ...emptyProgress, currentGrade: 6,
    lessonsDone: ["grosse-zahlen", "k6-anteile"],
    labsDone: ["5.1.1", "6.1.1"], labsXp: { "5.1.1": 60, "6.1.1": 70 },
    exerciseXp: 200, solved: 50, bossBadges: ["5.1.1"],
    errors: { "fraction-add-denominators": 2 },
  };
  const remote = {
    ...emptyProgress, currentGrade: 5,
    lessonsDone: ["grosse-zahlen", "zahlengerade"],
    labsDone: ["5.1.1"], labsXp: { "5.1.1": 60 },
    exerciseXp: 180, solved: 55, bossBadges: ["6.1.1"],
    errors: { "fraction-add-denominators": 1, "negative-order": 4 },
  };
  const merged = mergeProgress(local, remote);
  assert.equal(merged.currentGrade, 6); // classe del primo argomento (locale)
  assert.deepEqual(
    [...merged.lessonsDone].sort(),
    ["grosse-zahlen", "k6-anteile", "zahlengerade"],
  );
  assert.deepEqual([...merged.labsDone].sort(), ["5.1.1", "6.1.1"]);
  assert.deepEqual([...merged.bossBadges].sort(), ["5.1.1", "6.1.1"]);
  assert.equal(merged.exerciseXp, 200);
  assert.equal(merged.solved, 55);
  assert.equal(merged.errors["fraction-add-denominators"], 2);
  assert.equal(merged.errors["negative-order"], 4);
  assert.deepEqual(mergeProgress(merged, remote), merged);
  assert.deepEqual(mergeProgress(merged, merged), merged);
  const parsed = parseProgress(merged);
  assert.ok(parsed);
  assert.equal(parsed.currentGrade, 6);
});

test("parseProgress rifiuta currentGrade malformato, accetta tag k6", () => {
  assert.equal(parseProgress({ ...emptyProgress, currentGrade: "6" }), null);
  const ok = parseProgress({
    ...emptyProgress, currentGrade: 6,
    errors: { "percent-base-confused": 2, "tag-inventato": 9 },
  });
  assert.ok(ok);
  assert.equal(ok.errors["percent-base-confused"], 2);
  assert.equal((ok.errors as Record<string, number>)["tag-inventato"], undefined);
});
