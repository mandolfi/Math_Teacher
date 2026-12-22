// Registro eventi XP + tempo di studio (fase 5, fondamenta economia familiare).
//
// Perché un registro e non solo un totale: le regole genitori future
// (XP giornalieri/settimanali, premi, obiettivi) e l'anti-farming hanno
// bisogno di sapere QUANDO, DOVE (materia/classe/blocco) e COME (fonte)
// ogni XP è stato guadagnato. Il totale resta progressXp() (strutturale);
// il registro è la contabilità con timestamp che lo spiega.
//
// Migrazione: gli XP storici (pre-registro) diventano un unico evento
// "opening" con id deterministico "opening-v1" (dedupe in merge, punti =
// totale al momento della migrazione). Gli eventi opening NON contano
// negli XP giornalieri/settimanali.
//
// Anti-farming (regola documentata, applicata agli esercizi):
// - attività nuove (lezione/laboratorio prima volta): XP pieni, una volta sola;
// - esercizi: XP pieni per le prime 3 ripetizioni dello stesso tipo nello
//   stesso giorno, metà (arrotondata per eccesso) dalla 4ª alla 6ª,
//   un quarto dalla 7ª alla 10ª, 0 oltre — variare tipo/blocco resta pieno;
// - Boss/Schulaufgabe: evento a 0 punti (gli XP sono già negli esercizi),
//   serve alla dashboard, non crea XP dal nulla.
import type { SubjectId } from "./subjects.ts";

export type XpSource =
  | "opening" | "lesson" | "lab" | "exercise" | "boss" | "schulaufgabe" | "review";

export interface XpEvent {
  id: string;
  /** ISO timestamp */
  ts: string;
  subject: SubjectId;
  grade: number;
  block?: string;
  source: XpSource;
  points: number;
  /** riferimento attività: id lezione, tipo esercizio, codice blocco... */
  ref?: string;
}

export interface StudySession {
  id: string;
  subject: SubjectId;
  grade: number;
  /** attività grossolana: percorso pagina (es. /lektion/..., /uebungen) */
  activity: string;
  startedAt: string;
  /** secondi attivi accumulati via heartbeat (pagina visibile) */
  seconds: number;
}

export const OPENING_EVENT_ID = "opening-v1";
export const MAX_XP_EVENTS = 10_000;
export const MAX_STUDY_SESSIONS = 1_000;

export function openingEvent(points: number, ts: string): XpEvent {
  return { id: OPENING_EVENT_ID, ts, subject: "mathe", grade: 5, source: "opening", points };
}

let counter = 0;
export function makeXpEvent(
  e: Omit<XpEvent, "id" | "ts"> & { ts?: string },
): XpEvent {
  counter += 1;
  const ts = e.ts ?? new Date().toISOString();
  return { ...e, ts, id: `${ts}:${e.source}:${e.ref ?? e.block ?? ""}:${counter}` };
}

/** Giorno locale (YYYY-MM-DD) di un timestamp ISO, nel fuso del dispositivo. */
export function localDay(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** XP guadagnati in un giorno locale (opening escluso: è storico). */
export function xpOnDay(events: XpEvent[], day: string): number {
  return events
    .filter((e) => e.source !== "opening" && localDay(e.ts) === day)
    .reduce((s, e) => s + e.points, 0);
}

/** XP in un intervallo di giorni locali inclusi (opening escluso). */
export function xpInRange(events: XpEvent[], fromDay: string, toDay: string): number {
  return events
    .filter((e) => {
      if (e.source === "opening") return false;
      const d = localDay(e.ts);
      return d >= fromDay && d <= toDay;
    })
    .reduce((s, e) => s + e.points, 0);
}

/** Ripetizioni dello stesso tipo esercizio già registrate in quel giorno. */
export function repeatsToday(events: XpEvent[], ref: string, day: string): number {
  return events.filter(
    (e) => e.source === "exercise" && e.ref === ref && localDay(e.ts) === day,
  ).length;
}

/**
 * Anti-farming: punti effettivi per un esercizio ripetuto.
 * repeats = ripetizioni già fatte oggi dello stesso tipo (0 = prima volta).
 */
export function antiFarmingPoints(base: number, repeats: number): number {
  if (base <= 0) return 0;
  if (repeats < 3) return base;
  if (repeats < 6) return Math.ceil(base / 2);
  if (repeats < 10) return Math.ceil(base / 4);
  return 0;
}

/** Merge registro: unione per id; opening tiene i punti massimi. Idempotente. */
export function mergeXpEvents(a: XpEvent[], b: XpEvent[]): XpEvent[] {
  const map = new Map<string, XpEvent>();
  for (const e of [...a, ...b]) {
    const prev = map.get(e.id);
    if (!prev || e.points > prev.points) map.set(e.id, e);
  }
  return [...map.values()]
    .sort((x, y) => x.ts.localeCompare(y.ts))
    .slice(-MAX_XP_EVENTS);
}

/** Merge sessioni: unione per id, secondi massimi per sessione. */
export function mergeStudySessions(a: StudySession[], b: StudySession[]): StudySession[] {
  const map = new Map<string, StudySession>();
  for (const s of [...a, ...b]) {
    const prev = map.get(s.id);
    if (!prev || s.seconds > prev.seconds) map.set(s.id, s);
  }
  return [...map.values()]
    .sort((x, y) => x.startedAt.localeCompare(y.startedAt))
    .slice(-MAX_STUDY_SESSIONS);
}

/** Secondi di studio in un giorno locale (per dashboard genitori). */
export function studySecondsOnDay(sessions: StudySession[], day: string): number {
  return sessions
    .filter((s) => localDay(s.startedAt) === day)
    .reduce((sum, s) => sum + s.seconds, 0);
}
