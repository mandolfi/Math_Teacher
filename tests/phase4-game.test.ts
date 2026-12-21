// Fase 4 filone esercizi: Boss, Sachaufgaben, adattiva/combo/missione,
// nuovi input (logica pura), tastiera matematica, pool Schulaufgabe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { applyMathKey, parseGermanNumber, seededRng } from "../lib/math.ts";
import {
  checkGenExercise, effectiveLevel, generateAtLevel,
  type GenExercise,
} from "../lib/exercise-types.ts";
import { ALL_DEFS, bossDefs, interactionDefs, sachDefs } from "../lib/gen/index.ts";
import {
  BOSS_BADGE_KEY, applyGameResult, createGameState, evaluateLine,
  evaluateMatch, evaluateOrder, evaluateTable, missionProgress,
  multiplierForCombo, parseBossBadges, recordBossBadge, startMission,
  timerSecondsForLevel,
} from "../lib/game.ts";
import { pickCalcDefs } from "../lib/schulaufgabe.ts";

const num = (ex: GenExercise, k: string) => ex.params[k] as number;

// ---------- livello 4 / contratto ----------

test("contratto: generateAtLevel clampa 4->3 per def senza Boss, Boss resta 4", () => {
  const plain = ALL_DEFS.find((d) => d.type === "rounding")!;
  assert.equal(effectiveLevel(plain, 4), 3);
  assert.equal(generateAtLevel(plain, 4, seededRng(1)).level, 3);
  for (const d of bossDefs) {
    assert.equal(effectiveLevel(d, 4), 4);
    const ex = generateAtLevel(d, 4, seededRng(2));
    assert.equal(ex.level, 4);
    assert.equal(ex.boss, true);
  }
});

test("boss: 1 tipo per blocco (7), sach dove sensato", () => {
  assert.deepEqual(bossDefs.map((d) => d.block).sort(),
    ["5.1.1", "5.1.2", "5.2", "5.3.1", "5.3.2", "5.4.1", "5.4.2"]);
  assert.ok(bossDefs.filter((d) => d.sach).length >= 3);
});

// ---------- ricalcolo indipendente Boss ----------

function bossExpected(ex: GenExercise): number {
  const p = (k: string) => num(ex, k);
  switch (ex.type) {
    case "bossRoundingVault":
      return Math.round(p("n") / p("place")) * p("place") + p("k");
    case "bossAccountJourney":
      return p("start") + p("ein") - p("aus") + p("erlassen");
    case "bossAngleRoute":
      return p("alpha") + p("beta"); // Außenwinkel = Summe der fernen Innenwinkel
    case "bossPowerSignCount":
      return p("base") ** p("exp") + p("a") * p("b") + p("c") * p("d");
    case "bossTermMachine":
      return p("a") * (p("b") - p("c")) - p("d") * p("e");
    case "bossTripBudget":
      return Math.round((p("bill") - (p("known") / p("startN")) * p("buyN")) * 100) / 100;
    case "bossGardenFence":
      return (2 * (p("w") + p("h")) - p("gate")) * p("price");
    default:
      throw new Error(`tipo boss sconosciuto ${ex.type}`);
  }
}

test("boss: soluzioni verificate su molti seed e livelli (check + ricalcolo da params)", () => {
  for (const def of bossDefs) {
    for (const level of [1, 2, 3, 4] as const) {
      const rng = seededRng(4000 + level * 131 + def.type.length);
      for (let i = 0; i < 250; i++) {
        const ex = generateAtLevel(def, level, rng);
        assert.equal(checkGenExercise(ex), null, `${def.type} L${level}`);
        assert.equal(ex.level, level);
        assert.equal(Boolean(ex.boss), level === 4);
        assert.ok(Math.abs(ex.answer - bossExpected(ex)) < 0.001,
          `${def.type} L${level}: ${ex.answer} != ${bossExpected(ex)} ${JSON.stringify(ex.params)}`);
        assert.ok(ex.solution.length >= 2, `${def.type}: soluzione passo passo`);
        assert.ok(ex.traps.length >= 2, `${def.type}: diagnosi trappole`);
      }
    }
  }
});

// ---------- Sachaufgaben ----------

function sachExpected(ex: GenExercise): number {
  const p = (k: string) => num(ex, k);
  switch (ex.type) {
    case "sachStadium": return p("capacity") - p("visitors");
    case "sachElevator": return p("start") + p("up") - p("down");
    case "sachTreasureMap": return p("x0") + p("east") + p("y0") + p("north");
    case "sachClassParty": return p("total") % p("kids");
    case "sachCinema": return p("kids") * (p("ticket") + p("popcorn")) - p("discount");
    case "sachTrainTime": return p("hours") * 60 + p("mins") + p("delay");
    case "sachTiles": {
      const packs = Math.ceil((p("w") * p("h")) / p("perPack"));
      return p("askPrice") === 1 ? packs * p("price") : packs;
    }
    default: throw new Error(`tipo sach sconosciuto ${ex.type}`);
  }
}

test("sachaufgaben: >=6 tipi su tutti i blocchi, livelli 1-4, ricalcolo da params", () => {
  assert.ok(sachDefs.length >= 6);
  assert.deepEqual(sachDefs.map((d) => d.block).sort(),
    ["5.1.1", "5.1.2", "5.2", "5.3.1", "5.3.2", "5.4.1", "5.4.2"]);
  for (const def of sachDefs) {
    assert.equal(def.sach, true);
    for (const level of [1, 2, 3, 4] as const) {
      const rng = seededRng(7000 + level * 97 + def.type.length);
      for (let i = 0; i < 250; i++) {
        const ex = generateAtLevel(def, level, rng);
        assert.equal(checkGenExercise(ex), null, `${def.type} L${level}`);
        assert.equal(ex.sach, true);
        assert.equal(ex.answer, sachExpected(ex),
          `${def.type} L${level}: ${JSON.stringify(ex.params)}`);
        // contesto reale: prompt testuale, non solo formula
        assert.ok(ex.prompt.de.length > 40, `${def.type}: prompt troppo corto`);
      }
    }
  }
});

test("schulaufgabe pool: niente Boss, almeno una Sachaufgabe vera, tipi distinti", () => {
  for (const block of ["5.1.1", "5.1.2", "5.2", "5.3.1", "5.3.2", "5.4.1", "5.4.2", "all"]) {
    const pool = block === "all" ? ALL_DEFS : ALL_DEFS.filter((d) => d.block === block);
    const rng = seededRng(block.length * 1000 + 5);
    for (let i = 0; i < 300; i++) {
      const picked = pickCalcDefs(pool, rng, 5);
      assert.equal(picked.length, 5, block);
      assert.ok(picked.every((d) => !d.boss), `${block}: boss nel pool esame`);
      assert.ok(picked.some((d) => d.sach || d.type.startsWith("sach")),
        `${block}: nessuna Sachaufgabe`);
      assert.equal(new Set(picked.map((d) => d.type)).size, 5, `${block}: tipi duplicati`);
      // formato esame invariato: 5 calc x2 + costruzione 4 + ragionamento 2 + sach 4 = 20
      assert.equal(picked.length * 2 + 4 + 2 + 4, 20);
    }
  }
});

// ---------- adattiva / combo / missione / timer ----------

const ok = (level: 1 | 2 | 3 | 4 = 1, block = "5.1.1") =>
  ({ solved: true, firstTry: true, level, block });
const ko = (level: 1 | 2 | 3 | 4 = 1, block = "5.1.1") =>
  ({ solved: false, firstTry: false, level, block });

test("adattiva: sale dopo serie corretta, Boss solo quando pronto", () => {
  let s = createGameState();
  assert.equal(s.suggestedLevel, 1);
  assert.equal(s.bossReady, false);
  for (let i = 0; i < 3; i++) s = applyGameResult(s, ok()).state;
  assert.equal(s.suggestedLevel, 2);
  for (let i = 0; i < 3; i++) s = applyGameResult(s, ok(2)).state;
  assert.equal(s.suggestedLevel, 3);
  assert.equal(s.bossReady, false); // non ancora: serve la serie a Stufe 3
  for (let i = 0; i < 3; i++) s = applyGameResult(s, ok(3)).state;
  assert.equal(s.suggestedLevel, 4);
  assert.equal(s.bossReady, true);
});

test("adattiva: scende dopo errori, mai sotto 1, nessuna punizione punti", () => {
  let s = createGameState();
  for (let i = 0; i < 6; i++) s = applyGameResult(s, ok()).state; // -> Stufe 3
  assert.equal(s.suggestedLevel, 3);
  const pointsBefore = s.points;
  s = applyGameResult(s, ko(3)).state;
  assert.equal(s.suggestedLevel, 3); // un errore non basta
  s = applyGameResult(s, ko(3)).state;
  assert.equal(s.suggestedLevel, 2);
  assert.equal(s.points, pointsBefore); // punti mai tolti
  for (let i = 0; i < 10; i++) s = applyGameResult(s, ko()).state;
  assert.equal(s.suggestedLevel, 1); // pavimento
  assert.ok(s.points >= pointsBefore);
});

test("combo/moltiplicatore: cresce, secondo tentativo la mantiene, errore azzera", () => {
  assert.equal(multiplierForCombo(0), 1);
  assert.equal(multiplierForCombo(3), 2);
  assert.equal(multiplierForCombo(6), 3);
  let s = createGameState();
  let out = applyGameResult(s, ok(1));
  assert.equal(out.pointsEarned, 10);
  s = out.state;
  for (let i = 0; i < 3; i++) s = applyGameResult(s, ok(1)).state;
  assert.equal(s.combo, 4);
  out = applyGameResult(s, ok(2)); // combo 4 -> x2, base Stufe2 = 20
  assert.equal(out.multiplier, 2);
  assert.equal(out.pointsEarned, 40);
  s = out.state;
  out = applyGameResult(s, { solved: true, firstTry: false, level: 2, block: "5.1.1" });
  assert.equal(out.state.combo, s.combo); // mantenuta
  assert.ok(out.pointsEarned > 0 && out.pointsEarned < 40); // metà punti
  s = applyGameResult(out.state, ko()).state;
  assert.equal(s.combo, 0);
  assert.ok(s.bestCombo >= 5);
});

test("missione: conta solo il blocco scelto, progresso e completamento", () => {
  let s = createGameState("5.4.2", 3);
  s = applyGameResult(s, ok(1, "5.1.1")).state;
  assert.equal(s.missionDone, 0); // altro blocco
  let out = applyGameResult(s, ok(1, "5.4.2"));
  s = out.state;
  assert.equal(s.missionDone, 1);
  assert.equal(missionProgress(s), 1 / 3);
  s = applyGameResult(s, ok(1, "5.4.2")).state;
  out = applyGameResult(s, ok(1, "5.4.2"));
  assert.equal(out.missionJustCompleted, true);
  assert.equal(out.state.missionsCompleted, 1);
  s = startMission(out.state, "all", 8);
  assert.equal(s.missionDone, 0);
  assert.ok(s.points > 0); // punti sessione restano
});

test("timer opzionale: bonus con tempo rimasto, nessun malus a tempo scaduto", () => {
  assert.ok(timerSecondsForLevel(4) > timerSecondsForLevel(1));
  const s = createGameState();
  const withTime = applyGameResult(s, { ...ok(1), timerSecondsLeft: 30 });
  const noTime = applyGameResult(s, { ...ok(1), timerSecondsLeft: 0 });
  const timerOff = applyGameResult(s, ok(1));
  assert.ok(withTime.pointsEarned > timerOff.pointsEarned);
  assert.equal(noTime.pointsEarned, timerOff.pointsEarned);
  assert.equal(noTime.state.combo, 1); // risolto conta comunque
});

test("badge boss: chiave documentata, dedupe, parse robusto", () => {
  assert.equal(BOSS_BADGE_KEY, "mathe-teacher-boss-badges-v1");
  assert.deepEqual(parseBossBadges(null), []);
  assert.deepEqual(parseBossBadges("kaputt"), []);
  assert.deepEqual(parseBossBadges('[{"x":1}]'), []);
  const first = recordBossBadge([], "5.1.1", "bossRoundingVault", "2026-12-21T00:00:00Z");
  assert.equal(first.unlocked, true);
  const again = recordBossBadge(first.badges, "5.1.1", "bossRoundingVault", "2026-12-22T00:00:00Z");
  assert.equal(again.unlocked, false);
  assert.equal(again.badges.length, 1);
  const roundtrip = parseBossBadges(JSON.stringify(first.badges));
  assert.deepEqual(roundtrip, first.badges);
});

// ---------- nuovi input: logica pura ----------

test("interazioni: tipi su più blocchi, generazione valida livelli 1-4", () => {
  assert.ok(interactionDefs.length >= 6);
  assert.ok(new Set(interactionDefs.map((d) => d.block)).size >= 4);
  const kinds = new Set<string>();
  for (const def of interactionDefs) {
    for (const level of [1, 2, 3, 4] as const) {
      const rng = seededRng(9000 + level * 61 + def.type.length);
      for (let i = 0; i < 150; i++) {
        const ex = generateAtLevel(def, level, rng);
        assert.equal(checkGenExercise(ex), null, `${def.type} L${level}`);
        assert.ok(ex.interaction, def.type);
        kinds.add(ex.interaction!.kind);
      }
    }
  }
  assert.deepEqual([...kinds].sort(), ["line", "match", "order", "table"]);
});

test("order: valutazione sequenza (negativi inclusi)", () => {
  const def = interactionDefs.find((d) => d.type === "orderTap")!;
  const rng = seededRng(42);
  for (let i = 0; i < 100; i++) {
    const ex = generateAtLevel(def, 3, rng);
    const ix = ex.interaction!;
    assert.equal(ix.kind, "order");
    if (ix.kind !== "order") continue;
    const nums = ex.params.nums as number[];
    const want = [...nums].sort((a, b) => a - b).map((v) => `n${v}`);
    assert.deepEqual(ix.correctOrder, want);
    assert.equal(evaluateOrder(ix, want).correct, true);
    const reversed = [...want].reverse();
    const score = evaluateOrder(ix, reversed);
    assert.equal(score.correct, false);
    assert.ok(score.score < score.total);
    assert.equal(evaluateOrder(ix, want.slice(1)).correct, false);
  }
});

test("line: valutazione posizione Zahlengerade", () => {
  const def = interactionDefs.find((d) => d.type === "lineTap")!;
  const rng = seededRng(7);
  for (let i = 0; i < 100; i++) {
    const ex = generateAtLevel(def, 2, rng);
    const ix = ex.interaction!;
    if (ix.kind !== "line") assert.fail("kind");
    assert.equal(evaluateLine(ix, ix.target).correct, true);
    assert.equal(evaluateLine(ix, ix.target + ix.step).correct, false);
    assert.equal(evaluateLine(ix, -ix.target).correct, ix.target === 0);
  }
});

test("match: valutazione coppie (angoli e termini ricalcolati)", () => {
  for (const type of ["matchAngles", "matchTerms"]) {
    const def = interactionDefs.find((d) => d.type === type)!;
    const rng = seededRng(11);
    for (let i = 0; i < 100; i++) {
      const ex = generateAtLevel(def, 3, rng);
      const ix = ex.interaction!;
      if (ix.kind !== "match") assert.fail("kind");
      assert.equal(evaluateMatch(ix, { ...ix.pairs }).correct, true);
      const swapped = { ...ix.pairs };
      const keys = Object.keys(swapped);
      [swapped[keys[0]], swapped[keys[1]]] = [swapped[keys[1]], swapped[keys[0]]];
      const score = evaluateMatch(ix, swapped);
      assert.equal(score.correct, false);
      assert.equal(score.score, score.total - 2);
      if (type === "matchTerms") {
        // ogni etichetta destra è il valore del suo termine (params)
        const values = ex.params.values as number[];
        assert.equal(values.length, ix.left.length);
      }
    }
  }
});

test("table: valutazione caselle con virgola tedesca (Dreisatz + Rechteck)", () => {
  for (const type of ["tableDreisatz", "tableRect"]) {
    const def = interactionDefs.find((d) => d.type === type)!;
    const rng = seededRng(13);
    for (let i = 0; i < 100; i++) {
      const ex = generateAtLevel(def, 3, rng);
      const ix = ex.interaction!;
      if (ix.kind !== "table") assert.fail("kind");
      const good: Record<string, string> = {};
      for (const b of ix.blanks) {
        good[`${b.row}-${b.col}`] = String(b.answer).replace(".", ",");
      }
      assert.equal(evaluateTable(ix, good).correct, true, `${type} ${JSON.stringify(good)}`);
      const bad = { ...good };
      const first = ix.blanks[0];
      bad[`${first.row}-${first.col}`] = String(first.answer + 1).replace(".", ",");
      const score = evaluateTable(ix, bad);
      assert.equal(score.correct, false);
      assert.equal(score.score, score.total - 1);
      assert.equal(evaluateTable(ix, {}).score, 0);
    }
  }
  // ricalcolo indipendente tabella rettangoli da params
  const def = interactionDefs.find((d) => d.type === "tableRect")!;
  const ex = generateAtLevel(def, 2, seededRng(99));
  const ix = ex.interaction!;
  if (ix.kind !== "table") assert.fail("kind");
  const ws = ex.params.ws as number[], hs = ex.params.hs as number[];
  for (const b of ix.blanks) {
    const want = b.col === 2 ? ws[b.row] * hs[b.row] : 2 * (ws[b.row] + hs[b.row]);
    assert.equal(b.answer, want);
  }
});

// ---------- tastiera matematica / parsing ----------

test("parsing tedesco: virgola, meno tipografico, migliaia, invalidi", () => {
  assert.equal(parseGermanNumber("1.234,5"), 1234.5);
  assert.equal(parseGermanNumber("-3,5"), -3.5);
  assert.equal(parseGermanNumber("−3,5"), -3.5);
  assert.equal(parseGermanNumber("+42"), 42);
  assert.equal(parseGermanNumber(",5"), 0.5);
  assert.equal(parseGermanNumber(" 1.000 "), 1000);
  assert.ok(Number.isNaN(parseGermanNumber("3,5,2")));
  assert.ok(Number.isNaN(parseGermanNumber("3,")));
  assert.ok(Number.isNaN(parseGermanNumber("-")));
  assert.ok(Number.isNaN(parseGermanNumber("12a")));
  assert.ok(Number.isNaN(parseGermanNumber("")));
  assert.ok(Number.isNaN(parseGermanNumber("3-5")));
});

test("tastiera matematica: cifre, meno toggle, virgola singola, cancella", () => {
  let s = "";
  for (const k of ["1", "2", "comma", "5"] as const) s = applyMathKey(s, k);
  assert.equal(s, "12,5");
  assert.equal(parseGermanNumber(s), 12.5);
  s = applyMathKey(s, "comma"); // doppia virgola ignorata
  assert.equal(s, "12,5");
  s = applyMathKey(s, "minus");
  assert.equal(s, "-12,5");
  assert.equal(parseGermanNumber(s), -12.5);
  s = applyMathKey(s, "minus"); // toggle
  assert.equal(s, "12,5");
  s = applyMathKey(s, "backspace");
  assert.equal(s, "12,");
  s = applyMathKey(s, "clear");
  assert.equal(s, "");
  assert.equal(applyMathKey("", "minus"), "-");
  assert.equal(applyMathKey("-", "comma"), "-0,");
  assert.equal(applyMathKey("0", "7"), "7");
  assert.equal(applyMathKey("-0", "7"), "-7");
});
