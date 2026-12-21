import { test } from "node:test";
import assert from "node:assert/strict";
import {
  isProgressEmpty, mergeProgress, parseProgress, progressXp, sanitizeProgress,
} from "../lib/progress-merge.ts";
import { emptyProgress, type Progress } from "../lib/progress-types.ts";
import { buildAccountExport, isDeleteConfirmed } from "../lib/account-export.ts";

const local: Progress = {
  lang: "it",
  lessonsDone: ["grosse-zahlen", "zahlengerade"],
  labsDone: ["5.1.1"],
  labsXp: { "5.1.1": 60 },
  exerciseXp: 45,
  solved: 12,
  errors: { "negative-order": 3, scale: 1 },
  attempts: { "negative-order": 5, scale: 2 },
  schulaufgaben: [
    { date: "2026-12-21T10:00:00.000Z", block: "5.1.1", score: 16, maxScore: 20, errors: { scale: 1 } },
  ],
};
const remote: Progress = {
  lang: "de",
  lessonsDone: ["zahlengerade", "runden"],
  labsDone: ["5.1.1", "5.1.2"],
  labsXp: { "5.1.1": 60, "5.1.2": 60 },
  exerciseXp: 30,
  solved: 20,
  errors: { "negative-order": 2, "sign-bracket": 4 },
  attempts: { "negative-order": 3, "sign-bracket": 6 },
  schulaufgaben: [
    { date: "2026-12-21T10:00:00.000Z", block: "5.1.1", score: 16, maxScore: 20, errors: { scale: 1 } },
    { date: "2026-12-22T10:00:00.000Z", block: "5.1.2", score: 18, maxScore: 20, errors: {} },
  ],
};

test("merge: unione lezioni/laboratori, max XP e contatori, niente perdite", () => {
  const m = mergeProgress(local, remote);
  assert.equal(m.lang, "it"); // lingua del primo argomento (dispositivo corrente)
  assert.deepEqual([...m.lessonsDone].sort(), ["grosse-zahlen", "runden", "zahlengerade"]);
  assert.deepEqual([...m.labsDone].sort(), ["5.1.1", "5.1.2"]);
  assert.equal(m.labsXp["5.1.1"], 60);
  assert.equal(m.labsXp["5.1.2"], 60);
  assert.equal(m.exerciseXp, 45); // max, non somma
  assert.equal(m.solved, 20);
  assert.equal(m.errors["negative-order"], 3); // max per tag
  assert.equal(m.errors["sign-bracket"], 4);
  assert.equal(m.attempts["negative-order"], 5);
  assert.equal(progressXp(m), 3 * 20 + 120 + 45);
});

test("merge: schulaufgaben dedupe + ordinamento per data", () => {
  const m = mergeProgress(local, remote);
  assert.equal(m.schulaufgaben.length, 2);
  assert.equal(m.schulaufgaben[0].block, "5.1.2"); // più recente prima
});

test("merge: idempotente (ri-sync dello stesso stato non gonfia nulla)", () => {
  const once = mergeProgress(local, remote);
  const twice = mergeProgress(once, remote);
  const thrice = mergeProgress(twice, local);
  assert.deepEqual(twice, once);
  assert.deepEqual(thrice, once);
});

test("merge: migrazione primo login (remoto vuoto) conserva tutto il locale", () => {
  const m = mergeProgress(local, emptyProgress);
  assert.deepEqual(m.lessonsDone, local.lessonsDone);
  assert.deepEqual(m.labsDone, local.labsDone);
  assert.equal(m.exerciseXp, local.exerciseXp);
  assert.equal(isProgressEmpty(emptyProgress), true);
  assert.equal(isProgressEmpty(local), false);
});

test("parse/sanitize: schema fase 1 migrato, input rotto -> null/vuoto", () => {
  const migrated = parseProgress({ lang: "de", lessonsDone: ["grosse-zahlen"], labDone: true });
  assert.ok(migrated);
  assert.deepEqual(migrated.labsDone, ["5.1.1"]);
  assert.equal(migrated.labsXp["5.1.1"], 60);

  assert.equal(parseProgress(null), null);
  assert.equal(parseProgress("nope"), null);
  assert.equal(parseProgress({ lessonsDone: "grosse-zahlen" }), null);
  assert.equal(parseProgress({ lessonsDone: ["ok", 42] }), null);
  assert.equal(parseProgress({ lessonsDone: ["<script>"] }), null);
  assert.equal(parseProgress({ exerciseXp: -5 }), null);
  assert.equal(parseProgress({ exerciseXp: Number.NaN }), null);
  assert.equal(parseProgress({ labsXp: { "5.1.1": 99999 } }), null);
  assert.equal(parseProgress({ schulaufgaben: [{ date: "x", block: "5.1.1", score: "16", maxScore: 20, errors: {} }] }), null);

  assert.deepEqual(sanitizeProgress(undefined), emptyProgress);
  assert.deepEqual(sanitizeProgress(42), emptyProgress);
});

test("parse: tag errore sconosciuti ignorati, noti tenuti con cap", () => {
  const p = parseProgress({
    lang: "en",
    errors: { "negative-order": 2, "tag-inventato": 99 },
    attempts: { scale: 3 },
  });
  assert.ok(p);
  assert.deepEqual(p.errors, { "negative-order": 2 });
  assert.deepEqual(p.attempts, { scale: 3 });
  assert.equal(parseProgress({ errors: { scale: 10_000_000 } }), null);
});

test("export account: contiene progressi sanitizzati e XP totale", () => {
  const exp = buildAccountExport(
    {
      user: { id: "u1", name: "MatheFuchs7", email: "a@b.de" },
      progress: local,
      createdAt: "2026-12-21T00:00:00.000Z",
      updatedAt: null,
    },
    new Date("2026-12-21T12:00:00.000Z"),
  );
  assert.equal(exp.app, "mathe-teacher");
  assert.equal(exp.account.name, "MatheFuchs7");
  assert.equal(exp.progress.totalXp, progressXp(local));
  assert.deepEqual(exp.progress.lessonsDone, local.lessonsDone);
  assert.equal(exp.exportedAt, "2026-12-21T12:00:00.000Z");
});

test("cancellazione: serve la parola DELETE esatta", () => {
  assert.equal(isDeleteConfirmed("DELETE"), true);
  assert.equal(isDeleteConfirmed(" delete "), true);
  assert.equal(isDeleteConfirmed("LÖSCHEN"), false);
  assert.equal(isDeleteConfirmed(""), false);
  assert.equal(isDeleteConfirmed(null), false);
  assert.equal(isDeleteConfirmed(42), false);
});
