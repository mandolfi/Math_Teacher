"use client";
// Labor 5.4.1 "Markt und Maße": Einkaufsliste mit 20,00 € Budget,
// Mengen umrechnen (g/kg, cm/m), Wechselgeld, Dreisatz, Maßstab, Zeit.
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDecimalDE, parseGermanNumber } from "@/lib/math";
import { ui, type L, type Lang } from "@/lib/i18n";

const BUDGET = 20;
const fmt = (n: number) => formatDecimalDE(Math.round(n * 100) / 100, 2);
const fmtMoney = (n: number) =>
  `${(Math.round(n * 100) / 100).toLocaleString("de-DE", {
    minimumFractionDigits: 2, maximumFractionDigits: 2,
  })} €`;
const clockFmt = (totalMin: number) =>
  `${Math.floor(totalMin / 60)}:${String(totalMin % 60).padStart(2, "0")}`;
const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  r1: {
    de: "Du hast 20,00 €. Kaufe alles von deiner Einkaufsliste — gern auch mehr, aber bleibe unter 20,00 €. Mit − und + stellst du die Mengen ein.",
    it: "Hai 20,00 €. Compra tutto ciò che c'è sulla lista — anche di più se vuoi, ma resta sotto i 20,00 €. Con − e + imposti le quantità.",
    en: "You have 20,00 €. Buy everything on your shopping list — more if you like, but stay under 20,00 €. Use − and + to set the amounts.",
  } as L,
  r2: {
    de: "An der Waage: Rechne deine gekauften Mengen in die andere Einheit um und berechne dein Wechselgeld. Schreibe Kommazahlen mit Komma, zum Beispiel 2,50.",
    it: "Alla bilancia: converti le quantità comprate nell'altra unità e calcola il resto. Scrivi i decimali con la virgola, per esempio 2,50.",
    en: "At the scales: convert your bought amounts into the other unit and work out your change. Write decimals with a comma, for example 2,50.",
  } as L,
  r3: {
    de: "Drei letzte Aufgaben am Markt: ein Dreisatz beim Bäcker, der Maßstab des Marktplans und die Zeit bis zum Marktschluss.",
    it: "Tre ultimi esercizi al mercato: un Dreisatz dal fornaio, la scala della mappa del mercato e il tempo fino alla chiusura.",
    en: "Three last market problems: a rule of three at the bakery, the scale of the market map, and the time until the market closes.",
  } as L,
  list: { de: "Liste: mind.", it: "Lista: almeno", en: "List: at least" } as L,
  per: { de: "pro", it: "al", en: "per" } as L,
  piece: { de: "Stück", it: "pezzo", en: "item" } as L,
  total: { de: "Gesamt", it: "Totale", en: "Total" } as L,
  ofBudget: { de: "von 20,00 €", it: "su 20,00 €", en: "of 20,00 €" } as L,
  left: { de: "noch übrig", it: "ancora disponibili", en: "left" } as L,
  over: { de: "zu viel", it: "di troppo", en: "too much" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  toScales: { de: "Zur Waage", it: "Alla bilancia", en: "To the scales" } as L,
  missing: {
    de: "Auf deiner Liste fehlt noch: {items}. Stelle die Mengen mit + größer.",
    it: "Sulla tua lista manca ancora: {items}. Aumenta le quantità con +.",
    en: "Still missing from your list: {items}. Increase the amounts with +.",
  } as L,
  overBudget: {
    de: "Das sind {amount} über deinem Budget von 20,00 €. Nimm etwas zurück, bis der Gesamtpreis wieder unter 20,00 € liegt.",
    it: "Sono {amount} sopra il tuo budget di 20,00 €. Togli qualcosa finché il totale torna sotto i 20,00 €.",
    en: "That is {amount} over your budget of 20,00 €. Put something back until the total is under 20,00 € again.",
  } as L,
  r1ok: {
    de: "Alles von der Liste im Korb und unter 20,00 €. Weiter zur Waage!",
    it: "Tutto della lista nel cestino e sotto i 20,00 €. Avanti alla bilancia!",
    en: "Everything from the list in your basket and under 20,00 €. On to the scales!",
  } as L,
  allRight: {
    de: "Alles richtig! Weiter zur nächsten Runde.",
    it: "Tutto giusto! Avanti al prossimo round.",
    en: "All correct! On to the next round.",
  } as L,
  enterNumber: {
    de: "Bitte trage bei jeder Aufgabe eine Zahl ein — Kommazahlen mit Komma, zum Beispiel 2,50.",
    it: "Inserisci un numero per ogni esercizio — i decimali con la virgola, per esempio 2,50.",
    en: "Please enter a number for every problem — decimals with a comma, for example 2,50.",
  } as L,
  factorMsg: {
    de: "Falscher Faktor: 1 kg = 1.000 g und 1 m = 100 cm. Du hast mit 10 oder 100 statt mit 1.000 gerechnet (oder umgekehrt). Schau dir die Einheiten-Leiter an.",
    it: "Fattore sbagliato: 1 kg = 1.000 g e 1 m = 100 cm. Hai calcolato con 10 o 100 invece che con 1.000 (o il contrario). Guarda la scala delle unità.",
    en: "Wrong factor: 1 kg = 1.000 g and 1 m = 100 cm. You used 10 or 100 instead of 1.000 (or the other way round). Look at the unit ladder.",
  } as L,
  changeMsg: {
    de: "Das ist der Gesamtpreis, nicht das Wechselgeld. Wechselgeld = 20,00 € minus Gesamtpreis.",
    it: "Questo è il prezzo totale, non il resto. Resto = 20,00 € meno prezzo totale.",
    en: "That is the total price, not the change. Change = 20,00 € minus total price.",
  } as L,
  dreiMsg: {
    de: "Dreisatz verkehrt herum? Rechne über die 1: erst den Preis für ein Brötchen, dann mal die neue Anzahl. Mehr Brötchen kosten mehr.",
    it: "Dreisatz al contrario? Passa dall'1: prima il prezzo di un panino, poi moltiplica per la nuova quantità. Più panini costano di più.",
    en: "Rule of three upside down? Go via 1: first the price of one roll, then multiply by the new amount. More rolls cost more.",
  } as L,
  scaleMsg: {
    de: "Maßstab: Von der Karte zur Wirklichkeit nimmst du mal, nicht geteilt. Und danach cm in m umrechnen: 100 cm = 1 m.",
    it: "Scala (Maßstab): dalla carta alla realtà moltiplichi, non dividi. E poi converti cm in m: 100 cm = 1 m.",
    en: "Scale (Maßstab): from the map to reality you multiply, not divide. Then convert cm to m: 100 cm = 1 m.",
  } as L,
  timeMsg: {
    de: "Zeit ist kein Hundertersystem: Eine Stunde hat 60 Minuten. Rechne erst bis zur nächsten vollen Stunde, dann weiter bis 13:00.",
    it: "Il tempo non è in base 100: un'ora ha 60 minuti. Calcola prima fino alla prossima ora intera, poi fino alle 13:00.",
    en: "Time is not base 100: one hour has 60 minutes. First count to the next full hour, then on to 13:00.",
  } as L,
  genericMsg: {
    de: "Eine Antwort stimmt noch nicht. Prüfe Einheit und Faktor und versuch es noch einmal.",
    it: "Una risposta non è ancora giusta. Controlla unità e fattore e riprova.",
    en: "One answer is not right yet. Check the unit and the factor and try again.",
  } as L,
  applesG: { de: "Äpfel: {q} kg = ? g", it: "Mele: {q} kg = ? g", en: "Apples: {q} kg = ? g" } as L,
  cheeseKg: { de: "Käse: {q} g = ? kg", it: "Formaggio: {q} g = ? kg", en: "Cheese: {q} g = ? kg" } as L,
  ribbonCm: { de: "Geschenkband: {q} m = ? cm", it: "Nastro: {q} m = ? cm", en: "Gift ribbon: {q} m = ? cm" } as L,
  changeQ: {
    de: "Du zahlst mit 20,00 €. Gesamtpreis: {total}. Wie viel Wechselgeld bekommst du?",
    it: "Paghi con 20,00 €. Prezzo totale: {total}. Quanto resto ricevi?",
    en: "You pay with 20,00 €. Total price: {total}. How much change do you get?",
  } as L,
  dreiQ: {
    de: "Beim Bäcker kosten {a} Brötchen {b}. Wie viel kosten {c} Brötchen?",
    it: "Dal fornaio {a} panini costano {b}. Quanto costano {c} panini?",
    en: "At the bakery, {a} bread rolls cost {b}. How much do {c} bread rolls cost?",
  } as L,
  scaleQ: {
    de: "Der Marktplan hat den Maßstab 1 : {k}. Vom Eingang bis zu deinem Stand sind es auf dem Plan {cm} cm. Wie weit ist es in Wirklichkeit?",
    it: "La mappa del mercato ha scala (Maßstab) 1 : {k}. Dall'ingresso al tuo banco sulla mappa ci sono {cm} cm. Quanto è lontano nella realtà?",
    en: "The market map has scale (Maßstab) 1 : {k}. From the entrance to your stall is {cm} cm on the map. How far is it in reality?",
  } as L,
  timeQ: {
    de: "Es ist {now} Uhr. Der Markt schließt um 13:00 Uhr. Wie viele Minuten hast du noch?",
    it: "Sono le {now}. Il mercato chiude alle 13:00. Quanti minuti hai ancora?",
    en: "It is {now}. The market closes at 13:00. How many minutes do you have left?",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du hast für {total} eingekauft, {change} Wechselgeld bekommen und Einheiten, Dreisatz, Maßstab und Zeit richtig gerechnet. Das ist der ganze Block 5.4.1 in einer Challenge.",
    it: "Hai fatto la spesa per {total}, hai ricevuto {change} di resto e hai calcolato bene unità, Dreisatz, scala e tempo. È tutto il blocco 5.4.1 in una challenge.",
    en: "You shopped for {total}, got {change} change, and calculated units, rule of three, scale and time correctly. That is the whole block 5.4.1 in one challenge.",
  } as L,
  retry: { de: "Nochmal spielen (neue Preise)", it: "Gioca ancora (prezzi nuovi)", en: "Play again (new prices)" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  less: { de: "weniger", it: "di meno", en: "less" } as L,
  more: { de: "mehr", it: "di più", en: "more" } as L,
};

interface Item {
  id: string; name: L; kind: "kg" | "piece" | "m";
  pricePer: number; step: number; target: number; max: number;
}
interface Scenario {
  items: Item[];
  drei: { a: number; u: number; c: number };
  scale: { k: number; mapCm: number };
  nowMin: number;
}

function makeScenario(): Scenario {
  let items: Item[] = [];
  let listTotal = 0;
  do {
    items = [
      { id: "apples", name: { de: "Äpfel", it: "Mele", en: "Apples" }, kind: "kg", pricePer: pick([2, 2.4, 2.8]), step: 0.5, target: pick([1, 1.5]), max: 3 },
      { id: "cheese", name: { de: "Käse", it: "Formaggio", en: "Cheese" }, kind: "kg", pricePer: pick([6.4, 7.2, 8]), step: 0.25, target: pick([0.25, 0.5]), max: 1 },
      { id: "bread", name: { de: "Brot", it: "Pane", en: "Bread" }, kind: "piece", pricePer: pick([1.4, 1.6, 1.8]), step: 1, target: pick([1, 2]), max: 5 },
      { id: "juice", name: { de: "Saft (Flasche)", it: "Succo (bottiglia)", en: "Juice (bottle)" }, kind: "piece", pricePer: pick([0.9, 1.1, 1.2]), step: 1, target: pick([2, 3]), max: 6 },
      { id: "ribbon", name: { de: "Geschenkband", it: "Nastro da regalo", en: "Gift ribbon" }, kind: "m", pricePer: pick([0.6, 0.8, 1]), step: 0.5, target: pick([1.5, 2, 2.5]), max: 5 },
    ];
    listTotal = items.reduce((s, i) => s + i.pricePer * i.target, 0);
  } while (listTotal < 10.5 || listTotal > 16);
  const a = pick([3, 4, 5, 6]);
  let c = pick([6, 7, 8, 9, 10]);
  if (c === a) c += 1;
  return {
    items,
    drei: { a, u: pick([0.4, 0.45, 0.5, 0.55, 0.6]), c },
    scale: { k: pick([100, 200, 500]), mapCm: pick([3, 4, 5, 6, 7, 8, 9]) },
    nowMin: pick([10, 11]) * 60 + pick([15, 20, 25, 35, 40, 45, 50]),
  };
}

interface Field {
  id: string; label: string; unit: string; expected: number;
  traps: { value: number; msg: L }[]; generic: L;
}

function Game({ lang, onComplete, onRetry }: {
  lang: Lang; onComplete: () => void; onRetry: () => void;
}) {
  const scenario = useMemo(makeScenario, []);
  const [round, setRound] = useState(1);
  const [qty, setQty] = useState<Record<string, number>>(
    () => Object.fromEntries(scenario.items.map((i) => [i.id, 0])),
  );
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; lines: string[] } | null>(null);
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Record<string, boolean>>({});

  const total = Math.round(
    scenario.items.reduce((s, i) => s + i.pricePer * (qty[i.id] ?? 0), 0) * 100,
  ) / 100;
  const change = Math.round((BUDGET - total) * 100) / 100;
  const unitOf = (i: Item) => (i.kind === "piece" ? txt.piece[lang] : i.kind);
  const qtyText = (i: Item, q: number) => `${fmt(q)} ${unitOf(i)}`;

  const stepQty = (item: Item, dir: 1 | -1) => {
    setQty((prev) => {
      const next = Math.round(((prev[item.id] ?? 0) + dir * item.step) * 100) / 100;
      return { ...prev, [item.id]: Math.min(item.max, Math.max(0, next)) };
    });
    setMsg(null);
  };

  const checkRound1 = () => {
    const missing = scenario.items.filter((i) => (qty[i.id] ?? 0) < i.target - 1e-9);
    const lines: string[] = [];
    if (missing.length) {
      lines.push(txt.missing[lang].replace(
        "{items}",
        missing.map((i) => `${i.name[lang]} (${txt.list[lang]} ${qtyText(i, i.target)})`).join(", "),
      ));
    }
    if (total > BUDGET + 0.001) {
      lines.push(txt.overBudget[lang].replace("{amount}", fmtMoney(total - BUDGET)));
    }
    if (lines.length) {
      setMistakes((m) => m + 1);
      setMsg({ ok: false, lines });
    } else {
      setMsg({ ok: true, lines: [txt.r1ok[lang]] });
      setStatus({});
      setTimeout(() => { setRound(2); setMsg(null); }, 900);
    }
  };

  const applesQty = qty.apples ?? 0;
  const cheeseQty = qty.cheese ?? 0;
  const ribbonQty = qty.ribbon ?? 0;
  const fields2: Field[] = [
    {
      id: "applesG", unit: "g", expected: applesQty * 1000, generic: txt.factorMsg,
      label: txt.applesG[lang].replace("{q}", fmt(applesQty)),
      traps: [
        { value: applesQty * 100, msg: txt.factorMsg },
        { value: applesQty * 10000, msg: txt.factorMsg },
      ],
    },
    {
      id: "cheeseKg", unit: "kg", expected: cheeseQty, generic: txt.factorMsg,
      label: txt.cheeseKg[lang].replace("{q}", fmt(cheeseQty * 1000)),
      traps: [
        { value: cheeseQty * 10, msg: txt.factorMsg },
        { value: cheeseQty / 10, msg: txt.factorMsg },
      ],
    },
    {
      id: "ribbonCm", unit: "cm", expected: ribbonQty * 100, generic: txt.factorMsg,
      label: txt.ribbonCm[lang].replace("{q}", fmt(ribbonQty)),
      traps: [
        { value: ribbonQty * 10, msg: txt.factorMsg },
        { value: ribbonQty * 1000, msg: txt.factorMsg },
      ],
    },
    {
      id: "change", unit: "€", expected: change, generic: txt.genericMsg,
      label: txt.changeQ[lang].replace("{total}", fmtMoney(total)),
      traps: [{ value: total, msg: txt.changeMsg }],
    },
  ];

  const { drei, scale, nowMin } = scenario;
  const dreiB = Math.round(drei.a * drei.u * 100) / 100;
  const fields3: Field[] = [
    {
      id: "drei", unit: "€", expected: Math.round(drei.c * drei.u * 100) / 100,
      generic: txt.dreiMsg,
      label: txt.dreiQ[lang]
        .replace("{a}", fmt(drei.a)).replace("{b}", fmtMoney(dreiB)).replace("{c}", fmt(drei.c)),
      traps: [
        { value: (dreiB * drei.a) / drei.c, msg: txt.dreiMsg },
        { value: drei.u, msg: txt.dreiMsg },
      ],
    },
    {
      id: "scale", unit: "m", expected: (scale.mapCm * scale.k) / 100,
      generic: txt.scaleMsg,
      label: txt.scaleQ[lang].replace("{k}", fmt(scale.k)).replace("{cm}", fmt(scale.mapCm)),
      traps: [
        { value: (scale.mapCm * scale.k) / 10, msg: txt.scaleMsg },
        { value: (scale.mapCm * scale.k) / 1000, msg: txt.scaleMsg },
        { value: scale.mapCm * scale.k, msg: txt.scaleMsg },
      ],
    },
    {
      id: "time", unit: "min", expected: 13 * 60 - nowMin,
      generic: txt.timeMsg,
      label: txt.timeQ[lang].replace("{now}", clockFmt(nowMin)),
      traps: [
        { value: 1300 - (Math.floor(nowMin / 60) * 100 + (nowMin % 60)), msg: txt.timeMsg },
      ],
    },
  ];

  const checkFields = (fields: Field[], nextRound: number) => {
    const newStatus: Record<string, boolean> = {};
    const lines: string[] = [];
    let empty = false;
    for (const f of fields) {
      const raw = (inputs[f.id] ?? "").trim();
      const value = parseGermanNumber(raw);
      if (!raw || Number.isNaN(value)) { empty = true; newStatus[f.id] = false; continue; }
      const ok = Math.abs(value - f.expected) <= 0.001;
      newStatus[f.id] = ok;
      if (!ok) {
        const trap = f.traps.find((tr) => Math.abs(tr.value - value) <= 0.001);
        const line = (trap ? trap.msg : f.generic)[lang];
        if (!lines.includes(line)) lines.push(line);
      }
    }
    setStatus(newStatus);
    if (empty) lines.unshift(txt.enterNumber[lang]);
    if (lines.length) {
      setMistakes((m) => m + 1);
      setMsg({ ok: false, lines });
    } else if (nextRound === 4) {
      onComplete();
      setRound(4);
      setMsg(null);
    } else {
      setMsg({ ok: true, lines: [txt.allRight[lang]] });
      setStatus({});
      setTimeout(() => { setRound(nextRound); setMsg(null); }, 900);
    }
  };

  const renderFields = (fields: Field[]) => (
    <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
      {fields.map((f) => (
        <div key={f.id}>
          <label htmlFor={`lab541-${f.id}`} style={{ fontWeight: 700, display: "block", marginBottom: 6 }}>
            {f.label}
          </label>
          <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <input
              id={`lab541-${f.id}`}
              className="answer-input"
              style={{ width: 170 }}
              inputMode="decimal"
              autoComplete="off"
              value={inputs[f.id] ?? ""}
              onChange={(e) => {
                setInputs((prev) => ({ ...prev, [f.id]: e.target.value }));
                setMsg(null);
              }}
              aria-label={`${f.label} (${f.unit})`}
            />
            <b>{f.unit}</b>
            {status[f.id] === true && <span style={{ color: "var(--teal-dark)", fontWeight: 800 }}>✓</span>}
            {status[f.id] === false && <span style={{ color: "var(--coral)", fontWeight: 800 }}>✗</span>}
          </div>
        </div>
      ))}
    </div>
  );

  const feedback = msg && (
    <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite">
      {msg.lines.map((line, i) => <p key={i} style={i ? { marginTop: 8 } : undefined}>{line}</p>)}
    </div>
  );

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>

      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <p>{txt.r1[lang]}</p>
          <div className="lab-grid">
            {scenario.items.map((item) => {
              const q = qty[item.id] ?? 0;
              const done = q >= item.target - 1e-9;
              return (
                <div key={item.id} className="card" style={done ? { borderColor: "var(--teal)" } : undefined}>
                  <h3>{item.name[lang]} {done && <span style={{ color: "var(--teal-dark)" }}>✓</span>}</h3>
                  <p className="small">
                    {fmtMoney(item.pricePer)} {txt.per[lang]} {unitOf(item)} · {txt.list[lang]} {qtyText(item, item.target)}
                  </p>
                  <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 12 }}>
                    <span className="stepper">
                      <button
                        onClick={() => stepQty(item, -1)}
                        disabled={q <= 0}
                        aria-label={`${item.name[lang]}: ${txt.less[lang]}`}
                      >−</button>
                      <span className="val">{qtyText(item, q)}</span>
                      <button
                        onClick={() => stepQty(item, 1)}
                        disabled={q >= item.max}
                        aria-label={`${item.name[lang]}: ${txt.more[lang]}`}
                      >+</button>
                    </span>
                    <b>{fmtMoney(item.pricePer * q)}</b>
                  </div>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 20 }}>
            <p style={{ fontWeight: 800, margin: "0 0 8px" }}>
              {txt.total[lang]}: {fmtMoney(total)} {txt.ofBudget[lang]}
              {" · "}
              {total <= BUDGET
                ? `${fmtMoney(change)} ${txt.left[lang]}`
                : `${fmtMoney(total - BUDGET)} ${txt.over[lang]}`}
            </p>
            <div
              role="img"
              aria-label={`${txt.total[lang]} ${fmtMoney(total)} ${txt.ofBudget[lang]}`}
              style={{ height: 18, background: "#f3ead6", borderRadius: 999, overflow: "hidden" }}
            >
              <div style={{
                height: "100%",
                width: `${Math.min(100, (total / BUDGET) * 100)}%`,
                background: total <= BUDGET ? "var(--teal)" : "var(--coral)",
                borderRadius: 999,
                transition: "width .3s ease",
              }} />
            </div>
          </div>
          {feedback}
          <div className="cta-row">
            <button className="btn primary" onClick={checkRound1}>{txt.check[lang]} · {txt.toScales[lang]}</button>
            <span className="small">{txt.mistakes[lang].replace("{n}", String(mistakes))}</span>
          </div>
        </div>
      )}

      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <p>{txt.r2[lang]}</p>
          {renderFields(fields2)}
          {feedback}
          <div className="cta-row">
            <button className="btn primary" onClick={() => checkFields(fields2, 3)}>{txt.check[lang]}</button>
            <span className="small">{txt.mistakes[lang].replace("{n}", String(mistakes))}</span>
          </div>
        </div>
      )}

      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <p>{txt.r3[lang]}</p>
          {renderFields(fields3)}
          {feedback}
          <div className="cta-row">
            <button className="btn primary" onClick={() => checkFields(fields3, 4)}>{txt.check[lang]}</button>
            <span className="small">{txt.mistakes[lang].replace("{n}", String(mistakes))}</span>
          </div>
        </div>
      )}

      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>
            {txt.wonSub[lang]
              .replace("{total}", fmtMoney(total))
              .replace("{change}", fmtMoney(change))}
          </p>
          <p className="small">{txt.mistakes[lang].replace("{n}", String(mistakes))}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=5.4.1">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={onRetry}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}

export default function Lab541({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [gameKey, setGameKey] = useState(0);
  const completedRef = useRef(false);
  const handleComplete = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete();
  };
  return (
    <Game
      key={gameKey}
      lang={lang}
      onComplete={handleComplete}
      onRetry={() => setGameKey((k) => k + 1)}
    />
  );
}
