// Fase 4 integrazione: badge Boss nei progressi sync (schema compatibile).
import { test } from "node:test";
import assert from "node:assert/strict";
import { emptyProgress, migrateProgress } from "../lib/progress-types.ts";
import { mergeProgress, parseProgress, sanitizeProgress } from "../lib/progress-merge.ts";
import { deriveBadges } from "../lib/gamification.ts";
import { blocks } from "../lib/content.ts";

test("progressi vecchi senza bossBadges migrano senza perdita", () => {
  const old = { lang: "it", lessonsDone: ["grosse-zahlen"], labsDone: ["5.1.1"],
    labsXp: { "5.1.1": 60 }, exerciseXp: 25, solved: 5, errors: {}, attempts: {}, schulaufgaben: [] };
  const p = migrateProgress(old);
  assert.deepEqual(p.bossBadges, []);
  assert.equal(p.exerciseXp, 25);
  assert.deepEqual(p.lessonsDone, ["grosse-zahlen"]);
  const parsed = parseProgress(old);
  assert.ok(parsed);
  assert.deepEqual(parsed.bossBadges, []);
});

test("bossBadges: parse valida, merge unione idempotente", () => {
  const a = { ...emptyProgress, bossBadges: ["5.1.1", "5.2"] };
  const b = { ...emptyProgress, bossBadges: ["5.2", "5.4.2"] };
  const m = mergeProgress(a, b);
  assert.deepEqual([...m.bossBadges].sort(), ["5.1.1", "5.2", "5.4.2"]);
  assert.deepEqual(mergeProgress(m, m).bossBadges, m.bossBadges);
  assert.equal(parseProgress({ ...emptyProgress, bossBadges: "5.1.1" }), null);
  assert.equal(parseProgress({ ...emptyProgress, bossBadges: ["<script>"] }), null);
  assert.deepEqual(sanitizeProgress({ ...emptyProgress, bossBadges: ["5.3.1", "5.3.1"] }).bossBadges, ["5.3.1"]);
});

test("badge Boss derivati: 15 badge, earned solo per blocchi superati", () => {
  const badges = deriveBadges({ ...emptyProgress, bossBadges: ["5.2"] }, blocks);
  const boss = badges.filter((x) => x.id.startsWith("boss-"));
  assert.equal(boss.length, 15);
  assert.equal(boss.filter((x) => x.earned).length, 1);
  assert.equal(boss.find((x) => x.earned)?.blockCode, "5.2");
  for (const x of boss) for (const l of ["de", "it", "en"] as const) assert.ok(x.name[l] && x.how[l]);
});
