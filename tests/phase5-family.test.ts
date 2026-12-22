// Fase 5 — dominio puro piattaforma famiglia (lib/family.ts) +
// ripetizione spaziata / missioni giornaliere (lib/spaced.ts).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  decideRedemption,
  emptyFamily,
  hashPin,
  isValidInviteCode,
  makeInviteCode,
  mergeFamily,
  pendingXp,
  requestRedemption,
  ruleProgress,
  sanitizeFamily,
  shiftDay,
  spendableBalance,
  spentXp,
  verifyPin,
  type FamilyState,
  type RewardRule,
} from "../lib/family.ts";
import {
  dailyMissionPlan,
  dueReviews,
  scheduleReview,
  type ReviewItem,
} from "../lib/spaced.ts";
import type { XpEvent } from "../lib/xp-ledger.ts";

const TS = "2026-12-22T18:00:00.000Z";

function rule(over: Partial<RewardRule> = {}): RewardRule {
  return {
    id: "r-switch",
    childId: "leon",
    kind: "daily",
    title: "45 Min Switch",
    xpCost: 15,
    active: true,
    ...over,
  };
}

function family(over: Partial<FamilyState> = {}): FamilyState {
  return {
    ...emptyFamily("Andolfi"),
    inviteCode: "ABC234",
    parents: ["mamma@example.com"],
    children: [
      { id: "leon", nickname: "Leon", avatar: "🦁", grade: 6, pinHash: hashPin("1234") },
      { id: "lena", nickname: "Lena", avatar: "🦄", grade: 1, pinHash: hashPin("5678") },
    ],
    rules: [rule()],
    ...over,
  };
}

function ev(day: string, points: number, over: Partial<XpEvent> = {}): XpEvent {
  return {
    id: `${day}-${points}-${over.source ?? "exercise"}`,
    ts: `${day}T12:00:00`,
    subject: "mathe",
    grade: 6,
    source: "exercise",
    points,
    ...over,
  };
}

// --- Saldo spendibile ----------------------------------------------------

test("saldo: earned - approved, pending e rejected non scalano", () => {
  const s = family({
    redemptions: [
      { id: "a", ruleId: "r1", childId: "leon", ts: TS, status: "approved", xpCost: 30, title: "x" },
      { id: "b", ruleId: "r2", childId: "leon", ts: TS, status: "pending", xpCost: 15, title: "y" },
      { id: "c", ruleId: "r3", childId: "leon", ts: TS, status: "rejected", xpCost: 15, title: "z" },
      { id: "d", ruleId: "r1", childId: "lena", ts: TS, status: "approved", xpCost: 10, title: "x" },
    ],
  });
  assert.equal(spentXp(s, "leon"), 30);
  assert.equal(spendableBalance(100, s, "leon"), 70);
  assert.equal(spendableBalance(100, s, "lena"), 90);
  assert.equal(pendingXp(s, "leon"), 15);
});

test("saldo mai negativo anche con dati incoerenti", () => {
  const s = family({
    redemptions: [
      { id: "a", ruleId: "r1", childId: "leon", ts: TS, status: "approved", xpCost: 50, title: "x" },
    ],
  });
  assert.equal(spendableBalance(20, s, "leon"), 0);
  assert.equal(spendableBalance(Number.NaN, s, "leon"), 0);
});

// --- Flusso riscatto -----------------------------------------------------

test("riscatto: richiesta non scala, approvazione scala", () => {
  const s0 = family();
  const req = requestRedemption(s0, "r-switch", 100, TS);
  assert.equal(req.error, undefined);
  assert.equal(req.redemption?.status, "pending");
  assert.equal(req.redemption?.xpCost, 15);
  assert.equal(req.redemption?.title, "45 Min Switch");
  // pending: saldo ancora intatto
  assert.equal(spendableBalance(100, req.state, "leon"), 100);

  const s1 = decideRedemption(req.state, req.redemption!.id, true);
  assert.equal(s1.redemptions[0].status, "approved");
  assert.equal(spendableBalance(100, s1, "leon"), 85);
  // gli XP totali (livello) non sono toccati dal dominio famiglia
  assert.equal(spentXp(s1, "leon"), 15);
});

test("rifiuto non scala e libera la regola per una nuova richiesta", () => {
  const req = requestRedemption(family(), "r-switch", 100, TS);
  const s1 = decideRedemption(req.state, req.redemption!.id, false);
  assert.equal(s1.redemptions[0].status, "rejected");
  assert.equal(spendableBalance(100, s1, "leon"), 100);
  const again = requestRedemption(s1, "r-switch", 100, TS);
  assert.equal(again.error, undefined);
  assert.notEqual(again.redemption!.id, req.redemption!.id);
});

test("decisione idempotente: doppio approve/reject non cambia nulla", () => {
  const req = requestRedemption(family(), "r-switch", 100, TS);
  const id = req.redemption!.id;
  const approved = decideRedemption(req.state, id, true);
  assert.equal(decideRedemption(approved, id, true), approved);
  assert.equal(decideRedemption(approved, id, false), approved);
  assert.equal(decideRedemption(approved, "inesistente", true), approved);
  assert.equal(spendableBalance(100, approved, "leon"), 85);
});

test("doppia pending sulla stessa regola bloccata", () => {
  const req = requestRedemption(family(), "r-switch", 100, TS);
  const dup = requestRedemption(req.state, "r-switch", 100, TS);
  assert.equal(dup.error, "already-pending");
  assert.equal(dup.state, req.state);
});

test("saldo insufficiente: goal e anche daily scalano dal saldo", () => {
  const goal = family({ rules: [rule({ id: "r-goal", kind: "goal", xpCost: 200 })] });
  assert.equal(requestRedemption(goal, "r-goal", 100, TS).error, "insufficient-balance");
  // daily da 15 con solo 10 XP totali: soglia del giorno o no, il costo
  // si scala dal saldo, quindi non è riscattabile.
  assert.equal(requestRedemption(family(), "r-switch", 10, TS).error, "insufficient-balance");
  // esattamente al limite: ok
  assert.equal(requestRedemption(family(), "r-switch", 15, TS).error, undefined);
});

test("pending di altre regole prenotano il saldo (niente doppio spend)", () => {
  const s = family({
    rules: [rule(), rule({ id: "r-altro", kind: "goal", xpCost: 15, title: "Gelato" })],
  });
  const req = requestRedemption(s, "r-switch", 20, TS);
  assert.equal(req.error, undefined);
  // saldo 20, 15 prenotati pending: restano 5 disponibili < 15
  assert.equal(requestRedemption(req.state, "r-altro", 20, TS).error, "insufficient-balance");
  // dopo rifiuto, il saldo si libera
  const freed = decideRedemption(req.state, req.redemption!.id, false);
  assert.equal(requestRedemption(freed, "r-altro", 20, TS).error, undefined);
});

test("regola inesistente o inattiva", () => {
  assert.equal(requestRedemption(family(), "nope", 100, TS).error, "rule-not-found");
  const inactive = family({ rules: [rule({ active: false })] });
  assert.equal(requestRedemption(inactive, "r-switch", 100, TS).error, "rule-inactive");
});

// --- ruleProgress --------------------------------------------------------

test("ruleProgress daily: solo XP di oggi, opening escluso", () => {
  const events = [
    ev("2026-12-22", 10),
    ev("2026-12-22", 5, { source: "lesson" }),
    ev("2026-12-21", 50),
    ev("2026-12-22", 500, { source: "opening" }),
  ];
  const p = ruleProgress(rule(), events, 0, "2026-12-22");
  assert.deepEqual(p, { earned: 15, needed: 15, done: true, pct: 100 });
  const partial = ruleProgress(rule(), [ev("2026-12-22", 6)], 0, "2026-12-22");
  assert.deepEqual(partial, { earned: 6, needed: 15, done: false, pct: 40 });
});

test("ruleProgress weekly: ultimi 7 giorni inclusi (today-6 .. today)", () => {
  const events = [
    ev("2026-12-15", 100), // 8 giorni prima di today: fuori
    ev("2026-12-16", 20), // today-6: dentro
    ev("2026-12-22", 10), // today: dentro
    ev("2026-12-23", 100), // futuro: fuori
  ];
  const weekly = rule({ kind: "weekly", xpCost: 60 });
  const p = ruleProgress(weekly, events, 0, "2026-12-22");
  assert.equal(p.earned, 30);
  assert.equal(p.done, false);
  assert.equal(p.pct, 50);
});

test("ruleProgress goal/allowance: usa il saldo spendibile, pct cappato", () => {
  const goal = rule({ kind: "goal", xpCost: 100 });
  assert.deepEqual(ruleProgress(goal, [], 250, "2026-12-22"), {
    earned: 250, needed: 100, done: true, pct: 100,
  });
  const allowance = rule({ kind: "allowance", xpCost: 50 });
  assert.equal(ruleProgress(allowance, [], 25, "2026-12-22").pct, 50);
});

test("shiftDay attraversa mesi e anni", () => {
  assert.equal(shiftDay("2026-12-22", -6), "2026-12-16");
  assert.equal(shiftDay("2027-01-01", -1), "2026-12-31");
  assert.equal(shiftDay("2026-02-28", 1), "2026-03-01");
  assert.equal(shiftDay("spazzatura", 1), "spazzatura");
});

// --- PIN e codice invito -------------------------------------------------

test("PIN: hash non contiene il PIN, verify accetta solo quello giusto", () => {
  const h = hashPin("1234");
  assert.ok(!h.includes("1234"));
  assert.equal(hashPin("1234"), h); // deterministico
  assert.notEqual(hashPin("1235"), h);
  assert.ok(verifyPin("1234", h));
  assert.ok(!verifyPin("1235", h));
  assert.ok(!verifyPin("", h));
  assert.ok(!verifyPin("1234", ""));
  assert.ok(!verifyPin("1234", "pin1:0000000000000000"));
});

test("invite code: 6 caratteri leggibili, niente 0/O/1/I", () => {
  // rng deterministico (LCG) per coprire molti codici
  let seed = 42;
  const rng = () => {
    seed = (seed * 1103515245 + 12345) % 2147483648;
    return seed / 2147483648;
  };
  for (let i = 0; i < 500; i++) {
    const code = makeInviteCode(rng);
    assert.equal(code.length, 6);
    assert.ok(isValidInviteCode(code), code);
    assert.ok(!/[01OI]/.test(code), code);
  }
  assert.equal(makeInviteCode(() => 0), "AAAAAA");
  assert.ok(isValidInviteCode(" abc234 ")); // normalizza spazi/minuscole
  assert.ok(!isValidInviteCode("ABC23")); // troppo corto
  assert.ok(!isValidInviteCode("ABC2345")); // troppo lungo
  assert.ok(!isValidInviteCode("ABO234")); // O ambigua
  assert.ok(!isValidInviteCode("AB1234")); // 1 ambiguo
  assert.ok(!isValidInviteCode(123456));
  assert.ok(!isValidInviteCode(null));
});

// --- Sanitize ------------------------------------------------------------

test("sanitize: input spazzatura non throwa mai", () => {
  for (const junk of [null, undefined, 42, "x", [], { children: "no" }, { rules: [null, 7] }]) {
    const s = sanitizeFamily(junk);
    assert.ok(Array.isArray(s.children) && Array.isArray(s.rules));
  }
  assert.deepEqual(sanitizeFamily(null), emptyFamily());
});

test("sanitize: valida tipi, limiti, dedupe, scarta regole a costo 0", () => {
  const s = sanitizeFamily({
    familyName: "  Famiglia Rossi  ",
    inviteCode: "abc234",
    parents: ["a@x.it", "a@x.it", 42, "b@x.it"],
    children: [
      { id: "leon", nickname: "Leon", avatar: "🦁", grade: 99, pinHash: "pin1:x" },
      { id: "leon", nickname: "Duplicato", grade: 6 },
      { nickname: "Senza id" },
      "spazzatura",
    ],
    rules: [
      { id: "r1", childId: "leon", kind: "daily", title: "Switch", xpCost: 15.6, active: true },
      { id: "r2", childId: "leon", kind: "goal", title: "Gratis", xpCost: 0 },
      { id: "r3", childId: "leon", kind: "mensile", title: "Kind invalido", xpCost: 10 },
    ],
    redemptions: [
      { id: "x1", ruleId: "r1", childId: "leon", ts: TS, status: "approved", xpCost: 15, title: "Switch" },
      { id: "x2", ruleId: "r1", childId: "leon", ts: TS, status: "forse", xpCost: 15, title: "?" },
    ],
  });
  assert.equal(s.familyName, "Famiglia Rossi");
  assert.equal(s.inviteCode, "ABC234");
  assert.deepEqual(s.parents, ["a@x.it", "b@x.it"]);
  assert.equal(s.children.length, 1);
  assert.equal(s.children[0].grade, 13); // clamp
  assert.deepEqual(s.rules.map((r) => r.id), ["r1"]);
  assert.equal(s.rules[0].xpCost, 16); // arrotondato
  assert.deepEqual(s.redemptions.map((r) => r.id), ["x1"]);
  // invite invalido -> vuoto, non spazzatura persistita
  assert.equal(sanitizeFamily({ inviteCode: "ABO123" }).inviteCode, "");
});

test("sanitize: limiti di dimensione sulle collezioni", () => {
  const many = Array.from({ length: 600 }, (_, i) => ({
    id: `x${i}`, ruleId: "r1", childId: "leon", ts: TS,
    status: "approved", xpCost: 1, title: "t",
  }));
  const s = sanitizeFamily({ redemptions: many });
  assert.equal(s.redemptions.length, 500);
  assert.equal(s.redemptions[0].id, "x100"); // tenuti i più recenti
});

// --- Merge ---------------------------------------------------------------

test("merge: unione per id, idempotente", () => {
  const a = family();
  const b = family({
    parents: ["papa@example.com"],
    children: [
      { id: "leon", nickname: "Leon", avatar: "🐯", grade: 6, pinHash: hashPin("1234") },
    ],
    rules: [rule({ id: "r-gelato", kind: "goal", title: "Gelato", xpCost: 50 })],
  });
  const m = mergeFamily(a, b);
  assert.deepEqual(m.parents, ["mamma@example.com", "papa@example.com"]);
  assert.equal(m.children.length, 2); // leon (b vince) + lena
  assert.equal(m.children.find((c) => c.id === "leon")?.avatar, "🐯");
  assert.deepEqual(m.rules.map((r) => r.id), ["r-switch", "r-gelato"]);
  assert.deepEqual(mergeFamily(m, b), m);
  assert.deepEqual(mergeFamily(m, m), m);
  assert.deepEqual(mergeFamily(a, a), a);
});

test("merge: approved vince su pending, decisione non regredisce", () => {
  const pending = family({
    redemptions: [
      { id: "x", ruleId: "r-switch", childId: "leon", ts: TS, status: "pending", xpCost: 15, title: "Switch" },
    ],
  });
  const approved = decideRedemption(pending, "x", true);
  assert.equal(mergeFamily(pending, approved).redemptions[0].status, "approved");
  assert.equal(mergeFamily(approved, pending).redemptions[0].status, "approved");
  const rejected = decideRedemption(pending, "x", false);
  assert.equal(mergeFamily(rejected, pending).redemptions[0].status, "rejected");
  assert.equal(mergeFamily(pending, rejected).redemptions[0].status, "rejected");
});

// --- Spaced repetition ---------------------------------------------------

test("spaced: errore entra a 1 giorno, corretti salgono 1->3->7->14->30", () => {
  let items: ReviewItem[] = [];
  items = scheduleReview(items, "fraction-add-denominators", "mathe", 6, false, "2026-12-22");
  assert.deepEqual(items[0], {
    key: "fraction-add-denominators", subject: "mathe", grade: 6,
    dueDay: "2026-12-23", intervalDays: 1, lapses: 1,
  });
  const expected: [string, number, string][] = [
    ["2026-12-23", 3, "2026-12-26"],
    ["2026-12-26", 7, "2027-01-02"],
    ["2027-01-02", 14, "2027-01-16"],
    ["2027-01-16", 30, "2027-02-15"],
    ["2027-02-15", 30, "2027-03-17"], // tetto 30
  ];
  for (const [today, interval, due] of expected) {
    items = scheduleReview(items, "fraction-add-denominators", "mathe", 6, true, today);
    assert.equal(items.length, 1); // stesso item, non duplicato
    assert.equal(items[0].intervalDays, interval);
    assert.equal(items[0].dueDay, due);
    assert.equal(items[0].lapses, 1);
  }
});

test("spaced: nuovo errore azzera intervallo e conta lapse; input invalido no-op", () => {
  let items = scheduleReview([], "scale", "mathe", 5, false, "2026-12-22");
  items = scheduleReview(items, "scale", "mathe", 5, true, "2026-12-23"); // -> 3
  assert.equal(items[0].intervalDays, 3);
  items = scheduleReview(items, "scale", "mathe", 5, false, "2026-12-26");
  assert.equal(items[0].intervalDays, 1);
  assert.equal(items[0].dueDay, "2026-12-27");
  assert.equal(items[0].lapses, 2);
  // corretto da nuovo: entra a 1 giorno senza lapse
  const fresh = scheduleReview([], "rounding-place", "mathe", 5, true, "2026-12-22");
  assert.deepEqual([fresh[0].intervalDays, fresh[0].lapses], [1, 0]);
  // stessa key ma materia/classe diverse = item distinto
  const two = scheduleReview(fresh, "rounding-place", "deutsch", 5, false, "2026-12-22");
  assert.equal(two.length, 2);
  // input invalido: lista invariata (stessa reference)
  assert.equal(scheduleReview(items, "  ", "mathe", 5, true, "2026-12-22"), items);
  assert.equal(scheduleReview(items, "scale", "mathe", 5, true, "oggi"), items);
});

test("dueReviews: solo scaduti, ordinati per scadenza poi lapses", () => {
  const items: ReviewItem[] = [
    { key: "futuro", subject: "mathe", grade: 6, dueDay: "2026-12-25", intervalDays: 3, lapses: 0 },
    { key: "oggi", subject: "mathe", grade: 6, dueDay: "2026-12-22", intervalDays: 1, lapses: 1 },
    { key: "vecchio", subject: "mathe", grade: 6, dueDay: "2026-12-20", intervalDays: 1, lapses: 0 },
    { key: "fragile", subject: "mathe", grade: 6, dueDay: "2026-12-22", intervalDays: 1, lapses: 4 },
  ];
  assert.deepEqual(
    dueReviews(items, "2026-12-22").map((i) => i.key),
    ["vecchio", "fragile", "oggi"],
  );
  assert.deepEqual(dueReviews(items, "non-una-data"), []);
});

// --- Missioni giornaliere ------------------------------------------------

test("missioni: 3-4 missioni, target totale 15 XP, titoli DE/IT/EN", () => {
  const due: ReviewItem[] = [
    { key: "scale", subject: "mathe", grade: 6, dueDay: "2026-12-22", intervalDays: 1, lapses: 2 },
  ];
  const plan = dailyMissionPlan({
    weakTags: ["fraction-add-denominators"],
    due,
    grade: 6,
    day: "2026-12-22",
  });
  assert.equal(plan.length, 4);
  assert.deepEqual(plan.map((m) => m.kind), ["review", "weak", "new", "boss"]);
  assert.equal(plan[0].tag, "scale");
  assert.equal(plan[1].tag, "fraction-add-denominators");
  assert.equal(plan.reduce((s, m) => s + m.targetXp, 0), 15);
  for (const m of plan) {
    assert.ok(m.targetXp > 0);
    assert.ok(m.title.de && m.title.it && m.title.en);
    assert.ok(m.id.startsWith("2026-12-22:"));
  }
});

test("missioni: senza dati deboli/dovuti resta un piano completo", () => {
  const plan = dailyMissionPlan({ weakTags: [], due: [], grade: 6, day: "2026-12-22" });
  assert.equal(plan.length, 3);
  assert.deepEqual(plan.map((m) => m.kind), ["new", "boss", "new"]);
  assert.ok(plan.some((m) => m.kind === "new"));
  assert.equal(plan.reduce((s, m) => s + m.targetXp, 0), 15);
  assert.equal(new Set(plan.map((m) => m.id)).size, plan.length); // id unici
});

test("missioni: Grundschule (Klasse 1) niente Boss", () => {
  const plan = dailyMissionPlan({
    weakTags: ["counting"],
    due: [{ key: "letters", subject: "deutsch", grade: 1, dueDay: "2026-12-21", intervalDays: 1, lapses: 1 }],
    grade: 1,
    day: "2026-12-22",
  });
  assert.ok(plan.length >= 3 && plan.length <= 4);
  assert.ok(!plan.some((m) => m.kind === "boss"));
  assert.equal(plan.reduce((s, m) => s + m.targetXp, 0), 15);
  const empty = dailyMissionPlan({ weakTags: [], due: [], grade: 1, day: "2026-12-22" });
  assert.equal(empty.length, 3);
  assert.ok(!empty.some((m) => m.kind === "boss"));
});

test("missioni: tag debole uguale alla review non viene duplicato", () => {
  const plan = dailyMissionPlan({
    weakTags: ["scale", "scale"],
    due: [{ key: "scale", subject: "mathe", grade: 6, dueDay: "2026-12-22", intervalDays: 1, lapses: 1 }],
    grade: 6,
    day: "2026-12-22",
  });
  assert.equal(plan.filter((m) => m.tag === "scale").length, 1);
  assert.equal(plan.reduce((s, m) => s + m.targetXp, 0), 15);
});
