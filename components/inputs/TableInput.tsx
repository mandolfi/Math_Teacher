"use client";
import { useState } from "react";
import type { Lang } from "@/lib/i18n";
import type { Interaction } from "@/lib/exercise-types";
import { evaluateTable, type InteractionScore } from "@/lib/game";
import { inputTxt } from "./texts";
import styles from "./inputs.module.css";

/** Completa tabella: input multipli (virgola tedesca) nelle caselle vuote. */
export default function TableInput({
  ix, lang, disabled, onSubmit,
}: {
  ix: Extract<Interaction, { kind: "table" }>;
  lang: Lang;
  disabled: boolean;
  onSubmit: (s: InteractionScore) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>({});
  const allFilled = ix.blanks.every((b) => (values[`${b.row}-${b.col}`] ?? "").trim() !== "");

  return (
    <div className={styles.wrap}>
      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>{ix.columns.map((c, i) => <th key={i} scope="col">{c[lang]}</th>)}</tr>
          </thead>
          <tbody>
            {ix.rows.map((row, r) => (
              <tr key={r}>
                {row.map((cell, c) => (
                  <td key={c}>
                    {cell !== null ? cell : (
                      <input className={styles.cellInput}
                        value={values[`${r}-${c}`] ?? ""}
                        disabled={disabled}
                        inputMode="decimal"
                        aria-label={`${inputTxt.cellLabel[lang]}: ${ix.columns[c]?.[lang] ?? ""}, ${r + 1}`}
                        onChange={(e) => setValues((v) => ({ ...v, [`${r}-${c}`]: e.target.value }))} />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.checkBtn}
          disabled={disabled || !allFilled}
          onClick={() => onSubmit(evaluateTable(ix, values))}>
          {inputTxt.check[lang]}
        </button>
      </div>
    </div>
  );
}
