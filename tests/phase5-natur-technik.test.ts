// Fase 5 — Natur und Technik (NuT) Klasse 5+6: struttura, minimi,
// id unici, risposte verificabili, testi DE/IT/EN completi.
import { test } from "node:test";
import assert from "node:assert/strict";
import { naturTechnikCourses } from "../lib/subjects-content/natur-technik.ts";
import { checkSubjectAnswer } from "../lib/subject-engine.ts";
import type { L } from "../lib/i18n.ts";

const LANGS = ["de", "it", "en"] as const;
const allBlocks = naturTechnikCourses.flatMap((c) => c.blocks);
const allLessons = allBlocks.flatMap((b) => b.lessons);
const allExercises = allBlocks.flatMap((b) => b.exercises);

function assertLComplete(value: L, where: string) {
  for (const lang of LANGS) {
    assert.equal(typeof value[lang], "string", `${where}: ${lang} non stringa`);
    assert.ok(value[lang].trim().length > 0, `${where}: ${lang} vuoto`);
  }
}

test("corsi: Klasse 5 e 6, subject natur-technik, >=4 blocchi ciascuno", () => {
  assert.deepEqual(naturTechnikCourses.map((c) => c.grade), [5, 6]);
  for (const course of naturTechnikCourses) {
    assert.equal(course.subject, "natur-technik");
    assert.ok(course.blocks.length >= 4, `Klasse ${course.grade}: blocchi < 4`);
    course.blocks.forEach((block, i) => {
      assert.equal(block.subject, "natur-technik", block.code);
      assert.equal(block.grade, course.grade, block.code);
      assert.equal(block.code, `nut-${course.grade}-${i + 1}`, block.code);
      assertLComplete(block.title, `${block.code} title`);
      assertLComplete(block.goal, `${block.code} goal`);
      assert.ok(block.challenge.id, `${block.code} challenge id`);
      assertLComplete(block.challenge.title, `${block.code} challenge title`);
      assertLComplete(block.challenge.goal, `${block.code} challenge goal`);
    });
  }
});

test("ogni blocco: >=3 lezioni complete e >=12 esercizi misti", () => {
  for (const block of allBlocks) {
    assert.ok(block.lessons.length >= 3, `${block.code}: lezioni < 3`);
    assert.ok(block.exercises.length >= 12, `${block.code}: esercizi < 12`);
    const kinds = new Set(block.exercises.map((e) => e.kind));
    for (const kind of ["choice", "input", "order", "match"] as const) {
      assert.ok(kinds.has(kind), `${block.code}: manca kind ${kind}`);
    }
    const diffs = new Set(block.exercises.map((e) => e.difficulty));
    for (const d of [1, 2, 3] as const) {
      assert.ok(diffs.has(d), `${block.code}: manca difficulty ${d}`);
    }
    for (const ex of block.exercises) {
      assert.equal(ex.block, block.code, ex.id);
      assert.match(ex.tag, /^nut-[a-z-]+$/, `${ex.id}: tag ${ex.tag}`);
    }
  }
});

test("lezioni: mission, explain>=3, terms>=3, example>=2, mistake, remember=3, check", () => {
  for (const lesson of allLessons) {
    assertLComplete(lesson.title, `${lesson.id} title`);
    assert.ok(lesson.minutes > 0, `${lesson.id} minutes`);
    assertLComplete(lesson.mission, `${lesson.id} mission`);
    assert.ok(lesson.explain.length >= 3, `${lesson.id}: explain < 3`);
    lesson.explain.forEach((e, i) => assertLComplete(e, `${lesson.id} explain[${i}]`));
    assert.ok(lesson.terms.length >= 3, `${lesson.id}: terms < 3`);
    for (const term of lesson.terms) {
      assert.ok(term.de.trim() && term.it.trim() && term.en.trim(),
        `${lesson.id}: termine incompleto ${JSON.stringify(term)}`);
    }
    assertLComplete(lesson.example.title, `${lesson.id} example title`);
    assert.ok(lesson.example.steps.length >= 2, `${lesson.id}: example steps < 2`);
    lesson.example.steps.forEach((s, i) => assertLComplete(s, `${lesson.id} step[${i}]`));
    assertLComplete(lesson.mistake, `${lesson.id} mistake`);
    assert.equal(lesson.remember.length, 3, `${lesson.id}: remember != 3`);
    lesson.remember.forEach((r, i) => assertLComplete(r, `${lesson.id} remember[${i}]`));
    assertLComplete(lesson.check.question, `${lesson.id} check question`);
    assertLComplete(lesson.check.explain, `${lesson.id} check explain`);
    assert.ok(lesson.check.options.length >= 3, `${lesson.id}: check options < 3`);
    assert.equal(new Set(lesson.check.options).size, lesson.check.options.length,
      `${lesson.id}: check opzioni duplicate`);
    assert.ok(lesson.check.answer >= 0 && lesson.check.answer < lesson.check.options.length,
      `${lesson.id}: check answer fuori range`);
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
    assert.equal(new Set(ids).size, ids.length, `${name}: id duplicati`);
  }
});

test("esercizi: L completi, opzioni uniche, risposte valide", () => {
  for (const ex of allExercises) {
    assertLComplete(ex.prompt, `${ex.id} prompt`);
    assertLComplete(ex.hint, `${ex.id} hint`);
    assertLComplete(ex.explain, `${ex.id} explain`);
    if (ex.kind === "choice") {
      assert.ok(ex.options && ex.options.length >= 3, `${ex.id}: opzioni < 3`);
      assert.equal(new Set(ex.options).size, ex.options!.length, `${ex.id}: opzioni duplicate`);
      assert.equal(typeof ex.answer, "number", `${ex.id}: answer non numerica`);
      assert.ok((ex.answer as number) >= 0 && (ex.answer as number) < ex.options!.length,
        `${ex.id}: answer fuori range`);
    }
    if (ex.kind === "input") {
      assert.ok(Array.isArray(ex.answer) && ex.answer.length >= 1, `${ex.id}: answer vuota`);
      for (const a of ex.answer as string[]) assert.ok(a.trim().length > 0, `${ex.id}: risposta vuota`);
    }
    if (ex.kind === "order") {
      assert.ok(ex.options && ex.options.length >= 3, `${ex.id}: order < 3 elementi`);
      assert.equal(new Set(ex.options).size, ex.options!.length, `${ex.id}: order duplicati`);
    }
    if (ex.kind === "match") {
      assert.ok(ex.options && ex.options.length >= 3, `${ex.id}: match < 3 coppie`);
      assert.equal(new Set(ex.options).size, ex.options!.length, `${ex.id}: match duplicati`);
      const lefts = ex.options!.map((o) => o.split("|")[0]);
      const rights = ex.options!.map((o) => o.split("|")[1]);
      assert.ok(ex.options!.every((o) => o.split("|").length === 2 && o.split("|").every((s) => s.trim())),
        `${ex.id}: coppia match malformata`);
      assert.equal(new Set(lefts).size, lefts.length, `${ex.id}: match left duplicati`);
      assert.equal(new Set(rights).size, rights.length, `${ex.id}: match right duplicati`);
    }
  }
});

test("checkSubjectAnswer: true per la risposta giusta, false per una sbagliata", () => {
  for (const ex of allExercises) {
    if (ex.kind === "choice") {
      assert.equal(checkSubjectAnswer(ex, ex.answer as number), true, ex.id);
      const wrong = ((ex.answer as number) + 1) % ex.options!.length;
      assert.equal(checkSubjectAnswer(ex, wrong), false, `${ex.id}: sbagliata accettata`);
    } else if (ex.kind === "input") {
      const accepted = (ex.answer as string[])[0];
      assert.equal(checkSubjectAnswer(ex, accepted), true, ex.id);
      assert.equal(checkSubjectAnswer(ex, `  ${accepted.toUpperCase()}! `), true,
        `${ex.id}: normalizzazione`);
      assert.equal(checkSubjectAnswer(ex, "risposta-sicuramente-sbagliata-xyz"), false,
        `${ex.id}: sbagliata accettata`);
    } else if (ex.kind === "order") {
      assert.equal(checkSubjectAnswer(ex, [...ex.options!]), true, ex.id);
      assert.equal(checkSubjectAnswer(ex, [...ex.options!].reverse()), false,
        `${ex.id}: ordine inverso accettato`);
    } else {
      assert.equal(checkSubjectAnswer(ex, [...ex.options!].reverse()), true,
        `${ex.id}: match come insieme`);
      const wrongPairs = ex.options!.map((o, i) => {
        const [left] = o.split("|");
        const otherRight = ex.options![(i + 1) % ex.options!.length].split("|")[1];
        return `${left}|${otherRight}`;
      });
      assert.equal(checkSubjectAnswer(ex, wrongPairs), false, `${ex.id}: match sbagliato accettato`);
    }
  }
});

test("numeri reali minimi del filone NuT", () => {
  assert.equal(naturTechnikCourses.length, 2);
  assert.ok(allBlocks.length >= 8, `blocchi ${allBlocks.length}`);
  assert.ok(allLessons.length >= 24, `lezioni ${allLessons.length}`);
  assert.ok(allExercises.length >= 96, `esercizi ${allExercises.length}`);
});
