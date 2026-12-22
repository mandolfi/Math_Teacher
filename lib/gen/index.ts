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
import { defsK6A } from "./k6a.ts";
import { defsK6B } from "./k6b.ts";

export { bossDefs, sachDefs, interactionDefs };

export const ALL_DEFS: ExerciseDef<ExerciseLevel>[] = [
  ...defs511, ...defs512, ...defs52, ...defs531, ...defs532, ...defs541, ...defs542,
  // fase 4: Boss (livello 4), Sachaufgaben testuali, nuove interazioni
  ...bossDefs, ...sachDefs, ...interactionDefs,
  // fase 5: Klasse 6 (base + Boss + Sach per blocco)
  ...defsK6A, ...defsK6B,
];

export const defsForGrade = (grade: number) =>
  ALL_DEFS.filter((d) => parseInt(d.block, 10) === grade);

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
  // fase 5 — Klasse 6
  "fraction-part-whole": ["k6FractionOfWhole", "k6MixedNumber", "k6SachRecipe"],
  "fraction-expand-only-one": ["k6ExpandReduce"],
  "fraction-compare-denominator": ["k6FractionCompare", "k6FractionOrder"],
  "decimal-place-shift": ["k6DecimalPlaceValue", "k6DecimalCompare", "k6DecimalMatch"],
  "fraction-add-denominators": ["k6AddFractions", "k6SubtractFractions"],
  "fraction-common-denominator": ["k6AddFractions", "k6MixedAddSub", "k6MissingAddend"],
  "fraction-multiply-cross": ["k6MultiplyFractions", "k6MultiplyFractionInt"],
  "fraction-divide-no-reciprocal": ["k6DivideFractions", "k6Reciprocal", "k6DivideByInt"],
  "rational-sign": ["k6AddFractions", "k6MultiplyFractions", "k6TermBrackets"],
  "term-precedence-rational": ["k6TermPrecedence", "k6TermBrackets", "k6Distributive"],
  "area-formula-half": ["k6AreaTriangle", "k6AreaTrapezoid", "k6AreaFormulaMatch"],
  "area-height-slant": ["k6AreaParallelogram", "k6AreaTrapezoid"],
  "volume-unit-factor": ["k6VolumeConvert", "k6VolumeOrder"],
  "volume-surface-mix": ["k6VolumeCuboid", "k6VolumeCube", "k6VolumeComposite"],
  "percent-base-confused": ["k6PercentBase", "k6PercentValue", "k6PercentTable"],
  "percent-rate-value": ["k6PercentRate", "k6PercentValue", "k6PercentDiscountInterest"],
  "diagram-scale-misread": ["k6PercentDiagram", "k6SachSurveyPercent"],
};
