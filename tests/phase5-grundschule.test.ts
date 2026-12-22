// Fase 5: Grundschule Klasse 1 — contenuto e helper puri (niente React/TTS).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  AMPEL, ANIMALS, BODY_PARTS, COLORS, COUNTABLES, LETTERS, NATURE, NUMBERS,
  SEASONS, SHAPES, additionRound, countingRound, letterRound, makeChoices,
  pickRound, scoreTrace, seededRng, shuffleSeeded, type Point,
} from "../lib/grundschule-content.ts";

test("lettere A-Z: 26, uniche, parola tedesca che inizia con la lettera", () => {
  assert.equal(LETTERS.length, 26);
  assert.deepEqual(LETTERS.map((l) => l.letter),
    "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split(""));
  for (const l of LETTERS) {
    assert.ok(l.word.toUpperCase().startsWith(l.letter), `${l.letter}: ${l.word}`);
    assert.ok(l.emoji.length > 0, l.letter);
  }
  assert.equal(LETTERS[0].word, "Apfel");
  assert.equal(LETTERS[1].word, "Bär");
});

test("colori, animali, forme, numeri, HSU: minimi e campi completi", () => {
  assert.ok(COLORS.length >= 8);
  assert.ok(ANIMALS.length >= 10);
  assert.ok(SHAPES.length >= 5);
  assert.deepEqual(NUMBERS.map((n) => n.value), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.ok(NUMBERS.every((n) => n.word.length > 0));
  assert.ok(COUNTABLES.length >= 5);
  assert.deepEqual(SEASONS.map((s) => s.id),
    ["fruehling", "sommer", "herbst", "winter"]);
  assert.ok(SEASONS.every((s) => s.match.emoji && s.match.label));
  assert.ok(BODY_PARTS.length >= 6);
  assert.ok(NATURE.length >= 5);
  assert.equal(AMPEL.rot.meaning, "Stopp");
  assert.equal(AMPEL.gruen.meaning, "Gehen");
  for (const list of [COLORS, ANIMALS, SHAPES, BODY_PARTS]) {
    assert.equal(new Set(list.map((x) => x.id)).size, list.length, "id duplicati");
  }
});

test("helper seedati: deterministici, distinti, scelte con la risposta giusta", () => {
  const rngA = seededRng(42), rngB = seededRng(42);
  assert.deepEqual([rngA(), rngA(), rngA()], [rngB(), rngB(), rngB()]);
  assert.deepEqual(shuffleSeeded([1, 2, 3, 4, 5], 7), shuffleSeeded([1, 2, 3, 4, 5], 7));
  const picked = pickRound(LETTERS, 5, 99);
  assert.equal(picked.length, 5);
  assert.equal(new Set(picked.map((l) => l.letter)).size, 5);
  assert.deepEqual(pickRound(LETTERS, 5, 99), picked);
  const choices = makeChoices("rot", COLORS.map((c) => c.id), 3, 3);
  assert.equal(choices.length, 3);
  assert.ok(choices.includes("rot"));
  assert.equal(new Set(choices).size, 3);
});

test("round lettere/contare/addizioni: validi per molti seed", () => {
  for (let seed = 0; seed < 200; seed++) {
    const lr = letterRound(seed);
    assert.equal(lr.choices.length, 3);
    assert.ok(lr.choices.some((l) => l.letter === lr.target.letter));
    assert.equal(new Set(lr.choices.map((l) => l.letter)).size, 3);

    const cr = countingRound(seed);
    assert.ok(cr.count >= 1 && cr.count <= 10);
    assert.ok(cr.choices.includes(cr.count));
    assert.equal(new Set(cr.choices).size, 3);

    const ar = additionRound(seed);
    assert.ok(ar.a >= 1 && ar.b >= 1 && ar.sum === ar.a + ar.b && ar.sum <= 10);
    assert.ok(ar.choices.includes(ar.sum));
  }
});

test("scoreTrace: copertura piena passa, tratto vuoto/scarso no, tolleranza gentile", () => {
  // Guida sintetica: una "L" (verticale + base).
  const guide: Point[] = [];
  for (let i = 0; i <= 10; i++) guide.push({ x: 0.3, y: 0.2 + i * 0.06 });
  for (let i = 1; i <= 6; i++) guide.push({ x: 0.3 + i * 0.06, y: 0.8 });

  const exact = scoreTrace(guide, guide);
  assert.equal(exact.coverage, 1);
  assert.equal(exact.passed, true);

  // Tratto un po' spostato (dito piccolo): dentro la tolleranza, passa.
  const shifted = guide.map((p) => ({ x: p.x + 0.05, y: p.y - 0.04 }));
  assert.equal(scoreTrace(guide, shifted).passed, true);

  // Solo metà lettera: sotto la soglia del 55%, incoraggia e riprova.
  const half = scoreTrace(guide, guide.slice(0, 6));
  assert.ok(half.coverage < 0.55);
  assert.equal(half.passed, false);

  // Scarabocchio lontano dalla guida: copertura ~0.
  const scribble = scoreTrace(guide, [{ x: 0.95, y: 0.05 }, { x: 0.9, y: 0.1 }]);
  assert.equal(scribble.coverage, 0);
  assert.equal(scribble.passed, false);

  assert.deepEqual(scoreTrace(guide, []),
    { coverage: 0, insideRatio: 0, score: 0, passed: false });
  assert.equal(scoreTrace([], guide).passed, false);
});
