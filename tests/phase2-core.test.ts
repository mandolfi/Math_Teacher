import { test } from "node:test";
import assert from "node:assert/strict";
import {
  gcd, isPrime, primeFactors, digitSum, formatDecimalDE, parseGermanNumber,
  rectArea, rectPerimeter, cuboidSurface, convertUnit, dreisatz,
  scaleToReal, scaleToMap, angleAt, evalTerm, seededRng,
} from "../lib/math.ts";
import { checkGenExercise } from "../lib/exercise-types.ts";
import { makeSachPair } from "../lib/schulaufgabe.ts";

test("helper: primi e fattori", () => {
  assert.equal(isPrime(2), true);
  assert.equal(isPrime(1), false);
  assert.equal(isPrime(97), true);
  assert.equal(isPrime(91), false);
  assert.deepEqual(primeFactors(60), [2, 2, 3, 5]);
  assert.deepEqual(primeFactors(997), [997]);
  assert.equal(gcd(48, 36), 12);
  assert.equal(digitSum(4721), 14);
});

test("helper: formato e parsing tedesco", () => {
  assert.equal(formatDecimalDE(1234.5), "1.234,5");
  assert.equal(formatDecimalDE(3.45), "3,45");
  assert.equal(parseGermanNumber("1.234,5"), 1234.5);
  assert.equal(parseGermanNumber("-3,5"), -3.5);
  assert.equal(parseGermanNumber("42"), 42);
  assert.ok(Number.isNaN(parseGermanNumber("abc")));
  assert.ok(Number.isNaN(parseGermanNumber("")));
});

test("helper: geometria e unità", () => {
  assert.equal(rectArea(5, 3), 15);
  assert.equal(rectPerimeter(5, 3), 16);
  assert.equal(cuboidSurface(2, 3, 4), 52);
  assert.equal(convertUnit(1, "length", "m", "cm"), 100);
  assert.equal(convertUnit(1, "area", "m²", "cm²"), 10000);
  assert.equal(convertUnit(1.5, "time", "h", "min"), 90);
  assert.equal(convertUnit(2500, "mass", "g", "kg"), 2.5);
  assert.equal(dreisatz(2, 6, 5), 15);
  assert.equal(scaleToReal(4, 25000), 100000);
  assert.equal(scaleToMap(100000, 25000), 4);
  assert.ok(Math.abs(angleAt(1, 0, 0, 0, 0, 1) - 90) < 1e-9);
});

test("helper: evalTerm Punkt vor Strich e parentesi", () => {
  assert.equal(evalTerm("3+4·5"), 23);
  assert.equal(evalTerm("(3+4)·5"), 35);
  assert.equal(evalTerm("20-(8-3)"), 15);
  assert.equal(evalTerm("-(-5)+2"), 7);
  assert.equal(evalTerm("48:6:2"), 4);
  assert.ok(Number.isNaN(evalTerm("3+")));
});

test("Sachaufgabe: coppie ragionamento+calcolo valide e coerenti", () => {
  const rng = seededRng(99);
  for (let i = 0; i < 200; i++) {
    const { reasoning, numeric } = makeSachPair("mixed", rng);
    assert.equal(checkGenExercise(reasoning), null);
    assert.equal(checkGenExercise(numeric), null);
    // la soluzione del ragionamento è l'opzione giusta
    assert.equal(reasoning.optionsL![reasoning.answer].de, reasoning.solution[0].de);
    for (const t of numeric.traps) assert.notEqual(t.value, numeric.answer);
  }
});

import { migrateProgress, emptyProgress } from "../lib/progress-types.ts";

test("migrazione progressi fase 1: labDone -> labsDone, niente perso", () => {
  const old = {
    lang: "it", lessonsDone: ["grosse-zahlen", "runden"], labDone: true,
    exerciseXp: 35, solved: 9, errors: { "negative-order": 3 },
  };
  const p = migrateProgress(old);
  assert.equal(p.lang, "it");
  assert.deepEqual(p.lessonsDone, ["grosse-zahlen", "runden"]);
  assert.deepEqual(p.labsDone, ["5.1.1"]);
  assert.equal(p.labsXp["5.1.1"], 60);
  assert.equal(p.exerciseXp, 35);
  assert.equal(p.errors["negative-order"], 3);
  assert.deepEqual(p.schulaufgaben, []);
  // idempotente
  assert.deepEqual(migrateProgress(p), p);
  // input spazzatura
  assert.deepEqual(migrateProgress(null), emptyProgress);
  assert.deepEqual(migrateProgress("x").lessonsDone, []);
});
