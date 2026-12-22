"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDecimalDE, gcd, parseGermanNumber } from "@/lib/math";
import { decimalToRat, rat, ratEq } from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  // Runde 1
  r1: {
    de: "Stellenwerttafel: Baue die Zahl {target} Ziffer für Ziffer. Mit + und − stellst du jede Stelle ein. Ziel: Jede Ziffer steht an der richtigen Stelle — auch die Null zählt!",
    it: "Tabella dei valori posizionali (Stellenwerttafel): costruisci il numero {target} cifra per cifra. Con + e − imposti ogni posizione. Obiettivo: ogni cifra al posto giusto — anche lo zero conta!",
    en: "Place-value table (Stellenwerttafel): build the number {target} digit by digit. Use + and − to set each place. Goal: every digit in the right place — zero counts too!",
  } as L,
  yourNumber: { de: "Deine Zahl", it: "Il tuo numero", en: "Your number" } as L,
  r1Comma: {
    de: "Fast — aber das Komma sitzt falsch: Deine Zahl ist {factor}-mal so {dir} wie {target}. Jede Stelle links ist 10-mal so viel wert wie die rechts daneben.",
    it: "Quasi — ma la virgola è nel posto sbagliato: il tuo numero è {factor} volte {dir} di {target}. Ogni posizione a sinistra vale 10 volte quella alla sua destra.",
    en: "Close — but the comma is in the wrong place: your number is {factor} times as {dir} as {target}. Each place to the left is worth 10 times the one to its right.",
  } as L,
  big: { de: "groß", it: "più grande", en: "big" } as L,
  small: { de: "klein", it: "più piccolo", en: "small" } as L,
  r1WrongPlace: {
    de: "Schau auf die {place}-Stelle: Dort steht bei dir eine {yours} (wert {yoursVal}), gebraucht wird eine {want} (wert {wantVal}).",
    it: "Guarda la posizione {place}: da te c'è un {yours} (vale {yoursVal}), serve un {want} (vale {wantVal}).",
    en: "Look at the {place} place: you have a {yours} there (worth {yoursVal}), a {want} is needed (worth {wantVal}).",
  } as L,
  r1Ok: {
    de: "Genau: {target} — jede Ziffer an ihrer Stelle. Weiter: Bruch und Dezimalzahl!",
    it: "Esatto: {target} — ogni cifra al suo posto. Avanti: frazione e numero decimale!",
    en: "Exactly: {target} — every digit in its place. Onwards: fractions and decimals!",
  } as L,
  // Runde 2
  r2a: {
    de: "Vom Bruch zur Dezimalzahl: Erweitere {frac} zuerst auf Nenner 100 (Erweiterungszahl einstellen), dann schreibe die Dezimalzahl. Ziel: Nenner 100 und die richtige Dezimalzahl mit Komma.",
    it: "Dalla frazione al decimale: amplia prima {frac} a denominatore 100 (imposta il fattore), poi scrivi il numero decimale. Obiettivo: denominatore 100 e il decimale giusto con la virgola.",
    en: "From fraction to decimal: first expand {frac} to denominator 100 (set the factor), then write the decimal. Goal: denominator 100 and the correct decimal with a comma.",
  } as L,
  r2b: {
    de: "Umgekehrt: Mache aus der Dezimalzahl {dec} einen Bruch. Stelle Zähler und Nenner (10, 100 oder 1000) ein. Ziel: gleicher Wert und vollständig gekürzt.",
    it: "Al contrario: trasforma il decimale {dec} in una frazione. Imposta numeratore e denominatore (10, 100 o 1000). Obiettivo: stesso valore e ridotta completamente.",
    en: "The other way: turn the decimal {dec} into a fraction. Set numerator and denominator (10, 100 or 1000). Goal: same value and fully reduced.",
  } as L,
  factor: { de: "Erweiterungszahl", it: "Fattore di ampliamento", en: "Expansion factor" } as L,
  zaehler: { de: "Zähler", it: "Numeratore (Zähler)", en: "Numerator (Zähler)" } as L,
  nenner: { de: "Nenner", it: "Denominatore (Nenner)", en: "Denominator (Nenner)" } as L,
  decimal: { de: "Dezimalzahl", it: "Numero decimale", en: "Decimal" } as L,
  r2aFactor: {
    de: "Der Nenner ist jetzt {d}, gebraucht wird 100: {bd} · ? = 100. Erst erweitern, dann ablesen.",
    it: "Il denominatore ora è {d}, serve 100: {bd} · ? = 100. Prima amplia, poi leggi.",
    en: "The denominator is now {d}, 100 is needed: {bd} · ? = 100. Expand first, then read off.",
  } as L,
  r2aFormat: {
    de: "Schreibe die Dezimalzahl mit Komma, z. B. 0,75 — der Punkt ist in Deutschland nur der Tausenderpunkt.",
    it: "Scrivi il decimale con la virgola, es. 0,75 — in Germania il punto è solo il separatore delle migliaia.",
    en: "Write the decimal with a comma, e.g. 0,75 — in Germany the point is only the thousands separator.",
  } as L,
  r2aComma: {
    de: "Die Ziffern stimmen, aber das Komma sitzt falsch: {expanded} sind {n} Hundertstel, also steht die {first} an der Zehntelstelle.",
    it: "Le cifre sono giuste, ma la virgola è nel posto sbagliato: {expanded} sono {n} centesimi, quindi la prima cifra dopo la virgola è ai decimi.",
    en: "The digits are right but the comma is misplaced: {expanded} is {n} hundredths, so the first digit after the comma is the tenths digit.",
  } as L,
  r2aSwapped: {
    de: "Zehntel und Hundertstel vertauscht! Bei {expanded} liest du die Ziffern in dieser Reihenfolge hinter dem Komma.",
    it: "Decimi e centesimi scambiati! In {expanded} leggi le cifre in quest'ordine dopo la virgola.",
    en: "Tenths and hundredths swapped! In {expanded} you read the digits in this order after the comma.",
  } as L,
  r2aWrong: {
    de: "Noch nicht: {expanded} heißt {n} Hundertstel. Schreibe die {n} so hinter das Komma, dass die letzte Ziffer an der Hundertstelstelle steht.",
    it: "Non ancora: {expanded} significa {n} centesimi. Scrivi {n} dopo la virgola in modo che l'ultima cifra stia ai centesimi.",
    en: "Not yet: {expanded} means {n} hundredths. Write {n} after the comma so its last digit sits in the hundredths place.",
  } as L,
  r2aOk: {
    de: "Stimmt: {frac} = {expanded} = {dec}. Jetzt umgekehrt!",
    it: "Esatto: {frac} = {expanded} = {dec}. Ora al contrario!",
    en: "Correct: {frac} = {expanded} = {dec}. Now the other way round!",
  } as L,
  r2bNotReduced: {
    de: "{frac} hat den richtigen Wert, ist aber nicht vollständig gekürzt: Zähler und Nenner lassen sich noch durch {g} teilen.",
    it: "{frac} ha il valore giusto, ma non è ridotta completamente: numeratore e denominatore si dividono ancora per {g}.",
    en: "{frac} has the right value but is not fully reduced: numerator and denominator still divide by {g}.",
  } as L,
  r2bNenner: {
    de: "Mit Nenner {d} geht {dec} nicht exakt: Die letzte Ziffer steht an einer kleineren Stelle. Nimm einen größeren Nenner (1000 = Tausendstel).",
    it: "Con denominatore {d} non puoi scrivere esattamente {dec}: l'ultima cifra sta in una posizione più piccola. Usa un denominatore più grande (1000 = millesimi).",
    en: "Denominator {d} cannot write {dec} exactly: the last digit sits in a smaller place. Use a bigger denominator (1000 = thousandths).",
  } as L,
  r2bWrong: {
    de: "{frac} ist nicht {dec}. Lies die Dezimalzahl als Bruch: {dec} = {asFrac} — und dann kürzen.",
    it: "{frac} non è {dec}. Leggi il decimale come frazione: {dec} = {asFrac} — poi riduci.",
    en: "{frac} is not {dec}. Read the decimal as a fraction: {dec} = {asFrac} — then reduce.",
  } as L,
  r2bOk: {
    de: "Genau: {dec} = {frac}, vollständig gekürzt. Weiter zur Periode!",
    it: "Esatto: {dec} = {frac}, ridotta completamente. Avanti con il periodo!",
    en: "Exactly: {dec} = {frac}, fully reduced. On to repeating decimals!",
  } as L,
  // Runde 3
  r3a: {
    de: "Periodisch oder nicht? Rechne {frac} Schritt für Schritt als Division: Drücke auf „Nächster Schritt“, bis sich ein Rest wiederholt. Tippe dann die Ziffern der Periode an. Ziel: alle Periodenziffern markiert, keine andere.",
    it: "Periodico o no? Calcola {frac} passo passo come divisione: premi «Passo successivo» finché un resto si ripete. Poi tocca le cifre del periodo. Obiettivo: tutte le cifre del periodo segnate, nessun'altra.",
    en: "Repeating or not? Work out {frac} step by step as a division: press “Next step” until a remainder repeats. Then tap the period digits. Goal: all period digits marked, no others.",
  } as L,
  r3b: {
    de: "Und jetzt {frac}: Rechne wieder Schritt für Schritt. Ziel: Division zu Ende rechnen und richtig entscheiden — abbrechend oder periodisch?",
    it: "E ora {frac}: calcola di nuovo passo passo. Obiettivo: finire la divisione e decidere correttamente — decimale finito o periodico?",
    en: "And now {frac}: work step by step again. Goal: finish the division and decide correctly — terminating or repeating?",
  } as L,
  nextStep: { de: "Nächster Schritt", it: "Passo successivo", en: "Next step" } as L,
  rest: { de: "Rest", it: "resto", en: "remainder" } as L,
  soFar: { de: "Bisher", it: "Finora", en: "So far" } as L,
  markPeriod: { de: "Periode antippen:", it: "Tocca il periodo:", en: "Tap the period:" } as L,
  terminating: { de: "abbrechend (endet)", it: "finito (termina)", en: "terminating (ends)" } as L,
  periodic: { de: "periodisch", it: "periodico", en: "repeating (periodisch)" } as L,
  r3TooEarly: {
    de: "Noch zu früh: Erst wenn sich ein Rest wiederholt (oder 0 wird), weißt du, wie es weitergeht. Rechne noch Schritte.",
    it: "Troppo presto: solo quando un resto si ripete (o diventa 0) sai come continua. Fai altri passi.",
    en: "Too early: only when a remainder repeats (or becomes 0) do you know how it continues. Do more steps.",
  } as L,
  r3Vorperiode: {
    de: "Die {digit} gehört nicht zur Periode — das ist die Vorperiode. Die Periode beginnt erst dort, wo der Rest sich zu wiederholen anfängt (Rest {rest}).",
    it: "Il {digit} non fa parte del periodo — è l'antiperiodo. Il periodo inizia solo dove il resto comincia a ripetersi (resto {rest}).",
    en: "The {digit} is not part of the period — that is the pre-period. The period only starts where the remainder begins to repeat (remainder {rest}).",
  } as L,
  r3Missed: {
    de: "Es fehlt noch eine Periodenziffer: Ab Rest {rest} wiederholt sich alles — markiere alle Ziffern ab dort.",
    it: "Manca ancora una cifra del periodo: dal resto {rest} si ripete tutto — segna tutte le cifre da lì in poi.",
    en: "A period digit is still missing: from remainder {rest} everything repeats — mark all digits from there on.",
  } as L,
  r3aOk: {
    de: "Richtig: {frac} = {dec} — die Periode ist {period}. Jetzt der Gegenfall!",
    it: "Esatto: {frac} = {dec} — il periodo è {period}. Ora il caso opposto!",
    en: "Correct: {frac} = {dec} — the period is {period}. Now the opposite case!",
  } as L,
  r3bWrongChoice: {
    de: "Schau auf den letzten Rest: Er ist 0 — die Division geht auf, die Dezimalzahl endet. Periodisch wäre sie nur, wenn sich ein Rest wiederholt.",
    it: "Guarda l'ultimo resto: è 0 — la divisione è esatta, il decimale termina. Sarebbe periodico solo se un resto si ripetesse.",
    en: "Look at the last remainder: it is 0 — the division comes out even, the decimal ends. It would only repeat if a remainder repeated.",
  } as L,
  r3bNoChoice: {
    de: "Entscheide dich noch: abbrechend oder periodisch? Der letzte Rest verrät es.",
    it: "Decidi ancora: finito o periodico? L'ultimo resto te lo dice.",
    en: "Still decide: terminating or repeating? The last remainder tells you.",
  } as L,
  r3bOk: {
    de: "Genau: {frac} = {dec} — abbrechend, weil der Rest 0 wird.",
    it: "Esatto: {frac} = {dec} — finito, perché il resto diventa 0.",
    en: "Exactly: {frac} = {dec} — terminating, because the remainder becomes 0.",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst Dezimalzahlen in der Stellenwerttafel bauen, Brüche in Dezimalzahlen verwandeln und umgekehrt, und an den Resten erkennen, ob eine Dezimalzahl periodisch ist — Block 6.1.2.",
    it: "Sai costruire decimali nella tabella posizionale, trasformare frazioni in decimali e viceversa, e riconoscere dai resti se un decimale è periodico — blocco 6.1.2.",
    en: "You can build decimals in the place-value table, turn fractions into decimals and back, and tell from the remainders whether a decimal repeats — block 6.1.2.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const PLACES: Record<Lang, string[]> = {
  de: ["Zehner", "Einer", "Zehntel", "Hundertstel", "Tausendstel"],
  it: ["decine", "unità", "decimi", "centesimi", "millesimi"],
  en: ["tens", "ones", "tenths", "hundredths", "thousandths"],
};
const PLACE_SHORT = ["Z", "E", "z", "h", "t"];
const WEIGHTS = [10, 1, 0.1, 0.01, 0.001];

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
type Msg = { ok: boolean; text: string } | null;

function Stepper({ label, display, onDec, onInc, decDisabled, incDisabled }: {
  label: string; display: string; onDec: () => void; onInc: () => void;
  decDisabled?: boolean; incDisabled?: boolean;
}) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={onDec} disabled={decDisabled} aria-label={`${label} −`}>−</button>
      <span className="val" aria-live="polite">{display}</span>
      <button type="button" onClick={onInc} disabled={incDisabled} aria-label={`${label} +`}>+</button>
    </span>
  );
}

function CheckRow({ lang, msg, mistakes, onCheck, done }: {
  lang: Lang; msg: Msg; mistakes: number; onCheck: () => void; done: boolean;
}) {
  return (
    <>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={onCheck} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </>
  );
}

// ---------------- Runde 1: Stellenwerttafel ----------------
const R1_TARGETS: number[][] = [
  [1, 2, 4, 0, 5], [0, 3, 6, 0, 8], [0, 7, 2, 5, 0], [2, 0, 0, 7, 3], [0, 9, 0, 4, 6], [1, 5, 3, 8, 0],
];
const digitsToString = (d: number[]) => `${d[0] > 0 ? d[0] : ""}${d[1]},${d[2]}${d[3]}${d[4]}`.replace(/0+$/, "").replace(/,$/, ",0");

function Round1({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const target = useMemo(() => R1_TARGETS[ri(0, R1_TARGETS.length - 1)], []);
  const [digits, setDigits] = useState([0, 0, 0, 0, 0]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const value = (d: number[]) => d.reduce((s, digit, i) => s + digit * WEIGHTS[i], 0);
  const setDigit = (i: number, delta: number) => {
    setDigits((prev) => prev.map((d, j) => (j === i ? Math.min(9, Math.max(0, d + delta)) : d)));
    setMsg(null);
  };

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (digits.every((d, i) => d === target[i])) {
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r1Ok[lang], { target: digitsToString(target) }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    const v = value(digits), tv = value(target);
    if (v > 0 && (Math.abs(v - tv * 10) < 1e-9 || Math.abs(v * 10 - tv) < 1e-9)) {
      return fail(fill(txt.r1Comma[lang], {
        factor: 10, dir: v > tv ? txt.big[lang] : txt.small[lang], target: digitsToString(target),
      }));
    }
    const i = digits.findIndex((d, j) => d !== target[j]);
    fail(fill(txt.r1WrongPlace[lang], {
      place: PLACES[lang][i], yours: digits[i], want: target[i],
      yoursVal: formatDecimalDE(digits[i] * WEIGHTS[i], 3),
      wantVal: formatDecimalDE(target[i] * WEIGHTS[i], 3),
    }));
  };

  return (
    <div>
      <p>{fill(txt.r1[lang], { target: digitsToString(target) })}</p>
      <div style={{ display: "flex", gap: 3, flexWrap: "wrap", justifyContent: "center", margin: "14px 0" }}>
        {digits.map((d, i) => (
          <div key={i} style={{ display: "flex", alignItems: "stretch", gap: 6 }}>
            {i === 2 && (
              <div aria-hidden style={{ alignSelf: "flex-end", fontSize: "2rem", fontWeight: 800, paddingBottom: 64 }}>,</div>
            )}
            <div style={{
              width: 50, textAlign: "center", background: "#f7f1e1",
              border: "2px solid #d8cdb2", borderRadius: 14, padding: "8px 2px",
            }}>
              <div className="small" style={{ fontWeight: 800 }}>{PLACE_SHORT[i]}</div>
              <button type="button" onClick={() => setDigit(i, 1)} disabled={d >= 9 || done}
                aria-label={`${PLACES[lang][i]} +`}
                style={{ width: 44, height: 44, borderRadius: 10, border: "2.5px solid #22304a", background: "#fff", fontSize: "1.2rem", fontWeight: 800 }}>+</button>
              <div style={{ fontSize: "1.9rem", fontWeight: 800, lineHeight: 1.15 }} aria-live="polite">{d}</div>
              <button type="button" onClick={() => setDigit(i, -1)} disabled={d <= 0 || done}
                aria-label={`${PLACES[lang][i]} −`}
                style={{ width: 44, height: 44, borderRadius: 10, border: "2.5px solid #22304a", background: "#fff", fontSize: "1.2rem", fontWeight: 800 }}>−</button>
              <div className="small" style={{ fontSize: "0.62rem", minHeight: 24, overflowWrap: "anywhere" }}>{PLACES[lang][i]}</div>
            </div>
          </div>
        ))}
      </div>
      <p aria-live="polite" style={{ fontWeight: 700, fontSize: "1.2rem" }}>
        {txt.yourNumber[lang]}: {digits[0]}{digits[1]},{digits[2]}{digits[3]}{digits[4]}
      </p>
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 2: Bruch ↔ Dezimal ----------------
const R2A: [number, number][] = [[3, 4], [7, 20], [9, 25], [13, 20], [17, 50], [11, 25]];
const R2B = ["0,35", "0,45", "0,125", "0,6", "0,84", "0,375"];

function Round2({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const task = useMemo(() => ({
    a: R2A[ri(0, R2A.length - 1)],
    b: R2B[ri(0, R2B.length - 1)],
  }), []);
  const [phase, setPhase] = useState(0);
  const [k, setK] = useState(1);
  const [decIn, setDecIn] = useState("");
  const [z, setZ] = useState(0);
  const [dIdx, setDIdx] = useState(0); // 10, 100, 1000
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const [an, ad] = task.a;
  const expandedN = an * k, expandedD = ad * k;
  const dens = [10, 100, 1000];
  const d = dens[dIdx];

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (phase === 0) {
      if (expandedD !== 100)
        return fail(fill(txt.r2aFactor[lang], { d: expandedD, bd: ad }));
      const given = parseGermanNumber(decIn);
      if (Number.isNaN(given)) return fail(txt.r2aFormat[lang]);
      const correct = an / ad;
      if (Math.abs(given - correct) < 1e-9) {
        setMsg({ ok: true, text: fill(txt.r2aOk[lang], {
          frac: `${an}/${ad}`, expanded: `${expandedN}/100`,
          dec: formatDecimalDE(correct, 2),
        }) });
        setPhase(1);
        return;
      }
      if (Math.abs(given - correct * 10) < 1e-9 || Math.abs(given * 10 - correct) < 1e-9)
        return fail(fill(txt.r2aComma[lang], { expanded: `${expandedN}/100`, n: expandedN, first: String(expandedN)[0] }));
      const digitsStr = String(expandedN).padStart(2, "0");
      const swapped = Number(`0.${digitsStr[1]}${digitsStr[0]}`);
      if (Math.abs(given - swapped) < 1e-9)
        return fail(fill(txt.r2aSwapped[lang], { expanded: `${expandedN}/100` }));
      return fail(fill(txt.r2aWrong[lang], { expanded: `${expandedN}/100`, n: expandedN }));
    }
    // Phase B
    const target = decimalToRat(task.b);
    if (z > 0 && ratEq(rat(z, d), target)) {
      const g = gcd(z, d);
      if (g > 1) return fail(fill(txt.r2bNotReduced[lang], { frac: `${z}/${d}`, g }));
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r2bOk[lang], { dec: task.b, frac: `${z}/${d}` }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    const fracDigits = task.b.split(",")[1]?.length ?? 0;
    if (d < 10 ** fracDigits)
      return fail(fill(txt.r2bNenner[lang], { d, dec: task.b }));
    const asFrac = `${task.b.replace(",", "").replace(/^0+/, "") || "0"}/${10 ** fracDigits}`;
    fail(fill(txt.r2bWrong[lang], { frac: `${z}/${d}`, dec: task.b, asFrac }));
  };

  return (
    <div>
      {phase === 0 ? (
        <>
          <p>{fill(txt.r2a[lang], { frac: `${an}/${ad}` })}</p>
          <p style={{ fontWeight: 800, fontSize: "1.3rem" }}>
            {an}/{ad} = {expandedN}/{expandedD}
          </p>
          <div style={{ display: "flex", gap: 2, margin: "10px 0" }} aria-hidden>
            {Array.from({ length: Math.min(expandedD, 100) }, (_, i) => (
              <div key={i} style={{
                flex: 1, minWidth: 0, height: 40, borderRadius: 3,
                background: i < expandedN * (Math.min(expandedD, 100) / expandedD) ? "#0e7c66" : "#e9e2cf",
                border: "1px solid #22304a",
              }} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
              <b>{txt.factor[lang]}</b>
              <Stepper label={txt.factor[lang]} display={String(k)}
                onDec={() => { setK(Math.max(1, k - 1)); setMsg(null); }}
                onInc={() => { setK(Math.min(30, k + 1)); setMsg(null); }}
                decDisabled={k <= 1} incDisabled={k >= 30} />
            </span>
            <label style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
              <b>{txt.decimal[lang]}:</b>
              <input className="answer-input" style={{ width: 130 }} inputMode="decimal"
                value={decIn} onChange={(e) => setDecIn(e.target.value)}
                placeholder="0,…" aria-label={txt.decimal[lang]} />
            </label>
          </div>
        </>
      ) : (
        <>
          <p>{fill(txt.r2b[lang], { dec: task.b })}</p>
          <p style={{ fontWeight: 800, fontSize: "1.3rem" }} aria-live="polite">
            {task.b} = {z}/{d}
          </p>
          <div style={{ display: "flex", gap: 14, flexWrap: "wrap", alignItems: "center" }}>
            <span style={{ display: "inline-flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <b>{txt.zaehler[lang]}</b>
              <Stepper label={txt.zaehler[lang]} display={String(z)}
                onDec={() => { setZ(Math.max(0, z - 1)); setMsg(null); }}
                onInc={() => { setZ(Math.min(1000, z + 1)); setMsg(null); }}
                decDisabled={z <= 0 || done} incDisabled={done} />
              <button type="button" className="btn ghost small-btn" disabled={done}
                onClick={() => { setZ(Math.min(1000, z + 10)); setMsg(null); }}>+10</button>
              <button type="button" className="btn ghost small-btn" disabled={z < 10 || done}
                onClick={() => { setZ(z - 10); setMsg(null); }}>−10</button>
            </span>
            <span style={{ display: "inline-flex", gap: 10, alignItems: "center" }}>
              <b>{txt.nenner[lang]}</b>
              <Stepper label={txt.nenner[lang]} display={String(d)}
                onDec={() => { setDIdx(Math.max(0, dIdx - 1)); setMsg(null); }}
                onInc={() => { setDIdx(Math.min(2, dIdx + 1)); setMsg(null); }}
                decDisabled={dIdx <= 0 || done} incDisabled={dIdx >= 2 || done} />
            </span>
          </div>
        </>
      )}
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 3: Periode erkennen ----------------
const R3_PERIODIC: [number, number][] = [[1, 6], [5, 6], [1, 3], [4, 11], [2, 9], [7, 12]];
const R3_TERMINATING: [number, number][] = [[3, 8], [7, 20], [5, 8], [9, 40]];

interface DivStep { rem: number; digit: number; newRem: number }
function divisionSteps(n: number, d: number): { whole: number; steps: DivStep[]; periodStart: number | null } {
  const whole = Math.floor(n / d);
  let rem = n % d;
  const steps: DivStep[] = [];
  const seen: number[] = [];
  let periodStart: number | null = null;
  while (rem !== 0 && steps.length < 8) {
    seen.push(rem);
    const digit = Math.floor((rem * 10) / d);
    const newRem = rem * 10 - digit * d;
    steps.push({ rem, digit, newRem });
    if (newRem !== 0 && seen.includes(newRem)) {
      periodStart = seen.indexOf(newRem);
      break;
    }
    rem = newRem;
  }
  return { whole, steps, periodStart };
}

function DivisionTask({ lang, frac, periodic, onDone }: {
  lang: Lang; frac: [number, number]; periodic: boolean; onDone: (mistakes: number) => void;
}) {
  const [n, d] = frac;
  const { whole, steps, periodStart } = useMemo(() => divisionSteps(n, d), [n, d]);
  const [shown, setShown] = useState(0);
  const [marked, setMarked] = useState<number[]>([]);
  const [choice, setChoice] = useState<"term" | "per" | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const shownDigits = steps.slice(0, shown).map((s) => s.digit);
  const decSoFar = `${whole},${shownDigits.join("") || "…"}`;

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (shown < steps.length) return fail(txt.r3TooEarly[lang]);
    if (periodic) {
      const want = steps.map((_, i) => i).filter((i) => periodStart !== null && i >= periodStart);
      const extra = marked.filter((i) => !want.includes(i));
      if (extra.length > 0)
        return fail(fill(txt.r3Vorperiode[lang], {
          digit: steps[extra[0]].digit, rest: steps[periodStart ?? 0].rem,
        }));
      if (want.some((i) => !marked.includes(i)))
        return fail(fill(txt.r3Missed[lang], { rest: steps[periodStart ?? 0].rem }));
      const period = want.map((i) => steps[i].digit).join("");
      const vor = steps.slice(0, periodStart ?? 0).map((s) => s.digit).join("");
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r3aOk[lang], {
        frac: `${n}/${d}`, dec: `${whole},${vor}(${period})…`, period,
      }) });
      setTimeout(() => onDone(mistakes), 1100);
      return;
    }
    if (choice === null) return fail(txt.r3bNoChoice[lang]);
    if (choice === "per") return fail(txt.r3bWrongChoice[lang]);
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r3bOk[lang], {
      frac: `${n}/${d}`, dec: `${whole},${steps.map((s) => s.digit).join("")}`,
    }) });
    setTimeout(() => onDone(mistakes), 1100);
  };

  return (
    <div>
      <p>{fill(periodic ? txt.r3a[lang] : txt.r3b[lang], { frac: `${n} : ${d}` })}</p>
      <div style={{ display: "grid", gap: 6, margin: "12px 0" }} aria-live="polite">
        {steps.slice(0, shown).map((s, i) => {
          const repeats = periodic && i === steps.length - 1 && shown === steps.length;
          return (
            <div key={i} style={{
              padding: "10px 14px", borderRadius: 12, fontWeight: 700, minHeight: 44,
              background: repeats ? "#fdeecb" : "#f7f1e1",
              border: `2px solid ${repeats ? "#e8a13a" : "#d8cdb2"}`,
            }}>
              {txt.rest[lang]} {s.rem} → {s.rem * 10} : {d} = <b>{s.digit}</b>, {txt.rest[lang]} {s.newRem}
              {repeats ? ` ↺ ${txt.rest[lang]} ${s.newRem}` : ""}
              {!periodic && s.newRem === 0 ? " ✓" : ""}
            </div>
          );
        })}
      </div>
      <p style={{ fontWeight: 800, fontSize: "1.25rem" }} aria-live="polite">
        {txt.soFar[lang]}: {n}/{d} = {decSoFar}
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "10px 0" }}>
        <button type="button" className="btn ghost small-btn" disabled={shown >= steps.length || done}
          onClick={() => { setShown(shown + 1); setMsg(null); }}>
          {txt.nextStep[lang]} ({shown}/{steps.length})
        </button>
        {periodic && shown > 0 && (
          <span style={{ display: "inline-flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <b>{txt.markPeriod[lang]}</b>
            {shownDigits.map((digit, i) => (
              <button key={i} type="button" aria-pressed={marked.includes(i)}
                aria-label={`${digit}`}
                onClick={() => {
                  setMarked(marked.includes(i) ? marked.filter((j) => j !== i) : [...marked, i]);
                  setMsg(null);
                }}
                style={{
                  width: 48, height: 52, borderRadius: 12, fontSize: "1.4rem", fontWeight: 800,
                  border: "3px solid #22304a", cursor: "pointer",
                  background: marked.includes(i) ? "#e8a13a" : "#fff", color: "#22304a",
                }}>
                {digit}
              </button>
            ))}
          </span>
        )}
        {!periodic && (
          <span style={{ display: "inline-flex", gap: 8, flexWrap: "wrap" }}>
            <button type="button" className={`btn small-btn ${choice === "term" ? "primary" : "ghost"}`}
              aria-pressed={choice === "term"} onClick={() => { setChoice("term"); setMsg(null); }}>
              {txt.terminating[lang]}
            </button>
            <button type="button" className={`btn small-btn ${choice === "per" ? "primary" : "ghost"}`}
              aria-pressed={choice === "per"} onClick={() => { setChoice("per"); setMsg(null); }}>
              {txt.periodic[lang]}
            </button>
          </span>
        )}
      </div>
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

function Round3({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const task = useMemo(() => ({
    per: R3_PERIODIC[ri(0, R3_PERIODIC.length - 1)],
    term: R3_TERMINATING[ri(0, R3_TERMINATING.length - 1)],
  }), []);
  const [phase, setPhase] = useState(0);
  const [mistakesA, setMistakesA] = useState(0);
  if (phase === 0)
    return <DivisionTask lang={lang} frac={task.per} periodic
      onDone={(m) => { setMistakesA(m); setPhase(1); }} />;
  return <DivisionTask lang={lang} frac={task.term} periodic={false}
    onDone={(m) => onDone(mistakesA + m)} />;
}

export default function Lab612({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1);
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const completedRef = useRef(false);

  const restart = () => { setGameKey((k) => k + 1); setRound(1); setTotalMistakes(0); };
  const advance = (mistakes: number, next: number) => {
    setTotalMistakes((t) => t + mistakes);
    if (next === 4 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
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
            <Link className="btn primary" href="/uebungen?block=6.1.2">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
