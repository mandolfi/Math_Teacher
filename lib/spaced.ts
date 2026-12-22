// Ripetizione spaziata sugli errori + missioni giornaliere (fase 5).
//
// Idea: quando un bambino sbaglia un tipo di esercizio (tag), quel tag
// torna a scadenza crescente finché non lo padroneggia: intervalli
// 1 -> 3 -> 7 -> 14 -> 30 giorni a ogni risposta corretta; un errore
// riporta a 1 giorno e conta un "lapse". Niente punizioni: saltare un
// giorno non azzera nulla e non esiste streak da perdere — gli item
// scaduti restano semplicemente in attesa, ordinati per scadenza.
//
// Dominio puro: `today` (YYYY-MM-DD locale) arriva dal chiamante.
import { shiftDay } from "./family.ts";
import type { L } from "./i18n.ts";
import type { SubjectId } from "./subjects.ts";

export interface ReviewItem {
  /** tag errore o tipo esercizio, es. "fraction-add-denominators" */
  key: string;
  subject: SubjectId;
  grade: number;
  /** giorno locale YYYY-MM-DD in cui torna dovuto */
  dueDay: string;
  intervalDays: number;
  /** quante volte è stato sbagliato dopo essere entrato in rotazione */
  lapses: number;
}

export const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;
export const MAX_REVIEW_ITEMS = 500;

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

function nextInterval(current: number): number {
  for (const step of REVIEW_INTERVALS) {
    if (step > current) return step;
  }
  return REVIEW_INTERVALS[REVIEW_INTERVALS.length - 1];
}

/**
 * Registra un esito per `key` e ritorna la nuova lista (immutabile).
 * - Nuovo tag sbagliato: entra con intervallo 1 giorno, lapses 1.
 * - Nuovo tag corretto: entra con intervallo 1 giorno, lapses 0
 *   (una conferma domani, poi si allunga).
 * - Corretto su item esistente: sale il gradino successivo
 *   (1->3->7->14->30, poi resta 30).
 * - Sbagliato su item esistente: torna a 1 giorno, lapses +1.
 * Identità item = key + subject + grade. Input invalido (key vuota,
 * today malformato) => lista invariata.
 */
export function scheduleReview(
  items: ReviewItem[],
  key: string,
  subject: SubjectId,
  grade: number,
  correct: boolean,
  today: string,
): ReviewItem[] {
  const cleanKey = key.trim();
  if (!cleanKey || !DAY_RE.test(today)) return items;
  const idx = items.findIndex(
    (i) => i.key === cleanKey && i.subject === subject && i.grade === grade,
  );
  if (idx === -1) {
    const item: ReviewItem = {
      key: cleanKey,
      subject,
      grade,
      dueDay: shiftDay(today, 1),
      intervalDays: 1,
      lapses: correct ? 0 : 1,
    };
    return [...items, item].slice(-MAX_REVIEW_ITEMS);
  }
  const prev = items[idx];
  const intervalDays = correct ? nextInterval(prev.intervalDays) : 1;
  const updated: ReviewItem = {
    ...prev,
    intervalDays,
    dueDay: shiftDay(today, intervalDays),
    lapses: correct ? prev.lapses : prev.lapses + 1,
  };
  return items.map((i, j) => (j === idx ? updated : i));
}

/**
 * Item dovuti oggi o prima, ordinati per scadenza (più vecchi prima);
 * a parità, più lapses prima (i più fragili), poi key per stabilità.
 */
export function dueReviews(items: ReviewItem[], today: string): ReviewItem[] {
  if (!DAY_RE.test(today)) return [];
  return items
    .filter((i) => DAY_RE.test(i.dueDay) && i.dueDay <= today)
    .sort(
      (x, y) =>
        x.dueDay.localeCompare(y.dueDay) ||
        y.lapses - x.lapses ||
        x.key.localeCompare(y.key),
    );
}

// --- Missioni giornaliere ------------------------------------------------

export type MissionKind = "weak" | "review" | "new" | "boss";

export interface DailyMission {
  id: string;
  kind: MissionKind;
  /** tag debole / chiave review, se la missione ne ha uno */
  tag?: string;
  targetXp: number;
  title: L;
}

export interface DailyMissionInput {
  /** tag con più errori recenti, dal più debole */
  weakTags: string[];
  /** review dovute (da dueReviews), dalla più scaduta */
  due: ReviewItem[];
  grade: number;
  /** giorno locale YYYY-MM-DD: solo per id stabili, nessuna penalità */
  day: string;
}

/** Target XP totale giornaliero: allineato all'esempio 15 XP/giorno. */
export const DAILY_MISSION_TARGET_XP = 15;

const TITLES: Record<MissionKind, L[]> = {
  review: [
    {
      de: "Wiederhole, was noch wackelt — du schaffst das!",
      it: "Ripassa ciò che ancora traballa — ce la fai!",
      en: "Review what still wobbles — you've got this!",
    },
  ],
  weak: [
    {
      de: "Stärke deine schwächste Stelle, Schritt für Schritt.",
      it: "Rinforza il tuo punto più debole, un passo alla volta.",
      en: "Strengthen your weakest spot, one step at a time.",
    },
  ],
  new: [
    {
      de: "Entdecke etwas Neues auf deinem Lernweg.",
      it: "Scopri qualcosa di nuovo sul tuo percorso.",
      en: "Discover something new on your learning path.",
    },
    {
      de: "Noch eine neue Idee wartet auf dich.",
      it: "Un'altra idea nuova ti aspetta.",
      en: "Another new idea is waiting for you.",
    },
  ],
  boss: [
    {
      de: "Boss-Challenge: Zeig, was du kannst!",
      it: "Sfida Boss: mostra di cosa sei capace!",
      en: "Boss challenge: show what you can do!",
    },
  ],
};

/**
 * Piano missioni del giorno: 3-4 missioni, target totale esattamente
 * DAILY_MISSION_TARGET_XP (15 XP, l'esempio di riferimento: guadagnare
 * 15 XP mantiene il privilegio giornaliero). Composizione:
 * - una missione review se ci sono item dovuti (il più scaduto);
 * - una missione weak sul tag più debole (se diverso dalla review);
 * - sempre una missione "new" (avanzare, non solo riparare);
 * - una boss solo da Klasse 5 in su (in Grundschule niente Boss);
 *   sotto la 5ª, o se mancano review/weak, si riempie con una seconda
 *   missione new così il piano è sempre di 3-4 missioni.
 * Niente streak, niente penalità per i giorni saltati: il piano di
 * domani si rigenera uguale, senza debiti.
 */
export function dailyMissionPlan(input: DailyMissionInput): DailyMission[] {
  const grade = Math.min(13, Math.max(1, Math.round(input.grade) || 5));
  const day = DAY_RE.test(input.day) ? input.day : "today";
  const due = dueReviews(input.due, DAY_RE.test(input.day) ? input.day : "9999-12-31");
  const weakTags = [...new Set(input.weakTags.map((t) => t.trim()).filter(Boolean))];

  const picks: { kind: MissionKind; tag?: string }[] = [];
  const reviewTag = due[0]?.key;
  if (reviewTag) picks.push({ kind: "review", tag: reviewTag });
  const weakTag = weakTags.find((t) => t !== reviewTag);
  if (weakTag) picks.push({ kind: "weak", tag: weakTag });
  picks.push({ kind: "new" });
  if (grade >= 5 && picks.length >= 3) {
    picks.push({ kind: "boss" }); // review + weak + new + boss = 4
  }
  while (picks.length < 3) {
    const hasBoss = picks.some((p) => p.kind === "boss");
    picks.push(grade >= 5 && !hasBoss ? { kind: "boss" } : { kind: "new" });
  }
  // picks è 3 o 4 per costruzione.

  // Distribuisci il target il più equamente possibile (resto alle prime).
  const base = Math.floor(DAILY_MISSION_TARGET_XP / picks.length);
  const remainder = DAILY_MISSION_TARGET_XP - base * picks.length;
  const seenKind: Record<string, number> = {};
  return picks.map((pick, i) => {
    const variant = seenKind[pick.kind] ?? 0;
    seenKind[pick.kind] = variant + 1;
    const titles = TITLES[pick.kind];
    return {
      id: `${day}:${pick.kind}:${pick.tag ?? variant}`,
      kind: pick.kind,
      ...(pick.tag ? { tag: pick.tag } : {}),
      targetXp: base + (i < remainder ? 1 : 0),
      title: titles[Math.min(variant, titles.length - 1)],
    };
  });
}
