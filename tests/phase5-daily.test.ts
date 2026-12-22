import { test } from "node:test";
import assert from "node:assert/strict";
import {
  DAILY_MISSION_COUNT,
  dailySeed,
  estimateDailyXp,
  maxDailyXp,
  pickDailyExercises,
  planForTargetXp,
  streakGentle,
  varietyReport,
} from "../lib/daily-missions.ts";
import { TAG_TO_TYPES } from "../lib/gen/index.ts";
import type { XpEvent } from "../lib/xp-ledger.ts";

const types = (defs: { type: string }[]) => defs.map((d) => d.type);

test("dailySeed: deterministico, cambia con giorno/classe/materia", () => {
  assert.equal(dailySeed("2026-12-22", 5), dailySeed("2026-12-22", 5));
  assert.notEqual(dailySeed("2026-12-22", 5), dailySeed("2026-12-23", 5));
  assert.notEqual(dailySeed("2026-12-22", 5), dailySeed("2026-12-22", 6));
  assert.notEqual(
    dailySeed("2026-12-22", 5, "mathe"),
    dailySeed("2026-12-22", 5, "deutsch"),
  );
  // Seed sempre uint32 valido per seededRng.
  for (let d = 1; d <= 28; d++) {
    const s = dailySeed(`2026-12-${String(d).padStart(2, "0")}`, 5);
    assert.ok(Number.isInteger(s) && s >= 0 && s <= 0xffffffff);
  }
});

test("missione: stesso giorno+classe = stessa missione, ordine incluso", () => {
  const input = { grade: 5, day: "2026-12-22", weakTags: ["negative-order"] };
  assert.deepEqual(types(pickDailyExercises(input)), types(pickDailyExercises(input)));
  const input6 = { grade: 6, day: "2026-12-22", weakTags: ["fraction-add-denominators"] };
  assert.deepEqual(types(pickDailyExercises(input6)), types(pickDailyExercises(input6)));
});

test("missione: giorni diversi = missioni diverse", () => {
  const missions = new Set<string>();
  for (let d = 1; d <= 14; d++) {
    const day = `2026-12-${String(d).padStart(2, "0")}`;
    missions.add(types(pickDailyExercises({ grade: 5, day, weakTags: [] })).sort().join(","));
  }
  // 14 giorni, quasi tutte missioni distinte (nessuna ripetizione sistematica).
  assert.ok(missions.size >= 12, `missioni distinte: ${missions.size}/14`);
  const a = types(pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags: [] }));
  const b = types(pickDailyExercises({ grade: 5, day: "2026-12-23", weakTags: [] }));
  assert.notDeepEqual([...a].sort(), [...b].sort());
});

test("missione: niente duplicati di tipo, mai Boss, solo classe giusta", () => {
  for (const grade of [5, 6]) {
    for (let d = 1; d <= 28; d++) {
      const day = `2027-01-${String(d).padStart(2, "0")}`;
      const mission = pickDailyExercises({
        grade, day, weakTags: ["negative-order", "fraction-add-denominators"], count: 10,
      });
      assert.equal(mission.length, 10);
      assert.equal(new Set(types(mission)).size, 10, `duplicati ${day} classe ${grade}`);
      assert.ok(mission.every((def) => !def.boss), `Boss in missione ${day}`);
      assert.ok(mission.every((def) => parseInt(def.block, 10) === grade));
    }
  }
});

test("missione: default 6 esercizi, count rispettato e limitato ai tipi", () => {
  assert.equal(
    pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags: [] }).length,
    DAILY_MISSION_COUNT,
  );
  assert.equal(
    pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags: [], count: 3 }).length, 3,
  );
  // Oltre i tipi eleggibili (53 in Klasse 5): nessun duplicato per riempire.
  const all = pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags: [], count: 999 });
  assert.equal(all.length, 53);
  assert.equal(new Set(types(all)).size, 53);
  // Classe senza def e count 0: vuoto, senza errori.
  assert.deepEqual(pickDailyExercises({ grade: 1, day: "2026-12-22", weakTags: [] }), []);
  assert.deepEqual(
    pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags: [], count: 0 }), [],
  );
});

test("weakTags prioritizzati: ~40% della missione allena i tag deboli", () => {
  const weakTags = ["negative-order", "betrag-confusion"];
  const weakTypes = new Set(weakTags.flatMap((t) => TAG_TO_TYPES[t as never] ?? []));
  for (let d = 1; d <= 14; d++) {
    const day = `2026-12-${String(d).padStart(2, "0")}`;
    const mission = pickDailyExercises({ grade: 5, day, weakTags, count: 10 });
    const weakCount = mission.filter((def) => weakTypes.has(def.type)).length;
    assert.equal(weakCount, 4, `${day}: ${weakCount} deboli su 10 (attesi 4 = 40%)`);
  }
  // Missione standard da 6: 2 deboli (33%, il ~40% più vicino senza esagerare).
  const mission6 = pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags });
  assert.equal(mission6.filter((def) => weakTypes.has(def.type)).length, 2);
  // Klasse 6 con tag di frazioni (pool debole abbastanza grande per il 40%).
  const k6Tags = ["fraction-add-denominators", "fraction-common-denominator"];
  const k6Weak = new Set(k6Tags.flatMap((t) => TAG_TO_TYPES[t as never] ?? []));
  const missionK6 = pickDailyExercises({
    grade: 6, day: "2026-12-22", weakTags: k6Tags, count: 10,
  });
  assert.equal(missionK6.filter((def) => k6Weak.has(def.type)).length, 4);
  // Pool debole piccolo (un solo tag = 2 tipi): quota limitata al pool,
  // mai duplicati per raggiungere il 40%.
  const smallPool = pickDailyExercises({
    grade: 6, day: "2026-12-22", weakTags: ["fraction-add-denominators"], count: 10,
  });
  const smallWeak = new Set(TAG_TO_TYPES["fraction-add-denominators"]);
  assert.equal(smallPool.filter((def) => smallWeak.has(def.type)).length, 2);
  assert.equal(smallPool.length, 10);
  // Tag sconosciuti o di altra classe: ignorati, missione comunque piena.
  const odd = pickDailyExercises({
    grade: 5, day: "2026-12-22", weakTags: ["tag-inesistente", "fraction-add-denominators"],
  });
  assert.equal(odd.length, DAILY_MISSION_COUNT);
});

test("estimateDailyXp / maxDailyXp: 5 XP primo tentativo, stima prudente", () => {
  const mission = pickDailyExercises({ grade: 5, day: "2026-12-22", weakTags: [] });
  assert.equal(maxDailyXp(mission), 30); // 6 × 5 XP
  assert.equal(estimateDailyXp(mission), 20); // stima con margine 1,5×
  assert.equal(estimateDailyXp(3), 10);
  assert.equal(maxDailyXp(3), 15);
  assert.equal(estimateDailyXp([]), 0);
  assert.equal(estimateDailyXp(0), 0);
});

test("planForTargetXp: raggiunge il target atteso con margine ~1,5×", () => {
  // Caso genitori: 15 XP/giorno = 3 giusti al primo colpo -> 5 pianificati.
  const plan15 = planForTargetXp(15, 5, "2026-12-22", ["negative-order"]);
  assert.equal(plan15.exercises.length, 5);
  assert.ok(plan15.expectedXp >= 15, `attesi ${plan15.expectedXp} < 15`);
  assert.equal(plan15.expectedXp, 17);
  assert.equal(plan15.maxXp, 25);
  assert.equal(plan15.reachable, true);
  assert.ok(plan15.exercises.every((def) => !def.boss));
  assert.equal(new Set(types(plan15.exercises)).size, 5);

  // 20 XP -> 6 esercizi, 20 attesi esatti; 10 XP -> 3 esercizi.
  const plan20 = planForTargetXp(20, 6, "2026-12-22", []);
  assert.equal(plan20.exercises.length, 6);
  assert.equal(plan20.expectedXp, 20);
  const plan10 = planForTargetXp(10, 5, "2026-12-22", []);
  assert.equal(plan10.exercises.length, 3);
  assert.equal(plan10.expectedXp, 10);

  // Ogni target ragionevole: atteso >= target, senza pianificare il doppio.
  for (const target of [5, 12, 15, 25, 30, 40, 50]) {
    const plan = planForTargetXp(target, 5, "2026-12-23", []);
    assert.ok(plan.expectedXp >= target, `target ${target}: attesi ${plan.expectedXp}`);
    assert.ok(plan.exercises.length <= Math.ceil(target / 5) * 2);
    assert.equal(plan.reachable, true);
  }

  // Target 0/negativo: piano vuoto. Target enorme: limitato ai tipi, onesto.
  assert.deepEqual(planForTargetXp(0, 5, "2026-12-22", []).exercises, []);
  assert.equal(planForTargetXp(-10, 5, "2026-12-22", []).expectedXp, 0);
  const huge = planForTargetXp(10_000, 5, "2026-12-22", []);
  assert.equal(huge.exercises.length, 53);
  assert.equal(huge.reachable, false);
});

const ev = (day: string, source: XpEvent["source"] = "exercise", points = 5): XpEvent => ({
  id: `${day}-${source}-${Math.random()}`,
  ts: `${day}T12:00:00`,
  subject: "mathe",
  grade: 5,
  source,
  points,
});

test("streakGentle: conta i giorni attivi ultimi 7, opening escluso", () => {
  const today = "2026-12-22";
  assert.equal(streakGentle([], today).activeDaysLast7, 0);
  assert.equal(streakGentle([], today).activeToday, false);

  const events = [
    ev("2026-12-22"), ev("2026-12-22"), // stesso giorno: conta una volta
    ev("2026-12-21", "lesson", 20),
    ev("2026-12-16", "boss", 0), // 7° giorno indietro incluso, 0 punti ma attività
    ev("2026-12-15"), // fuori finestra (8 giorni fa)
    ev("2026-12-23"), // futuro: ignorato
    ev("2026-12-20", "opening", 500), // storico migrato: non è attività
  ];
  const streak = streakGentle(events, today);
  assert.equal(streak.activeDaysLast7, 3);
  assert.equal(streak.activeToday, true);

  // Settimana piena.
  const full = Array.from({ length: 7 }, (_, i) => ev(`2026-12-${22 - i}`));
  assert.equal(streakGentle(full, today).activeDaysLast7, 7);
});

test("streakGentle: messaggio incoraggiante DE/IT/EN, mai punitivo", () => {
  const punitive = /verloren|perso|persa|lost|reset|azzer|gelöscht|streak.*(0|zero|null)/i;
  for (const n of [0, 1, 2, 4, 7]) {
    const events = Array.from({ length: n }, (_, i) => ev(`2026-12-${22 - i}`));
    const { message, activeDaysLast7 } = streakGentle(events, "2026-12-22");
    assert.equal(activeDaysLast7, n);
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(message[lang].length > 10, `messaggio ${lang} per n=${n}`);
      assert.ok(!punitive.test(message[lang]), `tono punitivo (${lang}, n=${n}): ${message[lang]}`);
    }
  }
  // Dopo una pausa lunga il messaggio invita a ripartire, senza rimproveri.
  const afterBreak = streakGentle([ev("2026-11-01")], "2026-12-22");
  assert.equal(afterBreak.activeDaysLast7, 0);
  assert.ok(afterBreak.message.it.includes("inizio"));
});

test("varietyReport: numeri reali dai def (Klasse 5 e 6)", () => {
  const k5 = varietyReport(5);
  assert.equal(k5.types, 53); // 60 tipi totali - 7 Boss
  assert.equal(k5.bossTypes, 7);
  assert.equal(k5.dailyCount, DAILY_MISSION_COUNT);
  assert.equal(k5.combosPerDayApprox, 22_957_480); // C(53, 6)

  const k6 = varietyReport(6);
  assert.equal(k6.types, 49); // 57 tipi totali - 8 Boss
  assert.equal(k6.bossTypes, 8);
  assert.equal(k6.combosPerDayApprox, 13_983_816); // C(49, 6)

  // Missioni più lunghe = più combinazioni; classe senza def = zeri onesti.
  assert.ok(varietyReport(5, 10).combosPerDayApprox > k5.combosPerDayApprox);
  assert.deepEqual(
    (({ types: t, combosPerDayApprox: c }) => [t, c])(varietyReport(1)),
    [0, 0],
  );
});
