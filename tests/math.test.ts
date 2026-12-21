import { test } from "node:test";
import assert from "node:assert/strict";
import {
  betrag, roundTo, digitValue, digitAt, linePosition, valueAtPosition,
  formatDE, generateExercise, verifyExercise, diagnose, seededRng,
  EXERCISE_TYPES,
} from "../lib/math.ts";

test("Betrag: distanza dallo zero", () => {
  assert.equal(betrag(-8), 8);
  assert.equal(betrag(8), 8);
  assert.equal(betrag(0), 0);
});

test("ordinamento interi: -8 < -3 (il classico errore)", () => {
  assert.ok(-8 < -3);
  assert.deepEqual([-3, -8, 0, 5, -1].sort((a, b) => a - b), [-8, -3, -1, 0, 5]);
});

test("Runden: regola tedesca, ab 5 aufrunden", () => {
  assert.equal(roundTo(47, 10), 50);
  assert.equal(roundTo(44, 10), 40);
  assert.equal(roundTo(45, 10), 50);
  assert.equal(roundTo(4721, 100), 4700);
  assert.equal(roundTo(4750, 100), 4800);
  assert.equal(roundTo(123456, 1000), 123000);
});

test("Stellenwert: valore posizionale", () => {
  assert.equal(digitAt(4721, 2), 7);
  assert.equal(digitValue(4721, 2), 700);
  assert.equal(digitValue(4721, 3), 4000);
  assert.equal(digitValue(305060, 4), 0);
});

test("scala retta: posizione <-> valore", () => {
  assert.equal(linePosition(0, -10, 10), 0.5);
  assert.equal(linePosition(-10, -10, 10), 0);
  assert.equal(valueAtPosition(0.5, -10, 10, 1), 0);
  assert.equal(valueAtPosition(0.26, -10, 10, 1), -5);
  assert.equal(valueAtPosition(0.73, 0, 100, 10), 70);
  assert.equal(valueAtPosition(2, -10, 10, 1), 10); // clamp
});

test("formato tedesco migliaia", () => {
  assert.equal(formatDE(1234567), "1.234.567");
  assert.equal(formatDE(-4721), "-4.721");
});

for (const type of EXERCISE_TYPES) {
  for (const level of [1, 2, 3] as const) {
    test(`generazione ${type} livello ${level}: 300 esercizi validi e non ambigui`, () => {
      const rng = seededRng(42 + level);
      for (let i = 0; i < 300; i++) {
        const ex = generateExercise(type, level, rng);
        assert.ok(verifyExercise(ex), `${type} L${level}: ${JSON.stringify(ex)}`);
        // nessuna trappola coincide con la risposta giusta
        for (const t of ex.traps) assert.notEqual(t.value, ex.answer);
        // opzioni uniche
        if (ex.options) {
          const keys = ex.options.map((o) => JSON.stringify(o));
          assert.equal(new Set(keys).size, keys.length);
        }
      }
    });
  }
}

test("diagnosi: errori tipici riconosciuti", () => {
  const rng = seededRng(7);
  // compare tra due negativi: scegliere il più piccolo = negative-order
  for (let i = 0; i < 50; i++) {
    const ex = generateExercise("compare", 1, rng);
    const wrong = ex.answer === 0 ? 1 : 0;
    assert.equal(diagnose(ex, wrong), "negative-order");
  }
  // betrag: rispondere il numero stesso
  const b = generateExercise("betrag", 1, seededRng(3));
  assert.equal(diagnose(b, b.params.n as number), "betrag-confusion");
  // rounding: arrotondare alla cifra sbagliata
  const r = generateExercise("rounding", 2, seededRng(5));
  const wrongPlace = roundTo(r.params.n as number, (r.params.place as number) * 10);
  if (wrongPlace !== r.answer) assert.equal(diagnose(r, wrongPlace), "rounding-place");
  // numberLine: ignorare il minimo della scala
  const nl = generateExercise("numberLine", 3, seededRng(9));
  const { step, k } = nl.params as Record<string, number>;
  if (k * step !== nl.answer) assert.equal(diagnose(nl, k * step), "scale");
  // placeValue: rispondere solo la cifra
  const pv = generateExercise("placeValue", 2, seededRng(11));
  assert.equal(diagnose(pv, pv.params.digit as number), "place-value");
});
