// Fase 5: Geographie Klasse 5+6 (contenuti originali, terminologia LehrplanPLUS).
import { test } from "node:test";
import assert from "node:assert/strict";
import { geographieCourses } from "../lib/subjects-content/geographie.ts";
import { checkSubjectAnswer } from "../lib/subject-engine.ts";
import type { L } from "../lib/i18n.ts";

const LANGS = ["de", "it", "en"] as const;
const blocks = geographieCourses.flatMap((c) => c.blocks);
const exercises = blocks.flatMap((b) => b.exercises);
const lessons = blocks.flatMap((b) => b.lessons);

function assertL(x: L, where: string) {
  for (const lang of LANGS) {
    assert.ok(typeof x[lang] === "string" && x[lang].trim().length > 0, `${where}: L.${lang} vuoto`);
  }
}

test("struttura: Klasse 5 e 6, >=4 blocchi ciascuna, codici geographie-G-N", () => {
  assert.deepEqual(geographieCourses.map((c) => c.grade), [5, 6]);
  for (const course of geographieCourses) {
    assert.equal(course.subject, "geographie");
    assert.ok(course.blocks.length >= 4, `Klasse ${course.grade}: blocchi`);
    course.blocks.forEach((b, i) => {
      assert.equal(b.code, `geographie-${course.grade}-${i + 1}`);
      assert.equal(b.subject, "geographie");
      assert.equal(b.grade, course.grade);
      assertL(b.title, b.code); assertL(b.goal, b.code);
      assert.ok(b.challenge.id && b.challenge.title.de, b.code);
      assertL(b.challenge.title, b.code); assertL(b.challenge.goal, b.code);
    });
  }
});

test("ogni blocco: >=3 lezioni complete e >=12 esercizi", () => {
  for (const b of blocks) {
    assert.ok(b.lessons.length >= 3, `${b.code} lezioni`);
    assert.ok(b.exercises.length >= 12, `${b.code} esercizi`);
    for (const l of b.lessons) {
      assertL(l.title, l.id); assertL(l.mission, l.id); assertL(l.mistake, l.id);
      assert.ok(l.explain.length >= 3, `${l.id} explain`);
      l.explain.forEach((e) => assertL(e, l.id));
      assert.ok(l.terms.length >= 3, `${l.id} terms`);
      for (const term of l.terms) {
        assert.ok(term.de.trim() && term.it.trim() && term.en.trim(), `${l.id} termine incompleto`);
      }
      assertL(l.example.title, l.id);
      assert.ok(l.example.steps.length >= 2, `${l.id} example steps`);
      l.example.steps.forEach((s) => assertL(s, l.id));
      assert.equal(l.remember.length, 3, `${l.id} remember`);
      l.remember.forEach((r) => assertL(r, l.id));
      assertL(l.check.question, l.id); assertL(l.check.explain, l.id);
      assert.ok(l.check.options.length >= 3, `${l.id} check options`);
      assert.equal(new Set(l.check.options).size, l.check.options.length, `${l.id} check opzioni uniche`);
      assert.ok(l.check.answer >= 0 && l.check.answer < l.check.options.length, `${l.id} check answer`);
    }
  }
});

test("id unici (blocchi, lezioni, esercizi, challenge)", () => {
  const all = [
    ...blocks.map((b) => b.code),
    ...lessons.map((l) => l.id),
    ...exercises.map((e) => e.id),
    ...blocks.map((b) => b.challenge.id),
  ];
  assert.equal(new Set(all).size, all.length, "id duplicati");
});

test("esercizi: tipi, difficoltà 1-3, tag geo-*, L completi, opzioni uniche", () => {
  const kinds = new Set<string>();
  for (const b of blocks) {
    const blockKinds = new Set(b.exercises.map((e) => e.kind));
    for (const k of ["choice", "input", "order", "match"]) {
      assert.ok(blockKinds.has(k as never), `${b.code}: manca tipo ${k}`);
    }
    const diffs = new Set(b.exercises.map((e) => e.difficulty));
    assert.deepEqual([...diffs].sort(), [1, 2, 3], `${b.code}: difficoltà`);
  }
  for (const e of exercises) {
    kinds.add(e.kind);
    assert.ok(e.block.startsWith("geographie-"), e.id);
    assert.ok([1, 2, 3].includes(e.difficulty), e.id);
    assert.ok(e.tag.startsWith("geo-"), `${e.id} tag ${e.tag}`);
    assertL(e.prompt, e.id); assertL(e.hint, e.id); assertL(e.explain, e.id);
    if (e.kind === "choice") {
      assert.ok(e.options && e.options.length >= 3, e.id);
      assert.equal(new Set(e.options).size, e.options!.length, `${e.id} opzioni uniche`);
      assert.ok(typeof e.answer === "number" && e.answer >= 0 && e.answer < e.options!.length, e.id);
    }
    if (e.kind === "input") {
      assert.ok(Array.isArray(e.answer) && e.answer.length >= 1, e.id);
      assert.ok((e.answer as string[]).every((a) => a.trim().length > 0), e.id);
    }
    if (e.kind === "order" || e.kind === "match") {
      assert.ok(e.options && e.options.length >= 3, e.id);
      assert.equal(new Set(e.options).size, e.options!.length, `${e.id} opzioni uniche`);
    }
    if (e.kind === "match") {
      for (const pair of e.options!) assert.match(pair, /^[^|]+\|[^|]+$/, `${e.id} coppia ${pair}`);
      const lefts = e.options!.map((p) => p.split("|")[0]);
      assert.equal(new Set(lefts).size, lefts.length, `${e.id} lati sinistri unici`);
    }
  }
  assert.deepEqual([...kinds].sort(), ["choice", "input", "match", "order"]);
});

test("checkSubjectAnswer: true per la risposta giusta, false per una sbagliata", () => {
  for (const e of exercises) {
    if (e.kind === "choice") {
      assert.equal(checkSubjectAnswer(e, e.answer as number), true, e.id);
      const wrong = ((e.answer as number) + 1) % e.options!.length;
      assert.equal(checkSubjectAnswer(e, wrong), false, e.id);
    } else if (e.kind === "input") {
      assert.equal(checkSubjectAnswer(e, (e.answer as string[])[0]), true, e.id);
      assert.equal(checkSubjectAnswer(e, "  " + (e.answer as string[])[0].toUpperCase() + " "), true, `${e.id} normalizzazione`);
      assert.equal(checkSubjectAnswer(e, "definitivamente-sbagliato-xyz"), false, e.id);
    } else if (e.kind === "order") {
      assert.equal(checkSubjectAnswer(e, [...e.options!]), true, e.id);
      assert.equal(checkSubjectAnswer(e, [...e.options!].reverse()), false, e.id);
    } else {
      assert.equal(checkSubjectAnswer(e, [...e.options!].reverse()), true, `${e.id} match come insieme`);
      const broken = [...e.options!];
      broken[0] = broken[0].split("|")[0] + "|sbagliato";
      assert.equal(checkSubjectAnswer(e, broken), false, e.id);
    }
  }
});

test("input numerici veri (Maßstab/Entfernungen) presenti", () => {
  const numeric = exercises.filter(
    (e) => e.kind === "input" && (e.answer as string[]).some((a) => /^\d/.test(a.trim())),
  );
  assert.ok(numeric.length >= 12, `input numerici: ${numeric.length}`);
  const scale = exercises.filter((e) => e.tag === "geo-massstab" && e.kind === "input");
  assert.ok(scale.length >= 3, "input Maßstab");
});
