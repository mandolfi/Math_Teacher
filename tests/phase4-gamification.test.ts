import { test } from "node:test";
import assert from "node:assert/strict";
import {
  LEVELS, deriveBadges, earnedBadgeCount, levelForXp,
  type BlockLike, type ProgressLike,
} from "../lib/gamification.ts";
import { blocks } from "../lib/content.ts";

const empty: ProgressLike = { lessonsDone: [], labsDone: [], solved: 0, schulaufgaben: [] };

test("livelli: soglie strettamente crescenti, primo a 0, nomi DE/IT/EN", () => {
  assert.equal(LEVELS[0].minXp, 0);
  assert.ok(LEVELS.length >= 8 && LEVELS.length <= 13);
  for (let i = 1; i < LEVELS.length; i++) {
    assert.ok(LEVELS[i].minXp > LEVELS[i - 1].minXp, `soglia ${i}`);
    assert.equal(LEVELS[i].level, LEVELS[i - 1].level + 1);
  }
  for (const l of LEVELS) {
    for (const lang of ["de", "it", "en"] as const) assert.ok(l.name[lang].length > 2);
    assert.ok(l.icon.length > 0);
  }
  // Oltre l'XP strutturale massimo fase 5: 60 lezioni × 20 + laboratori 1030.
  const structuralMax = blocks.reduce((s, b) => s + b.lessons.length * 20 + b.labXp, 0);
  assert.equal(structuralMax, 2230);
  assert.ok(LEVELS[LEVELS.length - 1].minXp > structuralMax);
});

test("livello a 0 XP e input strani", () => {
  const info = levelForXp(0);
  assert.equal(info.current.level, 1);
  assert.equal(info.progressPct, 0);
  assert.equal(info.xpToNext, LEVELS[1].minXp);
  assert.equal(levelForXp(-50).current.level, 1);
  assert.equal(levelForXp(Number.NaN).xp, 0);
});

test("confini esatti: soglia inclusa, un XP sotto resta al livello prima", () => {
  for (let i = 1; i < LEVELS.length; i++) {
    assert.equal(levelForXp(LEVELS[i].minXp).current.level, LEVELS[i].level);
    assert.equal(levelForXp(LEVELS[i].minXp).progressPct, i === LEVELS.length - 1 ? 100 : 0);
    assert.equal(levelForXp(LEVELS[i].minXp - 1).current.level, LEVELS[i - 1].level);
  }
  const max = levelForXp(LEVELS[LEVELS.length - 1].minXp + 5000);
  assert.equal(max.current.level, LEVELS.length);
  assert.equal(max.next, null);
  assert.equal(max.progressPct, 100);
  assert.equal(max.xpToNext, 0);
});

test("progresso verso prossimo livello sempre 0–100 e coerente", () => {
  for (let xp = 0; xp <= 2200; xp += 7) {
    const info = levelForXp(xp);
    assert.ok(info.progressPct >= 0 && info.progressPct <= 100, `xp=${xp}`);
    if (info.next) {
      assert.equal(info.xpIntoLevel + info.xpToNext, info.next.minXp - info.current.minXp);
      assert.ok(info.xp >= info.current.minXp && info.xp < info.next.minXp);
    }
  }
  // Metà esatta del primo intervallo (0–50) = 50%.
  assert.equal(levelForXp(25).progressPct, 50);
});

test("badge di blocco: completo solo con tutte le lezioni + laboratorio", () => {
  const b = blocks[0];
  const allLessons = b.lessons.map((l) => l.id);

  const none = deriveBadges(empty, blocks).find((x) => x.id === `block-${b.code}`)!;
  assert.equal(none.earned, false);
  assert.equal(none.done, 0);
  assert.equal(none.total, b.lessons.length + 1);

  const lessonsOnly = deriveBadges(
    { ...empty, lessonsDone: allLessons }, blocks,
  ).find((x) => x.id === `block-${b.code}`)!;
  assert.equal(lessonsOnly.earned, false);
  assert.equal(lessonsOnly.done, b.lessons.length);

  const labOnly = deriveBadges(
    { ...empty, labsDone: [b.code] }, blocks,
  ).find((x) => x.id === `block-${b.code}`)!;
  assert.equal(labOnly.earned, false);
  assert.equal(labOnly.done, 1);

  const full = deriveBadges(
    { ...empty, lessonsDone: allLessons, labsDone: [b.code] }, blocks,
  ).find((x) => x.id === `block-${b.code}`)!;
  assert.equal(full.earned, true);
  assert.equal(full.done, full.total);
});

test("badge: 15 di blocco + 15 Boss + extra derivabili, testi DE/IT/EN completi", () => {
  const badges = deriveBadges(empty, blocks);
  assert.equal(badges.filter((b) => b.blockCode).length, 30);
  assert.equal(badges.filter((b) => b.id.startsWith("boss-")).length, 15);
  assert.deepEqual(
    badges.filter((b) => !b.blockCode).map((b) => b.id),
    ["first-lesson", "first-lab", "first-schulaufgabe", "solved-50"],
  );
  for (const badge of badges) {
    for (const lang of ["de", "it", "en"] as const) {
      assert.ok(badge.name[lang].length > 2, `${badge.id} nome ${lang}`);
      assert.ok(badge.how[lang].length > 5, `${badge.id} how ${lang}`);
    }
    assert.equal(badge.earned, false);
  }
  assert.equal(earnedBadgeCount(badges), 0);
});

test("badge extra: prima lezione/lab/Schulaufgabe e 50 esercizi", () => {
  const fakeBlocks: BlockLike[] = [{ code: "9.9", lessons: [{ id: "a" }] }];
  const byId = (p: ProgressLike) =>
    Object.fromEntries(deriveBadges(p, fakeBlocks).map((b) => [b.id, b]));

  let m = byId({ lessonsDone: ["a"], labsDone: [], solved: 49, schulaufgaben: [] });
  assert.equal(m["first-lesson"].earned, true);
  assert.equal(m["first-lab"].earned, false);
  assert.equal(m["first-schulaufgabe"].earned, false);
  assert.equal(m["solved-50"].earned, false);
  assert.equal(m["solved-50"].done, 49);

  m = byId({ lessonsDone: [], labsDone: ["9.9"], solved: 120, schulaufgaben: [{}] });
  assert.equal(m["first-lab"].earned, true);
  assert.equal(m["first-schulaufgabe"].earned, true);
  assert.equal(m["solved-50"].earned, true);
  assert.equal(m["solved-50"].done, 50); // mai oltre il totale
  // Blocco sconosciuto: badge generico comunque presente e non ottenuto
  // senza le lezioni.
  assert.equal(m["block-9.9"].earned, false);
});
