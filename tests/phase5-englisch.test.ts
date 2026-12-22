// Fase 5: Englisch Klasse 5+6 Gymnasium Bayern — Struktur, IDs,
// checkSubjectAnswer (corretta true / sbagliata false), opzioni uniche, L completi.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { englischCourses } from "../lib/subjects-content/englisch.ts";
import { checkSubjectAnswer, courseExercises } from "../lib/subject-engine.ts";
import type { L } from "../lib/i18n.ts";

const LANGS = ["de", "it", "en"] as const;
const allBlocks = englischCourses.flatMap((c) => c.blocks);
const allLessons = allBlocks.flatMap((b) => b.lessons);
const allExercises = allBlocks.flatMap((b) => b.exercises);

function assertL(l: L, where: string) {
  for (const lang of LANGS) {
    assert.equal(typeof l[lang], "string", `${where}: ${lang} kein String`);
    assert.ok(l[lang].trim().length > 0, `${where}: ${lang} leer`);
  }
}

test("Englisch: Klasse 5 und 6, je >=4 Blöcke mit Codes englisch-{5,6}-{1..4}", () => {
  assert.deepEqual(englischCourses.map((c) => c.grade), [5, 6]);
  for (const course of englischCourses) {
    assert.equal(course.subject, "englisch");
    assert.ok(course.blocks.length >= 4, `Klasse ${course.grade}: zu wenige Blöcke`);
    assert.deepEqual(
      course.blocks.map((b) => b.code),
      [1, 2, 3, 4].map((n) => `englisch-${course.grade}-${n}`),
    );
    for (const b of course.blocks) {
      assert.equal(b.subject, "englisch", b.code);
      assert.equal(b.grade, course.grade, b.code);
      assertL(b.title, `${b.code} title`);
      assertL(b.goal, `${b.code} goal`);
      assert.ok(b.challenge.id && b.challenge.id !== b.code, `${b.code} challenge id`);
      assertL(b.challenge.title, `${b.code} challenge title`);
      assertL(b.challenge.goal, `${b.code} challenge goal`);
    }
    assert.ok(courseExercises(course).length >= 48, `Klasse ${course.grade} Übungen`);
  }
});

test("Englisch: jeder Block >=3 Lektionen und >=12 Übungen, alle Kinds + Schwierigkeiten", () => {
  for (const b of allBlocks) {
    assert.ok(b.lessons.length >= 3, `${b.code}: ${b.lessons.length} Lektionen`);
    assert.ok(b.exercises.length >= 12, `${b.code}: ${b.exercises.length} Übungen`);
    const kinds = new Set(b.exercises.map((e) => e.kind));
    for (const k of ["choice", "input", "order", "match"] as const) {
      assert.ok(kinds.has(k), `${b.code}: kind ${k} fehlt`);
    }
    const diffs = new Set(b.exercises.map((e) => e.difficulty));
    for (const d of [1, 2, 3] as const) assert.ok(diffs.has(d), `${b.code}: difficulty ${d} fehlt`);
    for (const e of b.exercises) assert.equal(e.block, b.code, e.id);
  }
});

test("Englisch: IDs (Block/Lektion/Übung/Challenge) global eindeutig", () => {
  const ids = [
    ...allBlocks.map((b) => b.code),
    ...allBlocks.map((b) => b.challenge.id),
    ...allLessons.map((l) => l.id),
    ...allExercises.map((e) => e.id),
  ];
  assert.equal(new Set(ids).size, ids.length, "doppelte IDs");
});

test("Englisch: Lektionen vollständig (mission, explain>=3, terms>=3, example>=2, mistake, remember=3, check)", () => {
  for (const l of allLessons) {
    assertL(l.title, `${l.id} title`);
    assertL(l.mission, `${l.id} mission`);
    assert.ok(l.minutes > 0, `${l.id} minutes`);
    assert.ok(l.explain.length >= 3, `${l.id}: explain ${l.explain.length}`);
    l.explain.forEach((e, i) => assertL(e, `${l.id} explain[${i}]`));
    assert.ok(l.terms.length >= 3, `${l.id}: terms ${l.terms.length}`);
    for (const term of l.terms) {
      assert.ok(term.de.trim() && term.it.trim() && term.en.trim(), `${l.id} term ${JSON.stringify(term)}`);
    }
    assertL(l.example.title, `${l.id} example title`);
    assert.ok(l.example.steps.length >= 2, `${l.id}: example steps ${l.example.steps.length}`);
    l.example.steps.forEach((s, i) => assertL(s, `${l.id} example step[${i}]`));
    assertL(l.mistake, `${l.id} mistake`);
    assert.equal(l.remember.length, 3, `${l.id}: remember ${l.remember.length}`);
    l.remember.forEach((r, i) => assertL(r, `${l.id} remember[${i}]`));
    assertL(l.check.question, `${l.id} check question`);
    assertL(l.check.explain, `${l.id} check explain`);
    assert.ok(l.check.options.length >= 3, `${l.id}: check options`);
    assert.equal(new Set(l.check.options).size, l.check.options.length, `${l.id}: check options doppelt`);
    assert.ok(l.check.answer >= 0 && l.check.answer < l.check.options.length, `${l.id}: check answer Index`);
  }
});

test("Englisch: Übungen vollständig, Optionen eindeutig, Tags vorhanden", () => {
  for (const e of allExercises) {
    assertL(e.prompt, `${e.id} prompt`);
    assertL(e.hint, `${e.id} hint`);
    assertL(e.explain, `${e.id} explain`);
    assert.ok(e.tag.startsWith("englisch-"), `${e.id}: tag ${e.tag}`);
    assert.ok([1, 2, 3].includes(e.difficulty), `${e.id}: difficulty`);
    if (e.kind === "choice") {
      assert.ok(e.options && e.options.length >= 3, `${e.id}: choice options`);
      assert.equal(new Set(e.options).size, e.options!.length, `${e.id}: Optionen doppelt`);
      assert.equal(typeof e.answer, "number", e.id);
      assert.ok((e.answer as number) >= 0 && (e.answer as number) < e.options!.length, `${e.id}: answer Index`);
    } else if (e.kind === "input") {
      assert.ok(Array.isArray(e.answer) && e.answer.length >= 1, `${e.id}: input answers`);
      for (const a of e.answer as string[]) assert.ok(a.trim().length > 0, `${e.id}: leere Antwort`);
      const norm = (e.answer as string[]).map((a) => a.trim().toLowerCase());
      assert.equal(new Set(norm).size, norm.length, `${e.id}: Antwort-Varianten doppelt`);
    } else if (e.kind === "order") {
      assert.ok(e.options && e.options.length >= 3, `${e.id}: order tokens`);
      // Tokens dürfen sich wiederholen (z. B. "the"), aber die Reihenfolge ist die Lösung.
      assert.deepEqual(e.answer, e.options, `${e.id}: order answer = options`);
    } else {
      assert.ok(e.options && e.options.length >= 3, `${e.id}: match pairs`);
      assert.equal(new Set(e.options).size, e.options!.length, `${e.id}: match Paare doppelt`);
      for (const p of e.options!) {
        const [a, b] = p.split("|");
        assert.ok(a?.trim() && b?.trim(), `${e.id}: match Paar "${p}"`);
      }
      const lefts = e.options!.map((p) => p.split("|")[0]);
      assert.equal(new Set(lefts).size, lefts.length, `${e.id}: match linke Seite doppelt`);
    }
  }
});

test("Englisch: checkSubjectAnswer — korrekt true, falsch false (alle Übungen)", () => {
  for (const e of allExercises) {
    if (e.kind === "choice") {
      assert.equal(checkSubjectAnswer(e, e.answer as number), true, `${e.id} korrekt`);
      const wrong = ((e.answer as number) + 1) % e.options!.length;
      assert.equal(checkSubjectAnswer(e, wrong), false, `${e.id} falsch`);
    } else if (e.kind === "input") {
      for (const a of e.answer as string[]) {
        assert.equal(checkSubjectAnswer(e, a), true, `${e.id} Variante "${a}"`);
        // Normalisierung: Großschreibung + Leerzeichen + Satzzeichen
        assert.equal(checkSubjectAnswer(e, `  ${a.toUpperCase()}. `), true, `${e.id} normalisiert "${a}"`);
      }
      assert.equal(checkSubjectAnswer(e, "definitely-wrong-answer-xyz"), false, `${e.id} falsch`);
      assert.equal(checkSubjectAnswer(e, ""), false, `${e.id} leer`);
    } else if (e.kind === "order") {
      assert.equal(checkSubjectAnswer(e, [...e.options!]), true, `${e.id} korrekt`);
      const reversed = [...e.options!].reverse();
      if (reversed.join(" ") !== e.options!.join(" ")) {
        assert.equal(checkSubjectAnswer(e, reversed), false, `${e.id} umgekehrt falsch`);
      }
      assert.equal(checkSubjectAnswer(e, e.options!.slice(1)), false, `${e.id} unvollständig`);
    } else {
      assert.equal(checkSubjectAnswer(e, [...e.options!]), true, `${e.id} korrekt`);
      assert.equal(checkSubjectAnswer(e, [...e.options!].reverse()), true, `${e.id} Reihenfolge egal`);
      const wrong = [...e.options!];
      const [a] = wrong[0].split("|");
      wrong[0] = `${a}|falsche-zuordnung-xyz`;
      assert.equal(checkSubjectAnswer(e, wrong), false, `${e.id} falsch zugeordnet`);
      assert.equal(checkSubjectAnswer(e, e.options!.slice(1)), false, `${e.id} unvollständig`);
    }
  }
});

test("Englisch: Kern-Grammatik der Blöcke ist vertreten (Tags)", () => {
  const tags = new Set(allExercises.map((e) => e.tag));
  for (const tag of [
    "englisch-to-be", "englisch-have-got", "englisch-simple-present",
    "englisch-adverbs-frequency", "englisch-can", "englisch-imperative",
    "englisch-there-is-are", "englisch-prepositions-place",
    "englisch-simple-past", "englisch-irregular-past", "englisch-did-questions",
    "englisch-much-many", "englisch-comparatives",
    "englisch-present-progressive", "englisch-present-vs-progressive",
    "englisch-past-progressive", "englisch-will-future",
  ]) assert.ok(tags.has(tag), `Tag fehlt: ${tag}`);
});

test("EnglischChallenge: use client, Props, onComplete einmal, Touch >=44px, DE/IT/EN", () => {
  const src = readFileSync(new URL("../components/subjects/EnglischChallenge.tsx", import.meta.url), "utf8");
  assert.ok(src.startsWith('"use client"'), "use client fehlt");
  assert.ok(src.includes("lang: Lang") && src.includes("onComplete: () => void"), "Props {lang, onComplete}");
  assert.ok(src.includes("completedRef"), "onComplete-Guard fehlt");
  assert.ok((src.match(/onComplete\(\);/g) ?? []).length === 1, "onComplete darf nur an einer Stelle aufgerufen werden");
  assert.ok(src.includes("minHeight: 44") && src.includes("minWidth: 44"), "Touch-Ziele >= 44px");
  assert.ok(src.includes("flexWrap: \"wrap\"") && src.includes("boxSizing: \"border-box\""), "kein Overflow bei 360px");
  for (const lang of LANGS) assert.ok(src.includes(`${lang}:`), `Texte ${lang} fehlen`);
  assert.ok(src.includes("GOAL = 8"), "messbares Ziel: 8 Wörter");
});
