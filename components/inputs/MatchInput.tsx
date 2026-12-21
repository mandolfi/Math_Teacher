"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { Interaction } from "@/lib/exercise-types";
import { evaluateMatch, type InteractionScore } from "@/lib/game";
import { inputTxt } from "./texts";
import styles from "./inputs.module.css";

/** Abbina coppie: tocca sinistra, poi destra. */
export default function MatchInput({
  ix, lang, disabled, onSubmit,
}: {
  ix: Extract<Interaction, { kind: "match" }>;
  lang: Lang;
  disabled: boolean;
  onSubmit: (s: InteractionScore) => void;
}) {
  const [selected, setSelected] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const usedRight = new Set(Object.values(pairs));
  const labelOf = (side: "left" | "right", id: string) =>
    (side === "left" ? ix.left : ix.right).find((i) => i.id === id)?.label[lang] ?? id;

  const tapRight = (rightId: string) => {
    if (!selected) return;
    setPairs((p) => ({ ...p, [selected]: rightId }));
    setSelected(null);
  };

  return (
    <div className={styles.wrap}>
      <div className={styles.matchGrid}>
        <div className={styles.matchCol} role="group" aria-label={inputTxt.matchLeft[lang]}>
          {ix.left.map((item) => (
            <button key={item.id} type="button"
              className={`${styles.matchBtn} ${selected === item.id ? styles.matchSelected : ""} ${pairs[item.id] ? styles.matchDone : ""}`}
              disabled={disabled || Boolean(pairs[item.id])}
              aria-pressed={selected === item.id}
              aria-label={`${inputTxt.choose[lang]} ${item.label[lang]}`}
              onClick={() => setSelected(item.id)}>
              {item.label[lang]}
            </button>
          ))}
        </div>
        <div className={styles.matchCol} role="group" aria-label={inputTxt.matchRight[lang]}>
          {ix.right.map((item) => (
            <button key={item.id} type="button"
              className={`${styles.matchBtn} ${usedRight.has(item.id) ? styles.matchDone : ""}`}
              disabled={disabled || usedRight.has(item.id) || !selected}
              aria-label={`${inputTxt.choose[lang]} ${item.label[lang]}`}
              onClick={() => tapRight(item.id)}>
              {item.label[lang]}
            </button>
          ))}
        </div>
      </div>
      {Object.keys(pairs).length > 0 && (
        <ul className={styles.pairList} aria-label={inputTxt.yourPairs[lang]}>
          {Object.entries(pairs).map(([l, r]) => (
            <li key={l}>{labelOf("left", l)} ↔ {labelOf("right", r)}</li>
          ))}
        </ul>
      )}
      <div className={styles.actions}>
        <button type="button" className={styles.smallBtn}
          disabled={disabled || Object.keys(pairs).length === 0}
          onClick={() => { setPairs({}); setSelected(null); }}>
          {inputTxt.reset[lang]}
        </button>
        <button type="button" className={styles.checkBtn}
          disabled={disabled || Object.keys(pairs).length !== ix.left.length}
          onClick={() => onSubmit(evaluateMatch(ix, pairs))}>
          {inputTxt.check[lang]}
        </button>
      </div>
    </div>
  );
}
