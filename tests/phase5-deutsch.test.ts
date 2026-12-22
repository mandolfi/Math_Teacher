// Fase 5 — Deutsch Klasse 5+6: struttura, completezza L DE/IT/EN,
// ogni esercizio verificato con checkSubjectAnswer (giusta=true, sbagliata=false).
import { test } from "node:test";
import assert from "node:assert/strict";
import { deutschCourses } from "../lib/subjects-content/deutsch.ts";
import { checkSubjectAnswer, normalizeAnswer } from "../lib/subject-engine.ts";
import type { SubjectExercise } from "../lib/subject-engine.ts";
import type { L } from "../lib/i18n.ts";

const LANGS = ["de", "it", "en"] as const;

function assertL(value: L, where: string) {
  for (const lang of LANGS) {
    assert.equal(typeof value[lang], "string", `${where}: ${lang} non stringa`);
    assert.ok(value[lang].trim().length > 0, `${where}: ${lang} vuoto`);
  }
}

const allBlocks = deutschCourses.flatMap((c) => c.blocks);
const allLessons = allBlocks.flatMap((b) => b.lessons);
const allExercises = allBlocks.flatMap((b) => b.exercises);

test("struttura: 2 corsi Deutsch Klasse 5 e 6, >=4 blocchi ciascuno", () => {
  assert.equal(deutschCourses.length, 2);
  assert.deepEqual(deutschCourses.map((c) => c.grade), [5, 6]);
  for (const course of deutschCourses) {
    assert.equal(course.subject, "deutsch");
    assert.ok(course.blocks.length >= 4, `Klasse ${course.grade}: blocchi ${course.blocks.length}`);
    course.blocks.forEach((block, i) => {
      assert.equal(block.subject, "deutsch", block.code);
      assert.equal(block.grade, course.grade, block.code);
      assert.equal(block.code, `deutsch-${course.grade}-${i + 1}`, block.code);
      assertL(block.title, `${block.code} title`);
      assertL(block.goal, `${block.code} goal`);
      assert.ok(block.challenge.id.length > 0, `${block.code} challenge id`);
      assertL(block.challenge.title, `${block.code} challenge title`);
      assertL(block.challenge.goal, `${block.code} challenge goal`);
      assert.ok(block.lessons.length >= 3, `${block.code}: lezioni ${block.lessons.length}`);
      assert.ok(block.exercises.length >= 12, `${block.code}: esercizi ${block.exercises.length}`);
    });
  }
});

test("id unici: blocchi, lezioni, esercizi, challenge", () => {
  const groups: [string, string[]][] = [
    ["blocchi", allBlocks.map((b) => b.code)],
    ["lezioni", allLessons.map((l) => l.id)],
    ["esercizi", allExercises.map((e) => e.id)],
    ["challenge", allBlocks.map((b) => b.challenge.id)],
  ];
  for (const [name, ids] of groups) {
    assert.equal(new Set(ids).size, ids.length, `id ${name} duplicati`);
  }
});

test("lezioni complete: mission, explain>=3, terms>=3, example>=2, remember=3, check valido, L completi", () => {
  for (const block of allBlocks) {
    for (const lesson of block.lessons) {
      const where = lesson.id;
      assert.ok(lesson.minutes > 0, where);
      assertL(lesson.title, `${where} title`);
      assertL(lesson.mission, `${where} mission`);
      assert.ok(lesson.explain.length >= 3, `${where}: explain ${lesson.explain.length}`);
      lesson.explain.forEach((step, i) => assertL(step, `${where} explain[${i}]`));
      assert.ok(lesson.terms.length >= 3, `${where}: terms ${lesson.terms.length}`);
      for (const term of lesson.terms) {
        for (const lang of LANGS) {
          assert.ok(term[lang].trim().length > 0, `${where} term ${lang} vuoto`);
        }
      }
      assertL(lesson.example.title, `${where} example title`);
      assert.ok(lesson.example.steps.length >= 2, `${where}: example steps ${lesson.example.steps.length}`);
      lesson.example.steps.forEach((step, i) => assertL(step, `${where} example[${i}]`));
      assertL(lesson.mistake, `${where} mistake`);
      assert.equal(lesson.remember.length, 3, `${where}: remember ${lesson.remember.length}`);
      lesson.remember.forEach((r, i) => assertL(r, `${where} remember[${i}]`));
      assertL(lesson.check.question, `${where} check question`);
      assertL(lesson.check.explain, `${where} check explain`);
      assert.ok(lesson.check.options.length >= 3, `${where}: check options`);
      assert.equal(
        new Set(lesson.check.options).size, lesson.check.options.length,
        `${where}: opzioni check duplicate`,
      );
      assert.ok(
        lesson.check.answer >= 0 && lesson.check.answer < lesson.check.options.length,
        `${where}: check answer fuori range`,
      );
    }
  }
});

function correctGiven(ex: SubjectExercise): number | string | string[] {
  if (ex.kind === "choice") return ex.answer as number;
  if (ex.kind === "input") return (ex.answer as string[])[0];
  return [...(ex.options ?? [])]; // order: ordine corretto; match: tutte le coppie
}

function wrongGiven(ex: SubjectExercise): number | string | string[] {
  if (ex.kind === "choice") {
    return ((ex.answer as number) + 1) % (ex.options?.length ?? 1);
  }
  if (ex.kind === "input") return "zzz-antwort-falsch-zzz";
  if (ex.kind === "order") return [...(ex.options ?? [])].reverse();
  // match: sostituisci una coppia con una inesistente
  const pairs = [...(ex.options ?? [])];
  pairs[0] = "falsch|falsch";
  return pairs;
}

test("esercizi: kind variati, difficoltà 1-3, tag, L completi, opzioni valide", () => {
  for (const block of allBlocks) {
    const kinds = new Set(block.exercises.map((e) => e.kind));
    assert.deepEqual(
      [...kinds].sort(), ["choice", "input", "match", "order"],
      `${block.code}: kind ${[...kinds].join(",")}`,
    );
    const diffs = new Set(block.exercises.map((e) => e.difficulty));
    assert.deepEqual([...diffs].sort(), [1, 2, 3], `${block.code}: difficoltà`);
    for (const ex of block.exercises) {
      assert.equal(ex.block, block.code, ex.id);
      assert.ok(ex.tag.startsWith("deutsch-"), `${ex.id}: tag ${ex.tag}`);
      assertL(ex.prompt, `${ex.id} prompt`);
      assertL(ex.hint, `${ex.id} hint`);
      assertL(ex.explain, `${ex.id} explain`);
      if (ex.kind === "choice") {
        assert.ok((ex.options?.length ?? 0) >= 3, `${ex.id}: opzioni choice`);
        assert.equal(new Set(ex.options).size, ex.options!.length, `${ex.id}: opzioni duplicate`);
        assert.ok(
          typeof ex.answer === "number" && ex.answer >= 0 && ex.answer < ex.options!.length,
          `${ex.id}: answer fuori range`,
        );
      }
      if (ex.kind === "input") {
        assert.ok(Array.isArray(ex.answer) && ex.answer.length >= 1, `${ex.id}: risposte accettate`);
        const normalized = (ex.answer as string[]).map(normalizeAnswer);
        assert.equal(new Set(normalized).size, normalized.length, `${ex.id}: risposte duplicate`);
        assert.ok(!normalized.includes(normalizeAnswer("zzz-antwort-falsch-zzz")), ex.id);
      }
      if (ex.kind === "order" || ex.kind === "match") {
        assert.ok((ex.options?.length ?? 0) >= 3, `${ex.id}: elementi ${ex.kind}`);
        assert.equal(new Set(ex.options).size, ex.options!.length, `${ex.id}: elementi duplicati`);
      }
      if (ex.kind === "match") {
        for (const pair of ex.options!) {
          const parts = pair.split("|");
          assert.equal(parts.length, 2, `${ex.id}: coppia match "${pair}"`);
          assert.ok(parts[0].trim() && parts[1].trim(), `${ex.id}: coppia vuota "${pair}"`);
        }
        const lefts = ex.options!.map((p) => p.split("|")[0]);
        const rights = ex.options!.map((p) => p.split("|")[1]);
        assert.equal(new Set(lefts).size, lefts.length, `${ex.id}: lati sinistri match duplicati`);
        assert.equal(new Set(rights).size, rights.length, `${ex.id}: lati destri match duplicati`);
      }
    }
  }
});

test("ogni esercizio: checkSubjectAnswer corretta=true, sbagliata=false", () => {
  assert.ok(allExercises.length >= 96, `esercizi totali ${allExercises.length}`);
  for (const ex of allExercises) {
    assert.equal(checkSubjectAnswer(ex, correctGiven(ex)), true, `${ex.id}: risposta corretta rifiutata`);
    assert.equal(checkSubjectAnswer(ex, wrongGiven(ex)), false, `${ex.id}: risposta sbagliata accettata`);
    if (ex.kind === "input") {
      for (const accepted of ex.answer as string[]) {
        assert.equal(checkSubjectAnswer(ex, accepted), true, `${ex.id}: variante "${accepted}" rifiutata`);
        assert.equal(
          checkSubjectAnswer(ex, `  ${accepted.toUpperCase()} `), true,
          `${ex.id}: normalizzazione maiuscole/spazi per "${accepted}"`,
        );
      }
    }
  }
});

test("conteggi reali Deutsch", () => {
  // Documenta i numeri minimi garantiti; i valori esatti sono nel report.
  assert.equal(allBlocks.length, 8);
  assert.ok(allLessons.length >= 24, `lezioni ${allLessons.length}`);
  assert.ok(allExercises.length >= 96, `esercizi ${allExercises.length}`);
});
