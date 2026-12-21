"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { Interaction } from "@/lib/exercise-types";
import { evaluateOrder, type InteractionScore } from "@/lib/game";
import { inputTxt } from "./texts";
import styles from "./inputs.module.css";

/** Tap-to-order: tocca gli elementi nella sequenza giusta. */
export default function OrderInput({
  ix, lang, disabled, onSubmit,
}: {
  ix: Extract<Interaction, { kind: "order" }>;
  lang: Lang;
  disabled: boolean;
  onSubmit: (s: InteractionScore) => void;
}) {
  const [chosen, setChosen] = useState<string[]>([]);
  const labelOf = (id: string) => ix.items.find((i) => i.id === id)?.label[lang] ?? id;

  return (
    <div className={styles.wrap}>
      <div className={styles.row} aria-label={inputTxt.yourOrder[lang]}>
        {ix.items.map((_, i) => (
          <span key={i} className={`${styles.slot} ${chosen[i] ? styles.slotFilled : ""}`}>
            {chosen[i] ? labelOf(chosen[i]) : `${i + 1}.`}
          </span>
        ))}
      </div>
      <div className={styles.row} role="group" aria-label={inputTxt.tapInOrder[lang]}>
        {ix.items.map((item) => (
          <button key={item.id} type="button"
            className={`${styles.chip} ${chosen.includes(item.id) ? styles.chipChosen : ""}`}
            disabled={disabled || chosen.includes(item.id)}
            aria-label={`${inputTxt.choose[lang]} ${item.label[lang]}`}
            onClick={() => setChosen((c) => [...c, item.id])}>
            {item.label[lang]}
          </button>
        ))}
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.smallBtn}
          disabled={disabled || chosen.length === 0}
          onClick={() => setChosen((c) => c.slice(0, -1))}>
          {inputTxt.undo[lang]}
        </button>
        <button type="button" className={styles.smallBtn}
          disabled={disabled || chosen.length === 0}
          onClick={() => setChosen([])}>
          {inputTxt.reset[lang]}
        </button>
        <button type="button" className={styles.checkBtn}
          disabled={disabled || chosen.length !== ix.items.length}
          onClick={() => onSubmit(evaluateOrder(ix, chosen))}>
          {inputTxt.check[lang]}
        </button>
      </div>
    </div>
  );
}
