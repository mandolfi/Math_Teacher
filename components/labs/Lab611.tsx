"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gcd } from "@/lib/math";
import { formatRat, rat, ratCmp, ratEq, type Rational } from "@/lib/rational";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  zaehler: { de: "Zähler", it: "Numeratore (Zähler)", en: "Numerator (Zähler)" } as L,
  nenner: { de: "Nenner", it: "Denominatore (Nenner)", en: "Denominator (Nenner)" } as L,
  // Runde 1
  r1: {
    de: "Bruch-Werkstatt: Baue den Anteil {target} selbst! Stelle den Nenner ein und tippe die Teile an, die gefärbt sein sollen. Ziel: Der gefärbte Anteil ist genau {target} (auch erweitert zählt).",
    it: "Officina delle frazioni: costruisci tu la parte {target}! Imposta il denominatore e tocca le parti da colorare. Obiettivo: la parte colorata è esattamente {target} (vale anche ampliata).",
    en: "Fraction workshop: build the share {target} yourself! Set the denominator and tap the parts to colour. Goal: the coloured share is exactly {target} (an expanded version counts too).",
  } as L,
  bar: { de: "Balken", it: "Barra", en: "Bar" } as L,
  circle: { de: "Kreis", it: "Cerchio", en: "Circle" } as L,
  coloured: { de: "Gefärbt: {c} von {d} Teilen = {frac}", it: "Colorate: {c} parti su {d} = {frac}", en: "Coloured: {c} of {d} parts = {frac}" } as L,
  r1None: {
    de: "Noch nichts gefärbt. Der Nenner sagt, in wie viele gleich große Teile das Ganze geteilt ist — tippe dann Teile an.",
    it: "Non hai ancora colorato nulla. Il denominatore dice in quante parti uguali è diviso l'intero — poi tocca le parti.",
    en: "Nothing coloured yet. The denominator says into how many equal parts the whole is split — then tap parts.",
  } as L,
  r1BadNenner: {
    de: "Mit Nenner {d} kannst du {target} nicht exakt bauen: Der Nenner muss ein Vielfaches von {td} sein (Erweitern), sonst trifft keine Teilgrenze den Anteil genau.",
    it: "Con denominatore {d} non puoi costruire esattamente {target}: il denominatore deve essere un multiplo di {td} (ampliare), altrimenti nessun confine cade esattamente sulla parte.",
    en: "With denominator {d} you cannot build {target} exactly: the denominator must be a multiple of {td} (expanding), otherwise no part boundary hits the share exactly.",
  } as L,
  r1TooLittle: {
    de: "Zu wenig gefärbt: {frac} ist kleiner als {target}. Färbe mehr Teile — der Zähler zählt die gefärbten Teile.",
    it: "Troppo poco colorato: {frac} è minore di {target}. Colora più parti — il numeratore conta le parti colorate.",
    en: "Too little coloured: {frac} is smaller than {target}. Colour more parts — the numerator counts the coloured parts.",
  } as L,
  r1TooMuch: {
    de: "Zu viel gefärbt: {frac} ist größer als {target}. Nimm gefärbte Teile wieder weg (nochmal antippen).",
    it: "Troppo colorato: {frac} è maggiore di {target}. Togli alcune parti colorate (toccale di nuovo).",
    en: "Too much coloured: {frac} is larger than {target}. Un-colour some parts (tap them again).",
  } as L,
  r1Ok: {
    de: "Genau gebaut: {frac} = {target}. Weiter zum Erweitern und Kürzen!",
    it: "Costruito esattamente: {frac} = {target}. Avanti con ampliare e ridurre!",
    en: "Built exactly: {frac} = {target}. On to expanding and reducing!",
  } as L,
  // Runde 2
  r2a: {
    de: "Erweitern: Mache aus {base} einen gleich großen Bruch mit Nenner {targetD}. Stelle die Erweiterungszahl ein und beobachte, wie sich der Balken feiner unterteilt. Ziel: Nenner genau {targetD}, Anteil unverändert.",
    it: "Ampliare (Erweitern): trasforma {base} in una frazione uguale con denominatore {targetD}. Imposta il fattore di ampliamento e guarda la barra suddividersi più finemente. Obiettivo: denominatore esattamente {targetD}, parte invariata.",
    en: "Expanding (Erweitern): turn {base} into an equal fraction with denominator {targetD}. Set the expansion factor and watch the bar subdivide more finely. Goal: denominator exactly {targetD}, share unchanged.",
  } as L,
  r2b: {
    de: "Kürzen: Mache {base} so klein wie möglich, ohne den Anteil zu ändern. Stelle die Kürzungszahl ein. Ziel: vollständig gekürzt — Zähler und Nenner haben keinen gemeinsamen Teiler mehr.",
    it: "Ridurre (Kürzen): rendi {base} il più piccola possibile senza cambiare la parte. Imposta il fattore di riduzione. Obiettivo: ridotta completamente — numeratore e denominatore non hanno più divisori comuni.",
    en: "Reducing (Kürzen): make {base} as small as possible without changing the share. Set the reduction factor. Goal: fully reduced — numerator and denominator share no common divisor.",
  } as L,
  factor: { de: "Erweiterungszahl", it: "Fattore di ampliamento", en: "Expansion factor" } as L,
  divisor: { de: "Kürzungszahl", it: "Fattore di riduzione", en: "Reduction factor" } as L,
  r2aSmall: {
    de: "Nenner {d} ist noch kleiner als {targetD}: Die Erweiterungszahl ist zu klein. {bd} · ? = {targetD}?",
    it: "Il denominatore {d} è ancora minore di {targetD}: il fattore è troppo piccolo. {bd} · ? = {targetD}?",
    en: "Denominator {d} is still smaller than {targetD}: the factor is too small. {bd} · ? = {targetD}?",
  } as L,
  r2aBig: {
    de: "Nenner {d} ist schon größer als {targetD}: Die Erweiterungszahl ist zu groß. {bd} · ? = {targetD}?",
    it: "Il denominatore {d} è già maggiore di {targetD}: il fattore è troppo grande. {bd} · ? = {targetD}?",
    en: "Denominator {d} is already bigger than {targetD}: the factor is too big. {bd} · ? = {targetD}?",
  } as L,
  r2aOk: {
    de: "Erweitert: {base} = {result} — feiner unterteilt, gleicher Anteil. Jetzt umgekehrt: Kürzen!",
    it: "Ampliata: {base} = {result} — suddivisione più fine, stessa parte. Ora al contrario: ridurre!",
    en: "Expanded: {base} = {result} — finer parts, same share. Now the other way: reducing!",
  } as L,
  r2bNotDivisor: {
    de: "{k} teilt nicht beide Zahlen: Zähler und Nenner müssen sich beide glatt durch die Kürzungszahl teilen lassen, sonst entstehen keine ganzen Teile.",
    it: "{k} non divide entrambi i numeri: numeratore e denominatore devono dividersi entrambi esattamente per il fattore, altrimenti non ottieni parti intere.",
    en: "{k} does not divide both numbers: numerator and denominator must both divide exactly by the reduction factor, otherwise you do not get whole parts.",
  } as L,
  r2bNotFull: {
    de: "{result} ist gleich groß, aber noch nicht vollständig gekürzt: Zähler und Nenner lassen sich noch durch {g} teilen. Nimm eine größere Kürzungszahl.",
    it: "{result} ha lo stesso valore, ma non è ancora ridotta completamente: numeratore e denominatore si dividono ancora per {g}. Usa un fattore più grande.",
    en: "{result} has the same value, but is not fully reduced yet: numerator and denominator still divide by {g}. Use a bigger reduction factor.",
  } as L,
  r2bOk: {
    de: "Vollständig gekürzt: {base} = {result}. Weiter zum Ordnen!",
    it: "Ridotta completamente: {base} = {result}. Avanti con l'ordinamento!",
    en: "Fully reduced: {base} = {result}. On to ordering!",
  } as L,
  notWhole: { de: "keine ganzen Teile!", it: "parti non intere!", en: "not whole parts!" } as L,
  // Runde 3
  r3: {
    de: "Ordne die vier Brüche der Größe nach: Tippe sie vom kleinsten zum größten an. Ziel: alle vier in der richtigen Reihenfolge auf dem Zahlenstrahl.",
    it: "Ordina le quattro frazioni per grandezza: toccale dalla più piccola alla più grande. Obiettivo: tutte e quattro nell'ordine giusto sulla retta numerica.",
    en: "Order the four fractions by size: tap them from smallest to largest. Goal: all four in the correct order on the number line.",
  } as L,
  undo: { de: "Letzten zurück", it: "Annulla ultimo", en: "Undo last" } as L,
  reset: { de: "Von vorne", it: "Ricomincia", en: "Start over" } as L,
  chosen: { de: "Deine Reihenfolge", it: "Il tuo ordine", en: "Your order" } as L,
  r3Incomplete: {
    de: "Es fehlen noch {n} Brüche — tippe alle vier der Reihe nach an.",
    it: "Mancano ancora {n} frazioni — toccale tutte e quattro in ordine.",
    en: "{n} fractions are still missing — tap all four in order.",
  } as L,
  r3Wrong: {
    de: "{a} ist größer als {b}, steht aber davor. Erweitere beide auf Nenner {lcm}: {a} = {ae} und {b} = {be} — dann siehst du es an den Zählern.",
    it: "{a} è maggiore di {b}, ma sta prima. Amplia entrambe a denominatore {lcm}: {a} = {ae} e {b} = {be} — poi lo vedi dai numeratori.",
    en: "{a} is larger than {b} but stands before it. Expand both to denominator {lcm}: {a} = {ae} and {b} = {be} — then the numerators show it.",
  } as L,
  r3Ok: {
    de: "Richtig geordnet: {order}. Auf dem Zahlenstrahl liegt jeder Bruch an seinem Platz.",
    it: "Ordinate correttamente: {order}. Sulla retta numerica ogni frazione è al suo posto.",
    en: "Ordered correctly: {order}. On the number line every fraction sits in its place.",
  } as L,
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst einen Anteil als Bruch bauen, Brüche erweitern und vollständig kürzen und sie der Größe nach ordnen — das ist Block 6.1.1.",
    it: "Sai costruire una parte come frazione, ampliare e ridurre completamente le frazioni e ordinarle per grandezza — è il blocco 6.1.1.",
    en: "You can build a share as a fraction, expand and fully reduce fractions and order them by size — that is block 6.1.1.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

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

/** Balken mit d Teilen, c davon gefärbt (erste c). */
function Bar({ d, c, height = 48 }: { d: number; c: number; height?: number }) {
  return (
    <div style={{ display: "flex", gap: 2, margin: "10px 0" }} aria-hidden>
      {Array.from({ length: d }, (_, i) => (
        <div key={i} style={{
          flex: 1, minWidth: 0, height, borderRadius: 6,
          background: i < c ? "#0e7c66" : "#e9e2cf",
          border: "2px solid #22304a",
        }} />
      ))}
    </div>
  );
}

// ---------------- Runde 1: Anteil bauen ----------------
const R1_TARGETS: [number, number][] = [[3, 4], [2, 3], [5, 6], [4, 5], [3, 5], [5, 7], [2, 5], [4, 7]];

function Round1({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const target = useMemo(() => {
    const [n, d] = R1_TARGETS[ri(0, R1_TARGETS.length - 1)];
    return rat(n, d);
  }, []);
  const [nenner, setNenner] = useState(2);
  const [coloured, setColoured] = useState<boolean[]>([false, false]);
  const [view, setView] = useState<"bar" | "circle">("bar");
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const count = coloured.filter(Boolean).length;
  const built = rat(count, nenner);

  const changeNenner = (d: number) => {
    const nd = Math.min(14, Math.max(2, d));
    setNenner(nd);
    setColoured(Array.from({ length: nd }, () => false));
    setMsg(null);
  };
  const toggle = (i: number) => {
    if (done) return;
    setColoured((prev) => prev.map((v, j) => (j === i ? !v : v)));
    setMsg(null);
  };
  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (ratEq(built, target)) {
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r1Ok[lang], { frac: `${count}/${nenner}`, target: formatRat(target) }) });
      setTimeout(() => onDone(mistakes), 1100);
    } else if (count === 0) fail(txt.r1None[lang]);
    else if (nenner % target.d !== 0)
      fail(fill(txt.r1BadNenner[lang], { d: nenner, target: formatRat(target), td: target.d }));
    else if (ratCmp(built, target) < 0)
      fail(fill(txt.r1TooLittle[lang], { frac: `${count}/${nenner}`, target: formatRat(target) }));
    else
      fail(fill(txt.r1TooMuch[lang], { frac: `${count}/${nenner}`, target: formatRat(target) }));
  };

  const wedge = (i: number) => {
    const a0 = (i / nenner) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / nenner) * 2 * Math.PI - Math.PI / 2;
    const R = 105, cx = 120, cy = 120;
    const p = (a: number) => `${cx + R * Math.cos(a)},${cy + R * Math.sin(a)}`;
    return `M ${cx},${cy} L ${p(a0)} A ${R},${R} 0 0 1 ${p(a1)} Z`;
  };

  return (
    <div>
      <p>{fill(txt.r1[lang], { target: formatRat(target) })}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "12px 0" }}>
        <b>{txt.nenner[lang]}</b>
        <Stepper label={txt.nenner[lang]} display={String(nenner)}
          onDec={() => changeNenner(nenner - 1)} onInc={() => changeNenner(nenner + 1)}
          decDisabled={nenner <= 2 || done} incDisabled={nenner >= 14 || done} />
        <button type="button" className={`btn small-btn ${view === "bar" ? "primary" : "ghost"}`}
          onClick={() => setView("bar")}>{txt.bar[lang]}</button>
        <button type="button" className={`btn small-btn ${view === "circle" ? "primary" : "ghost"}`}
          onClick={() => setView("circle")}>{txt.circle[lang]}</button>
      </div>

      {view === "bar" ? (
        <div style={{ display: "flex", gap: 3, margin: "12px 0" }} role="group" aria-label={formatRat(target)}>
          {coloured.map((on, i) => (
            <button key={i} type="button" onClick={() => toggle(i)} aria-pressed={on}
              aria-label={`${i + 1}/${nenner}`}
              style={{
                flex: 1, minWidth: 0, minHeight: 64, borderRadius: 8, padding: 0,
                background: on ? "#0e7c66" : "#e9e2cf", border: "2.5px solid #22304a", cursor: "pointer",
              }} />
          ))}
        </div>
      ) : (
        <svg viewBox="0 0 240 240" className="numberline" style={{ maxWidth: 300, margin: "0 auto" }}
          role="group" aria-label={formatRat(target)}>
          {coloured.map((on, i) => (
            <path key={i} d={wedge(i)} onClick={() => toggle(i)}
              fill={on ? "#0e7c66" : "#e9e2cf"} stroke="#22304a" strokeWidth={2.5}
              style={{ cursor: "pointer" }} />
          ))}
        </svg>
      )}
      <p aria-live="polite" style={{ fontWeight: 700, fontSize: "1.15rem" }}>
        {fill(txt.coloured[lang], { c: count, d: nenner, frac: `${count}/${nenner}` })}
        {count > 0 && built.d !== nenner ? ` = ${formatRat(built)}` : ""}
      </p>
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 2: Erweitern / Kürzen ----------------
const R2_EXPAND: { base: [number, number]; targetD: number }[] = [
  { base: [2, 3], targetD: 12 }, { base: [3, 4], targetD: 20 },
  { base: [2, 5], targetD: 20 }, { base: [3, 5], targetD: 15 }, { base: [5, 6], targetD: 18 },
];
const R2_REDUCE: [number, number][] = [[12, 18], [16, 24], [15, 20], [18, 27], [14, 21], [20, 30]];

function Round2({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const task = useMemo(() => ({
    expand: R2_EXPAND[ri(0, R2_EXPAND.length - 1)],
    reduce: R2_REDUCE[ri(0, R2_REDUCE.length - 1)],
  }), []);
  const [phase, setPhase] = useState(0); // 0 erweitern, 1 kürzen
  const [k, setK] = useState(1);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const base: Rational = phase === 0
    ? rat(task.expand.base[0], task.expand.base[1])
    : { n: task.reduce[0], d: task.reduce[1] }; // bewusst ungekürzt anzeigen
  const resN = phase === 0 ? base.n * k : base.n / k;
  const resD = phase === 0 ? base.d * k : base.d / k;
  const whole = Number.isInteger(resN) && Number.isInteger(resD);

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (phase === 0) {
      const targetD = task.expand.targetD;
      if (resD === targetD) {
        setMsg({ ok: true, text: fill(txt.r2aOk[lang], { base: formatRat(base), result: `${resN}/${resD}` }) });
        setPhase(1);
        setK(1);
      } else if (resD < targetD)
        fail(fill(txt.r2aSmall[lang], { d: resD, targetD, bd: base.d }));
      else
        fail(fill(txt.r2aBig[lang], { d: resD, targetD, bd: base.d }));
      return;
    }
    if (!whole) return fail(fill(txt.r2bNotDivisor[lang], { k }));
    const g = gcd(resN, resD);
    if (g > 1) return fail(fill(txt.r2bNotFull[lang], { result: `${resN}/${resD}`, g }));
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2bOk[lang], { base: `${base.n}/${base.d}`, result: `${resN}/${resD}` }) });
    setTimeout(() => onDone(mistakes), 1100);
  };

  return (
    <div>
      <p>{phase === 0
        ? fill(txt.r2a[lang], { base: formatRat(base), targetD: task.expand.targetD })
        : fill(txt.r2b[lang], { base: `${base.n}/${base.d}` })}</p>
      <p style={{ fontWeight: 800, fontSize: "1.3rem", margin: "8px 0 0" }}>
        {base.n}/{base.d} {phase === 0 ? `· ${k}/${k}` : `: ${k}`} ={" "}
        {whole ? `${resN}/${resD}` : <span style={{ color: "#c2433f" }}>{txt.notWhole[lang]}</span>}
      </p>
      <Bar d={base.d} c={base.n} height={40} />
      {whole && resD <= 30 && <Bar d={resD} c={resN} height={40} />}
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", margin: "12px 0" }}>
        <b>{phase === 0 ? txt.factor[lang] : txt.divisor[lang]}</b>
        <Stepper label={phase === 0 ? txt.factor[lang] : txt.divisor[lang]} display={String(k)}
          onDec={() => { setK(Math.max(1, k - 1)); setMsg(null); }}
          onInc={() => { setK(Math.min(9, k + 1)); setMsg(null); }}
          decDisabled={k <= 1 || done} incDisabled={k >= 9 || done} />
      </div>
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

// ---------------- Runde 3: Ordnen ----------------
const R3_SETS: [number, number][][] = [
  [[1, 2], [2, 3], [3, 5], [3, 4]],
  [[1, 3], [3, 8], [2, 5], [1, 2]],
  [[5, 6], [3, 4], [7, 10], [2, 3]],
  [[1, 4], [2, 7], [1, 3], [3, 8]],
  [[4, 5], [7, 9], [3, 4], [5, 6]],
];

function Round3({ lang, onDone }: { lang: Lang; onDone: (m: number) => void }) {
  const cards = useMemo(() => {
    const set = R3_SETS[ri(0, R3_SETS.length - 1)].map(([n, d]) => rat(n, d));
    for (let i = set.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [set[i], set[j]] = [set[j], set[i]];
    }
    return set;
  }, []);
  const [order, setOrder] = useState<number[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<Msg>(null);
  const [done, setDone] = useState(false);

  const check = () => {
    if (done) return;
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (order.length < 4) return fail(fill(txt.r3Incomplete[lang], { n: 4 - order.length }));
    const seq = order.map((i) => cards[i]);
    for (let i = 0; i < 3; i++) {
      if (ratCmp(seq[i], seq[i + 1]) > 0) {
        const a = seq[i], b = seq[i + 1];
        const lcm = (a.d * b.d) / gcd(a.d, b.d);
        return fail(fill(txt.r3Wrong[lang], {
          a: formatRat(a), b: formatRat(b), lcm,
          ae: `${a.n * (lcm / a.d)}/${lcm}`, be: `${b.n * (lcm / b.d)}/${lcm}`,
        }));
      }
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r3Ok[lang], { order: seq.map(formatRat).join(" < ") }) });
    setTimeout(() => onDone(mistakes), 1100);
  };

  const x = (r: Rational) => 40 + (r.n / r.d) * 480;
  return (
    <div>
      <p>{txt.r3[lang]}</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "14px 0" }}>
        {cards.map((c, i) => {
          const placed = order.indexOf(i);
          return (
            <button key={i} type="button" disabled={placed >= 0 || done}
              onClick={() => { setOrder([...order, i]); setMsg(null); }}
              aria-label={formatRat(c)}
              style={{
                minWidth: 72, minHeight: 64, borderRadius: 16, fontSize: "1.5rem", fontWeight: 800,
                border: "3px solid #22304a", cursor: placed >= 0 ? "default" : "pointer",
                background: placed >= 0 ? "#e7f3ee" : "#fdeecb", color: "#22304a",
                opacity: placed >= 0 ? 0.65 : 1,
              }}>
              {formatRat(c)}{placed >= 0 ? <span style={{ fontSize: "0.95rem" }}> ·{placed + 1}.</span> : null}
            </button>
          );
        })}
      </div>
      <p aria-live="polite" style={{ fontWeight: 700 }}>
        {txt.chosen[lang]}: {order.length ? order.map((i) => formatRat(cards[i])).join(" < ") : "—"}
      </p>
      <svg viewBox="0 0 560 110" className="numberline" role="img" aria-label="0 … 1">
        <line x1={40} y1={70} x2={520} y2={70} stroke="#22304a" strokeWidth={3.5} />
        {[0, 0.25, 0.5, 0.75, 1].map((v) => (
          <g key={v}>
            <line x1={40 + v * 480} y1={60} x2={40 + v * 480} y2={80} stroke="#22304a" strokeWidth={2.5} />
            <text x={40 + v * 480} y={102} textAnchor="middle" fontSize={16} fontWeight={700} fill="#22304a">
              {v === 0 ? "0" : v === 1 ? "1" : v === 0.5 ? "1/2" : v === 0.25 ? "1/4" : "3/4"}
            </text>
          </g>
        ))}
        {order.map((ci, pos) => (
          <g key={ci}>
            <circle cx={x(cards[ci])} cy={70} r={13} fill="#0e7c66" stroke="#22304a" strokeWidth={2.5} />
            <text x={x(cards[ci])} y={76} textAnchor="middle" fontSize={15} fontWeight={800} fill="#fff">{pos + 1}</text>
            <text x={x(cards[ci])} y={34} textAnchor="middle" fontSize={17} fontWeight={800} fill="#22304a">
              {formatRat(cards[ci])}
            </text>
          </g>
        ))}
      </svg>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button type="button" className="btn ghost small-btn" disabled={order.length === 0 || done}
          onClick={() => { setOrder(order.slice(0, -1)); setMsg(null); }}>{txt.undo[lang]}</button>
        <button type="button" className="btn ghost small-btn" disabled={order.length === 0 || done}
          onClick={() => { setOrder([]); setMsg(null); }}>{txt.reset[lang]}</button>
      </div>
      <CheckRow lang={lang} msg={msg} mistakes={mistakes} onCheck={check} done={done} />
    </div>
  );
}

export default function Lab611({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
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
            <Link className="btn primary" href="/uebungen?block=6.1.1">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
