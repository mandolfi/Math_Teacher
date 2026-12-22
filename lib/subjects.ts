// Registro materie (fase 5, predisposizione piattaforma familiare).
// La matematica è la prima materia, non l'unica cablata: aggiungere una
// materia = voce qui + contenuti/generatori con subject, non riscrittura UI.
import { t } from "./types.ts";
import type { L } from "./i18n.ts";

export type SubjectId =
  | "mathe" | "deutsch" | "natur-technik" | "englisch" | "geographie" | "hsu";

export type SchoolTrack = "gymnasium" | "grundschule";

export interface Subject {
  id: SubjectId;
  name: L;
  tracks: SchoolTrack[];
  /** true solo per le materie con contenuti reali oggi */
  available: boolean;
}

export const SUBJECTS: Subject[] = [
  { id: "mathe", name: t("Mathematik", "Matematica", "Mathematics"), tracks: ["gymnasium", "grundschule"], available: true },
  { id: "deutsch", name: t("Deutsch", "Tedesco", "German"), tracks: ["gymnasium", "grundschule"], available: true },
  { id: "natur-technik", name: t("Natur und Technik", "Scienze e tecnica", "Science and technology"), tracks: ["gymnasium"], available: true },
  { id: "englisch", name: t("Englisch", "Inglese", "English"), tracks: ["gymnasium"], available: true },
  { id: "geographie", name: t("Geographie", "Geografia", "Geography"), tracks: ["gymnasium"], available: true },
  { id: "hsu", name: t("HSU", "HSU (scienze sociali/naturali)", "HSU (social/natural studies)"), tracks: ["grundschule"], available: false },
];

export const DEFAULT_SUBJECT: SubjectId = "mathe";
export const isSubjectId = (v: unknown): v is SubjectId =>
  SUBJECTS.some((s) => s.id === v);
