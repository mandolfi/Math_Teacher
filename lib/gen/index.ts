// Registro unico esercizi di tutti i blocchi.
import type { ErrorTag } from "../math.ts";
import type { ExerciseDef, ExerciseLevel } from "../exercise-types.ts";
import { defs511 } from "./b511.ts";
import { defs512 } from "./b512.ts";
import { defs52 } from "./b52.ts";
import { defs531 } from "./b531.ts";
import { defs532 } from "./b532.ts";
import { defs541 } from "./b541.ts";
import { defs542 } from "./b542.ts";
import { bossDefs } from "./boss.ts";
import { sachDefs } from "./sachaufgaben.ts";
import { interactionDefs } from "./interactions.ts";

export { bossDefs, sachDefs, interactionDefs };

export const ALL_DEFS: ExerciseDef<ExerciseLevel>[] = [
  ...defs511, ...defs512, ...defs52, ...defs531, ...defs532, ...defs541, ...defs542,
  // fase 4: Boss (livello 4), Sachaufgaben testuali, nuove interazioni
  ...bossDefs, ...sachDefs, ...interactionDefs,
];

export const defsForBlock = (code: string) => ALL_DEFS.filter((d) => d.block === code);
/** Solo tipi Boss (livello 4), eventualmente di un blocco. */
export const bossDefsForBlock = (code: string) =>
  ALL_DEFS.filter((d) => d.boss && (code === "all" || d.block === code));
export const findDef = (type: string) => ALL_DEFS.find((d) => d.type === type);

/** Mappa errore -> tipi di esercizio che lo allenano (ripasso adattivo). */
export const TAG_TO_TYPES: Partial<Record<ErrorTag, string[]>> = {
  "negative-order": ["compare", "order", "addSubSign", "orderTap"],
  "betrag-confusion": ["betrag", "compare"],
  "rounding-place": ["rounding", "sachStadium"],
  "rounding-direction": ["rounding", "sachTiles"],
  scale: ["numberLine", "lineTap"],
  "place-value": ["placeValue"],
  "sign-subtract-negative": ["addSubSign", "bracketSign"],
  "sign-bracket": ["bracketSign", "termBrackets"],
  "equation-inverse": ["equationAddSub"],
  "column-carry": ["columnAddSub", "columnMulDiv"],
  "coordinate-swap": ["coordinates", "sachTreasureMap"],
  "angle-scale": ["angleMeasure", "angleTypes", "matchAngles"],
  "quadrilateral-inclusion": ["quadrilaterals"],
  "parallel-perpendicular": ["parallelPerp", "distancePointLine"],
  "divisibility-3": ["divisibility"],
  "sign-product": ["mulDivSign", "powers"],
  "equation-division-inverse": ["equationMulDiv"],
  "power-as-multiply": ["powers"],
  "prime-factor-incomplete": ["primeFactor"],
  "counting-principle": ["counting"],
  "precedence-left-right": ["precedence", "matchTerms"],
  "distribute-minus": ["termBrackets", "distributive"],
  "unit-factor": ["unitConvert"],
  "time-base100": ["timeConvert", "sachTrainTime"],
  "dreisatz-inverse": ["dreisatz", "tableDreisatz"],
  "scale-factor": ["mapScale"],
  "area-perimeter": ["areaRect", "perimeterRect", "tableRect"],
  "area-unit-factor": ["areaUnits"],
  "cuboid-double-count": ["cuboidSurface"],
};
