"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { parseGermanNumber } from "@/lib/math";
import {
  rat, ratAdd, ratSub, ratEq, decimalToRat, percentOf, formatRat, type Rational,
} from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  // Runde 1a
  r1a: {
    de: "Prozent-Balken: Der ganze Balken ist der Grundwert {g} € (= 100 %). Stelle den Regler auf {p} % und berechne den Prozentwert: Wie viel Euro sind {p} % von {g} €?",
    it: "Barra percentuale: tutta la barra è il valore base (Grundwert) {g} € (= 100 %). Porta il cursore a {p} % e calcola il valore percentuale: quanti euro sono il {p} % di {g} €?",
    en: "Percent bar: the whole bar is the base value (Grundwert) {g} € (= 100 %). Move the slider to {p} % and calculate the percent value: how many euros is {p} % of {g} €?",
  } as L,
  percent: { de: "Prozentsatz", it: "Percentuale", en: "Percentage" } as L,
  percentValue: { de: "Prozentwert", it: "Valore percentuale", en: "Percent value" } as L,
  r1aSetFirst: {
    de: "Der Balken steht noch nicht auf {p} %. Schiebe erst den Regler genau dorthin — jeder Block ist 10 %.",
    it: "La barra non è ancora al {p} %. Prima porta il cursore esattamente lì — ogni blocco è il 10 %.",
    en: "The bar is not at {p} % yet. Move the slider exactly there first — each block is 10 %.",
  } as L,
  r1aPercentItself: {
    de: "Das ist der Prozentsatz selbst, nicht der Prozentwert. Prozentwert = Grundwert · p : 100, also {g} · {p} : 100.",
    it: "Questa è la percentuale stessa, non il valore. Valore = base · p : 100, cioè {g} · {p} : 100.",
    en: "That is the percentage itself, not the percent value. Percent value = base · p : 100, that is {g} · {p} : 100.",
  } as L,
  r1aRest: {
    de: "Das ist der Rest (100 % − {p} %). Gefragt ist der markierte Teil des Balkens, nicht der übrige.",
    it: "Questo è il resto (100 % − {p} %). È richiesta la parte colorata della barra, non quella rimasta.",
    en: "That is the remainder (100 % − {p} %). The marked part of the bar is asked for, not the rest.",
  } as L,
  r1aWrong: {
    de: "Noch nicht. Trick: 10 % von {g} € sind {ten} € (ein Block). {p} % sind entsprechend viele Blöcke.",
    it: "Non ancora. Trucco: il 10 % di {g} € sono {ten} € (un blocco). Il {p} % sono altrettanti blocchi.",
    en: "Not yet. Trick: 10 % of {g} € is {ten} € (one block). {p} % is that many blocks.",
  } as L,
  r1aOk: {
    de: "Stimmt: {p} % von {g} € = {w} €. Jetzt in den Laden damit!",
    it: "Esatto: il {p} % di {g} € = {w} €. Ora al negozio!",
    en: "Correct: {p} % of {g} € = {w} €. Now to the shop!",
  } as L,
  // Runde 1b
  r1b: {
    de: "Rabatt-Laden: Du hast {budget} € Budget. Wähle mindestens 2 Artikel so, dass du nach Rabatt möglichst nah ans Budget kommst, ohne es zu überschreiten. Berechne dann deinen Endpreis genau.",
    it: "Negozio degli sconti: hai {budget} € di budget. Scegli almeno 2 articoli in modo da avvicinarti il più possibile al budget dopo lo sconto, senza superarlo. Poi calcola esattamente il prezzo finale.",
    en: "Discount shop: you have a {budget} € budget. Choose at least 2 items so that after discount you get as close to the budget as possible without going over. Then calculate your final price exactly.",
  } as L,
  budget: { de: "Budget", it: "Budget", en: "Budget" } as L,
  selected: { de: "Ausgewählt", it: "Selezionati", en: "Selected" } as L,
  finalPrice: { de: "Endpreis nach Rabatt", it: "Prezzo finale dopo lo sconto", en: "Final price after discount" } as L,
  r1bTooFew: {
    de: "Wähle mindestens 2 Artikel — tippe auf die Karten, um sie in den Korb zu legen.",
    it: "Scegli almeno 2 articoli — tocca le carte per metterli nel carrello.",
    en: "Choose at least 2 items — tap the cards to put them in the basket.",
  } as L,
  r1bOver: {
    de: "Über Budget! Nach Rabatt bist du über {budget} €. Rabatt heißt: erst Prozentwert ausrechnen, dann vom Preis abziehen — nicht umgekehrt.",
    it: "Sopra il budget! Dopo lo sconto sei oltre {budget} €. Sconto significa: prima calcola il valore percentuale, poi sottrailo dal prezzo — non il contrario.",
    en: "Over budget! After discount you are above {budget} €. Discount means: work out the percent value first, then subtract it from the price — not the other way round.",
  } as L,
  r1bNotClose: {
    de: "Im Budget, aber es geht noch näher an {budget} € heran. Probiere eine andere Kombination — rechne jeden Endpreis einzeln aus.",
    it: "Dentro il budget, ma puoi avvicinarti di più a {budget} €. Prova un'altra combinazione — calcola ogni prezzo finale singolarmente.",
    en: "Within budget, but you can get closer to {budget} €. Try a different combination — work out each final price on its own.",
  } as L,
  r1bDiscountSum: {
    de: "Das ist die Summe der Rabatte (was du sparst), nicht der Endpreis. Endpreis = Preis − Rabatt, für jeden Artikel.",
    it: "Questa è la somma degli sconti (ciò che risparmi), non il prezzo finale. Prezzo finale = prezzo − sconto, per ogni articolo.",
    en: "That is the sum of the discounts (what you save), not the final price. Final price = price − discount, for each item.",
  } as L,
  r1bPriceWrong: {
    de: "Die Auswahl ist optimal, aber der Endpreis stimmt nicht. Rechne pro Artikel: Rabatt = Preis · p : 100, Endpreis = Preis − Rabatt. Dann addieren.",
    it: "La scelta è ottimale, ma il prezzo finale non è giusto. Per articolo: sconto = prezzo · p : 100, prezzo finale = prezzo − sconto. Poi somma.",
    en: "The selection is optimal, but the final price is not right. Per item: discount = price · p : 100, final price = price − discount. Then add.",
  } as L,
  r1bOk: {
    de: "Perfekt eingekauft: Endpreis {total} € bei {budget} € Budget — näher geht es nicht, ohne drüber zu sein.",
    it: "Acquisto perfetto: prezzo finale {total} € con budget {budget} € — più vicino non si può senza superare.",
    en: "Perfect shopping: final price {total} € on a {budget} € budget — no closer possible without going over.",
  } as L,
  // Runde 2
  r2: {
    de: "Dein Diagramm: Die Klasse hat abgestimmt. Stelle die Balken mit + und − genau auf die Daten ein. Beantworte dann: Welche Kategorie hat die meisten Stimmen, und wie viele Stimmen gab es insgesamt?",
    it: "Il tuo diagramma: la classe ha votato. Imposta le barre con + e − esattamente sui dati. Poi rispondi: quale categoria ha più voti e quanti voti ci sono in totale?",
    en: "Your chart: the class voted. Set the bars with + and − exactly to the data. Then answer: which category has the most votes, and how many votes were there in total?",
  } as L,
  votes: { de: "Stimmen", it: "voti", en: "votes" } as L,
  mostVotes: { de: "Meiste Stimmen:", it: "Più voti:", en: "Most votes:" } as L,
  totalVotes: { de: "Stimmen insgesamt", it: "Voti in totale", en: "Total votes" } as L,
  r2BarsFirst: {
    de: "Die Balken stimmen noch nicht mit den Daten überein. Vergleiche jeden Balken mit der Tabelle — die Zahl über dem Balken muss gleich sein.",
    it: "Le barre non corrispondono ancora ai dati. Confronta ogni barra con la tabella — il numero sopra la barra deve essere uguale.",
    en: "The bars do not match the data yet. Compare each bar with the table — the number above the bar must be the same.",
  } as L,
  r2MaxWrong: {
    de: "Die Balken stimmen, aber die Kategorie mit den meisten Stimmen ist eine andere. Der höchste Balken gewinnt.",
    it: "Le barre sono giuste, ma la categoria con più voti è un'altra. Vince la barra più alta.",
    en: "The bars are right, but the category with the most votes is a different one. The tallest bar wins.",
  } as L,
  r2TotalWrong: {
    de: "Die Kategorie stimmt — die Gesamtzahl noch nicht. Addiere alle vier Balkenwerte.",
    it: "La categoria è giusta — il totale no. Somma tutti e quattro i valori delle barre.",
    en: "The category is right — the total is not. Add all four bar values.",
  } as L,
  r2Ok: {
    de: "Diagramm perfekt: {max} führt, insgesamt {total} Stimmen. Daten → Balken → Aussage: genau so liest man Diagramme.",
    it: "Diagramma perfetto: {max} è in testa, in totale {total} voti. Dati → barre → affermazione: così si leggono i diagrammi.",
    en: "Chart perfect: {max} leads, {total} votes in total. Data → bars → statement: that is how you read charts.",
  } as L,
  // Runde 3
  r3: {
    de: "Diagramm-Trick entlarven: Diese Werbung zeigt: „Produkt B verkauft doppelt so viel wie A!“ Schau dir die Achse an. Repariere das Diagramm (Achsenstart-Regler), entscheide dann, um wie viel Prozent B wirklich vor A liegt — und was der Trick war.",
    it: "Smaschera il trucco: questa pubblicità dice: «Il prodotto B vende il doppio di A!» Guarda l'asse. Ripara il diagramma (cursore inizio asse), poi decidi di quanti percento B è davvero davanti ad A — e qual era il trucco.",
    en: "Expose the chart trick: this ad claims: “Product B sells twice as much as A!” Look at the axis. Fix the chart (axis-start slider), then decide by what percent B really leads A — and what the trick was.",
  } as L,
  axisStart: { de: "Achse beginnt bei", it: "L'asse inizia a", en: "Axis starts at" } as L,
  sales: { de: "Verkäufe", it: "Vendite", en: "Sales" } as L,
  reallyMore: { de: "Um wie viel liegt B wirklich vor A?", it: "Di quanto è davvero B davanti ad A?", en: "By how much does B really lead A?" } as L,
  whatTrick: { de: "Was war der Trick?", it: "Qual era il trucco?", en: "What was the trick?" } as L,
  trickAxis: { de: "Die Achse begann nicht bei 0", it: "L'asse non iniziava da 0", en: "The axis did not start at 0" } as L,
  trickColor: { de: "Die Balken hatten verschiedene Farben", it: "Le barre avevano colori diversi", en: "The bars had different colours" } as L,
  trickWidth: { de: "Die Balken waren verschieden breit", it: "Le barre avevano larghezze diverse", en: "The bars had different widths" } as L,
  about: { de: "ca.", it: "circa", en: "about" } as L,
  more: { de: "mehr", it: "in più", en: "more" } as L,
  double: { de: "doppelt so viel (100 % mehr)", it: "il doppio (100 % in più)", en: "twice as much (100 % more)" } as L,
  r3FixFirst: {
    de: "Repariere erst das Diagramm: Ein ehrliches Balkendiagramm beginnt bei 0. Schiebe den Achsenstart auf 0 und schau, was aus dem „doppelt so viel“ wird.",
    it: "Prima ripara il diagramma: un diagramma a barre onesto inizia da 0. Porta l'inizio dell'asse a 0 e guarda cosa resta del «doppio».",
    en: "Fix the chart first: an honest bar chart starts at 0. Move the axis start to 0 and see what is left of “twice as much”.",
  } as L,
  r3Visual: {
    de: "Das ist der Eindruck der kaputten Grafik, nicht die Wahrheit. Rechne: Unterschied {diff} bei Grundwert {a} — das sind {diff} : {a}, also nur wenige Prozent.",
    it: "Questa è l'impressione del grafico truccato, non la verità. Calcola: differenza {diff} su base {a} — cioè {diff} : {a}, solo pochi percento.",
    en: "That is the impression of the rigged chart, not the truth. Calculate: difference {diff} on base {a} — that is {diff} : {a}, only a few percent.",
  } as L,
  r3TrickWrong: {
    de: "Die Prozentzahl stimmt — aber der Trick war ein anderer. Was hat die Balken so unterschiedlich lang gemacht, obwohl die Zahlen fast gleich sind?",
    it: "La percentuale è giusta — ma il trucco era un altro. Cosa ha reso le barre così diverse anche se i numeri sono quasi uguali?",
    en: "The percent is right — but the trick was a different one. What made the bars look so different although the numbers are almost equal?",
  } as L,
  r3Ok: {
    de: "Entlarvt! B liegt nur ca. {pct} % vor A ({b} statt {a}) — die abgeschnittene Achse hat aus einem kleinen Vorsprung ein „Doppelt so viel“ gemacht. Achse ab 0, oder es lügt.",
    it: "Smascherato! B è avanti solo di circa il {pct} % ({b} contro {a}) — l'asse tagliato ha trasformato un piccolo vantaggio in un «doppio». Asse da 0, o mente.",
    en: "Exposed! B leads A by only about {pct} % ({b} vs {a}) — the cut-off axis turned a small lead into “twice as much”. Axis from 0, or it lies.",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du rechnest Prozentwerte am Balken, kaufst mit Rabatt im Budget ein, baust eigene Diagramme aus Daten und entlarvst die abgeschnittene Achse. Das ist Block 6.3.",
    it: "Calcoli valori percentuali sulla barra, fai acquisti con sconto nel budget, costruisci diagrammi dai dati e smascheri l'asse tagliato. Questo è il blocco 6.3.",
    en: "You calculate percent values on the bar, shop with discounts within budget, build your own charts from data and expose the cut-off axis. That is block 6.3.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const pick = <T,>(arr: T[]): T => arr[ri(0, arr.length - 1)];
const btnStyle = { minHeight: 44 } as const;

const parseRat = (sIn: string): Rational | null => {
  const t = sIn.trim().replace("−", "-");
  const m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (m) return Number(m[2]) !== 0 ? rat(Number(m[1]), Number(m[2])) : null;
  if (!Number.isFinite(parseGermanNumber(t))) return null;
  try { return decimalToRat(t.replace(".", ",")); } catch { return null; }
};
const eqInput = (sIn: string, target: Rational) => {
  const g = parseRat(sIn);
  return g !== null && ratEq(g, target);
};

// ---------- Runde 1: Prozentbalken + Rabatt-Laden ----------
interface Item { name: L; price: number; off: number }
const SHOPS: { budget: number; items: Item[] }[] = [
  {
    budget: 60,
    items: [
      { name: { de: "Rucksack", it: "Zaino", en: "Backpack" }, price: 40, off: 25 },
      { name: { de: "Brettspiel", it: "Gioco da tavolo", en: "Board game" }, price: 30, off: 20 },
      { name: { de: "Buch", it: "Libro", en: "Book" }, price: 25, off: 40 },
      { name: { de: "Kopfhörer", it: "Cuffie", en: "Headphones" }, price: 20, off: 10 },
    ],
  },
  {
    budget: 70,
    items: [
      { name: { de: "Skateboard", it: "Skateboard", en: "Skateboard" }, price: 50, off: 20 },
      { name: { de: "Puzzle", it: "Puzzle", en: "Puzzle" }, price: 36, off: 25 },
      { name: { de: "Trinkflasche", it: "Borraccia", en: "Water bottle" }, price: 30, off: 10 },
      { name: { de: "Mütze", it: "Berretto", en: "Cap" }, price: 24, off: 50 },
    ],
  },
  {
    budget: 80,
    items: [
      { name: { de: "Fahrradhelm", it: "Casco bici", en: "Bike helmet" }, price: 60, off: 30 },
      { name: { de: "Turnschuhe", it: "Scarpe da ginnastica", en: "Trainers" }, price: 45, off: 20 },
      { name: { de: "Taschenlampe", it: "Torcia", en: "Torch" }, price: 28, off: 25 },
      { name: { de: "Kartenspiel", it: "Carte da gioco", en: "Card game" }, price: 20, off: 15 },
    ],
  },
];
const finalOf = (it: Item): Rational => ratSub(rat(it.price), percentOf(it.off, rat(it.price)));

function Round1({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const task = useMemo(() => {
    const g = pick([60, 80, 120, 200]);
    const p = pick([15, 25, 30, 35, 45, 60]);
    const shop = pick(SHOPS);
    let optimum = rat(0);
    for (let mask = 0; mask < 16; mask++) {
      const idx = shop.items.map((_, i) => i).filter((i) => mask & (1 << i));
      if (idx.length < 2) continue;
      const sum = idx.reduce((acc, i) => ratAdd(acc, finalOf(shop.items[i])), rat(0));
      if (sum.n / sum.d <= shop.budget && sum.n / sum.d > optimum.n / optimum.d) optimum = sum;
    }
    return { g, p, shop, optimum };
  }, []);
  const [phase, setPhase] = useState<"bar" | "shop">("bar");
  const [pct, setPct] = useState(10);
  const [valueIn, setValueIn] = useState("");
  const [selected, setSelected] = useState<boolean[]>([false, false, false, false]);
  const [priceIn, setPriceIn] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);
  const { g, p, shop, optimum } = task;

  const percentValue = percentOf(p, rat(g));
  const checkBar = () => {
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (pct !== p) return fail(fill(txt.r1aSetFirst[lang], { p }));
    if (!eqInput(valueIn, percentValue)) {
      if (eqInput(valueIn, rat(p))) return fail(fill(txt.r1aPercentItself[lang], { g, p }));
      if (eqInput(valueIn, ratSub(rat(g), percentValue))) return fail(fill(txt.r1aRest[lang], { p }));
      return fail(fill(txt.r1aWrong[lang], { g, p, ten: formatRat(percentOf(10, rat(g))) }));
    }
    setMsg({ ok: true, text: fill(txt.r1aOk[lang], { p, g, w: formatRat(percentValue) }) });
    setTimeout(() => { setPhase("shop"); setMsg(null); }, 1200);
  };

  const chosen = shop.items.filter((_, i) => selected[i]);
  const chosenTotal = chosen.reduce((acc, it) => ratAdd(acc, finalOf(it)), rat(0));
  const discountSum = chosen.reduce((acc, it) => ratAdd(acc, percentOf(it.off, rat(it.price))), rat(0));
  const checkShop = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (chosen.length < 2) return fail(txt.r1bTooFew[lang]);
    if (chosenTotal.n / chosenTotal.d > shop.budget)
      return fail(fill(txt.r1bOver[lang], { budget: shop.budget }));
    if (!ratEq(chosenTotal, optimum))
      return fail(fill(txt.r1bNotClose[lang], { budget: shop.budget }));
    if (!eqInput(priceIn, chosenTotal)) {
      if (eqInput(priceIn, discountSum)) return fail(txt.r1bDiscountSum[lang]);
      return fail(txt.r1bPriceWrong[lang]);
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r1bOk[lang], { total: formatRat(chosenTotal), budget: shop.budget }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  if (phase === "bar") {
    const barW = 480, x0 = 40, y0 = 40, barH = 54;
    return (
      <div>
        <p>{fill(txt.r1a[lang], { g, p })}</p>
        <svg viewBox="0 0 560 150" className="numberline" role="img"
          aria-label={`${pct} % ${lang === "de" ? "von" : lang === "it" ? "di" : "of"} ${g} €`}>
          {Array.from({ length: 10 }, (_, i) => (
            <rect key={i} x={x0 + i * (barW / 10)} y={y0} width={barW / 10} height={barH}
              fill={(i + 1) * 10 <= pct ? "#0e7c66" : "#e4dcc9"}
              stroke="#22304a" strokeWidth={1.6} />
          ))}
          <rect x={x0} y={y0} width={(pct / 100) * barW} height={barH}
            fill="#f2b544" opacity={0.45} />
          <text x={x0} y={y0 - 12} fontSize={16} fontWeight={700} fill="#22304a">0 %</text>
          <text x={x0 + barW} y={y0 - 12} textAnchor="end" fontSize={16} fontWeight={700} fill="#22304a">
            100 % = {g} €
          </text>
          <text x={x0 + (pct / 100) * barW} y={y0 + barH + 30} textAnchor="middle"
            fontSize={18} fontWeight={800} fill="#0e7c66">{pct} %</text>
        </svg>
        <div className="slider-row">
          <b>{txt.percent[lang]}</b>
          <input type="range" min={0} max={100} step={5} value={pct}
            onChange={(e) => { setPct(Number(e.target.value)); setMsg(null); }} aria-label={txt.percent[lang]} />
          <span style={{ fontWeight: 800, minWidth: 56 }}>{pct} %</span>
        </div>
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <b>{txt.percentValue[lang]} =</b>
          <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
            value={valueIn} onChange={(e) => setValueIn(e.target.value)} aria-label={txt.percentValue[lang]} /> €
        </label>
        {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
        <div className="cta-row">
          <button className="btn primary" style={btnStyle} onClick={checkBar}>{txt.check[lang]}</button>
          <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <p>{fill(txt.r1b[lang], { budget: shop.budget })}</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
        {shop.items.map((it, i) => (
          <button key={i} type="button" className="card" aria-pressed={selected[i]}
            style={{
              minHeight: 44, textAlign: "left", cursor: "pointer", font: "inherit",
              borderColor: selected[i] ? "#0e7c66" : undefined,
              borderWidth: selected[i] ? 3.5 : undefined,
              background: selected[i] ? "#e7f3ee" : undefined,
            }}
            onClick={() => {
              setSelected((sel) => sel.map((v, j) => (j === i ? !v : v)));
              setMsg(null);
            }}>
            <b>{selected[i] ? "✓ " : ""}{it.name[lang]}</b>
            <p style={{ margin: "6px 0 0" }}>
              <s>{it.price} €</s> · −{it.off} %
            </p>
          </button>
        ))}
      </div>
      <p aria-live="polite" className="small" style={{ marginTop: 10 }}>
        {txt.budget[lang]}: {shop.budget} € · {txt.selected[lang]}: {chosen.length}
      </p>
      <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
        <b>{txt.finalPrice[lang]} =</b>
        <input className="answer-input" style={{ width: 120, minHeight: 44 }} inputMode="decimal"
          value={priceIn} onChange={(e) => setPriceIn(e.target.value)} aria-label={txt.finalPrice[lang]} /> €
      </label>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={checkShop} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------- Runde 2: eigenes Balkendiagramm ----------
const CATEGORIES: L[] = [
  { de: "Apfel", it: "Mela", en: "Apple" },
  { de: "Banane", it: "Banana", en: "Banana" },
  { de: "Orange", it: "Arancia", en: "Orange" },
  { de: "Traube", it: "Uva", en: "Grape" },
];
function Round2({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const data = useMemo(() => {
    let vals = [ri(3, 12), ri(3, 12), ri(3, 12), ri(3, 12)];
    while (vals.filter((v) => v === Math.max(...vals)).length !== 1)
      vals = [ri(3, 12), ri(3, 12), ri(3, 12), ri(3, 12)];
    return vals;
  }, []);
  const [bars, setBars] = useState([0, 0, 0, 0]);
  const [maxChoice, setMaxChoice] = useState<number | null>(null);
  const [totalIn, setTotalIn] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const maxIdx = data.indexOf(Math.max(...data));
  const total = data.reduce((s, v) => s + v, 0);
  const setBar = (i: number, delta: number) =>
    setBars((b) => b.map((v, j) => (j === i ? Math.min(15, Math.max(0, v + delta)) : v)));

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (bars.some((v, i) => v !== data[i])) return fail(txt.r2BarsFirst[lang]);
    if (maxChoice !== maxIdx) return fail(txt.r2MaxWrong[lang]);
    if (!eqInput(totalIn, rat(total))) return fail(txt.r2TotalWrong[lang]);
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2Ok[lang], { max: CATEGORIES[maxIdx][lang], total }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const chartH = 220, yBase = 260, slotW = 120, xStart = 60;
  const scale = chartH / 15;
  const colors = ["#d9534f", "#f2b544", "#e8813a", "#7a5ea8"];
  return (
    <div>
      <p>{txt.r2[lang]}</p>
      <p style={{ fontWeight: 700, overflowWrap: "anywhere" }}>
        {CATEGORIES.map((c, i) => `${c[lang]}: ${data[i]}`).join(" · ")} ({txt.votes[lang]})
      </p>
      <svg viewBox="0 0 560 310" className="numberline" role="img" aria-label={txt.r2[lang]}>
        {[0, 5, 10, 15].map((v) => (
          <g key={v}>
            <line x1={xStart - 14} y1={yBase - v * scale} x2={540} y2={yBase - v * scale}
              stroke="#cbbfa5" strokeWidth={1.4} strokeDasharray="4 4" />
            <text x={xStart - 20} y={yBase - v * scale + 6} textAnchor="end" fontSize={15}
              fontWeight={700} fill="#22304a">{v}</text>
          </g>
        ))}
        <line x1={xStart - 14} y1={yBase} x2={540} y2={yBase} stroke="#22304a" strokeWidth={3} />
        {bars.map((v, i) => {
          const x = xStart + i * slotW + 14;
          return (
            <g key={i}>
              <rect x={x} y={yBase - v * scale} width={72} height={v * scale}
                fill={colors[i]} stroke="#22304a" strokeWidth={2} />
              <text x={x + 36} y={yBase - v * scale - 10} textAnchor="middle" fontSize={19}
                fontWeight={800} fill="#22304a">{v}</text>
              <text x={x + 36} y={yBase + 30} textAnchor="middle" fontSize={16}
                fontWeight={700} fill="#22304a">{CATEGORIES[i][lang]}</text>
            </g>
          );
        })}
      </svg>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        {CATEGORIES.map((c, i) => (
          <span key={i} className="stepper" role="group" aria-label={c[lang]}>
            <button type="button" style={{ minWidth: 44, minHeight: 44 }}
              onClick={() => setBar(i, -1)} disabled={bars[i] === 0} aria-label={`${c[lang]} −`}>−</button>
            <span className="val" aria-live="polite">{c[lang]}: {bars[i]}</span>
            <button type="button" style={{ minWidth: 44, minHeight: 44 }}
              onClick={() => setBar(i, 1)} disabled={bars[i] === 15} aria-label={`${c[lang]} +`}>+</button>
          </span>
        ))}
      </div>
      <p style={{ fontWeight: 700 }}>{txt.mostVotes[lang]}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {CATEGORIES.map((c, i) => (
          <button key={i} type="button" className="btn ghost" style={btnStyle}
            aria-pressed={maxChoice === i} onClick={() => setMaxChoice(i)}>
            {maxChoice === i ? "● " : "○ "}{c[lang]}
          </button>
        ))}
      </div>
      <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginTop: 12 }}>
        <b>{txt.totalVotes[lang]} =</b>
        <input className="answer-input" style={{ width: 110, minHeight: 44 }} inputMode="numeric"
          value={totalIn} onChange={(e) => setTotalIn(e.target.value)} aria-label={txt.totalVotes[lang]} />
      </label>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------- Runde 3: abgeschnittene Achse ----------
function Round3({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const task = useMemo(() => {
    const a = ri(88, 94);
    const diff = ri(3, 5);
    return { a, b: a + diff, diff };
  }, []);
  const [axisStart, setAxisStart] = useState(90);
  const [pctChoice, setPctChoice] = useState<string | null>(null);
  const [trickChoice, setTrickChoice] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);
  const { a, b, diff } = task;
  const realPct = Math.round((diff / a) * 100);

  const chartH = 230, yBase = 270;
  const span = Math.max(b, 100) - axisStart;
  const hA = ((a - axisStart) / span) * chartH;
  const hB = ((b - axisStart) / span) * chartH;

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (axisStart !== 0) return fail(txt.r3FixFirst[lang]);
    if (pctChoice !== "real")
      return fail(fill(txt.r3Visual[lang], { diff, a }));
    if (trickChoice !== "axis") return fail(txt.r3TrickWrong[lang]);
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r3Ok[lang], { pct: realPct, b, a }) });
    setTimeout(() => onDone(mistakes), 1200);
  };

  const pctOptions = [
    { id: "real", label: `${txt.about[lang]} ${realPct} % ${txt.more[lang]}` },
    { id: "half", label: `${txt.about[lang]} 50 % ${txt.more[lang]}` },
    { id: "double", label: txt.double[lang] },
  ];
  const trickOptions = [
    { id: "axis", label: txt.trickAxis[lang] },
    { id: "color", label: txt.trickColor[lang] },
    { id: "width", label: txt.trickWidth[lang] },
  ];
  return (
    <div>
      <p>{txt.r3[lang]}</p>
      <svg viewBox="0 0 560 320" className="numberline" role="img"
        aria-label={`${txt.sales[lang]} A=${a} B=${b}`}>
        <line x1={90} y1={yBase} x2={500} y2={yBase} stroke="#22304a" strokeWidth={3} />
        <rect x={150} y={yBase - hA} width={110} height={hA} fill="#7fc4e8" stroke="#22304a" strokeWidth={2.5} />
        <rect x={330} y={yBase - hB} width={110} height={hB} fill="#f2b544" stroke="#22304a" strokeWidth={2.5} />
        <text x={205} y={yBase - hA - 12} textAnchor="middle" fontSize={20} fontWeight={800} fill="#22304a">{a}</text>
        <text x={385} y={yBase - hB - 12} textAnchor="middle" fontSize={20} fontWeight={800} fill="#22304a">{b}</text>
        <text x={205} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          Produkt A
        </text>
        <text x={385} y={yBase + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          Produkt B
        </text>
        <text x={82} y={yBase + 6} textAnchor="end" fontSize={17} fontWeight={800}
          fill={axisStart === 0 ? "#0e7c66" : "#d9534f"}>{axisStart}</text>
      </svg>
      <div className="slider-row">
        <b>{txt.axisStart[lang]}</b>
        <input type="range" min={0} max={90} step={10} value={axisStart}
          onChange={(e) => { setAxisStart(Number(e.target.value)); setMsg(null); }}
          aria-label={txt.axisStart[lang]} />
        <span style={{ fontWeight: 800, minWidth: 44 }}>{axisStart}</span>
      </div>
      <p style={{ fontWeight: 700 }}>{txt.reallyMore[lang]}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {pctOptions.map((o) => (
          <button key={o.id} type="button" className="btn ghost" style={btnStyle}
            aria-pressed={pctChoice === o.id} onClick={() => setPctChoice(o.id)}>
            {pctChoice === o.id ? "● " : "○ "}{o.label}
          </button>
        ))}
      </div>
      <p style={{ fontWeight: 700 }}>{txt.whatTrick[lang]}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {trickOptions.map((o) => (
          <button key={o.id} type="button" className="btn ghost" style={btnStyle}
            aria-pressed={trickChoice === o.id} onClick={() => setTrickChoice(o.id)}>
            {trickChoice === o.id ? "● " : "○ "}{o.label}
          </button>
        ))}
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" style={btnStyle} onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

export default function Lab63({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const completedRef = useRef(false);

  const restart = () => { setGameKey((k) => k + 1); setRound(1); setTotalMistakes(0); };
  const advance = (mistakes: number, next: number) => {
    setTotalMistakes((t) => t + mistakes);
    if (next === 4 && !completedRef.current) { completedRef.current = true; onComplete(); }
    setRound(next);
  };

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>
      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <Round1 key={`r1-${gameKey}`} lang={lang} onDone={(m) => advance(m, 2)} />
        </div>
      )}
      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <Round2 key={`r2-${gameKey}`} lang={lang} onDone={(m) => advance(m, 3)} />
        </div>
      )}
      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <Round3 key={`r3-${gameKey}`} lang={lang} onDone={(m) => advance(m, 4)} />
        </div>
      )}
      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{fill(txt.mistakes[lang], { n: totalMistakes })}</p>
          <div className="cta-row">
            <Link className="btn primary" style={btnStyle} href="/uebungen?block=6.3">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" style={btnStyle} onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" style={btnStyle} href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
