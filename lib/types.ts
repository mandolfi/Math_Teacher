// Tipi condivisi contenuti/visualizzazioni (fase 2).
// I moduli per blocco (lib/blocks/b*.ts) importano da qui; lib/content.ts
// assembla i blocchi. Solo import di tipo nei moduli blocco: niente cicli runtime.
import type { L } from "./i18n";

export interface TreeNode {
  label: string;
  children?: TreeNode[];
}

export type Visual =
  | { kind: "place"; n: number; highlightPos?: number; showValues?: boolean }
  | { kind: "line"; min: number; max: number; step: number; markers: { v: number; label?: string; tone?: "a" | "b" | "c" }[]; bracket?: [number, number] }
  | { kind: "round"; n: number; place: number }
  | { kind: "betrag"; values: number[] }
  // fase 2
  | { kind: "column"; a: number; b: number; op: "+" | "-" | "·" | ":"; result?: number; note?: string }
  | { kind: "account"; balance: number; change?: number; min?: number; max?: number }
  | { kind: "coord"; points: { x: number; y: number; label?: string; tone?: "a" | "b" | "c" }[]; segments?: [number, number][]; circle?: { x: number; y: number; r: number }; tangent?: { x: number; y: number }; max?: number }
  | { kind: "angle"; deg: number; label?: string }
  | { kind: "shape"; points: [number, number][]; labels?: string[]; angleLabels?: string[]; diagonals?: boolean; sideLabels?: string[] }
  | { kind: "tree"; root: TreeNode }
  | { kind: "term"; expr: string; highlight?: string; note?: string }
  | { kind: "bars"; items: { label: string; value: number; tone?: "a" | "b" | "c" }[]; unit?: string }
  | { kind: "table"; rows: string[][]; highlightRow?: number }
  | { kind: "rect"; w: number; h: number; unit?: string; splitX?: number; splitY?: number; cutW?: number; cutH?: number; showArea?: boolean; showPerimeter?: boolean }
  | { kind: "grid"; w: number; h: number; filled?: [number, number][]; label?: string }
  | { kind: "cuboid"; a: number; b: number; c: number; mode: "solid" | "net"; highlightFace?: number }
  | { kind: "ladder"; steps: { label: string; factor?: string }[]; highlight?: number }
  | { kind: "clock"; minutes: number; label?: string }
  | { kind: "power"; base: number; exp: number; expand?: boolean }
  // fase 5 — Klasse 6
  | { kind: "fraction"; num: number; den: number; shape?: "bar" | "circle"; label?: string }
  | { kind: "percent"; value: number; label?: string }
  | { kind: "volume"; a: number; b: number; c: number; filledLayers?: number; unit?: string };

export interface AnimStep { caption: L; visual: Visual }
export interface Lesson {
  id: string;
  minutes: number;
  title: L;
  hook: L;
  explain: L[];
  terms: { de: string; gloss: L }[];
  animation: AnimStep[];
  example: { question: L; steps: L[] };
  mistake: L;
  remember: [L, L, L];
  check: { question: L; options: string[]; answer: number; explain: L };
}
export interface Block {
  code: string;
  /** Jahrgangsstufe (5, 6, ...); futuro binario Grundschule: track separato */
  grade?: number;
  /** materia (fase 5): default "mathe" se assente */
  subject?: string;
  nameDe: string;
  hours: number;
  short: L;
  available: boolean;
  lessons: Lesson[];
  labTitle: L;
  labXp: number;
  labGoal: L;
  /** codici blocco prerequisiti (per ripasso adattivo) */
  prerequisites: string[];
}

export const t = (de: string, it: string, en: string): L => ({ de, it, en });
