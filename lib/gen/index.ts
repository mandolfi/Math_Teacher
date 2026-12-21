// Registro unico esercizi di tutti i blocchi.
import type { ErrorTag } from "../math.ts";
import type { ExerciseDef } from "../exercise-types.ts";
import { defs511 } from "./b511.ts";
import { defs512 } from "./b512.ts";
import { defs52 } from "./b52.ts";
import { defs531 } from "./b531.ts";
import { defs532 } from "./b532.ts";
import { defs541 } from "./b541.ts";
import { defs542 } from "./b542.ts";

export const ALL_DEFS: ExerciseDef[] = [
  ...defs511, ...defs512, ...defs52, ...defs531, ...defs532, ...defs541, ...defs542,
];

export const defsForBlock = (code: string) => ALL_DEFS.filter((d) => d.block === code);
export const findDef = (type: string) => ALL_DEFS.find((d) => d.type === type);

/** Mappa errore -> tipi di esercizio che lo allenano (ripasso adattivo). */
export const TAG_TO_TYPES: Partial<Record<ErrorTag, string[]>> = {
  "negative-order": ["compare", "order", "addSubSign"],
  "betrag-confusion": ["betrag", "compare"],
  "rounding-place": ["rounding"],
  "rounding-direction": ["rounding"],
  scale: ["numberLine"],
  "place-value": ["placeValue"],
  "sign-subtract-negative": ["addSubSign", "bracketSign"],
  "sign-bracket": ["bracketSign", "termBrackets"],
  "equation-inverse": ["equationAddSub"],
  "column-carry": ["columnAddSub", "columnMulDiv"],
  "coordinate-swap": ["coordinates"],
  "angle-scale": ["angleMeasure", "angleTypes"],
  "quadrilateral-inclusion": ["quadrilaterals"],
  "parallel-perpendicular": ["parallelPerp", "distancePointLine"],
  "divisibility-3": ["divisibility"],
  "sign-product": ["mulDivSign", "powers"],
  "equation-division-inverse": ["equationMulDiv"],
  "power-as-multiply": ["powers"],
  "prime-factor-incomplete": ["primeFactor"],
  "counting-principle": ["counting"],
  "precedence-left-right": ["precedence"],
  "distribute-minus": ["termBrackets", "distributive"],
  "unit-factor": ["unitConvert"],
  "time-base100": ["timeConvert"],
  "dreisatz-inverse": ["dreisatz"],
  "scale-factor": ["mapScale"],
  "area-perimeter": ["areaRect", "perimeterRect"],
  "area-unit-factor": ["areaUnits"],
  "cuboid-double-count": ["cuboidSurface"],
};
