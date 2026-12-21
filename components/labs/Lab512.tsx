"use client";
// Labor 5.1.2 „Das Bankkonto": Kontostand vorhersagen, dann bewegt sich
// die Anzeige. Runde 1 einzelne Buchungen, Runde 2 eine ganze Woche,
// Runde 3 Doppelminus und Klammern (Schulden erlassen).
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDE, parseGermanNumber } from "@/lib/math";
import { ui, type L, type Lang } from "@/lib/i18n";
import Visual from "@/components/Visual";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  r1: {
    de: "Einzelne Buchungen: Sage den neuen Kontostand voraus, bevor sich die Anzeige bewegt.",
    it: "Movimenti singoli: prevedi il nuovo saldo prima che la visualizzazione si muova.",
    en: "Single bookings: predict the new balance before the display moves.",
  } as L,
  r2: {
    de: "Eine ganze Woche auf deinem Konto: Schließe jeden Tag mit dem richtigen Kontostand ab — auch im Minus.",
    it: "Un'intera settimana sul tuo conto: chiudi ogni giorno con il saldo giusto — anche in rosso.",
    en: "A whole week on your account: close every day with the correct balance — even in the red.",
  } as L,
  r3: {
    de: "Jetzt mit Doppelminus und Klammern: Schulden werden erlassen. Vorsicht, hier entscheidet das Vorzeichen!",
    it: "Ora con doppio meno e parentesi: i debiti vengono cancellati. Attenzione, qui decide il segno!",
    en: "Now with double minus and brackets: debts are cancelled. Careful, here the sign decides!",
  } as L,
  booking: { de: "Buchung", it: "Movimento", en: "Booking" } as L,
  day: { de: "Tag", it: "Giorno", en: "Day" } as L,
  balanceNow: { de: "Kontostand jetzt", it: "Saldo attuale", en: "Balance now" } as L,
  predict: {
    de: "Neuer Kontostand? Tippe deine Vorhersage ein.",
    it: "Nuovo saldo? Scrivi la tua previsione.",
    en: "New balance? Type your prediction.",
  } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  next: { de: "Weiter", it: "Avanti", en: "Next" } as L,
  nextRound: { de: "Nächste Runde", it: "Prossimo round", en: "Next round" } as L,
  finish: { de: "Konto schließen", it: "Chiudi il conto", en: "Close the account" } as L,
  correct: {
    de: "Genau! Schau zu, wie sich der Kontostand bewegt:",
    it: "Esatto! Guarda come si muove il saldo:",
    en: "Exactly! Watch the balance move:",
  } as L,
  empty: {
    de: "Tippe zuerst eine Zahl ein — mit Minus davor, wenn du Schulden erwartest.",
    it: "Prima scrivi un numero — con il meno davanti se prevedi debiti.",
    en: "Type a number first — with a minus in front if you expect debts.",
  } as L,
  errDoubleMinus: {
    de: "Stopp, das ist der Doppelminus-Fehler: Schulden erlassen heißt −(−{amt}). Die Schulden verschwinden, der Kontostand steigt um {amt} € — er sinkt nicht. Versuch es noch einmal!",
    it: "Fermo, è l'errore del doppio meno: debito cancellato significa −(−{amt}). I debiti spariscono, il saldo sale di {amt} € — non scende. Riprova!",
    en: "Stop, that's the double-minus mistake: a cancelled debt means −(−{amt}). The debts disappear, the balance rises by {amt} € — it doesn't fall. Try again!",
  } as L,
  errBracket: {
    de: "Ein Vorzeichen ist in der Klammer verloren gegangen: Das Minus vor der Klammer dreht jedes Zeichen darin um. Rechne die Klammer erst aus, dann ziehe sie ab. Versuch es noch einmal!",
    it: "Un segno si è perso nella parentesi: il meno davanti ribalta ogni segno dentro. Prima calcola la parentesi, poi sottraila. Riprova!",
    en: "A sign got lost in the bracket: the minus in front flips every sign inside. Work out the bracket first, then subtract it. Try again!",
  } as L,
  errDirectionDown: {
    de: "Die Richtung stimmt nicht: Diese Buchung macht den Kontostand kleiner, nicht größer. Schulden kommen dazu oder Geld geht raus — es geht nach links. Versuch es noch einmal!",
    it: "La direzione è sbagliata: questo movimento rende il saldo più piccolo, non più grande. Arrivano debiti o escono soldi — si va a sinistra. Riprova!",
    en: "The direction is wrong: this booking makes the balance smaller, not bigger. Debts arrive or money leaves — you move left. Try again!",
  } as L,
  errDirectionUp: {
    de: "Die Richtung stimmt nicht: Diese Buchung macht den Kontostand größer, nicht kleiner. Geld kommt rein oder Schulden verschwinden — es geht nach rechts. Versuch es noch einmal!",
    it: "La direzione è sbagliata: questo movimento rende il saldo più grande, non più piccolo. Entrano soldi o spariscono debiti — si va a destra. Riprova!",
    en: "The direction is wrong: this booking makes the balance bigger, not smaller. Money comes in or debts disappear — you move right. Try again!",
  } as L,
  errNegativeOk: {
    de: "Fast — aber der Kontostand darf negativ sein! Unter null heißt Schulden, und genau das passiert hier. Schreib das Minus davor und versuch es noch einmal.",
    it: "Quasi — ma il saldo può essere negativo! Sotto zero significa Schulden (debiti), ed è proprio quello che succede qui. Metti il meno davanti e riprova.",
    en: "Close — but the balance is allowed to be negative! Below zero means Schulden (debts), and that is exactly what happens here. Put the minus in front and try again.",
  } as L,
  errForgot: {
    de: "Das ist noch der alte Kontostand — die Buchung fehlt! Rechne sie dazu, mit ihrem Vorzeichen.",
    it: "Questo è ancora il vecchio saldo — manca il movimento! Aggiungilo, con il suo segno.",
    en: "That is still the old balance — the booking is missing! Add it, with its sign.",
  } as L,
  errGeneric: {
    de: "Noch nicht. Starte beim alten Kontostand und gehe Schritt für Schritt: Guthaben plus, Schulden minus. In welche Richtung geht es, und wie weit?",
    it: "Non ancora. Parti dal vecchio saldo e vai passo dopo passo: Guthaben più, Schulden meno. In che direzione si va, e di quanto?",
    en: "Not yet. Start from the old balance and go step by step: Guthaben plus, Schulden minus. Which direction, and how far?",
  } as L,
  hintTerm: {
    de: "Tipp als Term: {expr} = ?",
    it: "Suggerimento come termine: {expr} = ?",
    en: "Hint as a term: {expr} = ?",
  } as L,
  won: { de: "Challenge geschafft! +60 XP", it: "Challenge superata! +60 XP", en: "Challenge cleared! +60 XP" } as L,
  wonSub: {
    de: "Du kannst ein Konto führen, auch im Minus — und du weißt, warum erlassene Schulden den Kontostand größer machen: Minus minus wird plus.",
    it: "Sai gestire un conto, anche in rosso — e sai perché un debito cancellato fa crescere il saldo: meno meno fa più.",
    en: "You can run an account, even in the red — and you know why cancelled debts make the balance grow: minus minus makes plus.",
  } as L,
  retry: { de: "Nochmal spielen (neue Buchungen)", it: "Gioca ancora (movimenti nuovi)", en: "Play again (new bookings)" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  finalBalance: { de: "Dein Kontostand am Ende", it: "Il tuo saldo alla fine", en: "Your final balance" } as L,
};

const fmt = (n: number) => (n < 0 ? `−${formatDE(-n)}` : formatDE(n));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const shuffle = <T,>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);

interface Task {
  start: number;
  delta: number; // Veränderung des Kontostands
  desc: L;
  expr: string; // Term, der die Buchung beschreibt (für Tipp/Anzeige)
  doubleMinus?: boolean;
  /** typische falsche Antworten mit eigener Erklärung */
  wrongHints?: { value: number; text: L; amt?: number }[];
}

function makeRound1(): Task[] {
  const tasks: Task[] = [];
  // Abbuchung über die Null hinweg: Guthaben -> Schulden
  {
    const start = ri(30, 80), amt = start + ri(10, 40);
    tasks.push({
      start, delta: -amt, expr: `${start} + (−${amt})`,
      desc: {
        de: `${amt} € werden für ein neues Fahrrad abgebucht.`,
        it: `Vengono addebitati ${amt} € per una bici nuova.`,
        en: `${amt} € are taken out for a new bike.`,
      },
    });
  }
  // Einzahlung aus den Schulden heraus
  {
    const debt = ri(20, 60), amt = debt + ri(10, 50);
    tasks.push({
      start: -debt, delta: amt, expr: `−${debt} + ${amt}`,
      desc: {
        de: `Du zahlst ${amt} € Taschengeld ein.`,
        it: `Versi ${amt} € di paghetta.`,
        en: `You pay in ${amt} € of pocket money.`,
      },
    });
  }
  // Schulden werden größer
  {
    const debt = ri(10, 40), amt = ri(15, 45);
    tasks.push({
      start: -debt, delta: -amt, expr: `−${debt} + (−${amt})`,
      desc: {
        de: `Die Handy-Rechnung kommt: ${amt} € werden abgebucht.`,
        it: `Arriva la bolletta del telefono: vengono addebitati ${amt} €.`,
        en: `The phone bill arrives: ${amt} € are taken out.`,
      },
    });
  }
  // Einzahlung auf ein Guthaben
  {
    const start = ri(20, 70), amt = ri(15, 60);
    tasks.push({
      start, delta: amt, expr: `${start} + ${amt}`,
      desc: {
        de: `Oma überweist dir ${amt} € zum Geburtstag.`,
        it: `La nonna ti manda ${amt} € per il compleanno.`,
        en: `Grandma sends you ${amt} € for your birthday.`,
      },
    });
  }
  return shuffle(tasks);
}

const WEEKDAYS: L[] = [
  { de: "Montag", it: "Lunedì", en: "Monday" },
  { de: "Dienstag", it: "Martedì", en: "Tuesday" },
  { de: "Mittwoch", it: "Mercoledì", en: "Wednesday" },
  { de: "Donnerstag", it: "Giovedì", en: "Thursday" },
  { de: "Freitag", it: "Venerdì", en: "Friday" },
  { de: "Samstag", it: "Sabato", en: "Saturday" },
];

function makeRound2(): Task[] {
  const start0 = ri(10, 50);
  // Montag: großer Einkauf, Konto geht ins Minus. Danach gemischt.
  const moves: { delta: number; desc: (amt: number) => L }[] = [
    {
      delta: -(start0 + ri(15, 45)),
      desc: (amt) => ({
        de: `Großer Einkauf mit Freunden: ${amt} € werden abgebucht.`,
        it: `Grande spesa con gli amici: vengono addebitati ${amt} €.`,
        en: `Big shopping trip with friends: ${amt} € are taken out.`,
      }),
    },
    {
      delta: ri(20, 50),
      desc: (amt) => ({
        de: `Taschengeld! Du zahlst ${amt} € ein.`,
        it: `Paghetta! Versi ${amt} €.`,
        en: `Pocket money! You pay in ${amt} €.`,
      }),
    },
    {
      delta: -ri(10, 35),
      desc: (amt) => ({
        de: `Kino und Popcorn: ${amt} € werden abgebucht.`,
        it: `Cinema e popcorn: vengono addebitati ${amt} €.`,
        en: `Cinema and popcorn: ${amt} € are taken out.`,
      }),
    },
    {
      delta: ri(15, 40),
      desc: (amt) => ({
        de: `Du verkaufst ein altes Spiel und zahlst ${amt} € ein.`,
        it: `Vendi un vecchio gioco e versi ${amt} €.`,
        en: `You sell an old game and pay in ${amt} €.`,
      }),
    },
    {
      delta: -ri(10, 30),
      desc: (amt) => ({
        de: `Ein Buch und ein Heft: ${amt} € werden abgebucht.`,
        it: `Un libro e un quaderno: vengono addebitati ${amt} €.`,
        en: `A book and a notebook: ${amt} € are taken out.`,
      }),
    },
    {
      delta: ri(20, 60),
      desc: (amt) => ({
        de: `Zum Wochenende überweist dir dein Onkel ${amt} €.`,
        it: `Per il fine settimana tuo zio ti manda ${amt} €.`,
        en: `For the weekend your uncle sends you ${amt} €.`,
      }),
    },
  ];
  const tasks: Task[] = [];
  let balance = start0;
  moves.forEach((m, i) => {
    const amt = Math.abs(m.delta);
    const day = WEEKDAYS[i];
    tasks.push({
      start: balance,
      delta: m.delta,
      expr: `${fmt(balance)} ${m.delta >= 0 ? "+" : "+ (−"}${amt}${m.delta >= 0 ? "" : ")"}`,
      desc: {
        de: `${day.de}: ${m.desc(amt).de}`,
        it: `${day.it}: ${m.desc(amt).it}`,
        en: `${day.en}: ${m.desc(amt).en}`,
      },
    });
    balance += m.delta;
  });
  return tasks;
}

function makeRound3(): Task[] {
  const tasks: Task[] = [];
  // Schulden erlassen: s − (−d)
  {
    const start = -ri(10, 60), d = ri(15, 50);
    tasks.push({
      start, delta: d, doubleMinus: true, expr: `${fmt(start)} − (−${d})`,
      desc: {
        de: `Die Bank erlässt dir Schulden von ${d} €. Als Term: ${fmt(start)} − (−${d})`,
        it: `La banca ti cancella un debito di ${d} €. Come termine: ${fmt(start)} − (−${d})`,
        en: `The bank cancels a debt of ${d} € for you. As a term: ${fmt(start)} − (−${d})`,
      },
      wrongHints: [{ value: start - d, text: txt.errDoubleMinus }],
    });
  }
  // Term a − (−b) − c
  {
    const a = ri(20, 70), b = ri(10, 40), c = ri(10, 60);
    tasks.push({
      start: a, delta: b - c, doubleMinus: true, expr: `${a} − (−${b}) − ${c}`,
      desc: {
        de: `Zwei Buchungen auf einmal: Schulden von ${b} € werden erlassen, dann werden ${c} € abgebucht. Als Term: ${a} − (−${b}) − ${c}`,
        it: `Due movimenti insieme: un debito di ${b} € viene cancellato, poi vengono addebitati ${c} €. Come termine: ${a} − (−${b}) − ${c}`,
        en: `Two bookings at once: a debt of ${b} € is cancelled, then ${c} € are taken out. As a term: ${a} − (−${b}) − ${c}`,
      },
      wrongHints: [{ value: a - b - c, text: txt.errDoubleMinus, amt: b }],
    });
  }
  // Klammer a − (b − c): Vorzeichen in der Klammer
  {
    const a = ri(40, 90), b = ri(20, 60), c = ri(5, b - 5);
    tasks.push({
      start: a, delta: -(b - c), expr: `${a} − (${b} − ${c})`,
      desc: {
        de: `Du schuldest einem Freund ${b} €, er schenkt dir davon ${c} €. Abgebucht wird der Rest. Als Term: ${a} − (${b} − ${c})`,
        it: `Devi ${b} € a un amico, lui te ne regala ${c} €. Viene addebitato il resto. Come termine: ${a} − (${b} − ${c})`,
        en: `You owe a friend ${b} €, he gives you ${c} € of it as a gift. The rest is taken out. As a term: ${a} − (${b} − ${c})`,
      },
      wrongHints: [{ value: a - b - c, text: txt.errBracket }],
    });
  }
  // Term a + (−b) − (−c): beide Regeln in einem Term
  {
    const a = ri(10, 60), b = ri(15, 70), c = ri(10, 45);
    tasks.push({
      start: a, delta: -b + c, doubleMinus: true, expr: `${a} + (−${b}) − (−${c})`,
      desc: {
        de: `Abbuchung von ${b} € — und gleichzeitig werden dir ${c} € Schulden erlassen. Als Term: ${a} + (−${b}) − (−${c})`,
        it: `Addebito di ${b} € — e allo stesso tempo ti viene cancellato un debito di ${c} €. Come termine: ${a} + (−${b}) − (−${c})`,
        en: `A charge of ${b} € — and at the same time a debt of ${c} € is cancelled for you. As a term: ${a} + (−${b}) − (−${c})`,
      },
      wrongHints: [
        { value: a - b - c, text: txt.errDoubleMinus, amt: c },
        { value: a + b + c, text: txt.errDirectionDown },
      ],
    });
  }
  return tasks;
}

export default function Lab512({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1); // 1..3, 4 = gewonnen (Titel/Ziel: Shell)
  const [gameKey, setGameKey] = useState(0);
  const [taskIdx, setTaskIdx] = useState(0);
  const [input, setInput] = useState("");
  const [revealed, setRevealed] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [taskMistakes, setTaskMistakes] = useState(0);
  const completedRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const rounds = useMemo(() => {
    void gameKey;
    return [makeRound1(), makeRound2(), makeRound3()];
  }, [gameKey]);

  const tasks = rounds[Math.min(round, 3) - 1];
  const task = tasks[taskIdx];
  const answer = task.start + task.delta;
  const bound = Math.max(60, Math.ceil(Math.max(Math.abs(task.start), Math.abs(answer)) / 30) * 30);

  const restart = () => {
    completedRef.current = false;
    setGameKey((k) => k + 1);
    setRound(1); setTaskIdx(0); setInput(""); setRevealed(false);
    setMsg(null); setMistakes(0); setTaskMistakes(0);
  };

  const explainError = (given: number): string => {
    const amt = String(Math.abs(task.delta));
    const specific = task.wrongHints?.find((w) => w.value === given);
    if (specific) return specific.text[lang].replace("{amt}", String(specific.amt ?? amt));
    if (given === task.start - task.delta) {
      // Vorzeichen der Buchung umgedreht
      if (task.doubleMinus) return txt.errDoubleMinus[lang].replace("{amt}", amt);
      return task.delta < 0 ? txt.errDirectionDown[lang] : txt.errDirectionUp[lang];
    }
    if (answer < 0 && given === -answer) return txt.errNegativeOk[lang];
    if (given === task.start) return txt.errForgot[lang];
    return txt.errGeneric[lang];
  };

  const submit = () => {
    if (revealed) return;
    const given = parseGermanNumber(input.replace("−", "-"));
    if (Number.isNaN(given)) {
      setMsg({ ok: false, text: txt.empty[lang] });
      return;
    }
    if (given === answer) {
      setRevealed(true);
      setMsg({ ok: true, text: `${txt.correct[lang]} ${task.expr} = ${fmt(answer)} €` });
    } else {
      setMistakes((m) => m + 1);
      setTaskMistakes((m) => m + 1);
      setMsg({ ok: false, text: explainError(given) });
      setInput("");
      inputRef.current?.focus();
    }
  };

  const next = () => {
    setInput(""); setRevealed(false); setMsg(null); setTaskMistakes(0);
    if (taskIdx + 1 < tasks.length) {
      setTaskIdx(taskIdx + 1);
    } else if (round < 3) {
      setRound(round + 1); setTaskIdx(0);
    } else {
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
      setRound(4);
    }
  };

  const pressKey = (key: string) => {
    if (revealed) return;
    if (key === "⌫") setInput((s) => s.slice(0, -1));
    else if (key === "−") setInput((s) => (s.startsWith("-") || s.startsWith("−") ? s.slice(1) : `-${s}`));
    else setInput((s) => s + key);
    inputRef.current?.focus();
  };

  if (round === 4) {
    const finalBalance = rounds[2][rounds[2].length - 1];
    return (
      <>
        <div className="progress-dots" aria-hidden>
          {[1, 2, 3].map((r) => <span key={r} className="on" />)}
        </div>
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">
            {txt.finalBalance[lang]}: {fmt(finalBalance.start + finalBalance.delta)} € ·{" "}
            {txt.mistakes[lang].replace("{n}", String(mistakes))}
          </p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=5.1.2">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      </>
    );
  }

  const isLastTask = taskIdx + 1 >= tasks.length;
  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>
      <div className="lab-stage">
        <h2 style={{ marginTop: 0 }}>{txt.round[lang]} {round}/3</h2>
        <p>{round === 1 ? txt.r1[lang] : round === 2 ? txt.r2[lang] : txt.r3[lang]}</p>
        <p className="small">
          {round === 2 ? txt.day[lang] : txt.booking[lang]} {taskIdx + 1}/{tasks.length} ·{" "}
          {txt.mistakes[lang].replace("{n}", String(mistakes))}
        </p>

        <p className="exercise-q">{task.desc[lang]}</p>
        <p className="small">{txt.balanceNow[lang]}: <strong>{fmt(task.start)} €</strong></p>

        <Visual
          visual={
            revealed
              ? { kind: "account", balance: answer, change: task.delta, min: -bound, max: bound }
              : { kind: "account", balance: task.start, min: -bound, max: bound }
          }
        />

        {!revealed && (
          <>
            <p>{txt.predict[lang]}</p>
            <div className="answer-row">
              <input
                ref={inputRef}
                className="answer-input"
                inputMode="decimal"
                autoComplete="off"
                aria-label={txt.predict[lang]}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
                placeholder="−15"
              />
              <span className="slider-val">€</span>
              <button className="btn primary" onClick={submit}>{txt.check[lang]}</button>
            </div>
            <div className="math-keys" aria-label="− , ⌫">
              <button type="button" onClick={() => pressKey("−")} aria-label="Minus">−</button>
              <button type="button" onClick={() => pressKey(",")} aria-label="Komma">,</button>
              <button type="button" onClick={() => pressKey("⌫")} aria-label="Löschen">⌫</button>
            </div>
          </>
        )}

        {msg && (
          <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>
        )}
        {!revealed && taskMistakes >= 2 && (
          <p className="small">{txt.hintTerm[lang].replace("{expr}", task.expr)}</p>
        )}

        {revealed && (
          <div className="cta-row">
            <button className="btn primary" onClick={next}>
              {isLastTask ? (round < 3 ? txt.nextRound[lang] : txt.finish[lang]) : txt.next[lang]} →
            </button>
          </div>
        )}
      </div>
    </>
  );
}
