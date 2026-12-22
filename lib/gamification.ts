// Gamification leggera (fase 4): livelli XP + badge derivati dai progressi
// esistenti. Puro e senza nuovo schema: niente streak, niente classifiche,
// niente punizioni — solo riconoscimento di traguardi già registrati
// (lezioni, laboratori, esercizi risolti, Schulaufgaben).
//
// XP massimo "strutturale": 28 lezioni × 20 + 7 laboratori (460) = 1.020,
// più gli esercizi (5 XP al primo tentativo, 2 al secondo, senza tetto).
// Le soglie arrivano a 1.600 così l'ultimo livello richiede anche pratica
// vera oltre il completamento di lezioni e laboratori.
import type { Lang, L } from "./i18n.ts";

export interface LevelDef {
  /** 1-based */
  level: number;
  /** XP minimo (incluso) per raggiungere il livello */
  minXp: number;
  name: L;
  icon: string;
}

const t = (de: string, it: string, en: string): L => ({ de, it, en });

export const LEVELS: LevelDef[] = [
  { level: 1, minXp: 0, icon: "🌱", name: t("Zahlen-Entdecker", "Esploratore di numeri", "Number explorer") },
  { level: 2, minXp: 50, icon: "🧭", name: t("Zahlengeraden-Wanderer", "Viandante della retta numerica", "Number-line wanderer") },
  { level: 3, minXp: 120, icon: "🔢", name: t("Rechen-Kenner", "Esperto di calcoli", "Calculation pro") },
  { level: 4, minXp: 220, icon: "📐", name: t("Formen-Finder", "Cacciatore di forme", "Shape finder") },
  { level: 5, minXp: 350, icon: "⚖️", name: t("Maß-Meister", "Maestro delle misure", "Measure master") },
  { level: 6, minXp: 520, icon: "🧩", name: t("Klammern-Könner", "Asso delle parentesi", "Bracket ace") },
  { level: 7, minXp: 720, icon: "🏗️", name: t("Flächen-Architekt", "Architetto delle aree", "Area architect") },
  { level: 8, minXp: 950, icon: "🎯", name: t("Schulaufgaben-Profi", "Professionista delle Schulaufgaben", "Exam pro") },
  { level: 9, minXp: 1250, icon: "🚀", name: t("Mathe-Rakete", "Razzo della matematica", "Maths rocket") },
  { level: 10, minXp: 1600, icon: "👑", name: t("Zahlen-König", "Re dei numeri", "Number royalty") },
  // fase 5: Klasse 6 alza il tetto strutturale, soglie esistenti invariate
  { level: 11, minXp: 2100, icon: "🍕", name: t("Bruch-Bändiger", "Domatore di frazioni", "Fraction tamer") },
  { level: 12, minXp: 2750, icon: "💯", name: t("Prozent-Profi", "Professionista delle percentuali", "Percent pro") },
  { level: 13, minXp: 3500, icon: "🏆", name: t("Mathe-Champion", "Campione di matematica", "Maths champion") },
];

export interface LevelInfo {
  current: LevelDef;
  /** null al livello massimo */
  next: LevelDef | null;
  xp: number;
  /** XP già raccolti dentro il livello corrente */
  xpIntoLevel: number;
  /** XP che mancano al prossimo livello (0 al massimo) */
  xpToNext: number;
  /** 0–100, avanzamento verso il prossimo livello (100 al massimo) */
  progressPct: number;
}

/** Livello per un totale XP. XP negativi/NaN sono trattati come 0. */
export function levelForXp(rawXp: number): LevelInfo {
  const xp = Number.isFinite(rawXp) ? Math.max(0, Math.floor(rawXp)) : 0;
  let current = LEVELS[0];
  for (const l of LEVELS) {
    if (xp >= l.minXp) current = l;
    else break;
  }
  const next = LEVELS[current.level] ?? null; // level è 1-based: indice = prossimo
  if (!next) {
    return { current, next: null, xp, xpIntoLevel: xp - current.minXp, xpToNext: 0, progressPct: 100 };
  }
  const span = next.minXp - current.minXp;
  const into = xp - current.minXp;
  return {
    current,
    next,
    xp,
    xpIntoLevel: into,
    xpToNext: next.minXp - xp,
    progressPct: Math.min(100, Math.max(0, Math.round((into / span) * 100))),
  };
}

// --- Badge ---------------------------------------------------------------

/** Sottoinsieme strutturale di Progress (lib/progress-types.ts). */
export interface ProgressLike {
  lessonsDone: readonly string[];
  labsDone: readonly string[];
  solved: number;
  schulaufgaben: readonly unknown[];
  /** codici blocco con Boss superato (fase 4) */
  bossBadges?: readonly string[];
}

/** Sottoinsieme strutturale di Block (lib/types.ts). */
export interface BlockLike {
  code: string;
  lessons: readonly { id: string }[];
}

export interface BadgeDef {
  id: string;
  icon: string;
  name: L;
  /** Come si ottiene, in linguaggio semplice. */
  how: L;
  /** Codice blocco per i badge di blocco, altrimenti null. */
  blockCode: string | null;
}

export interface BadgeState extends BadgeDef {
  earned: boolean;
  /** Avanzamento onesto verso il badge, es. lezioni+lab fatti / totale. */
  done: number;
  total: number;
}

/**
 * Badge di blocco: uno per Lernbereich. Ottenuto quando tutte le lezioni
 * del blocco sono completate E il laboratorio del blocco è superato —
 * esattamente lo stato "done" già usato nella mappa.
 */
const BLOCK_BADGES: Record<string, { icon: string; name: L }> = {
  "5.1.1": { icon: "🌡️", name: t("Unter-Null-Held", "Eroe sotto zero", "Below-zero hero") },
  "5.1.2": { icon: "➕", name: t("Plus-Minus-Profi", "Professionista più-meno", "Plus-minus pro") },
  "5.2": { icon: "📐", name: t("Geometrie-Scout", "Scout di geometria", "Geometry scout") },
  "5.3.1": { icon: "✖️", name: t("Mal-Geteilt-Meister", "Maestro di moltiplicazioni e divisioni", "Times-and-divide master") },
  "5.3.2": { icon: "🧮", name: t("Rechenregeln-Kapitän", "Capitano delle regole di calcolo", "Calculation-rules captain") },
  "5.4.1": { icon: "⏰", name: t("Einheiten-Experte", "Esperto di unità di misura", "Units expert") },
  "5.4.2": { icon: "🟩", name: t("Flächen-Finder", "Cercatore di aree", "Area finder") },
};

const blockHow = (code: string): L => t(
  `Alle Lektionen und das Labor von ${code} schaffen.`,
  `Completa tutte le lezioni e il laboratorio di ${code}.`,
  `Finish all lessons and the lab of ${code}.`,
);

/**
 * Badge extra derivabili dai dati esistenti. Il ripasso (Wiederholen) NON
 * è registrato separatamente nei progressi, quindi niente badge di
 * ripasso: sarebbe inventato.
 */
export const SOLVED_BADGE_TARGET = 50;

function extraBadges(p: ProgressLike): BadgeState[] {
  const firstLesson = p.lessonsDone.length >= 1;
  const firstLab = p.labsDone.length >= 1;
  const firstExam = p.schulaufgaben.length >= 1;
  const solved = Math.max(0, Math.floor(Number.isFinite(p.solved) ? p.solved : 0));
  return [
    {
      id: "first-lesson", icon: "🎒", blockCode: null,
      name: t("Erste Lektion", "Prima lezione", "First lesson"),
      how: t("Eine Lektion abschließen.", "Completa una lezione.", "Finish one lesson."),
      earned: firstLesson, done: firstLesson ? 1 : 0, total: 1,
    },
    {
      id: "first-lab", icon: "⚗️", blockCode: null,
      name: t("Erstes Labor", "Primo laboratorio", "First lab"),
      how: t("Eine Labor-Challenge schaffen.", "Supera un laboratorio-challenge.", "Clear one lab challenge."),
      earned: firstLab, done: firstLab ? 1 : 0, total: 1,
    },
    {
      id: "first-schulaufgabe", icon: "✍️", blockCode: null,
      name: t("Erste Schulaufgabe", "Prima Schulaufgabe", "First Schulaufgabe"),
      how: t(
        "Eine Schulaufgaben-Simulation zu Ende bringen — die Note ist egal, das Durchhalten zählt.",
        "Porta a termine una simulazione di Schulaufgabe — il voto non conta, conta finirla.",
        "Finish one Schulaufgabe simulation — the grade doesn't matter, finishing does.",
      ),
      earned: firstExam, done: firstExam ? 1 : 0, total: 1,
    },
    {
      id: "solved-50", icon: "💪", blockCode: null,
      name: t("Aufgaben-Ausdauer", "Costanza negli esercizi", "Exercise stamina"),
      how: t(
        `${SOLVED_BADGE_TARGET} Übungsaufgaben lösen.`,
        `Risolvi ${SOLVED_BADGE_TARGET} esercizi di allenamento.`,
        `Solve ${SOLVED_BADGE_TARGET} practice exercises.`,
      ),
      earned: solved >= SOLVED_BADGE_TARGET,
      done: Math.min(solved, SOLVED_BADGE_TARGET),
      total: SOLVED_BADGE_TARGET,
    },
  ];
}

/** Tutti i badge (7 di blocco + extra) con stato derivato dai progressi. */
export function deriveBadges(p: ProgressLike, blocks: readonly BlockLike[]): BadgeState[] {
  const blockBadges: BadgeState[] = blocks.map((b) => {
    const def = BLOCK_BADGES[b.code] ?? {
      icon: "🏅",
      name: t(`Block ${b.code} geschafft`, `Blocco ${b.code} completato`, `Block ${b.code} complete`),
    };
    const lessonsDone = b.lessons.filter((l) => p.lessonsDone.includes(l.id)).length;
    const labDone = p.labsDone.includes(b.code) ? 1 : 0;
    const total = b.lessons.length + 1;
    const done = lessonsDone + labDone;
    return {
      id: `block-${b.code}`,
      icon: def.icon,
      name: def.name,
      how: blockHow(b.code),
      blockCode: b.code,
      earned: total > 0 && done >= total,
      done,
      total,
    };
  });
  const bossBadges: BadgeState[] = blocks.map((b) => {
    const earned = (p.bossBadges ?? []).includes(b.code);
    return {
      id: `boss-${b.code}`, icon: "👑", blockCode: b.code,
      name: t(`Boss ${b.code} besiegt`, `Boss ${b.code} sconfitto`, `Boss ${b.code} defeated`),
      how: t(
        `Die Boss-Aufgabe (Stufe 4) von ${b.code} lösen.`,
        `Risolvi il Boss (livello 4) di ${b.code}.`,
        `Solve the Boss task (level 4) of ${b.code}.`,
      ),
      earned, done: earned ? 1 : 0, total: 1,
    };
  });
  return [...blockBadges, ...bossBadges, ...extraBadges(p)];
}

export function earnedBadgeCount(badges: readonly BadgeState[]): number {
  return badges.filter((b) => b.earned).length;
}

// Testi UI locali (lib/i18n.ts è di un altro filone in questa fase).
export const gamificationTexts = {
  level: t("Level", "Livello", "Level"),
  yourLevel: t("Dein Level", "Il tuo livello", "Your level"),
  xpToNext: (n: number, name: string): L => t(
    `Noch ${n} XP bis „${name}“`,
    `Ancora ${n} XP per «${name}»`,
    `${n} XP to go to “${name}”`,
  ),
  maxLevel: t(
    "Höchstes Level erreicht — stark!",
    "Livello massimo raggiunto — bravissimo!",
    "Highest level reached — amazing!",
  ),
  badges: t("Abzeichen", "Badge", "Badges"),
  badgesSub: t(
    "Abzeichen gibt es für geschaffte Blöcke und Meilensteine. Sie gehen nie verloren — Pausen sind völlig okay.",
    "I badge si guadagnano completando blocchi e traguardi. Non si perdono mai — fare una pausa va benissimo.",
    "Badges are for finished blocks and milestones. You never lose them — taking a break is totally fine.",
  ),
  earned: t("Geschafft", "Ottenuto", "Earned"),
  notYet: t("Noch offen", "Da ottenere", "Not yet"),
  badgeForBlock: (code: string): L => t(
    `Abzeichen für Block ${code}`,
    `Badge del blocco ${code}`,
    `Badge for block ${code}`,
  ),
} satisfies Record<string, L | ((...args: never[]) => L)>;

export type { Lang };
