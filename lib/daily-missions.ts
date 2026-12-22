// Missioni quotidiane + volume esercizi (fase 5).
//
// Obiettivo: ogni giorno una missione breve, deterministica e varia —
// stessa classe + stesso giorno = stessa missione (il bambino la ritrova
// identica se riapre l'app), giorno dopo = missione diversa. Circa il 40%
// degli esercizi allena i tag di errore più deboli (ripasso adattivo,
// lib/adaptive.ts + TAG_TO_TYPES), il resto è variato tra i blocchi della
// classe, così la pratica quotidiana non diventa monotona né solo ripasso.
//
// Scelta Boss: MAI Boss nelle missioni quotidiane (nemmeno il venerdì).
// Il Boss (livello 4) resta un traguardo speciale da scegliere, non un
// obbligo giornaliero: la missione deve essere completabile in pochi
// minuti anche in una giornata storta, senza il rischio di "fallire" la
// giornata su un problema composto multi-passo.
//
// XP: un esercizio giusto al primo tentativo vale 5 XP (2 al secondo,
// vedi lib/gamification.ts). La pianificazione per i genitori usa un
// margine di 1,5×: per un target di 15 XP servono 3 esercizi giusti al
// primo colpo, quindi ne pianifichiamo 5 — con qualche errore o secondo
// tentativo il target resta raggiungibile senza dover fare tutto perfetto.
//
// Puro e testabile: nessuna dipendenza da React, storage o rete.
import { defsForGrade, TAG_TO_TYPES } from "./gen/index.ts";
import type { ExerciseDef, ExerciseLevel } from "./exercise-types.ts";
import { seededRng, shuffleArr, type ErrorTag } from "./math.ts";
import { localDay, type XpEvent } from "./xp-ledger.ts";
import type { L } from "./i18n.ts";

/** XP di un esercizio giusto al primo tentativo. */
export const XP_PER_FIRST_TRY = 5;
/** Margine di pianificazione: esercizi pianificati = necessari × 1,5. */
export const PLANNING_MARGIN = 1.5;
/**
 * XP attesi per esercizio pianificato (conservativo): 5 / 1,5 ≈ 3,33.
 * Equivale ad assumere che in media 2 esercizi su 3 rendano gli XP pieni
 * del primo tentativo e il resto poco o nulla (secondo tentativo/errori).
 */
export const EXPECTED_XP_PER_EXERCISE = XP_PER_FIRST_TRY / PLANNING_MARGIN;
/** Esercizi in una missione quotidiana standard (≈20 XP attesi). */
export const DAILY_MISSION_COUNT = 6;
/** Quota di missione dedicata ai tag deboli. */
export const WEAK_SHARE = 0.4;

/**
 * Seed deterministico per giorno + classe (+ materia, per quando ci
 * saranno altre materie: oggi i def sono solo di matematica, la materia
 * differenzia solo il seed). FNV-1a con finalizer avalanche, così giorni
 * consecutivi danno seed molto diversi. `day` è il giorno locale
 * YYYY-MM-DD (vedi localDay in lib/xp-ledger.ts).
 */
export function dailySeed(day: string, grade: number, subject = "mathe"): number {
  const key = `${day}|${Math.trunc(grade)}|${subject}`;
  let h = 0x811c9dc5;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Finalizer tipo murmur3: sparge i bit bassi (giorni vicini, seed lontani).
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}

/** Def eleggibili per le missioni: della classe, mai Boss, tipi unici. */
function eligibleDefs(grade: number): ExerciseDef<ExerciseLevel>[] {
  const seen = new Set<string>();
  const out: ExerciseDef<ExerciseLevel>[] = [];
  for (const def of defsForGrade(grade)) {
    if (def.boss || seen.has(def.type)) continue;
    seen.add(def.type);
    out.push(def);
  }
  return out;
}

export interface DailyPickInput {
  grade: number;
  /** Giorno locale YYYY-MM-DD. */
  day: string;
  /** Tag di errore più deboli, dal più debole (es. weakestTagsForGrade). */
  weakTags: string[];
  /** Default DAILY_MISSION_COUNT (6). */
  count?: number;
  subject?: string;
}

/**
 * Missione del giorno: ~40% tipi che allenano i weakTags (via
 * TAG_TO_TYPES, solo se della classe e non Boss), resto variato tra i
 * blocchi della classe. Nessun duplicato di tipo, mai Boss.
 * Deterministico: stesso input = stessa missione, ordine incluso.
 * Se la classe non ha def (es. classe non ancora coperta) ritorna [].
 */
export function pickDailyExercises(input: DailyPickInput): ExerciseDef<ExerciseLevel>[] {
  const pool = eligibleDefs(input.grade);
  const count = Math.min(
    pool.length,
    Math.max(0, Math.floor(input.count ?? DAILY_MISSION_COUNT)),
  );
  if (count === 0) return [];

  const rng = seededRng(dailySeed(input.day, input.grade, input.subject));
  const byType = new Map(pool.map((d) => [d.type, d]));

  // Pool "debole": tipi legati ai weakTags, in ordine di priorità del tag
  // (il tag più debole per primo), deduplicati, solo eleggibili.
  const weakPool: ExerciseDef<ExerciseLevel>[] = [];
  const weakSeen = new Set<string>();
  for (const tag of input.weakTags) {
    for (const type of TAG_TO_TYPES[tag as ErrorTag] ?? []) {
      const def = byType.get(type);
      if (def && !weakSeen.has(type)) {
        weakSeen.add(type);
        weakPool.push(def);
      }
    }
  }

  // Quota debole ~40% (almeno 1 se ci sono tag deboli e count > 0),
  // mai più del pool debole disponibile.
  const weakQuota = weakPool.length === 0
    ? 0
    : Math.min(weakPool.length, count, Math.max(1, Math.round(count * WEAK_SHARE)));

  // Shuffle deterministico del pool debole: i tipi deboli ruotano di
  // giorno in giorno invece di riproporre sempre gli stessi. La priorità
  // del tag resta come bias: chiave = rng + rango-tag × 0,35, così i tag
  // più deboli tendono a entrare ma non monopolizzano ogni giorno.
  const tagRank = new Map<string, number>();
  input.weakTags.forEach((tag, i) => {
    for (const type of TAG_TO_TYPES[tag as ErrorTag] ?? []) {
      if (!tagRank.has(type)) tagRank.set(type, i);
    }
  });
  const weakPicked = weakPool
    .map((def) => ({ def, key: rng() + (tagRank.get(def.type) ?? 0) * 0.35 }))
    .sort((a, b) => a.key - b.key)
    .slice(0, weakQuota)
    .map((x) => x.def);

  // Resto: shuffle deterministico, poi scelta greedy che preferisce
  // blocchi non ancora rappresentati nella missione (varietà vera,
  // non 5 esercizi dello stesso Lernbereich).
  const chosen = new Set(weakPicked.map((d) => d.type));
  // Il resto evita i tipi deboli (quota ~40% netta, non di più); li usa
  // solo come riserva se i tipi non deboli non bastano a riempire count.
  const restPrimary = shuffleArr(
    pool.filter((d) => !chosen.has(d.type) && !weakSeen.has(d.type)), rng,
  );
  const restFallback = shuffleArr(
    pool.filter((d) => !chosen.has(d.type) && weakSeen.has(d.type)), rng,
  );
  const rest = [...restPrimary, ...restFallback];
  let primaryLeft = restPrimary.length;
  const blockCount = new Map<string, number>();
  for (const d of weakPicked) blockCount.set(d.block, (blockCount.get(d.block) ?? 0) + 1);
  const picked = [...weakPicked];
  while (picked.length < count && rest.length > 0) {
    // Finché ci sono tipi non deboli, la riserva debole non entra.
    const limit = primaryLeft > 0 ? primaryLeft : rest.length;
    let bestIdx = 0;
    let bestScore = Infinity;
    for (let i = 0; i < limit; i++) {
      const score = (blockCount.get(rest[i].block) ?? 0) * 1000 + i;
      if (score < bestScore) { bestScore = score; bestIdx = i; }
    }
    const [def] = rest.splice(bestIdx, 1);
    if (bestIdx < primaryLeft) primaryLeft -= 1;
    picked.push(def);
    blockCount.set(def.block, (blockCount.get(def.block) ?? 0) + 1);
  }

  // Ordine finale mescolato (deterministico): i ripassi deboli non sono
  // sempre in testa, la missione non ha una forma prevedibile.
  return shuffleArr(picked, rng);
}

/**
 * XP attesi di una missione (stima prudente, vedi EXPECTED_XP_PER_EXERCISE).
 * Accetta l'elenco esercizi o direttamente il numero di esercizi.
 * Esempio: 6 esercizi → 20 XP attesi (30 se tutti giusti al primo colpo).
 */
export function estimateDailyXp(exercises: readonly unknown[] | number): number {
  const n = typeof exercises === "number" ? exercises : exercises.length;
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.round(n * EXPECTED_XP_PER_EXERCISE);
}

/** XP massimi di una missione: tutti giusti al primo tentativo (5 XP l'uno). */
export function maxDailyXp(exercises: readonly unknown[] | number): number {
  const n = typeof exercises === "number" ? exercises : exercises.length;
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.floor(n) * XP_PER_FIRST_TRY;
}

export interface DailyPlan {
  exercises: ExerciseDef<ExerciseLevel>[];
  /** XP attesi con la stima prudente: circa il target, di solito sopra. */
  expectedXp: number;
  /** XP se tutti gli esercizi sono giusti al primo tentativo. */
  maxXp: number;
  targetXp: number;
  /** False solo se il target supera i tipi eleggibili della classe. */
  reachable: boolean;
}

/**
 * Piano giornaliero per un target XP impostato dai genitori
 * (es. 15 XP/giorno per tenere i 45 minuti di Switch).
 * Esercizi necessari al primo colpo = ceil(target / 5); ne pianifica
 * ~1,5×, così il target resta raggiungibile anche con errori/secondi
 * tentativi. Esempi: 15 XP → 5 esercizi (17 attesi, 25 max);
 * 20 XP → 6 esercizi (20 attesi, 30 max); 10 XP → 3 esercizi.
 * Mai duplicati di tipo: il piano è limitato ai tipi eleggibili.
 */
export function planForTargetXp(
  targetXp: number,
  grade: number,
  day: string,
  weakTags: string[],
  subject?: string,
): DailyPlan {
  const target = Number.isFinite(targetXp) ? Math.max(0, Math.ceil(targetXp)) : 0;
  if (target === 0) {
    return { exercises: [], expectedXp: 0, maxXp: 0, targetXp: 0, reachable: true };
  }
  const neededFirstTry = Math.ceil(target / XP_PER_FIRST_TRY);
  const planned = Math.ceil(neededFirstTry * PLANNING_MARGIN);
  const exercises = pickDailyExercises({ grade, day, weakTags, count: planned, subject });
  const expectedXp = estimateDailyXp(exercises);
  return {
    exercises,
    expectedXp,
    maxXp: maxDailyXp(exercises),
    targetXp: target,
    reachable: expectedXp >= target,
  };
}

export interface StreakGentle {
  /** Giorni con almeno un'attività negli ultimi 7 giorni (oggi incluso). */
  activeDaysLast7: number;
  activeToday: boolean;
  /** Messaggio incoraggiante DE/IT/EN. Mai punitivo, mai "serie persa". */
  message: L;
}

const DAY_MS = 86_400_000;

/** YYYY-MM-DD -> ms UTC (mezzogiorno: immune a DST e fusi). NaN se invalido. */
function dayToMs(day: string): number {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day);
  if (!m) return NaN;
  return Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12);
}

function msToDay(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
}

/**
 * "Streak" gentile: conta i giorni attivi negli ultimi 7 (oggi incluso)
 * dal registro XP, senza mai punire le pause. Non esiste una serie da
 * perdere: una pausa non azzera nulla, il messaggio guarda solo a ciò
 * che è stato fatto e invita a ripartire. Gli eventi "opening" (storico
 * migrato) non contano; un evento a 0 punti (Boss/anti-farming) conta
 * come attività, perché il bambino ha comunque studiato.
 */
export function streakGentle(events: XpEvent[], today: string | Date): StreakGentle {
  const todayDay = typeof today === "string" ? today : localDay(today.toISOString());
  const todayMs = dayToMs(todayDay);
  const active = new Set<string>();
  if (!Number.isNaN(todayMs)) {
    const fromMs = todayMs - 6 * DAY_MS;
    for (const e of events) {
      if (e.source === "opening") continue;
      const day = localDay(e.ts);
      const ms = dayToMs(day);
      if (!Number.isNaN(ms) && ms >= fromMs && ms <= todayMs) active.add(day);
    }
  }
  const n = active.size;
  const activeToday = active.has(todayDay);

  let message: L;
  if (n === 0) {
    message = {
      de: "Heute ist ein guter Tag für einen kleinen Start: eine kurze Mission genügt.",
      it: "Oggi è un buon giorno per un piccolo inizio: basta una missione breve.",
      en: "Today is a good day for a small start: one short mission is enough.",
    };
  } else if (n === 1) {
    message = {
      de: "An 1 der letzten 7 Tage geübt — jeder Anfang zählt. Weiter geht's, wenn du magst!",
      it: "Hai studiato 1 giorno negli ultimi 7 — ogni inizio conta. Continua quando vuoi!",
      en: "You practised on 1 of the last 7 days — every start counts. Carry on whenever you like!",
    };
  } else if (n <= 3) {
    message = {
      de: `An ${n} der letzten 7 Tage geübt — schön, dass du dranbleibst! Pausen gehören dazu.`,
      it: `Hai studiato ${n} giorni negli ultimi 7 — bello che continui! Le pause fanno parte del percorso.`,
      en: `You practised on ${n} of the last 7 days — great that you keep going! Breaks are part of it.`,
    };
  } else if (n <= 6) {
    message = {
      de: `An ${n} der letzten 7 Tage geübt — richtig stark! Dein Rhythmus sitzt.`,
      it: `Hai studiato ${n} giorni negli ultimi 7 — bravissimo! Hai trovato il tuo ritmo.`,
      en: `You practised on ${n} of the last 7 days — really strong! You've found your rhythm.`,
    };
  } else {
    message = {
      de: "Jeden Tag der letzten Woche geübt — wow, was für eine Woche! Gönn dir auch mal eine Pause.",
      it: "Hai studiato ogni giorno dell'ultima settimana — che settimana! Concediti anche una pausa.",
      en: "You practised every day this past week — what a week! Treat yourself to a break too.",
    };
  }
  return { activeDaysLast7: n, activeToday, message };
}

export interface VarietyReport {
  grade: number;
  /** Tipi eleggibili per le missioni (classe, Boss esclusi). */
  types: number;
  /** Tipi Boss della classe, esclusi dalle missioni quotidiane. */
  bossTypes: number;
  /** Esercizi per missione usati nel calcolo delle combinazioni. */
  dailyCount: number;
  /**
   * Combinazioni giornaliere distinte circa: C(types, dailyCount),
   * cioè quanti insiemi diversi di tipi può avere una missione.
   * Approssimazione per difetto del volume reale: non conta l'ordine,
   * i livelli, i numeri generati di volta in volta (ogni tipo genera
   * esercizi sempre nuovi) né il fatto che la quota weak restringe
   * un po' la scelta nei giorni con tag deboli.
   */
  combosPerDayApprox: number;
}

/** Binomiale esatto per i valori in gioco (n ≤ ~60, k piccolo). */
function combinations(n: number, k: number): number {
  if (k < 0 || k > n) return 0;
  const kk = Math.min(k, n - k);
  let result = 1;
  for (let i = 0; i < kk; i++) result = (result * (n - i)) / (i + 1);
  return Math.round(result);
}

/**
 * Numeri reali di varietà per landing/report: quanti tipi può usare la
 * missione quotidiana di una classe e quante missioni diverse esistono
 * circa. Esempio (dati attuali): Klasse 5 → 53 tipi, C(53,6) ≈ 23 milioni
 * di missioni da 6; Klasse 6 → 49 tipi, C(49,6) ≈ 14 milioni.
 */
export function varietyReport(grade: number, dailyCount = DAILY_MISSION_COUNT): VarietyReport {
  const all = defsForGrade(grade);
  const types = eligibleDefs(grade).length;
  const bossTypes = all.filter((d) => d.boss).length;
  const count = Math.max(0, Math.floor(dailyCount));
  return {
    grade,
    types,
    bossTypes,
    dailyCount: count,
    combosPerDayApprox: combinations(types, count),
  };
}
