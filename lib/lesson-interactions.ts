// Fase 4, filone 1 — overlay interattivo delle lezioni.
// Dati NUOVI separati dai file blocco: per ogni lezione una missione concreta
// (riscrive l'hook), una previsione prima dell'animazione, una manipolazione
// con numeri veri controllati dallo studente, un checkpoint e la mini-sfida
// finale collegata al laboratorio del blocco. Testi originali DE/IT/EN,
// termini tedeschi della scuola, virgola decimale in DE/IT.
//
// XP: scelta sicura — gli XP di sessione (5 per tappa, max 20) sono solo
// mostrati in lezione e dichiarati come parte dei +20 XP di completamento
// esistenti (lessonsDone). Nessun campo nuovo in progress, nessuna statistica
// errori inquinata: recordExercise NON viene usato per i checkpoint.
import type { L, Lang } from "./i18n.ts";
import { t } from "./types.ts";
import { interactionsK6A } from "./lesson-interactions-k6a.ts";
import { interactionsK6B } from "./lesson-interactions-k6b.ts";

/** Opzione puramente numerica/simbolica: identica nelle 3 lingue. */
const o = (s: string): L => t(s, s, s);

export interface Choice {
  question: L;
  options: L[];
  answer: number;
  /** Suggerimento mostrato dopo una risposta sbagliata (non rivela la soluzione). */
  hint: L;
  /** Perché la risposta giusta è giusta: mostrato dopo la risposta corretta. */
  feedback: L;
}

export type ManipKind =
  | "scale" // risultato = v · factor + offset
  | "sum" // a + b
  | "product" // a · b (piastrelle/griglia)
  | "line" // valore su retta numerica
  | "angle" // angolo in gradi
  | "round" // v arrotondato a place
  | "abs" // |v − offset| (Betrag / Abstand)
  | "digitsum" // Quersumme di v
  | "power" // base ^ v
  | "coord" // punto (x|y), obiettivo (target|target2)
  | "fraction" // a/b (Zähler/Nenner), risultato decimale esatto a/b
  | "percent" // a % di b
  | "quotient"; // a : b

export interface ManipControl {
  label: L;
  min: number;
  max: number;
  step: number;
  initial: number;
  unit?: string;
  decimals?: number;
  /** Controllo bloccato: mostra il valore ma non si può cambiare. */
  locked?: boolean;
}

export interface Manip {
  kind: ManipKind;
  title: L;
  instruction: L;
  controls: ManipControl[];
  factor?: number;
  offset?: number;
  place?: number;
  base?: number;
  /** Obiettivo sul risultato (per coord: coordinata x). */
  target: number;
  /** Solo coord: coordinata y obiettivo. */
  target2?: number;
  /** Se presente, obiettivo = risultato multiplo di questo numero (e valore cambiato). */
  multipleOf?: number;
  resultLabel: L;
  resultUnit?: string;
  resultDecimals?: number;
  targetLabel: L;
  success: L;
  hint: L;
}

export interface LessonInteraction {
  mission: L;
  predict: Choice;
  manip: Manip;
  checkpoint: Choice;
  /** Obiettivo concreto della mini-sfida nel laboratorio del blocco. */
  tryIt: L;
}

/** XP di sessione per tappa: somma = 20, inclusi nei +20 XP di completamento. */
export const SESSION_XP = { predict: 5, manip: 5, checkpoint: 5, miniCheck: 5 } as const;
export const SESSION_XP_MAX =
  SESSION_XP.predict + SESSION_XP.manip + SESSION_XP.checkpoint + SESSION_XP.miniCheck;

/** Valutazione pura della manipolazione: risultato reale + obiettivo raggiunto. */
export function evaluateManip(
  manip: Manip,
  values: number[],
): { result: number; reached: boolean } {
  const [a = 0, b = 0] = values;
  let result: number;
  switch (manip.kind) {
    case "scale": result = a * (manip.factor ?? 1) + (manip.offset ?? 0); break;
    case "sum": result = a + b; break;
    case "product": result = a * b; break;
    case "line":
    case "angle": result = a; break;
    case "round": {
      const place = manip.place ?? 100;
      result = Math.round(a / place) * place;
      break;
    }
    case "abs": result = Math.abs(a - (manip.offset ?? 0)); break;
    case "digitsum":
      result = String(Math.abs(Math.round(a))).split("").reduce((s, d) => s + Number(d), 0);
      break;
    case "power": result = (manip.base ?? 2) ** a; break;
    case "coord": result = a; break;
    case "fraction": result = b === 0 ? NaN : a / b; break;
    case "percent": result = (a / 100) * b; break;
    case "quotient": result = b === 0 ? NaN : a / b; break;
  }
  let reached: boolean;
  if (manip.kind === "coord") {
    reached = a === manip.target && b === (manip.target2 ?? 0);
  } else if (manip.multipleOf) {
    reached = result % manip.multipleOf === 0 && a !== manip.controls[0].initial;
  } else {
    reached = Number.isFinite(result) && Math.abs(result - manip.target) < 1e-9;
  }
  return { result, reached };
}

/** Formattazione numeri: DE/IT virgola decimale e punto migliaia, EN inverso. */
export function formatNum(v: number, lang: Lang, decimals = 0): string {
  // Formattazione manuale: Intl de-DE non raggruppa 1234 -> "1234",
  // a scuola si scrive 1.234. DE/IT: punto migliaia, virgola decimale.
  const sign = v < 0 ? "−" : "";
  const [int, frac] = Math.abs(v).toFixed(decimals).split(".");
  const thousands = lang === "en" ? "," : ".";
  const grouped = int.replace(/\B(?=(\d{3})+(?!\d))/g, thousands);
  return sign + grouped + (frac ? (lang === "en" ? "." : ",") + frac : "");
}

/** Testi UI locali del filone lezioni (lib/i18n.ts non viene toccato). */
export const lessonUi = {
  mission: t("Deine Mission", "La tua missione", "Your mission"),
  predict: t("Erst vorhersagen!", "Prima prevedi!", "Predict first!"),
  predictSub: t(
    "Wähle deine Antwort. Danach zeigt dir die Animation, warum es stimmt — oder nicht.",
    "Scegli la tua risposta. Poi l'animazione ti mostra perché è giusta — o no.",
    "Pick your answer. Then the animation shows you why it is right — or not.",
  ),
  tryItYourself: t("Jetzt du: schieben und ausprobieren", "Ora tu: muovi e prova", "Your turn: slide and try"),
  checkpoint: t("Checkpoint", "Checkpoint", "Checkpoint"),
  checkpointSub: t(
    "Ein schneller Test zwischendurch — tippe eine Antwort an.",
    "Un test rapido a metà strada: tocca una risposta.",
    "A quick test halfway — tap an answer.",
  ),
  tryIt: t("Prova tu: die Mini-Challenge im Labor", "Prova tu: la mini-sfida nel laboratorio", "Try it: the mini-challenge in the lab"),
  toLab: t("Zum Labor", "Vai al laboratorio", "Go to the lab"),
  goal: t("Ziel", "Obiettivo", "Goal"),
  reached: t("Ziel erreicht!", "Obiettivo raggiunto!", "Goal reached!"),
  showHint: t("Tipp anzeigen", "Mostra suggerimento", "Show a hint"),
  readNext: t("Weiter lesen", "Continua a leggere", "Keep reading"),
  showAll: t("Alles anzeigen", "Mostra tutto", "Show all"),
  step: t("Schritt", "Passo", "Step"),
  of: t("von", "di", "of"),
  sessionXp: t("Session-XP", "XP di sessione", "Session XP"),
  sessionXpNote: t(
    "Diese XP zeigen, wie viel von den 20 XP für die fertige Lektion du schon freigeschaltet hast. Sie sind darin enthalten und werden nicht doppelt gezählt.",
    "Questi XP mostrano quanto dei 20 XP per la lezione completata hai già sbloccato. Sono inclusi in quei 20 e non vengono contati due volte.",
    "These XP show how much of the 20 XP for finishing the lesson you have already unlocked. They are included in those 20 and are not counted twice.",
  ),
  progressLabel: t("Fortschritt in dieser Lektion", "Avanzamento in questa lezione", "Progress in this lesson"),
  steps: {
    predict: t("Vorhersage", "Previsione", "Prediction"),
    explain: t("Die Idee", "L'idea", "The idea"),
    watch: t("Animation", "Animazione", "Animation"),
    manip: t("Ausprobieren", "Prova tu", "Try it"),
    checkpoint: t("Checkpoint", "Checkpoint", "Checkpoint"),
    miniCheck: t("Mini-Check", "Mini-check", "Mini-check"),
  },
  angleKind: {
    spitz: t("spitzer Winkel", "angolo acuto", "acute angle"),
    recht: t("rechter Winkel", "angolo retto", "right angle"),
    stumpf: t("stumpfer Winkel", "angolo ottuso", "obtuse angle"),
    gestreckt: t("gestreckter Winkel", "angolo piatto", "straight angle"),
  },
};

export const lessonInteractions: Record<string, LessonInteraction> = {
  // ---------- 5.1.1 ----------
  "grosse-zahlen": {
    mission: t(
      "Du bist Stadionsprecherin oder Stadionsprecher: 1.500.000 Fans warten auf die Zahl auf der Anzeigetafel. Deine Mission: Lies große Zahlen sicher und erkläre, warum die 5 darin so viel mehr wert ist als eine 5 allein.",
      "Sei lo speaker dello stadio: 1.500.000 tifosi aspettano il numero sul tabellone. La tua missione: leggere i numeri grandi senza paura e spiegare perché quel 5 vale molto più di un 5 da solo.",
      "You are the stadium announcer: 1,500,000 fans are waiting for the number on the scoreboard. Your mission: read big numbers confidently and explain why that 5 is worth far more than a 5 on its own.",
    ),
    predict: {
      question: t(
        "In der Zahl 407.208: An welcher Stelle steht die 4?",
        "Nel numero 407.208: in che posizione sta il 4?",
        "In the number 407,208: which place is the 4 in?",
      ),
      options: [
        t("Tausenderstelle", "Posizione delle migliaia (Tausender)", "Thousands place (Tausender)"),
        t("Hunderttausenderstelle", "Posizione delle centinaia di migliaia (Hunderttausender)", "Hundred-thousands place (Hunderttausender)"),
        t("Millionenstelle", "Posizione dei milioni (Millionen)", "Millions place (Millionen)"),
        t("Hunderterstelle", "Posizione delle centinaia (Hunderter)", "Hundreds place (Hunderter)"),
      ],
      answer: 1,
      hint: t(
        "Zähle die Dreiergruppen von rechts: 407 | 208. Die 4 steht ganz links in der ersten Gruppe.",
        "Conta i gruppi di tre da destra: 407 | 208. Il 4 è il primo a sinistra nel primo gruppo.",
        "Count the groups of three from the right: 407 | 208. The 4 is the leftmost digit of the first group.",
      ),
      feedback: t(
        "Genau: 407.208 = 407 Tausend und 208. Die 4 ist 4 Hunderttausender, also 400.000 wert. Die Animation zeigt dir die Stellen der Reihe nach.",
        "Esatto: 407.208 = 407 migliaia e 208. Il 4 vale 4 centinaia di migliaia, cioè 400.000. L'animazione ti mostra le posizioni una dopo l'altra.",
        "Exactly: 407,208 = 407 thousand and 208. The 4 is 4 hundred-thousands, worth 400,000. The animation shows you the places one by one.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Die Ziffer macht den Wert", "La cifra fa il valore", "The digit makes the value"),
      instruction: t(
        "Schiebe die Ziffer auf der Hunderttausenderstelle. Erreiche genau den Wert 500.000.",
        "Muovi la cifra nella posizione delle centinaia di migliaia. Raggiungi esattamente il valore 500.000.",
        "Slide the digit in the hundred-thousands place. Reach exactly the value 500,000.",
      ),
      controls: [{ label: t("Ziffer (Hunderttausender)", "Cifra (Hunderttausender)", "Digit (Hunderttausender)"), min: 1, max: 9, step: 1, initial: 3 }],
      factor: 100000,
      target: 500000,
      resultLabel: t("Wert der Ziffer", "Valore della cifra", "Value of the digit"),
      targetLabel: t("500.000", "500.000", "500,000"),
      success: t(
        "Stark: Die Ziffer 5 an dieser Stelle ist 500.000 wert — die Stelle entscheidet, nicht die Ziffer allein.",
        "Bravo: la cifra 5 in questa posizione vale 500.000 — decide la posizione, non la cifra da sola.",
        "Great: the digit 5 in this place is worth 500,000 — the place decides, not the digit alone.",
      ),
      hint: t("500.000 = 5 · 100.000. Welche Ziffer brauchst du?", "500.000 = 5 · 100.000. Che cifra ti serve?", "500,000 = 5 · 100,000. Which digit do you need?"),
    },
    checkpoint: {
      question: t(
        "Die 7 soll an der Tausenderstelle stehen. Welche Zahl ist das?",
        "Il 7 deve stare nella posizione delle migliaia (Tausender). Che numero è?",
        "The 7 should be in the thousands place (Tausender). Which number is that?",
      ),
      options: [o("70"), o("700"), o("7.000"), o("70.000")],
      answer: 2,
      hint: t("Tausender heißt: drei Nullen hinter der Ziffer.", "Migliaia vuol dire: tre zeri dopo la cifra.", "Thousands means: three zeros after the digit."),
      feedback: t("Richtig: 7 Tausender = 7.000.", "Giusto: 7 migliaia = 7.000.", "Right: 7 thousands = 7,000."),
    },
    tryIt: t(
      "Im Labor „Die lebendige Zahlengerade“ setzt du 6 Zahlen an ihren Platz — auch große und negative. Ziel: alle 3 Runden schaffen.",
      "Nel laboratorio «La retta numerica viva» metti 6 numeri al loro posto, anche grandi e negativi. Obiettivo: superare tutti e 3 i round.",
      "In the lab 'The living number line' you place 6 numbers — big and negative ones too. Goal: clear all 3 rounds.",
    ),
  },

  zahlengerade: {
    mission: t(
      "Schatzkarte im Schulflur: Jeder Strich auf dem Boden ist ein Schritt wert, aber nicht jeder Strich ist beschriftet. Deine Mission: Finde jede Zahl auf der Zahlengeraden, auch die ohne Beschriftung.",
      "Mappa del tesoro nel corridoio della scuola: ogni tacca sul pavimento vale un passo, ma non tutte sono etichettate. La tua missione: trovare ogni numero sulla Zahlengerade, anche quelli senza etichetta.",
      "Treasure map in the school corridor: every tick on the floor is worth one step, but not every tick is labelled. Your mission: find every number on the Zahlengerade, even the unlabelled ones.",
    ),
    predict: {
      question: t(
        "Zahlengerade von 0 bis 100, jeder Strich ist 10 wert. Ein Punkt liegt 4 Striche rechts von der 30. Welche Zahl ist es?",
        "Retta da 0 a 100, ogni tacca vale 10. Un punto sta 4 tacche a destra del 30. Che numero è?",
        "Number line from 0 to 100, each tick is worth 10. A point is 4 ticks to the right of 30. Which number is it?",
      ),
      options: [o("34"), o("40"), o("70"), o("74")],
      answer: 2,
      hint: t("4 Striche sind nicht +4, sondern 4 · 10.", "4 tacche non sono +4, ma 4 · 10.", "4 ticks are not +4, they are 4 · 10."),
      feedback: t(
        "Genau: 30 + 4 · 10 = 70. Die Skala verrät, was ein Strich wert ist — die Animation zeigt es Schritt für Schritt.",
        "Esatto: 30 + 4 · 10 = 70. La scala (Skala) dice quanto vale una tacca: l'animazione lo mostra passo dopo passo.",
        "Exactly: 30 + 4 · 10 = 70. The scale (Skala) tells you what one tick is worth — the animation shows it step by step.",
      ),
    },
    manip: {
      kind: "line",
      title: t("Finde die 35", "Trova il 35", "Find the 35"),
      instruction: t(
        "Jeder Strich ist 5 wert. Schiebe den Punkt genau auf die 35.",
        "Ogni tacca vale 5. Sposta il punto esattamente sul 35.",
        "Each tick is worth 5. Move the point exactly onto 35.",
      ),
      controls: [{ label: t("Punkt auf der Zahlengeraden", "Punto sulla retta", "Point on the number line"), min: 0, max: 50, step: 5, initial: 10 }],
      target: 35,
      resultLabel: t("Deine Zahl", "Il tuo numero", "Your number"),
      targetLabel: o("35"),
      success: t("Treffer: 7 Striche · 5 = 35.", "Colpito: 7 tacche · 5 = 35.", "Spot on: 7 ticks · 5 = 35."),
      hint: t("35 : 5 = 7 Striche von der 0 aus.", "35 : 5 = 7 tacche dallo 0.", "35 : 5 = 7 ticks from 0."),
    },
    checkpoint: {
      question: t(
        "Welche Zahl liegt genau in der Mitte zwischen 40 und 60?",
        "Che numero sta esattamente in mezzo tra 40 e 60?",
        "Which number lies exactly halfway between 40 and 60?",
      ),
      options: [o("45"), o("50"), o("55"), o("100")],
      answer: 1,
      hint: t("Von 40 bis 60 sind es 20. Die Hälfte davon dazu.", "Da 40 a 60 ci sono 20. Aggiungi la metà.", "From 40 to 60 is 20. Add half of that."),
      feedback: t("Richtig: 40 + 10 = 50, gleich weit von beiden entfernt.", "Giusto: 40 + 10 = 50, alla stessa distanza da entrambi.", "Right: 40 + 10 = 50, the same distance from both."),
    },
    tryIt: t(
      "Im Labor „Die lebendige Zahlengerade“ platzierst du Zahlen auf immer neuen Skalen. Ziel: auch die Runde mit der fremden Skala knacken.",
      "Nel laboratorio «La retta numerica viva» posizioni numeri su scale sempre nuove. Obiettivo: superare anche il round con la scala sconosciuta.",
      "In the lab 'The living number line' you place numbers on ever new scales. Goal: crack the round with the unfamiliar scale too.",
    ),
  },

  runden: {
    mission: t(
      "Du schreibst für die Schülerzeitung: 8.356 Fans waren im Stadion. In die Überschrift passt nur eine kurze Zahl. Deine Mission: Runde ehrlich, sodass jeder weiß, wie genau die Zahl ist.",
      "Scrivi per il giornale della scuola: allo stadio c'erano 8.356 tifosi. Nel titolo ci sta solo un numero corto. La tua missione: arrotondare onestamente, così tutti capiscono quanto è preciso il numero.",
      "You write for the school newspaper: 8,356 fans were at the stadium. Only a short number fits in the headline. Your mission: round honestly so everyone knows how exact the number is.",
    ),
    predict: {
      question: t(
        "Runde 4.449 auf Hunderter. Was kommt heraus?",
        "Arrotonda 4.449 alle centinaia. Cosa ottieni?",
        "Round 4,449 to the nearest hundred. What do you get?",
      ),
      options: [o("4.400"), o("4.450"), o("4.500"), o("4.000")],
      answer: 0,
      hint: t("Schau auf die Zehnerziffer rechts von der Hunderterstelle: 4 oder 5?", "Guarda la cifra delle decine a destra delle centinaia: 4 o 5?", "Look at the tens digit right of the hundreds place: 4 or 5?"),
      feedback: t(
        "Genau: Die Zehnerziffer ist 4, also abrunden: 4.449 ≈ 4.400. Die Animation zeigt die Entscheidungsziffer.",
        "Esatto: la cifra delle decine è 4, quindi si arrotonda per difetto: 4.449 ≈ 4.400. L'animazione mostra la cifra decisiva.",
        "Exactly: the tens digit is 4, so round down: 4,449 ≈ 4,400. The animation shows the deciding digit.",
      ),
    },
    manip: {
      kind: "round",
      title: t("Wann kippt die Zahl?", "Quando scatta il numero?", "When does the number tip over?"),
      instruction: t(
        "Schiebe die Besucherzahl. Finde den Bereich, in dem auf Hunderter gerundet 8.400 herauskommt.",
        "Muovi il numero di spettatori. Trova la zona in cui, arrotondando alle centinaia, ottieni 8.400.",
        "Slide the visitor number. Find the range where rounding to hundreds gives 8,400.",
      ),
      controls: [{ label: t("Besucherzahl", "Numero di spettatori", "Visitor number"), min: 8300, max: 8400, step: 1, initial: 8320 }],
      place: 100,
      target: 8400,
      resultLabel: t("Gerundet auf Hunderter", "Arrotondato alle centinaia", "Rounded to hundreds"),
      targetLabel: o("8.400"),
      success: t(
        "Gefunden: Ab 8.350 kippt es auf 8.400 — die 5 an der Zehnerstelle entscheidet.",
        "Trovato: da 8.350 in su scatta a 8.400 — decide il 5 nella posizione delle decine.",
        "Found it: from 8,350 upwards it tips to 8,400 — the 5 in the tens place decides.",
      ),
      hint: t("Die Zehnerziffer muss 5 oder größer sein.", "La cifra delle decine deve essere 5 o più.", "The tens digit must be 5 or more."),
    },
    checkpoint: {
      question: t(
        "Welche Zahl wird auf Tausender gerundet zu 7.000?",
        "Quale numero, arrotondato alle migliaia, diventa 7.000?",
        "Which number rounds to 7,000 when rounded to thousands?",
      ),
      options: [o("6.499"), o("6.501"), o("7.500"), o("6.050")],
      answer: 1,
      hint: t("Die Hunderterziffer entscheidet: ab 5 geht es hoch.", "Decide la cifra delle centinaia: da 5 in su si sale.", "The hundreds digit decides: 5 or more goes up."),
      feedback: t("Richtig: 6.501 ≈ 7.000, weil die Hunderterziffer 5 ist.", "Giusto: 6.501 ≈ 7.000, perché la cifra delle centinaia è 5.", "Right: 6,501 ≈ 7,000 because the hundreds digit is 5."),
    },
    tryIt: t(
      "Im Labor „Die lebendige Zahlengerade“ hilft dir das Runden beim Schätzen der Position. Ziel: die Skalen-Runde ohne Fehlversuch.",
      "Nel laboratorio «La retta numerica viva» l'arrotondamento ti aiuta a stimare la posizione. Obiettivo: il round della scala senza errori.",
      "In the lab 'The living number line', rounding helps you estimate positions. Goal: the scale round with no misses.",
    ),
  },

  "ganze-zahlen-betrag": {
    mission: t(
      "Wetter-Duell im Winter: Wer findet den kältesten Tag? −3 °C, −9 °C, +2 °C stehen zur Wahl. Deine Mission: Verstehe, warum „größer“ unter null anders aussieht — und was der Betrag damit zu tun hat.",
      "Duello meteo d'inverno: chi trova il giorno più freddo? Ci sono −3 °C, −9 °C, +2 °C. La tua missione: capire perché sotto zero «più grande» funziona al contrario — e cosa c'entra il Betrag.",
      "Winter weather duel: who finds the coldest day? −3 °C, −9 °C, +2 °C are on offer. Your mission: understand why 'bigger' works differently below zero — and what the Betrag has to do with it.",
    ),
    predict: {
      question: t(
        "Welcher Tag ist kälter: −12 °C oder −5 °C?",
        "Quale giorno è più freddo: −12 °C o −5 °C?",
        "Which day is colder: −12 °C or −5 °C?",
      ),
      options: [o("−12 °C"), o("−5 °C"), t("Beide gleich", "Uguali", "Both the same"), t("Kann man nicht sagen", "Non si può dire", "You cannot tell")],
      answer: 0,
      hint: t("Weiter links auf dem Thermometer heißt kälter.", "Più a sinistra sul termometro vuol dire più freddo.", "Further left on the thermometer means colder."),
      feedback: t(
        "Genau: −12 liegt weiter links als −5, also ist −12 °C kälter und −12 < −5. Die Animation zeigt die ganzen Zahlen auf der Geraden.",
        "Esatto: −12 sta più a sinistra di −5, quindi −12 °C è più freddo e −12 < −5. L'animazione mostra le ganze Zahlen sulla retta.",
        "Exactly: −12 lies further left than −5, so −12 °C is colder and −12 < −5. The animation shows the ganze Zahlen on the line.",
      ),
    },
    manip: {
      kind: "abs",
      title: t("Betrag: Abstand zur Null", "Betrag: distanza dallo zero", "Betrag: distance from zero"),
      instruction: t(
        "Schiebe die Temperatur unter null, bis ihr Betrag |x| genau 9 ist.",
        "Porta la temperatura sotto zero finché il suo Betrag |x| è esattamente 9.",
        "Slide the temperature below zero until its Betrag |x| is exactly 9.",
      ),
      controls: [{ label: t("Temperatur", "Temperatura", "Temperature"), min: -12, max: 5, step: 1, initial: -3, unit: "°C" }],
      offset: 0,
      target: 9,
      resultLabel: t("Betrag |x|", "Betrag |x|", "Betrag |x|"),
      targetLabel: o("9"),
      success: t("Stark: |−9| = 9. Der Betrag misst nur den Abstand, nie das Vorzeichen.", "Bravo: |−9| = 9. Il Betrag misura solo la distanza, mai il segno.", "Great: |−9| = 9. The Betrag only measures distance, never the sign."),
      hint: t("9 Schritte links von der Null.", "9 passi a sinistra dello zero.", "9 steps left of zero."),
    },
    checkpoint: {
      question: t(
        "Was ist die Gegenzahl von −8?",
        "Qual è l'opposto (Gegenzahl) di −8?",
        "What is the opposite (Gegenzahl) of −8?",
      ),
      options: [o("−8"), o("8"), o("0"), o("−80")],
      answer: 1,
      hint: t("Gleicher Abstand zur Null, andere Seite.", "Stessa distanza dallo zero, dall'altra parte.", "Same distance from zero, other side."),
      feedback: t("Richtig: −8 und +8 sind Gegenzahlen, beide haben Betrag 8.", "Giusto: −8 e +8 sono Gegenzahlen, entrambi con Betrag 8.", "Right: −8 and +8 are Gegenzahlen, both with Betrag 8."),
    },
    tryIt: t(
      "Im Labor „Die lebendige Zahlengerade“ sortierst du auch negative Zahlen ein und vergleichst Beträge. Ziel: die Betrag-Runde fehlerfrei.",
      "Nel laboratorio «La retta numerica viva» sistemi anche i numeri negativi e confronti i Betrag. Obiettivo: il round del Betrag senza errori.",
      "In the lab 'The living number line' you also sort negative numbers and compare Beträge. Goal: the Betrag round without a mistake.",
    ),
  },

  // ---------- 5.1.2 ----------
  "512-schriftlich": {
    mission: t(
      "Klassenkasse zählen: 4.728 € für das neue Fahrrad der Schule plus 3.965 € für das E-Bike der Lehrerin. Im Kopf wackelt das. Deine Mission: Rechne schriftlich Stelle für Stelle, ohne einen Übertrag zu verlieren.",
      "Conti della cassa di classe: 4.728 € per la nuova bici della scuola più 3.965 € per l'e-bike della maestra. A mente traballa. La tua missione: calcolare in colonna posizione per posizione, senza perdere nessun riporto (Übertrag).",
      "Counting the class fund: €4,728 for the school's new bike plus €3,965 for the teacher's e-bike. In your head that wobbles. Your mission: calculate in columns, place by place, without losing a single carry (Übertrag).",
    ),
    predict: {
      question: t(
        "Bei 3.478 + 2.565 rechnest du an der Einerstelle 8 + 5 = 13. Was schreibst du hin — und was passiert mit dem Rest?",
        "In 3.478 + 2.565, nella posizione delle unità fai 8 + 5 = 13. Cosa scrivi — e che fine fa il resto?",
        "In 3,478 + 2,565 you work out 8 + 5 = 13 in the ones place. What do you write down — and what happens to the rest?",
      ),
      options: [
        t("13 hinschreiben, fertig", "Scrivo 13 e basta", "Write 13, done"),
        t("3 hinschreiben, 1 als Übertrag zur Zehnerstelle", "Scrivo 3, e 1 come Übertrag alle decine", "Write 3, carry 1 (Übertrag) to the tens"),
        t("1 hinschreiben, 3 als Übertrag", "Scrivo 1, e 3 come Übertrag", "Write 1, carry 3"),
        t("Gar nichts, neu anfangen", "Niente, ricomincio", "Nothing, start again"),
      ],
      answer: 1,
      hint: t("13 Einer sind 1 Zehner und 3 Einer.", "13 unità sono 1 decina e 3 unità.", "13 ones are 1 ten and 3 ones."),
      feedback: t(
        "Genau: Die 3 bleibt, die 1 wandert als Übertrag weiter. Die Animation zeigt die Spaltenrechnung Schritt für Schritt.",
        "Esatto: il 3 resta, l'1 viaggia come Übertrag. L'animazione mostra il calcolo in colonna passo dopo passo.",
        "Exactly: the 3 stays, the 1 travels on as the Übertrag. The animation shows the column calculation step by step.",
      ),
    },
    manip: {
      kind: "sum",
      title: t("Zwei Beträge, eine runde Summe", "Due importi, una somma tonda", "Two amounts, one round sum"),
      instruction: t(
        "Stelle die beiden Beträge so ein, dass die Summe genau 7.000 € ist.",
        "Regola i due importi in modo che la somma sia esattamente 7.000 €.",
        "Set the two amounts so the sum is exactly €7,000.",
      ),
      controls: [
        { label: t("Betrag A", "Importo A", "Amount A"), min: 1000, max: 4500, step: 500, initial: 2500, unit: "€" },
        { label: t("Betrag B", "Importo B", "Amount B"), min: 1000, max: 4500, step: 500, initial: 1500, unit: "€" },
      ],
      target: 7000,
      resultLabel: t("Summe", "Somma", "Sum"),
      resultUnit: "€",
      targetLabel: o("7.000 €"),
      success: t("Geschafft: Zwei runde Beträge, eine runde Summe — schriftlich wäre das ein Kinderspiel.", "Fatto: due importi tondi, una somma tonda — in colonna sarebbe un gioco da ragazzi.", "Done: two round amounts, one round sum — in columns that would be child's play."),
      hint: t("Was zu 7.000 fehlt, muss der andere Betrag sein.", "Ciò che manca per arrivare a 7.000 deve essere l'altro importo.", "Whatever is missing to reach 7,000 must be the other amount."),
    },
    checkpoint: {
      question: t("Was ist 5.000 − 1.999?", "Quanto fa 5.000 − 1.999?", "What is 5,000 − 1,999?"),
      options: [o("3.001"), o("3.999"), o("2.001"), o("3.101")],
      answer: 0,
      hint: t("Trick: 5.000 − 2.000 = 3.000. Du hast 1 zu viel abgezogen.", "Trucco: 5.000 − 2.000 = 3.000. Hai tolto 1 di troppo.", "Trick: 5,000 − 2,000 = 3,000. You subtracted 1 too much."),
      feedback: t("Richtig: 5.000 − 1.999 = 3.001.", "Giusto: 5.000 − 1.999 = 3.001.", "Right: 5,000 − 1,999 = 3,001."),
    },
    tryIt: t(
      "Im Labor „Das Bankkonto“ addierst und subtrahierst du echte Kontobewegungen. Ziel: den Kontostand nie aus den Augen verlieren.",
      "Nel laboratorio «Il conto in banca» sommi e sottrai veri movimenti di conto. Obiettivo: non perdere mai di vista il saldo.",
      "In the lab 'The bank account' you add and subtract real account movements. Goal: never lose track of the balance.",
    ),
  },

  "512-vorzeichen-konto": {
    mission: t(
      "Dein Konto: 30 € Guthaben, dann bucht das Spiel 45 € ab. Ist das Konto kaputt? Deine Mission: Verstehe Schulden als negative Zahlen und rechne mit Vorzeichen wie die Bank.",
      "Il tuo conto: 30 € di saldo, poi il gioco addebita 45 €. Il conto è rotto? La tua missione: capire i debiti (Schulden) come numeri negativi e calcolare con i segni come la banca.",
      "Your account: €30 in credit, then the game charges €45. Is the account broken? Your mission: understand debts (Schulden) as negative numbers and calculate with signs like the bank.",
    ),
    predict: {
      question: t(
        "Kontostand −15 €. Oma überweist dir 20 €. Wie ist der neue Stand?",
        "Saldo −15 €. La nonna ti manda 20 €. Qual è il nuovo saldo?",
        "Balance −€15. Grandma transfers you €20. What is the new balance?",
      ),
      options: [o("−35 €"), o("−5 €"), o("+5 €"), o("+35 €")],
      answer: 2,
      hint: t("Von −15 aus 20 Schritte nach rechts.", "Da −15 fai 20 passi verso destra.", "From −15, take 20 steps to the right."),
      feedback: t(
        "Genau: −15 + 20 = +5. Die Schulden sind weg, 5 € bleiben übrig. Die Animation zeigt das Konto Schritt für Schritt.",
        "Esatto: −15 + 20 = +5. I debiti sono spariti, restano 5 €. L'animazione mostra il conto passo dopo passo.",
        "Exactly: −15 + 20 = +5. The debts are gone, €5 remain. The animation shows the account step by step.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Steuere dein Konto", "Guida il tuo conto", "Steer your account"),
      instruction: t(
        "Start: 30 € Guthaben. Stelle eine Buchung ein, sodass der Kontostand genau −15 € ist.",
        "Partenza: 30 € di saldo. Imposta un movimento in modo che il saldo sia esattamente −15 €.",
        "Start: €30 in credit. Set a transaction so the balance is exactly −€15.",
      ),
      controls: [{ label: t("Buchung (+ Einzahlung, − Abbuchung)", "Movimento (+ versamento, − addebito)", "Transaction (+ deposit, − charge)"), min: -60, max: 60, step: 5, initial: 0, unit: "€" }],
      factor: 1,
      offset: 30,
      target: -15,
      resultLabel: t("Kontostand", "Saldo", "Balance"),
      resultUnit: "€",
      targetLabel: o("−15 €"),
      success: t("Genau: 30 − 45 = −15. 15 € Schulden — das Konto ist nicht kaputt, es zeigt die Wahrheit.", "Esatto: 30 − 45 = −15. 15 € di debiti: il conto non è rotto, dice la verità.", "Exactly: 30 − 45 = −15. €15 of debt — the account is not broken, it tells the truth."),
      hint: t("Von +30 bis −15 sind es 45 Schritte nach links.", "Da +30 a −15 sono 45 passi verso sinistra.", "From +30 to −15 is 45 steps to the left."),
    },
    checkpoint: {
      question: t("Was ist −7 + (−5)?", "Quanto fa −7 + (−5)?", "What is −7 + (−5)?"),
      options: [o("−2"), o("2"), o("−12"), o("12")],
      answer: 2,
      hint: t("Schulden plus Schulden: noch mehr Schulden.", "Debiti più debiti: ancora più debiti.", "Debt plus debt: even more debt."),
      feedback: t("Richtig: −7 − 5 = −12.", "Giusto: −7 − 5 = −12.", "Right: −7 − 5 = −12."),
    },
    tryIt: t(
      "Im Labor „Das Bankkonto“ führst du ein Konto durch Einzahlungen und Abbuchungen. Ziel: am Ende im Plus landen.",
      "Nel laboratorio «Il conto in banca» gestisci un conto tra versamenti e addebiti. Obiettivo: finire in positivo.",
      "In the lab 'The bank account' you run an account through deposits and charges. Goal: end up in credit.",
    ),
  },

  "512-gleichungen": {
    mission: t(
      "Zahlenschloss am Fahrrad: „Ich denke mir eine Zahl. Nehme ich 7 weg, bleibt 15.“ Deine Mission: Knacke das Schloss, indem du rückwärts rechnest — das ist eine Gleichung.",
      "Lucchetto a combinazione della bici: «Penso un numero. Se tolgo 7, resta 15.» La tua missione: aprire il lucchetto calcolando all'indietro — questa è una Gleichung (equazione).",
      "Bike combination lock: 'I am thinking of a number. If I take away 7, 15 remains.' Your mission: crack the lock by calculating backwards — that is a Gleichung (equation).",
    ),
    predict: {
      question: t(
        "x − 7 = 15. Was ist der erste Schritt rückwärts?",
        "x − 7 = 15. Qual è il primo passo all'indietro?",
        "x − 7 = 15. What is the first step backwards?",
      ),
      options: [
        t("15 − 7 rechnen", "Calcolare 15 − 7", "Calculate 15 − 7"),
        t("15 + 7 rechnen", "Calcolare 15 + 7", "Calculate 15 + 7"),
        t("15 · 7 rechnen", "Calcolare 15 · 7", "Calculate 15 · 7"),
        t("Raten, bis es passt", "Indovinare finché torna", "Guess until it fits"),
      ],
      answer: 1,
      hint: t("Minus rückwärts heißt Plus.", "Meno all'indietro vuol dire più.", "Minus backwards means plus."),
      feedback: t(
        "Genau: Die Umkehrung von „−7“ ist „+7“, also x = 15 + 7 = 22. Die Animation löst die Gleichung Schritt für Schritt.",
        "Esatto: l'inverso di «−7» è «+7», quindi x = 15 + 7 = 22. L'animazione risolve l'equazione passo dopo passo.",
        "Exactly: the inverse of '−7' is '+7', so x = 15 + 7 = 22. The animation solves the equation step by step.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Knacke das Schloss", "Apri il lucchetto", "Crack the lock"),
      instruction: t(
        "Das Schloss zeigt x + 7. Stelle x so ein, dass genau 22 herauskommt.",
        "Il lucchetto mostra x + 7. Regola x in modo che il risultato sia esattamente 22.",
        "The lock shows x + 7. Set x so the result is exactly 22.",
      ),
      controls: [{ label: o("x"), min: 0, max: 30, step: 1, initial: 5 }],
      factor: 1,
      offset: 7,
      target: 22,
      resultLabel: o("x + 7"),
      targetLabel: o("22"),
      success: t("Offen: x = 15, denn 15 + 7 = 22. Die Probe bestätigt es.", "Aperto: x = 15, perché 15 + 7 = 22. La prova (Probe) lo conferma.", "Open: x = 15, because 15 + 7 = 22. The check (Probe) confirms it."),
      hint: t("Rückwärts: 22 − 7.", "All'indietro: 22 − 7.", "Backwards: 22 − 7."),
    },
    checkpoint: {
      question: t("Löse: x − 13 = 8. Wie groß ist x?", "Risolvi: x − 13 = 8. Quanto vale x?", "Solve: x − 13 = 8. How big is x?"),
      options: [o("5"), o("21"), o("−5"), o("13")],
      answer: 1,
      hint: t("Rückwärts: 8 + 13.", "All'indietro: 8 + 13.", "Backwards: 8 + 13."),
      feedback: t("Richtig: x = 21. Probe: 21 − 13 = 8. ✓", "Giusto: x = 21. Prova: 21 − 13 = 8. ✓", "Right: x = 21. Check: 21 − 13 = 8. ✓"),
    },
    tryIt: t(
      "Im Labor „Das Bankkonto“ findest du fehlende Buchungen rückwärts. Ziel: jede Lücke im Kontoauszug schließen.",
      "Nel laboratorio «Il conto in banca» trovi i movimenti mancanti calcolando all'indietro. Obiettivo: chiudere ogni buco nell'estratto conto.",
      "In the lab 'The bank account' you find missing transactions by working backwards. Goal: close every gap in the statement.",
    ),
  },

  "512-gesetze-klammern": {
    mission: t(
      "Einkaufswagen-Challenge: 37 + 58 + 63. Wer stur von links rechnet, schwitzt. Deine Mission: Finde die cleveren Paare und nutze Rechengesetze wie ein Profi.",
      "Sfida del carrello: 37 + 58 + 63. Chi calcola in ordine da sinistra suda. La tua missione: trovare le coppie furbe e usare le leggi del calcolo (Rechengesetze) come un professionista.",
      "Shopping-cart challenge: 37 + 58 + 63. If you plod from the left, you sweat. Your mission: find the clever pairs and use the Rechengesetze (calculation laws) like a pro.",
    ),
    predict: {
      question: t(
        "48 + 37 + 52: Welche zwei Zahlen rechnest du clevererweise zuerst?",
        "48 + 37 + 52: quali due numeri calcoli per primi, da furbo?",
        "48 + 37 + 52: which two numbers do you cleverly add first?",
      ),
      options: [o("48 + 37"), o("37 + 52"), o("48 + 52"), t("Egal, immer von links", "Uguale, sempre da sinistra", "Doesn't matter, always from the left")],
      answer: 2,
      hint: t("Suche das Paar, das glatt 100 ergibt.", "Cerca la coppia che fa esattamente 100.", "Look for the pair that makes exactly 100."),
      feedback: t(
        "Genau: 48 + 52 = 100, dann + 37 = 137. Das Kommutativgesetz erlaubt das Vertauschen. Die Animation zeigt den Trick.",
        "Esatto: 48 + 52 = 100, poi + 37 = 137. Il Kommutativgesetz permette di scambiare. L'animazione mostra il trucco.",
        "Exactly: 48 + 52 = 100, then + 37 = 137. The Kommutativgesetz lets you swap. The animation shows the trick.",
      ),
    },
    manip: {
      kind: "sum",
      title: t("Baue die 100", "Costruisci il 100", "Build the 100"),
      instruction: t(
        "Die 37 steht fest. Stelle die zweite Zahl so ein, dass zusammen genau 100 herauskommt.",
        "Il 37 è fisso. Regola il secondo numero in modo che insieme facciano esattamente 100.",
        "The 37 is fixed. Set the second number so together they make exactly 100.",
      ),
      controls: [
        { label: t("Erste Zahl (fest)", "Primo numero (fisso)", "First number (fixed)"), min: 37, max: 37, step: 1, initial: 37, locked: true },
        { label: t("Zweite Zahl", "Secondo numero", "Second number"), min: 10, max: 90, step: 1, initial: 58 },
      ],
      target: 100,
      resultLabel: t("Summe", "Somma", "Sum"),
      targetLabel: o("100"),
      success: t("Perfekt: 37 + 63 = 100. Solche Paare machen jede lange Summe leicht.", "Perfetto: 37 + 63 = 100. Coppie così rendono facile ogni somma lunga.", "Perfect: 37 + 63 = 100. Pairs like this make any long sum easy."),
      hint: t("100 − 37 verrät die Partnerzahl.", "100 − 37 ti dice il numero compagno.", "100 − 37 tells you the partner number."),
    },
    checkpoint: {
      question: t("Was ist 100 − (30 − 10)?", "Quanto fa 100 − (30 − 10)?", "What is 100 − (30 − 10)?"),
      options: [o("60"), o("80"), o("100"), o("40")],
      answer: 1,
      hint: t("Klammer zuerst: 30 − 10 = 20.", "Prima la parentesi: 30 − 10 = 20.", "Bracket first: 30 − 10 = 20."),
      feedback: t("Richtig: 100 − 20 = 80. Die Klammer entscheidet die Reihenfolge.", "Giusto: 100 − 20 = 80. La parentesi decide l'ordine.", "Right: 100 − 20 = 80. The bracket decides the order."),
    },
    tryIt: t(
      "Im Labor „Das Bankkonto“ gruppierst du Buchungen clever. Ziel: den Endstand mit Kopfrechnen-Tricks vorhersagen.",
      "Nel laboratorio «Il conto in banca» raggruppi i movimenti con furbizia. Obiettivo: prevedere il saldo finale con trucchi di calcolo mentale.",
      "In the lab 'The bank account' you group transactions cleverly. Goal: predict the final balance with mental-maths tricks.",
    ),
  },

  // ---------- 5.2 ----------
  "52-koordinatensystem": {
    mission: t(
      "Schatzsuche im Park: „3 Straßen nach rechts, 2 nach oben.“ Mit zwei Zahlen findest du jeden Ort. Deine Mission: Lies Koordinaten in der richtigen Reihenfolge — sonst landest du am falschen Baum.",
      "Caccia al tesoro nel parco: «3 strade a destra, 2 in alto.» Con due numeri trovi ogni posto. La tua missione: leggere le coordinate nell'ordine giusto, altrimenti finisci all'albero sbagliato.",
      "Treasure hunt in the park: '3 streets to the right, 2 up.' Two numbers find any place. Your mission: read coordinates in the right order — otherwise you end up at the wrong tree.",
    ),
    predict: {
      question: t(
        "Punkt P(2|5). Was bedeutet die erste Zahl, die 2?",
        "Punto P(2|5). Cosa significa il primo numero, il 2?",
        "Point P(2|5). What does the first number, the 2, mean?",
      ),
      options: [
        t("2 Schritte nach oben", "2 passi in alto", "2 steps up"),
        t("2 Schritte nach rechts", "2 passi a destra", "2 steps to the right"),
        t("2 Schritte nach links", "2 passi a sinistra", "2 steps to the left"),
        t("Die Höhe des Punktes", "L'altezza del punto", "The height of the point"),
      ],
      answer: 1,
      hint: t("Erst läuft man, dann steigt man: x vor y.", "Prima si cammina, poi si sale: x prima di y.", "First you walk, then you climb: x before y."),
      feedback: t(
        "Genau: (x|y) heißt erst rechts, dann hoch. P(2|5) ist 2 rechts und 5 hoch. Die Animation trägt Punkte Schritt für Schritt ein.",
        "Esatto: (x|y) vuol dire prima a destra, poi in alto. P(2|5) è 2 a destra e 5 in alto. L'animazione inserisce i punti passo dopo passo.",
        "Exactly: (x|y) means right first, then up. P(2|5) is 2 right and 5 up. The animation plots points step by step.",
      ),
    },
    manip: {
      kind: "coord",
      title: t("Finde den Schatz (3|2)", "Trova il tesoro (3|2)", "Find the treasure (3|2)"),
      instruction: t(
        "Stelle x und y so ein, dass der Punkt genau auf (3|2) liegt.",
        "Regola x e y in modo che il punto stia esattamente su (3|2).",
        "Set x and y so the point lies exactly on (3|2).",
      ),
      controls: [
        { label: t("x (nach rechts)", "x (a destra)", "x (to the right)"), min: 0, max: 6, step: 1, initial: 0 },
        { label: t("y (nach oben)", "y (in alto)", "y (up)"), min: 0, max: 6, step: 1, initial: 0 },
      ],
      target: 3,
      target2: 2,
      resultLabel: t("Dein Punkt", "Il tuo punto", "Your point"),
      targetLabel: o("(3|2)"),
      success: t("Schatz gefunden: 3 rechts, 2 hoch — Reihenfolge sitzt.", "Tesoro trovato: 3 a destra, 2 in alto — l'ordine è giusto.", "Treasure found: 3 right, 2 up — the order is right."),
      hint: t("Erst x = 3, dann y = 2.", "Prima x = 3, poi y = 2.", "First x = 3, then y = 2."),
    },
    checkpoint: {
      question: t(
        "Punkt P(4|0): Wo liegt er?",
        "Punto P(4|0): dove si trova?",
        "Point P(4|0): where does it lie?",
      ),
      options: [
        t("Auf der x-Achse", "Sull'asse x", "On the x-axis"),
        t("Auf der y-Achse", "Sull'asse y", "On the y-axis"),
        t("Im Ursprung", "Nell'origine (Ursprung)", "At the origin (Ursprung)"),
        t("Oben rechts in der Ecke", "In alto a destra", "Top right corner"),
      ],
      answer: 0,
      hint: t("y = 0 heißt: kein Stück nach oben.", "y = 0 vuol dire: niente in alto.", "y = 0 means: not up at all."),
      feedback: t("Richtig: Mit y = 0 liegt der Punkt auf der x-Achse.", "Giusto: con y = 0 il punto sta sull'asse x.", "Right: with y = 0 the point lies on the x-axis."),
    },
    tryIt: t(
      "Im Labor „Dynamische Geometrie“ bewegst du Punkte frei im Koordinatensystem. Ziel: jede Zielposition exakt treffen.",
      "Nel laboratorio «Geometria dinamica» muovi i punti liberamente nel sistema di coordinate. Obiettivo: colpire ogni posizione esatta.",
      "In the lab 'Dynamic geometry' you move points freely in the coordinate system. Goal: hit every target position exactly.",
    ),
  },

  "52-parallel-senkrecht": {
    mission: t(
      "Regal aufhängen: Zwei Bretter müssen exakt parallel sein, sonst rollen die Murmeln weg. Deine Mission: Verstehe parallel und senkrecht — und miss den Abstand richtig, nämlich senkrecht.",
      "Appendi una mensola: due ripiani devono essere esattamente paralleli, altrimenti le biglie rotolano via. La tua missione: capire parallel e senkrecht — e misurare la distanza (Abstand) nel modo giusto, cioè perpendicolarmente.",
      "Putting up a shelf: two boards must be exactly parallel or the marbles roll away. Your mission: understand parallel and senkrecht — and measure the Abstand (distance) the right way, at right angles.",
    ),
    predict: {
      question: t(
        "Du misst den Abstand eines Punktes zu einer Geraden. Wie misst du, damit es der echte Abstand ist?",
        "Misuri la distanza di un punto da una retta. Come misuri perché sia la vera distanza?",
        "You measure the distance from a point to a line. How do you measure so it is the true distance?",
      ),
      options: [
        t("Schräg, Hauptsache kurz", "Di traverso, basta che sia corto", "Diagonally, as long as it is short"),
        t("Senkrecht zur Geraden — das ist der kürzeste Weg", "Perpendicolare alla retta: è la via più breve", "At right angles to the line — that is the shortest way"),
        t("Parallel zur Geraden", "Parallelo alla retta", "Parallel to the line"),
        t("Immer von links nach rechts", "Sempre da sinistra a destra", "Always from left to right"),
      ],
      answer: 1,
      hint: t("Der Abstand ist die kürzeste Verbindung.", "La distanza è il collegamento più breve.", "The distance is the shortest connection."),
      feedback: t(
        "Genau: Das Lot steht senkrecht auf der Geraden und ist die kürzeste Strecke. Die Animation zeigt Lot und Abstand.",
        "Esatto: il Lot (perpendicolare) sta ad angolo retto sulla retta ed è il tratto più breve. L'animazione mostra Lot e Abstand.",
        "Exactly: the Lot (perpendicular) stands at right angles to the line and is the shortest segment. The animation shows Lot and Abstand.",
      ),
    },
    manip: {
      kind: "abs",
      title: t("Abstand zur Geraden y = 3", "Distanza dalla retta y = 3", "Distance to the line y = 3"),
      instruction: t(
        "Die Gerade liegt auf Höhe y = 3. Schiebe den Punkt nach oben, bis sein Abstand genau 4 ist.",
        "La retta sta all'altezza y = 3. Sposta il punto in alto finché la sua distanza è esattamente 4.",
        "The line lies at height y = 3. Slide the point up until its distance is exactly 4.",
      ),
      controls: [{ label: t("Höhe y des Punktes", "Altezza y del punto", "Height y of the point"), min: 0, max: 10, step: 1, initial: 5 }],
      offset: 3,
      target: 4,
      resultLabel: t("Abstand", "Abstand (distanza)", "Abstand (distance)"),
      targetLabel: o("4"),
      success: t("Stark: Bei y = 7 ist der Abstand |7 − 3| = 4.", "Bravo: a y = 7 la distanza è |7 − 3| = 4.", "Great: at y = 7 the distance is |7 − 3| = 4."),
      hint: t("3 + 4 = 7.", "3 + 4 = 7.", "3 + 4 = 7."),
    },
    checkpoint: {
      question: t(
        "Zwei Geraden treffen sich nie, egal wie weit man sie verlängert. Sie sind …",
        "Due rette non si incontrano mai, per quanto le allunghi. Sono…",
        "Two lines never meet, no matter how far you extend them. They are …",
      ),
      options: [
        t("senkrecht (⊥)", "perpendicolari (senkrecht ⊥)", "perpendicular (senkrecht ⊥)"),
        t("parallel (∥)", "parallele (parallel ∥)", "parallel (∥)"),
        t("gleich lang", "lunghe uguali", "the same length"),
        t("krumm", "curve", "curved"),
      ],
      answer: 1,
      hint: t("Wie Eisenbahnschienen.", "Come i binari del treno.", "Like railway tracks."),
      feedback: t("Richtig: Parallele Geraden behalten überall denselben Abstand.", "Giusto: le rette parallele mantengono ovunque la stessa distanza.", "Right: parallel lines keep the same distance everywhere."),
    },
    tryIt: t(
      "Im Labor „Dynamische Geometrie“ prüfst du parallel und senkrecht an echten Figuren. Ziel: jede Lagebeziehung sicher erkennen.",
      "Nel laboratorio «Geometria dinamica» verifichi parallel e senkrecht su figure vere. Obiettivo: riconoscere ogni relazione con sicurezza.",
      "In the lab 'Dynamic geometry' you test parallel and senkrecht on real figures. Goal: recognise every relationship reliably.",
    ),
  },

  "52-winkel": {
    mission: t(
      "Skateboard-Rampe bauen: Zu steil ist gefährlich, zu flach langweilig. Der Plan sagt 65°. Deine Mission: Miss Winkel mit dem Geodreieck auf den Grad genau — mit der richtigen der zwei Skalen.",
      "Costruisci una rampa da skateboard: troppo ripida è pericolosa, troppo piatta è noiosa. Il progetto dice 65°. La tua missione: misurare gli angoli con il Geodreieck al grado esatto, con la scala giusta delle due.",
      "Building a skateboard ramp: too steep is dangerous, too flat is boring. The plan says 65°. Your mission: measure angles with the Geodreieck to the exact degree — using the right one of the two scales.",
    ),
    predict: {
      question: t(
        "Ein Winkel hat 140°. Wie heißt er?",
        "Un angolo misura 140°. Come si chiama?",
        "An angle measures 140°. What is it called?",
      ),
      options: [
        t("spitz", "acuto (spitz)", "acute (spitz)"),
        t("recht", "retto (recht)", "right (recht)"),
        t("stumpf", "ottuso (stumpf)", "obtuse (stumpf)"),
        t("voll", "giro (voll)", "full (voll)"),
      ],
      answer: 2,
      hint: t("Zwischen 90° und 180° liegt ein bestimmter Bereich.", "Tra 90° e 180° c'è un intervallo preciso.", "Between 90° and 180° there is a specific range."),
      feedback: t(
        "Genau: 90° < 140° < 180°, also stumpf. Die Animation sortiert spitz, recht und stumpf.",
        "Esatto: 90° < 140° < 180°, quindi stumpf (ottuso). L'animazione ordina spitz, recht e stumpf.",
        "Exactly: 90° < 140° < 180°, so it is stumpf (obtuse). The animation sorts spitz, recht and stumpf.",
      ),
    },
    manip: {
      kind: "angle",
      title: t("Stelle die Rampe auf 65°", "Regola la rampa a 65°", "Set the ramp to 65°"),
      instruction: t(
        "Schiebe den Winkel, bis die Rampe genau 65° hat — ein spitzer Winkel.",
        "Muovi l'angolo finché la rampa misura esattamente 65°, un angolo acuto (spitz).",
        "Slide the angle until the ramp is exactly 65° — an acute (spitz) angle.",
      ),
      controls: [{ label: t("Winkel", "Angolo", "Angle"), min: 10, max: 170, step: 5, initial: 120, unit: "°" }],
      target: 65,
      resultLabel: t("Dein Winkel", "Il tuo angolo", "Your angle"),
      resultUnit: "°",
      targetLabel: o("65°"),
      success: t("Perfekt: 65° ist spitz, weil kleiner als 90°.", "Perfetto: 65° è spitz perché è minore di 90°.", "Perfect: 65° is spitz because it is smaller than 90°."),
      hint: t("65 liegt zwischen 60 und 70.", "65 sta tra 60 e 70.", "65 lies between 60 and 70."),
    },
    checkpoint: {
      question: t(
        "Am Geodreieck liest du 35° und 145°. Der Winkel sieht stumpf aus. Wie groß ist er?",
        "Sul Geodreieck leggi 35° e 145°. L'angolo sembra ottuso. Quanto misura?",
        "On the Geodreieck you read 35° and 145°. The angle looks obtuse. How big is it?",
      ),
      options: [o("35°"), o("145°"), o("180°"), o("90°")],
      answer: 1,
      hint: t("Stumpf heißt größer als 90°.", "Ottuso vuol dire più di 90°.", "Obtuse means bigger than 90°."),
      feedback: t("Richtig: 145° — die andere Skala wäre für den spitzen Nachbarwinkel.", "Giusto: 145° — l'altra scala sarebbe per l'angolo acuto vicino.", "Right: 145° — the other scale would be for the acute neighbouring angle."),
    },
    tryIt: t(
      "Im Labor „Dynamische Geometrie“ stellst du Winkel frei ein und misst nach. Ziel: spitz und stumpf nie mehr verwechseln.",
      "Nel laboratorio «Geometria dinamica» imposti gli angoli liberamente e li misuri. Obiettivo: non confondere mai più spitz e stumpf.",
      "In the lab 'Dynamic geometry' you set angles freely and measure them. Goal: never mix up spitz and stumpf again.",
    ),
  },

  "52-vierecke-kreis": {
    mission: t(
      "Streit auf dem Schulhof: „Ein Quadrat ist kein Rechteck!“ Wirklich? Deine Mission: Sortiere die Vierecke nach ihren Regeln — und entdecke, was eine Tangente am Kreis macht.",
      "Discussione in cortile: «Un quadrato non è un rettangolo!» Davvero? La tua missione: ordinare i quadrilateri (Vierecke) secondo le loro regole — e scoprire cosa fa una Tangente sul cerchio.",
      "Playground argument: 'A square is not a rectangle!' Really? Your mission: sort the quadrilaterals (Vierecke) by their rules — and discover what a Tangente does on a circle.",
    ),
    predict: {
      question: t(
        "Ist jedes Quadrat auch ein Rechteck?",
        "Ogni quadrato è anche un rettangolo (Rechteck)?",
        "Is every square also a rectangle (Rechteck)?",
      ),
      options: [
        t("Nein, das sind verschiedene Figuren", "No, sono figure diverse", "No, they are different figures"),
        t("Ja — es erfüllt alle Rechteck-Regeln und noch mehr", "Sì: soddisfa tutte le regole del rettangolo e anche di più", "Yes — it fulfils all rectangle rules and more"),
        t("Nur wenn es groß ist", "Solo se è grande", "Only if it is big"),
        t("Nur auf dem Kopf stehend", "Solo a testa in giù", "Only upside down"),
      ],
      answer: 1,
      hint: t("Rechteck-Regeln: vier rechte Winkel, Gegenseiten gleich lang. Prüfe das Quadrat.", "Regole del rettangolo: quattro angoli retti, lati opposti uguali. Controlla il quadrato.", "Rectangle rules: four right angles, opposite sides equal. Check the square."),
      feedback: t(
        "Genau: Das Quadrat schafft alle Rechteck-Regeln plus gleich lange Seiten. Die Animation zeigt die Viereck-Familie.",
        "Esatto: il quadrato soddisfa tutte le regole del rettangolo, più i lati uguali. L'animazione mostra la famiglia dei Vierecke.",
        "Exactly: the square passes all rectangle rules plus equal sides. The animation shows the Viereck family.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Rahmen für ein quadratisches Poster", "Cornice per un poster quadrato", "Frame for a square poster"),
      instruction: t(
        "Das Poster ist quadratisch. Stelle die Seitenlänge so ein, dass du genau 20 cm Rahmenleiste brauchst (Umfang).",
        "Il poster è quadrato. Regola il lato in modo da aver bisogno di esattamente 20 cm di cornice (Umfang, perimetro).",
        "The poster is square. Set the side length so you need exactly 20 cm of frame (Umfang, perimeter).",
      ),
      controls: [{ label: t("Seitenlänge", "Lato", "Side length"), min: 1, max: 10, step: 1, initial: 3, unit: "cm" }],
      factor: 4,
      target: 20,
      resultLabel: t("Umfang U = 4 · a", "Umfang U = 4 · a", "Umfang U = 4 · a"),
      resultUnit: "cm",
      targetLabel: o("20 cm"),
      success: t("Stark: a = 5 cm, U = 4 · 5 cm = 20 cm.", "Bravo: a = 5 cm, U = 4 · 5 cm = 20 cm.", "Great: a = 5 cm, U = 4 · 5 cm = 20 cm."),
      hint: t("20 : 4 verrät die Seite.", "20 : 4 ti dice il lato.", "20 : 4 tells you the side."),
    },
    checkpoint: {
      question: t(
        "Eine Tangente berührt den Kreis in wie vielen Punkten?",
        "Una Tangente tocca il cerchio in quanti punti?",
        "A Tangente touches the circle at how many points?",
      ),
      options: [o("0"), o("1"), o("2"), t("unendlich viele", "infiniti", "infinitely many")],
      answer: 1,
      hint: t("Tangente heißt „berühren“, nicht „schneiden“.", "Tangente vuol dire «toccare», non «tagliare».", "Tangente means 'touching', not 'cutting'."),
      feedback: t("Richtig: Genau ein Berührpunkt — wie der Reifen auf der Straße.", "Giusto: esattamente un punto di contatto, come la ruota sulla strada.", "Right: exactly one touching point — like a tyre on the road."),
    },
    tryIt: t(
      "Im Labor „Dynamische Geometrie“ verformst du Vierecke und siehst, welche Regeln bleiben. Ziel: Quadrat, Raute und Parallelogramm sicher unterscheiden.",
      "Nel laboratorio «Geometria dinamica» deformi i quadrilateri e vedi quali regole restano. Obiettivo: distinguere con sicurezza quadrato, Raute e parallelogramma.",
      "In the lab 'Dynamic geometry' you deform quadrilaterals and see which rules survive. Goal: tell square, Raute and parallelogram apart reliably.",
    ),
  },

  // ---------- 5.3.1 ----------
  "531-schriftlich-mal-geteilt": {
    mission: t(
      "Aula bestuhlen: 24 Reihen mit je 28 Stühlen. Die Hausmeisterin braucht die genaue Zahl. Deine Mission: Multipliziere schriftlich — und prüfe vorher mit einem Überschlag, ob das Ergebnis stimmen kann.",
      "Sedie in aula magna: 24 file da 28 sedie ciascuna. La bidella vuole il numero esatto. La tua missione: moltiplicare in colonna — e prima controllare con un Überschlag (stima) se il risultato può tornare.",
      "Setting up the hall: 24 rows of 28 chairs each. The caretaker needs the exact number. Your mission: multiply in columns — and check first with an Überschlag (estimate) whether the result can be right.",
    ),
    predict: {
      question: t(
        "Welcher Überschlag passt zu 39 · 6?",
        "Quale stima (Überschlag) va bene per 39 · 6?",
        "Which estimate (Überschlag) fits 39 · 6?",
      ),
      options: [
        o("39 · 6 ≈ 30 · 6 = 180"),
        o("39 · 6 ≈ 40 · 6 = 240"),
        o("39 · 6 ≈ 40 · 10 = 400"),
        o("39 · 6 ≈ 4 · 6 = 24"),
      ],
      answer: 1,
      hint: t("Runde 39 auf die nächste Zehnerzahl.", "Arrotonda 39 alla decina più vicina.", "Round 39 to the nearest ten."),
      feedback: t(
        "Genau: 39 ≈ 40, also 39 · 6 ≈ 240. Das echte Ergebnis 234 liegt dicht daneben. Die Animation zeigt Überschlag und schriftliche Rechnung.",
        "Esatto: 39 ≈ 40, quindi 39 · 6 ≈ 240. Il risultato vero, 234, è vicinissimo. L'animazione mostra stima e calcolo in colonna.",
        "Exactly: 39 ≈ 40, so 39 · 6 ≈ 240. The real result 234 is right next to it. The animation shows estimate and column calculation.",
      ),
    },
    manip: {
      kind: "product",
      title: t("Stühle in der Aula", "Sedie in aula magna", "Chairs in the hall"),
      instruction: t(
        "Stelle Reihen und Stühle pro Reihe so ein, dass es genau 672 Stühle sind.",
        "Regola file e sedie per fila in modo che le sedie siano esattamente 672.",
        "Set rows and chairs per row so there are exactly 672 chairs.",
      ),
      controls: [
        { label: t("Reihen", "File", "Rows"), min: 10, max: 30, step: 1, initial: 20 },
        { label: t("Stühle pro Reihe", "Sedie per fila", "Chairs per row"), min: 10, max: 30, step: 1, initial: 20 },
      ],
      target: 672,
      resultLabel: t("Stühle gesamt", "Sedie in totale", "Chairs in total"),
      targetLabel: o("672"),
      success: t("Geschafft: 24 · 28 = 672 (oder 28 · 24). Schriftlich rechnest du das in zwei Zeilen.", "Fatto: 24 · 28 = 672 (o 28 · 24). In colonna lo calcoli in due righe.", "Done: 24 · 28 = 672 (or 28 · 24). In columns you do that in two lines."),
      hint: t("672 : 24 = 28. Probiere Reihen um die 24.", "672 : 24 = 28. Prova con file intorno a 24.", "672 : 24 = 28. Try rows around 24."),
    },
    checkpoint: {
      question: t("Was ist 96 : 8?", "Quanto fa 96 : 8?", "What is 96 : 8?"),
      options: [o("11"), o("12"), o("14"), o("88")],
      answer: 1,
      hint: t("Probe: 8 · 12 = ?", "Prova: 8 · 12 = ?", "Check: 8 · 12 = ?"),
      feedback: t("Richtig: 96 : 8 = 12, Probe 12 · 8 = 96. ✓", "Giusto: 96 : 8 = 12, prova 12 · 8 = 96. ✓", "Right: 96 : 8 = 12, check 12 · 8 = 96. ✓"),
    },
    tryIt: t(
      "Im Labor „Die Primzahlen-Fabrik“ zerlegst du Zahlen mit Mal und Geteilt in ihre Bausteine. Ziel: jede Zahl in Primfaktoren zerlegen.",
      "Nel laboratorio «La fabbrica dei numeri primi» scomponi i numeri con moltiplicazioni e divisioni. Obiettivo: scomporre ogni numero in fattori primi.",
      "In the lab 'The prime-number factory' you break numbers into their building blocks with times and divide. Goal: split every number into prime factors.",
    ),
  },

  "531-teilbarkeit-primzahlen": {
    mission: t(
      "Bonbons fair teilen: 4.716 Stück für 3 Klassen — geht das ohne Rest? Deine Mission: Erkenne Teilbarkeit an der Quersumme, ohne zu dividieren, und finde die Primzahlen, die Atome der Zahlen.",
      "Caramelle da dividere in modo equo: 4.716 per 3 classi — si può senza resto? La tua missione: riconoscere la divisibilità dalla Quersumme (somma delle cifre) senza dividere, e trovare i numeri primi, gli atomi dei numeri.",
      "Sharing sweets fairly: 4,716 sweets for 3 classes — does it work with no remainder? Your mission: spot divisibility from the Quersumme (digit sum) without dividing, and find the prime numbers, the atoms of numbers.",
    ),
    predict: {
      question: t(
        "Welche Zahl ist durch 9 teilbar?",
        "Quale numero è divisibile per 9?",
        "Which number is divisible by 9?",
      ),
      options: [o("4.512"), o("4.518"), o("4.520"), o("4.521")],
      answer: 1,
      hint: t("Quersummen: 12, 18, 11, 12. Welche ist durch 9 teilbar?", "Somme delle cifre: 12, 18, 11, 12. Quale è divisibile per 9?", "Digit sums: 12, 18, 11, 12. Which is divisible by 9?"),
      feedback: t(
        "Genau: Quersumme von 4.518 ist 4 + 5 + 1 + 8 = 18, und 18 ist durch 9 teilbar. Die Animation zeigt die Teilbarkeitsregeln.",
        "Esatto: la Quersumme di 4.518 è 4 + 5 + 1 + 8 = 18, e 18 è divisibile per 9. L'animazione mostra le regole di divisibilità.",
        "Exactly: the Quersumme of 4,518 is 4 + 5 + 1 + 8 = 18, and 18 is divisible by 9. The animation shows the divisibility rules.",
      ),
    },
    manip: {
      kind: "digitsum",
      title: t("Finde eine Zahl für 3 Klassen", "Trova un numero per 3 classi", "Find a number for 3 classes"),
      instruction: t(
        "Schiebe die Bonbonzahl (nicht die Startzahl), bis ihre Quersumme durch 3 teilbar ist — dann geht das Teilen ohne Rest.",
        "Muovi il numero di caramelle (non quello iniziale) finché la sua Quersumme è divisibile per 3: allora la divisione è senza resto.",
        "Slide the sweet number (not the starting one) until its Quersumme is divisible by 3 — then sharing works with no remainder.",
      ),
      controls: [{ label: t("Bonbons", "Caramelle", "Sweets"), min: 200, max: 400, step: 1, initial: 214 }],
      multipleOf: 3,
      target: 0,
      resultLabel: t("Quersumme", "Quersumme", "Quersumme"),
      targetLabel: t("durch 3 teilbar", "divisibile per 3", "divisible by 3"),
      success: t("Stark: Quersumme durch 3 teilbar heißt Zahl durch 3 teilbar — ganz ohne Division.", "Bravo: Quersumme divisibile per 3 vuol dire numero divisibile per 3, senza fare la divisione.", "Great: digit sum divisible by 3 means the number is divisible by 3 — no division needed."),
      hint: t("2 + 1 + 5 = 8 geht nicht. 2 + 1 + 6 = 9 geht.", "2 + 1 + 5 = 8 non va. 2 + 1 + 6 = 9 va.", "2 + 1 + 5 = 8 doesn't work. 2 + 1 + 6 = 9 does."),
    },
    checkpoint: {
      question: t("Welche Zahl ist eine Primzahl?", "Quale numero è un numero primo (Primzahl)?", "Which number is a prime number (Primzahl)?"),
      options: [o("27"), o("29"), o("33"), o("39")],
      answer: 1,
      hint: t("27, 33 und 39 sind alle durch 3 teilbar.", "27, 33 e 39 sono tutti divisibili per 3.", "27, 33 and 39 are all divisible by 3."),
      feedback: t("Richtig: 29 hat nur die Teiler 1 und 29.", "Giusto: 29 ha solo i divisori 1 e 29.", "Right: 29 has only the divisors 1 and 29."),
    },
    tryIt: t(
      "Im Labor „Die Primzahlen-Fabrik“ zerlegst du Zahlen in Primfaktoren. Ziel: die Fabrik ohne Ausschuss durchlaufen.",
      "Nel laboratorio «La fabbrica dei numeri primi» scomponi i numeri in fattori primi. Obiettivo: attraversare la fabbrica senza scarti.",
      "In the lab 'The prime-number factory' you split numbers into prime factors. Goal: get through the factory with no rejects.",
    ),
  },

  "531-vorzeichen-potenzen": {
    mission: t(
      "Papier falten, Bakterien wachsen: Aus 1 werden 2, dann 4, dann 8 … Deine Mission: Verstehe Potenzen als kurze Schreibweise — und warum Minus mal Minus Plus ergibt.",
      "Pieghi un foglio, i batteri crescono: da 1 diventano 2, poi 4, poi 8… La tua missione: capire le potenze (Potenzen) come scrittura breve — e perché meno per meno fa più.",
      "Folding paper, bacteria growing: 1 becomes 2, then 4, then 8 … Your mission: understand powers (Potenzen) as a short way of writing — and why minus times minus makes plus.",
    ),
    predict: {
      question: t("Was ist (−5) · (+4)?", "Quanto fa (−5) · (+4)?", "What is (−5) · (+4)?"),
      options: [o("+20"), o("−20"), o("−1"), o("+9")],
      answer: 1,
      hint: t("Verschiedene Vorzeichen: Das Ergebnis bekommt ein Minus.", "Segni diversi: il risultato prende il meno.", "Different signs: the result gets a minus."),
      feedback: t(
        "Genau: 5 · 4 = 20, verschiedene Vorzeichen, also −20. Die Animation zeigt die Vorzeichenregel als Muster.",
        "Esatto: 5 · 4 = 20, segni diversi, quindi −20. L'animazione mostra la regola dei segni come schema.",
        "Exactly: 5 · 4 = 20, different signs, so −20. The animation shows the sign rule as a pattern.",
      ),
    },
    manip: {
      kind: "power",
      title: t("Verdoppeln mit Potenzen", "Raddoppiare con le potenze", "Doubling with powers"),
      instruction: t(
        "Stelle den Exponenten so ein, dass 2 hoch Exponent genau 32 ist.",
        "Regola l'esponente in modo che 2 elevato all'esponente sia esattamente 32.",
        "Set the exponent so that 2 to that power is exactly 32.",
      ),
      controls: [{ label: t("Exponent (kleine Zahl oben)", "Esponente (numero piccolo in alto)", "Exponent (small number on top)"), min: 1, max: 7, step: 1, initial: 3 }],
      base: 2,
      target: 32,
      resultLabel: o("2^Exponent"),
      targetLabel: o("32"),
      success: t("Stark: 2⁵ = 2 · 2 · 2 · 2 · 2 = 32. Fünf Verdopplungen!", "Bravo: 2⁵ = 2 · 2 · 2 · 2 · 2 = 32. Cinque raddoppi!", "Great: 2⁵ = 2 · 2 · 2 · 2 · 2 = 32. Five doublings!"),
      hint: t("2, 4, 8, 16, … Zähle die Verdopplungen.", "2, 4, 8, 16, … Conta i raddoppi.", "2, 4, 8, 16, … Count the doublings."),
    },
    checkpoint: {
      question: t("Was ist 3³?", "Quanto fa 3³?", "What is 3³?"),
      options: [o("9"), o("27"), o("81"), o("6")],
      answer: 1,
      hint: t("3³ heißt 3 · 3 · 3, nicht 3 · 3.", "3³ vuol dire 3 · 3 · 3, non 3 · 3.", "3³ means 3 · 3 · 3, not 3 · 3."),
      feedback: t("Richtig: 3 · 3 · 3 = 27.", "Giusto: 3 · 3 · 3 = 27.", "Right: 3 · 3 · 3 = 27."),
    },
    tryIt: t(
      "Im Labor „Die Primzahlen-Fabrik“ tauchen Potenzen in der Primfaktorzerlegung auf. Ziel: 36 = 2² · 3² ohne Hilfe schaffen.",
      "Nel laboratorio «La fabbrica dei numeri primi» le potenze compaiono nella scomposizione in fattori primi. Obiettivo: riuscire a fare 36 = 2² · 3² senza aiuto.",
      "In the lab 'The prime-number factory', powers appear in prime factorisation. Goal: manage 36 = 2² · 3² without help.",
    ),
  },

  "531-zaehlprinzip-gleichungen": {
    mission: t(
      "Kleiderschrank-Challenge: 3 T-Shirts, 4 Hosen, 2 Mützen. Wie viele Outfits gibt es wirklich? Deine Mission: Zähle mit dem Zählprinzip statt zu raten — und löse Gleichungen mit Mal und Geteilt rückwärts.",
      "Sfida dell'armadio: 3 magliette, 4 pantaloni, 2 cappelli. Quanti outfit ci sono davvero? La tua missione: contare con lo Zählprinzip invece di indovinare — e risolvere all'indietro le equazioni con moltiplicazione e divisione.",
      "Wardrobe challenge: 3 T-shirts, 4 trousers, 2 caps. How many outfits are there really? Your mission: count with the Zählprinzip instead of guessing — and solve times-and-divide equations backwards.",
    ),
    predict: {
      question: t(
        "2 Hosen und 5 T-Shirts: Wie viele Outfits (Hose + Shirt) gibt es?",
        "2 pantaloni e 5 magliette: quanti outfit (pantaloni + maglietta) ci sono?",
        "2 trousers and 5 T-shirts: how many outfits (trousers + shirt) are there?",
      ),
      options: [o("7"), o("10"), o("3"), o("25")],
      answer: 1,
      hint: t("Zu jeder Hose passen alle 5 Shirts.", "Con ogni paio di pantaloni vanno tutte e 5 le magliette.", "Every pair of trousers goes with all 5 shirts."),
      feedback: t(
        "Genau: 2 · 5 = 10, nicht 2 + 5. Das Baumdiagramm in der Animation zeigt alle Äste.",
        "Esatto: 2 · 5 = 10, non 2 + 5. Il diagramma ad albero (Baumdiagramm) nell'animazione mostra tutti i rami.",
        "Exactly: 2 · 5 = 10, not 2 + 5. The tree diagram (Baumdiagramm) in the animation shows all the branches.",
      ),
    },
    manip: {
      kind: "product",
      title: t("24 Outfits bauen", "Costruire 24 outfit", "Build 24 outfits"),
      instruction: t(
        "Du hast 3 T-Shirts (fest). Wie viele Hosen brauchst du für genau 24 Outfits?",
        "Hai 3 magliette (fisse). Quanti pantaloni ti servono per esattamente 24 outfit?",
        "You have 3 T-shirts (fixed). How many trousers do you need for exactly 24 outfits?",
      ),
      controls: [
        { label: t("T-Shirts (fest)", "Magliette (fisse)", "T-shirts (fixed)"), min: 3, max: 3, step: 1, initial: 3, locked: true },
        { label: t("Hosen", "Pantaloni", "Trousers"), min: 1, max: 12, step: 1, initial: 4 },
      ],
      target: 24,
      resultLabel: t("Outfits", "Outfit", "Outfits"),
      targetLabel: o("24"),
      success: t("Geschafft: 3 · 8 = 24 Outfits. Rückwärts: 24 : 3 = 8 Hosen.", "Fatto: 3 · 8 = 24 outfit. All'indietro: 24 : 3 = 8 pantaloni.", "Done: 3 · 8 = 24 outfits. Backwards: 24 : 3 = 8 trousers."),
      hint: t("24 : 3 verrät die Hosenanzahl.", "24 : 3 ti dice quanti pantaloni.", "24 : 3 tells you the number of trousers."),
    },
    checkpoint: {
      question: t("Löse: 48 : x = 8. Wie groß ist x?", "Risolvi: 48 : x = 8. Quanto vale x?", "Solve: 48 : x = 8. How big is x?"),
      options: [o("40"), o("6"), o("56"), o("384")],
      answer: 1,
      hint: t("Welche Zahl mal 8 ergibt 48?", "Che numero per 8 fa 48?", "Which number times 8 makes 48?"),
      feedback: t("Richtig: x = 6. Probe: 48 : 6 = 8. ✓", "Giusto: x = 6. Prova: 48 : 6 = 8. ✓", "Right: x = 6. Check: 48 : 6 = 8. ✓"),
    },
    tryIt: t(
      "Im Labor „Die Primzahlen-Fabrik“ zählst du Teiler und Bausteine. Ziel: vorhersagen, wie viele Primfaktoren eine Zahl hat.",
      "Nel laboratorio «La fabbrica dei numeri primi» conti divisori e mattoncini. Obiettivo: prevedere quanti fattori primi ha un numero.",
      "In the lab 'The prime-number factory' you count divisors and building blocks. Goal: predict how many prime factors a number has.",
    ),
  },

  // ---------- 5.3.2 ----------
  "532-punkt-vor-strich": {
    mission: t(
      "Kiosk-Rechnung: 5 € Eintritt plus 4 Lutscher zu je 3 €. Ist das 27 € oder 17 €? Deine Mission: Beherrsche die Verkehrsregel der Mathematik — Punkt vor Strich.",
      "Conto al chiosco: 5 € di ingresso più 4 lecca-lecca da 3 €. Fa 27 € o 17 €? La tua missione: padroneggiare la regola del traffico della matematica — Punkt vor Strich (prima moltiplicazioni e divisioni).",
      "Kiosk bill: €5 entry plus 4 lollipops at €3 each. Is that €27 or €17? Your mission: master the traffic rule of maths — Punkt vor Strich (times and divide before plus and minus).",
    ),
    predict: {
      question: t("Was ist 2 + 3 · 4?", "Quanto fa 2 + 3 · 4?", "What is 2 + 3 · 4?"),
      options: [o("20"), o("14"), o("24"), o("9")],
      answer: 1,
      hint: t("Erst das Mal, dann das Plus.", "Prima la moltiplicazione, poi l'addizione.", "Times first, then plus."),
      feedback: t(
        "Genau: 3 · 4 = 12, dann 2 + 12 = 14. Punktrechnung geht vor Strichrechnung. Die Animation zeigt die Glieder des Terms.",
        "Esatto: 3 · 4 = 12, poi 2 + 12 = 14. Punkt vor Strich: prima · e :, poi + e −. L'animazione mostra le parti (Glieder) del Term.",
        "Exactly: 3 · 4 = 12, then 2 + 12 = 14. Punkt vor Strich: · and : before + and −. The animation shows the parts (Glieder) of the Term.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Kiosk-Kasse", "Cassa del chiosco", "Kiosk till"),
      instruction: t(
        "Eintritt 5 € plus Lutscher zu je 4 €: Stelle die Lutscherzahl so ein, dass du genau 17 € zahlst.",
        "Ingresso 5 € più lecca-lecca da 4 €: regola il numero di lecca-lecca in modo da pagare esattamente 17 €.",
        "Entry €5 plus lollipops at €4 each: set the number of lollipops so you pay exactly €17.",
      ),
      controls: [{ label: t("Lutscher", "Lecca-lecca", "Lollipops"), min: 1, max: 10, step: 1, initial: 1 }],
      factor: 4,
      offset: 5,
      target: 17,
      resultLabel: t("Zu zahlen: 5 + 4 · x", "Da pagare: 5 + 4 · x", "To pay: 5 + 4 · x"),
      resultUnit: "€",
      targetLabel: o("17 €"),
      success: t("Stark: 5 + 4 · 3 = 17. Erst 4 · 3 = 12, dann + 5.", "Bravo: 5 + 4 · 3 = 17. Prima 4 · 3 = 12, poi + 5.", "Great: 5 + 4 · 3 = 17. First 4 · 3 = 12, then + 5."),
      hint: t("17 − 5 = 12, und 12 : 4 = ?", "17 − 5 = 12, e 12 : 4 = ?", "17 − 5 = 12, and 12 : 4 = ?"),
    },
    checkpoint: {
      question: t("Was ist 20 − 2 · 6?", "Quanto fa 20 − 2 · 6?", "What is 20 − 2 · 6?"),
      options: [o("108"), o("8"), o("12"), o("18")],
      answer: 1,
      hint: t("Erst 2 · 6, dann abziehen.", "Prima 2 · 6, poi sottrai.", "First 2 · 6, then subtract."),
      feedback: t("Richtig: 20 − 12 = 8.", "Giusto: 20 − 12 = 8.", "Right: 20 − 12 = 8."),
    },
    tryIt: t(
      "Im Labor „Die Term-Maschine“ fütterst du Terme in die Maschine und sagst das Ergebnis vorher. Ziel: Punkt vor Strich nie mehr vergessen.",
      "Nel laboratorio «La macchina dei Term» inserisci espressioni nella macchina e prevedi il risultato. Obiettivo: non dimenticare mai più Punkt vor Strich.",
      "In the lab 'The Term machine' you feed expressions into the machine and predict the result. Goal: never forget Punkt vor Strich again.",
    ),
  },

  "532-klammern": {
    mission: t(
      "Gutschein im Shop: 30 € Guthaben, du kaufst etwas für (12 − 5) €, weil es Rabatt gibt. Deine Mission: Verstehe Klammern als Zaun — innen wird zuerst gerechnet, und ein Minus davor dreht alles um.",
      "Buono nel negozio: 30 € di credito, compri qualcosa a (12 − 5) € perché c'è lo sconto. La tua missione: capire le parentesi come un recinto — dentro si calcola prima, e un meno davanti ribalta tutto.",
      "Shop voucher: €30 credit, you buy something for (12 − 5) € because of a discount. Your mission: understand brackets as a fence — inside is calculated first, and a minus in front flips everything.",
    ),
    predict: {
      question: t("Was ist 10 − (3 + 2)?", "Quanto fa 10 − (3 + 2)?", "What is 10 − (3 + 2)?"),
      options: [o("9"), o("5"), o("15"), o("1")],
      answer: 1,
      hint: t("Klammer zuerst: 3 + 2 = 5.", "Prima la parentesi: 3 + 2 = 5.", "Bracket first: 3 + 2 = 5."),
      feedback: t(
        "Genau: 10 − 5 = 5. Ohne Klammer wäre 10 − 3 + 2 = 9 — die Klammer ändert alles. Die Animation zeigt den Zaun.",
        "Esatto: 10 − 5 = 5. Senza parentesi sarebbe 10 − 3 + 2 = 9: la parentesi cambia tutto. L'animazione mostra il recinto.",
        "Exactly: 10 − 5 = 5. Without brackets it would be 10 − 3 + 2 = 9 — the bracket changes everything. The animation shows the fence.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Guthaben steuern", "Gestire il credito", "Steer the credit"),
      instruction: t(
        "Du hast 30 €. Der Preis ist (x − 5) €. Stelle x so ein, dass genau 23 € übrig bleiben: 30 − (x − 5) = 23.",
        "Hai 30 €. Il prezzo è (x − 5) €. Regola x in modo che restino esattamente 23 €: 30 − (x − 5) = 23.",
        "You have €30. The price is (x − 5) €. Set x so exactly €23 remain: 30 − (x − 5) = 23.",
      ),
      controls: [{ label: o("x"), min: 0, max: 20, step: 1, initial: 5 }],
      factor: -1,
      offset: 35,
      target: 23,
      resultLabel: o("30 − (x − 5)"),
      resultUnit: "€",
      targetLabel: o("23 €"),
      success: t("Geschafft: x = 12, Preis 7 €, Rest 23 €. Klammer zuerst!", "Fatto: x = 12, prezzo 7 €, resto 23 €. Prima la parentesi!", "Done: x = 12, price €7, remainder €23. Bracket first!"),
      hint: t("30 − 23 = 7 muss der Preis sein, also x − 5 = 7.", "30 − 23 = 7 deve essere il prezzo, quindi x − 5 = 7.", "30 − 23 = 7 must be the price, so x − 5 = 7."),
    },
    checkpoint: {
      question: t("Was ist 50 − (20 − 8)?", "Quanto fa 50 − (20 − 8)?", "What is 50 − (20 − 8)?"),
      options: [o("22"), o("38"), o("42"), o("18")],
      answer: 1,
      hint: t("Innen: 20 − 8 = 12.", "Dentro: 20 − 8 = 12.", "Inside: 20 − 8 = 12."),
      feedback: t("Richtig: 50 − 12 = 38.", "Giusto: 50 − 12 = 38.", "Right: 50 − 12 = 38."),
    },
    tryIt: t(
      "Im Labor „Die Term-Maschine“ setzt du Klammern und beobachtest, wie sich das Ergebnis dreht. Ziel: das Minus vor der Klammer meistern.",
      "Nel laboratorio «La macchina dei Term» metti le parentesi e osservi come cambia il risultato. Obiettivo: dominare il meno davanti alla parentesi.",
      "In the lab 'The Term machine' you place brackets and watch the result flip. Goal: master the minus in front of a bracket.",
    ),
  },

  "532-distributivgesetz": {
    mission: t(
      "Kopfrechnen-Duell: 7 · 98 ohne Papier. Wer schriftlich rechnet, verliert Zeit. Deine Mission: Nutze das Distributivgesetz — 98 ist fast 100, und fast ist hier dein Freund.",
      "Duello di calcolo mentale: 7 · 98 senza carta. Chi calcola in colonna perde tempo. La tua missione: usare il Distributivgesetz — 98 è quasi 100, e «quasi» qui è tuo amico.",
      "Mental-maths duel: 7 · 98 without paper. Column calculation loses time. Your mission: use the Distributivgesetz — 98 is almost 100, and almost is your friend here.",
    ),
    predict: {
      question: t(
        "Welche Zerlegung hilft bei 6 · 102 im Kopf?",
        "Quale scomposizione aiuta a fare 6 · 102 a mente?",
        "Which split helps with 6 · 102 in your head?",
      ),
      options: [
        o("6 · 100 + 2"),
        o("6 · 100 + 6 · 2"),
        o("6 · 10 + 6 · 2"),
        o("6 · 100 − 6 · 2"),
      ],
      answer: 1,
      hint: t("102 = 100 + 2. Die 6 muss mit beiden Teilen malgenommen werden.", "102 = 100 + 2. Il 6 va moltiplicato con entrambe le parti.", "102 = 100 + 2. The 6 must multiply both parts."),
      feedback: t(
        "Genau: 6 · 102 = 6 · 100 + 6 · 2 = 612. Die Animation verteilt die 6 auf beide Teile — daher Distributivgesetz.",
        "Esatto: 6 · 102 = 6 · 100 + 6 · 2 = 612. L'animazione distribuisce il 6 su entrambe le parti: ecco il Distributivgesetz.",
        "Exactly: 6 · 102 = 6 · 100 + 6 · 2 = 612. The animation distributes the 6 over both parts — hence Distributivgesetz.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("7 Packungen, fast 100 Karten", "7 pacchetti, quasi 100 carte", "7 packs, almost 100 cards"),
      instruction: t(
        "Jede Packung hat (100 − x) Karten. Stelle x so ein, dass 7 Packungen genau 686 Karten haben: 7 · (100 − x) = 686.",
        "Ogni pacchetto ha (100 − x) carte. Regola x in modo che 7 pacchetti abbiano esattamente 686 carte: 7 · (100 − x) = 686.",
        "Each pack has (100 − x) cards. Set x so 7 packs hold exactly 686 cards: 7 · (100 − x) = 686.",
      ),
      controls: [{ label: o("x"), min: 0, max: 10, step: 1, initial: 5 }],
      factor: -7,
      offset: 700,
      target: 686,
      resultLabel: o("7 · (100 − x)"),
      targetLabel: o("686"),
      success: t("Stark: x = 2, also 7 · 98 = 7 · 100 − 7 · 2 = 686.", "Bravo: x = 2, quindi 7 · 98 = 7 · 100 − 7 · 2 = 686.", "Great: x = 2, so 7 · 98 = 7 · 100 − 7 · 2 = 686."),
      hint: t("700 − 686 = 14, und 14 : 7 = ?", "700 − 686 = 14, e 14 : 7 = ?", "700 − 686 = 14, and 14 : 7 = ?"),
    },
    checkpoint: {
      question: t(
        "Ausklammern: 5 · 13 + 5 · 7 = ?",
        "Raccoglimento (Ausklammern): 5 · 13 + 5 · 7 = ?",
        "Factorising (Ausklammern): 5 · 13 + 5 · 7 = ?",
      ),
      options: [o("5 · 20 = 100"), o("5 · 6 = 30"), o("10 · 20 = 200"), o("65 + 7 = 72")],
      answer: 0,
      hint: t("Die 5 steht in beiden Teilen. 13 + 7 = ?", "Il 5 c'è in entrambe le parti. 13 + 7 = ?", "The 5 is in both parts. 13 + 7 = ?"),
      feedback: t("Richtig: 5 · (13 + 7) = 5 · 20 = 100.", "Giusto: 5 · (13 + 7) = 5 · 20 = 100.", "Right: 5 · (13 + 7) = 5 · 20 = 100."),
    },
    tryIt: t(
      "Im Labor „Die Term-Maschine“ zerlegst du Terme clever statt stur. Ziel: jeden Term auf zwei Wegen zum selben Ergebnis bringen.",
      "Nel laboratorio «La macchina dei Term» scomponi le espressioni con furbizia. Obiettivo: portare ogni Term allo stesso risultato in due modi.",
      "In the lab 'The Term machine' you split expressions cleverly instead of plodding. Goal: take every Term to the same result in two ways.",
    ),
  },

  "532-ueberschlag-rueckwaerts": {
    mission: t(
      "An der Kasse: Reicht dein Geld? Du kannst nicht alles exakt rechnen, aber schätzen kannst du. Deine Mission: Erst Überschlag, dann Rechnung — und bei Rätseln einfach rückwärts laufen.",
      "Alla cassa: ti bastano i soldi? Non puoi calcolare tutto esattamente, ma stimare sì. La tua missione: prima la stima (Überschlag), poi il calcolo — e con gli indovinelli, camminare all'indietro.",
      "At the checkout: do you have enough money? You cannot calculate everything exactly, but you can estimate. Your mission: estimate first (Überschlag), then calculate — and with puzzles, simply walk backwards.",
    ),
    predict: {
      question: t(
        "Welcher Überschlag passt zu 198 + 305?",
        "Quale stima va bene per 198 + 305?",
        "Which estimate fits 198 + 305?",
      ),
      options: [o("≈ 400"), o("≈ 500"), o("≈ 600"), t("= 503, Schätzen verboten", "= 503, vietato stimare", "= 503, estimating forbidden")],
      answer: 1,
      hint: t("198 ≈ 200 und 305 ≈ 300.", "198 ≈ 200 e 305 ≈ 300.", "198 ≈ 200 and 305 ≈ 300."),
      feedback: t(
        "Genau: 200 + 300 = 500, das echte Ergebnis 503 liegt daneben. Die Animation zeigt, wie der Überschlag Fehler fängt.",
        "Esatto: 200 + 300 = 500, il risultato vero 503 è lì vicino. L'animazione mostra come la stima intercetta gli errori.",
        "Exactly: 200 + 300 = 500, the real result 503 is right next to it. The animation shows how estimating catches mistakes.",
      ),
    },
    manip: {
      kind: "product",
      title: t("Überschlag bauen: ≈ 1.200", "Costruire la stima: ≈ 1.200", "Build the estimate: ≈ 1,200"),
      instruction: t(
        "Für 61 · 19 rundest du beide Zahlen auf Zehner. Stelle die gerundeten Faktoren so ein, dass der Überschlag genau 1.200 ist.",
        "Per 61 · 19 arrotondi entrambi i numeri alle decine. Regola i fattori arrotondati in modo che la stima sia esattamente 1.200.",
        "For 61 · 19 you round both numbers to tens. Set the rounded factors so the estimate is exactly 1,200.",
      ),
      controls: [
        { label: t("61 gerundet", "61 arrotondato", "61 rounded"), min: 10, max: 90, step: 10, initial: 40 },
        { label: t("19 gerundet", "19 arrotondato", "19 rounded"), min: 10, max: 90, step: 10, initial: 10 },
      ],
      target: 1200,
      resultLabel: t("Überschlag", "Stima (Überschlag)", "Estimate (Überschlag)"),
      targetLabel: o("1.200"),
      success: t("Perfekt: 60 · 20 = 1.200. Echt sind es 1.159 — der Überschlag liegt gut daneben.", "Perfetto: 60 · 20 = 1.200. Il vero risultato è 1.159: la stima è vicina.", "Perfect: 60 · 20 = 1,200. The real answer is 1,159 — the estimate is close."),
      hint: t("61 ≈ 60 und 19 ≈ 20.", "61 ≈ 60 e 19 ≈ 20.", "61 ≈ 60 and 19 ≈ 20."),
    },
    checkpoint: {
      question: t(
        "„Ich denke mir eine Zahl, mal 3, dann +5, das gibt 26.“ Welche Zahl?",
        "«Penso un numero, per 3, poi +5, fa 26.» Che numero è?",
        "'I think of a number, times 3, then +5, that makes 26.' Which number?",
      ),
      options: [o("7"), o("9"), o("21"), o("63")],
      answer: 0,
      hint: t("Rückwärts: erst −5, dann : 3.", "All'indietro: prima −5, poi : 3.", "Backwards: first −5, then : 3."),
      feedback: t("Richtig: (26 − 5) : 3 = 7. Probe: 7 · 3 + 5 = 26. ✓", "Giusto: (26 − 5) : 3 = 7. Prova: 7 · 3 + 5 = 26. ✓", "Right: (26 − 5) : 3 = 7. Check: 7 · 3 + 5 = 26. ✓"),
    },
    tryIt: t(
      "Im Labor „Die Term-Maschine“ schätzt du erst und rechnest dann. Ziel: kein Ergebnis mehr ohne Überschlag abgeben.",
      "Nel laboratorio «La macchina dei Term» prima stimi e poi calcoli. Obiettivo: mai più un risultato senza stima.",
      "In the lab 'The Term machine' you estimate first, then calculate. Goal: never hand in a result without an estimate again.",
    ),
  },

  // ---------- 5.4.1 ----------
  "541-geld-laenge": {
    mission: t(
      "Am Marktstand: 3,45 € steht auf dem Schild, und du bist 1,75 m groß. Warum das Komma? Deine Mission: Rechne Geld und Länge sicher um — Euro in Cent, Meter in Zentimeter.",
      "Al banco del mercato: sul cartello c'è 3,45 € e tu sei alto 1,75 m. Perché la virgola? La tua missione: convertire soldi e lunghezze con sicurezza — euro in centesimi, metri in centimetri.",
      "At the market stall: the sign says €3.45, and you are 1.75 m tall. Why the comma? Your mission: convert money and length reliably — euros to cents, metres to centimetres.",
    ),
    predict: {
      question: t("2,50 € + 1,50 € = ?", "2,50 € + 1,50 € = ?", "€2.50 + €1.50 = ?"),
      options: [o("3,00 €"), o("4,00 €"), o("3,100 €"), o("40,00 €")],
      answer: 1,
      hint: t("50 ct + 50 ct = 1 €. Dazu 2 € + 1 €.", "50 ct + 50 ct = 1 €. Più 2 € + 1 €.", "50 ct + 50 ct = €1. Plus €2 + €1."),
      feedback: t(
        "Genau: 2,50 € + 1,50 € = 4,00 €. Die Animation zeigt die Kommaschreibweise und die Einheiten.",
        "Esatto: 2,50 € + 1,50 € = 4,00 €. L'animazione mostra la scrittura con la virgola e le unità (Einheiten).",
        "Exactly: €2.50 + €1.50 = €4.00. The animation shows comma notation and the units (Einheiten).",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Euro in Cent verwandeln", "Trasformare euro in centesimi", "Turn euros into cents"),
      instruction: t(
        "Schiebe den Betrag in Euro, bis er genau 345 Cent sind.",
        "Muovi l'importo in euro finché sono esattamente 345 centesimi.",
        "Slide the amount in euros until it is exactly 345 cents.",
      ),
      controls: [{ label: t("Betrag", "Importo", "Amount"), min: 0, max: 10, step: 0.05, initial: 2, unit: "€", decimals: 2 }],
      factor: 100,
      target: 345,
      resultLabel: t("In Cent", "In centesimi", "In cents"),
      resultUnit: "ct",
      targetLabel: o("345 ct"),
      success: t("Stark: 3,45 € = 345 ct. Komma zwei Stellen nach rechts.", "Bravo: 3,45 € = 345 ct. Virgola due posti a destra.", "Great: €3.45 = 345 ct. Comma two places to the right."),
      hint: t("345 ct sind 3 € und 45 ct.", "345 ct sono 3 € e 45 ct.", "345 ct is €3 and 45 ct."),
    },
    checkpoint: {
      question: t("Wie viele Zentimeter sind 1,85 m?", "Quanti centimetri sono 1,85 m?", "How many centimetres are 1.85 m?"),
      options: [o("18,5 cm"), o("185 cm"), o("1.850 cm"), o("85 cm")],
      answer: 1,
      hint: t("1 m = 100 cm. Also mal 100.", "1 m = 100 cm. Quindi per 100.", "1 m = 100 cm. So times 100."),
      feedback: t("Richtig: 1,85 m = 185 cm.", "Giusto: 1,85 m = 185 cm.", "Right: 1.85 m = 185 cm."),
    },
    tryIt: t(
      "Im Labor „Markt und Maße“ kaufst du ein und rechnest Einheiten um. Ziel: an der Kasse nie mehr raten.",
      "Nel laboratorio «Mercato e misure» fai la spesa e converti le unità. Obiettivo: alla cassa non indovinare mai più.",
      "In the lab 'Market and measures' you shop and convert units. Goal: never guess at the checkout again.",
    ),
  },

  "541-masse-zeit": {
    mission: t(
      "Filmabend: Der Film dauert 1,5 h. Deine Freundin sagt: „1 Stunde 50 Minuten!“ Deine Mission: Zeige, warum bei der Zeit die 60 regiert — und rechne Masse von kg in g um.",
      "Serata film: il film dura 1,5 h. La tua amica dice: «1 ora e 50 minuti!» La tua missione: mostrare perché nel tempo comanda il 60 — e convertire la massa da kg a g.",
      "Film night: the film lasts 1.5 h. Your friend says: '1 hour 50 minutes!' Your mission: show why 60 rules when it comes to time — and convert mass from kg to g.",
    ),
    predict: {
      question: t("Wie viele Minuten sind 1,5 h?", "Quanti minuti sono 1,5 h?", "How many minutes are 1.5 h?"),
      options: [o("150 min"), o("90 min"), o("105 min"), o("60 min")],
      answer: 1,
      hint: t("Eine halbe Stunde sind 30 Minuten, keine 50.", "Mezz'ora sono 30 minuti, non 50.", "Half an hour is 30 minutes, not 50."),
      feedback: t(
        "Genau: 1,5 h = 60 min + 30 min = 90 min. Die Animation zeigt die 60er-Leiter der Zeit.",
        "Esatto: 1,5 h = 60 min + 30 min = 90 min. L'animazione mostra la scala del 60 del tempo.",
        "Exactly: 1.5 h = 60 min + 30 min = 90 min. The animation shows the 60-ladder of time.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Kilogramm in Gramm", "Chilogrammi in grammi", "Kilograms into grams"),
      instruction: t(
        "Das Rezept braucht 2.500 g Mehl. Stelle die Waage in Kilogramm so ein, dass es genau passt.",
        "La ricetta richiede 2.500 g di farina. Regola la bilancia in chilogrammi in modo che sia esatto.",
        "The recipe needs 2,500 g of flour. Set the scales in kilograms so it matches exactly.",
      ),
      controls: [{ label: t("Masse", "Massa", "Mass"), min: 0, max: 5, step: 0.5, initial: 1, unit: "kg", decimals: 1 }],
      factor: 1000,
      target: 2500,
      resultLabel: t("In Gramm", "In grammi", "In grams"),
      resultUnit: "g",
      targetLabel: o("2.500 g"),
      success: t("Stark: 2,5 kg = 2.500 g. Bei Masse heißt der Faktor 1.000.", "Bravo: 2,5 kg = 2.500 g. Per la massa il fattore è 1.000.", "Great: 2.5 kg = 2,500 g. For mass the factor is 1,000."),
      hint: t("2.500 : 1.000 = ?", "2.500 : 1.000 = ?", "2,500 : 1,000 = ?"),
    },
    checkpoint: {
      question: t("Wie viele Minuten sind 3 h 20 min?", "Quanti minuti sono 3 h 20 min?", "How many minutes are 3 h 20 min?"),
      options: [o("320 min"), o("200 min"), o("180 min"), o("230 min")],
      answer: 1,
      hint: t("3 · 60 + 20.", "3 · 60 + 20.", "3 · 60 + 20."),
      feedback: t("Richtig: 180 + 20 = 200 Minuten.", "Giusto: 180 + 20 = 200 minuti.", "Right: 180 + 20 = 200 minutes."),
    },
    tryIt: t(
      "Im Labor „Markt und Maße“ wiegst du Zutaten und planst Zeiten. Ziel: die 60 bei der Zeit nie mehr mit 100 verwechseln.",
      "Nel laboratorio «Mercato e misure» pesi ingredienti e pianifichi i tempi. Obiettivo: non confondere mai più il 60 del tempo con il 100.",
      "In the lab 'Market and measures' you weigh ingredients and plan times. Goal: never mix up time's 60 with 100 again.",
    ),
  },

  "541-dreisatz": {
    mission: t(
      "Hefte für die ganze Klasse: 4 Hefte kosten 6,00 €, du brauchst 7. Raten hilft nicht. Deine Mission: Rechne über die 1 — der Dreisatz löst fast jede solche Aufgabe.",
      "Quaderni per tutta la classe: 4 quaderni costano 6,00 €, a te ne servono 7. Indovinare non aiuta. La tua missione: calcolare passando per l'1 — il Dreisatz risolve quasi ogni problema così.",
      "Exercise books for the whole class: 4 books cost €6.00, you need 7. Guessing does not help. Your mission: calculate via the 1 — the Dreisatz solves almost every problem like this.",
    ),
    predict: {
      question: t(
        "3 Hefte kosten 4,50 €. Was kostet 1 Heft?",
        "3 quaderni costano 4,50 €. Quanto costa 1 quaderno?",
        "3 exercise books cost €4.50. What does 1 book cost?",
      ),
      options: [o("1,00 €"), o("1,50 €"), o("3,50 €"), o("13,50 €")],
      answer: 1,
      hint: t("4,50 € : 3.", "4,50 € : 3.", "€4.50 : 3."),
      feedback: t(
        "Genau: Stückpreis 1,50 €. Von der 1 aus kommst du zu jeder Menge. Die Animation zeigt die Dreisatz-Tabelle.",
        "Esatto: prezzo unitario (Stückpreis) 1,50 €. Dall'1 arrivi a ogni quantità. L'animazione mostra la tabella del Dreisatz.",
        "Exactly: unit price (Stückpreis) €1.50. From the 1 you reach any quantity. The animation shows the Dreisatz table.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Hefte kaufen", "Comprare i quaderni", "Buying exercise books"),
      instruction: t(
        "Ein Heft kostet 1,50 €. Stelle die Anzahl so ein, dass du genau 10,50 € zahlst.",
        "Un quaderno costa 1,50 €. Regola la quantità in modo da pagare esattamente 10,50 €.",
        "One book costs €1.50. Set the quantity so you pay exactly €10.50.",
      ),
      controls: [{ label: t("Hefte", "Quaderni", "Exercise books"), min: 1, max: 12, step: 1, initial: 4 }],
      factor: 1.5,
      target: 10.5,
      resultLabel: t("Preis", "Prezzo", "Price"),
      resultUnit: "€",
      resultDecimals: 2,
      targetLabel: o("10,50 €"),
      success: t("Geschafft: 7 · 1,50 € = 10,50 €. Über die 1 gerechnet, ohne Raten.", "Fatto: 7 · 1,50 € = 10,50 €. Calcolato passando per l'1, senza indovinare.", "Done: 7 · €1.50 = €10.50. Calculated via the 1, no guessing."),
      hint: t("10,50 : 1,50 = ?", "10,50 : 1,50 = ?", "10.50 : 1.50 = ?"),
    },
    checkpoint: {
      question: t(
        "2 kg Äpfel kosten 6 €. Was kosten 5 kg?",
        "2 kg di mele costano 6 €. Quanto costano 5 kg?",
        "2 kg of apples cost €6. What do 5 kg cost?",
      ),
      options: [o("9 €"), o("15 €"), o("12 €"), o("30 €")],
      answer: 1,
      hint: t("1 kg kostet 3 €. Dann mal 5.", "1 kg costa 3 €. Poi per 5.", "1 kg costs €3. Then times 5."),
      feedback: t("Richtig: 5 · 3 € = 15 €.", "Giusto: 5 · 3 € = 15 €.", "Right: 5 · €3 = €15."),
    },
    tryIt: t(
      "Im Labor „Markt und Maße“ rechnest du Preise über die 1. Ziel: jeden Marktpreis in Sekunden knacken.",
      "Nel laboratorio «Mercato e misure» calcoli i prezzi passando per l'1. Obiettivo: risolvere ogni prezzo del mercato in pochi secondi.",
      "In the lab 'Market and measures' you calculate prices via the 1. Goal: crack every market price in seconds.",
    ),
  },

  "541-massstab-schaetzen": {
    mission: t(
      "Auf der Karte ist der Weg zum Park 3 cm lang, in Wirklichkeit läufst du eine Viertelstunde. Deine Mission: Übersetze Maßstab in Wirklichkeit — und schätze Größen, die sinnvoll sind.",
      "Sulla mappa la strada per il parco è lunga 3 cm, nella realtà cammini un quarto d'ora. La tua missione: tradurre il Maßstab (scala) nella realtà — e stimare grandezze sensate.",
      "On the map the way to the park is 3 cm long; in reality you walk for a quarter of an hour. Your mission: translate Maßstab (scale) into reality — and estimate sizes that make sense.",
    ),
    predict: {
      question: t(
        "Maßstab 1 : 100. Auf dem Plan sind es 5 cm. Wie lang ist es in Wirklichkeit?",
        "Scala (Maßstab) 1 : 100. Sul piano sono 5 cm. Quanto è lungo nella realtà?",
        "Scale (Maßstab) 1 : 100. On the plan it is 5 cm. How long is it in reality?",
      ),
      options: [o("50 cm"), o("5 m"), o("500 m"), o("5 km")],
      answer: 1,
      hint: t("5 cm · 100 = 500 cm. Und 500 cm sind …?", "5 cm · 100 = 500 cm. E 500 cm sono…?", "5 cm · 100 = 500 cm. And 500 cm is …?"),
      feedback: t(
        "Genau: 5 · 100 cm = 500 cm = 5 m. Die Animation geht von der Karte in die Wirklichkeit.",
        "Esatto: 5 · 100 cm = 500 cm = 5 m. L'animazione va dalla mappa alla realtà.",
        "Exactly: 5 · 100 cm = 500 cm = 5 m. The animation goes from the map into reality.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Karte 1 : 25.000", "Mappa 1 : 25.000", "Map 1 : 25,000"),
      instruction: t(
        "1 cm auf der Karte sind 250 m in Wirklichkeit. Stelle die Kartenlänge so ein, dass der Weg genau 750 m lang ist.",
        "1 cm sulla mappa sono 250 m nella realtà. Regola la lunghezza sulla mappa in modo che la strada sia esattamente 750 m.",
        "1 cm on the map is 250 m in reality. Set the map length so the way is exactly 750 m.",
      ),
      controls: [{ label: t("Länge auf der Karte", "Lunghezza sulla mappa", "Length on the map"), min: 1, max: 10, step: 1, initial: 1, unit: "cm" }],
      factor: 250,
      target: 750,
      resultLabel: t("In Wirklichkeit", "Nella realtà", "In reality"),
      resultUnit: "m",
      targetLabel: o("750 m"),
      success: t("Stark: 3 cm · 250 m = 750 m. Eine Viertelstunde Fußweg, wie versprochen.", "Bravo: 3 cm · 250 m = 750 m. Un quarto d'ora a piedi, come promesso.", "Great: 3 cm · 250 m = 750 m. A quarter-hour walk, as promised."),
      hint: t("750 : 250 = ?", "750 : 250 = ?", "750 : 250 = ?"),
    },
    checkpoint: {
      question: t(
        "Wie lang ist ein Klassenzimmer ungefähr? Wähle die sinnvolle Schätzung.",
        "Quanto è lunga circa un'aula? Scegli la stima sensata.",
        "How long is a classroom roughly? Choose the sensible estimate.",
      ),
      options: [o("80 cm"), o("8 m"), o("80 m"), o("800 m")],
      answer: 1,
      hint: t("Etwa 4 Tische hintereinander, jeder 2 m.", "Circa 4 banchi in fila, ognuno 2 m.", "About 4 desks in a row, each 2 m."),
      feedback: t("Richtig: Ungefähr 8 m — Schätzen heißt: sinnvolle Größenordnung treffen.", "Giusto: circa 8 m — stimare vuol dire azzeccare l'ordine di grandezza sensato.", "Right: about 8 m — estimating means hitting the sensible order of magnitude."),
    },
    tryIt: t(
      "Im Labor „Markt und Maße“ misst du Karten und schätzt Größen. Ziel: Maßstab und Schätzung sicher verbinden.",
      "Nel laboratorio «Mercato e misure» misuri mappe e stimi grandezze. Obiettivo: collegare con sicurezza scala e stima.",
      "In the lab 'Market and measures' you measure maps and estimate sizes. Goal: connect scale and estimation reliably.",
    ),
  },

  // ---------- 5.4.2 ----------
  "542-rechteck-flaecheninhalt": {
    mission: t(
      "Du fliest dein Zimmer neu. Der Verkäufer fragt nicht nach dem Rand, sondern: „Wie viele Quadratmeter Boden?“ Deine Mission: Verstehe, warum der Flächeninhalt A = a · b ist — mit echten Fliesen.",
      "Rifai il pavimento della tua stanza. Il venditore non chiede il bordo, ma: «Quanti metri quadrati di pavimento?» La tua missione: capire perché l'area (Flächeninhalt) è A = a · b, con piastrelle vere.",
      "You are retiling your room. The seller does not ask about the edge, but: 'How many square metres of floor?' Your mission: understand why the area (Flächeninhalt) is A = a · b — with real tiles.",
    ),
    predict: {
      question: t(
        "Ein Rechteck ist 6 cm × 4 cm. Wie groß ist sein Flächeninhalt?",
        "Un rettangolo misura 6 cm × 4 cm. Quanto vale la sua area?",
        "A rectangle is 6 cm × 4 cm. How big is its area?",
      ),
      options: [o("10 cm²"), o("20 cm²"), o("24 cm²"), o("12 cm²")],
      answer: 2,
      hint: t("4 Reihen mit je 6 Einheitsquadraten.", "4 file da 6 quadratini ciascuna.", "4 rows of 6 unit squares each."),
      feedback: t(
        "Genau: 6 · 4 = 24 cm². Nicht 6 + 4 — das wäre nur der halbe Umfang. Die Animation legt die Einheitsquadrate aus.",
        "Esatto: 6 · 4 = 24 cm². Non 6 + 4, che sarebbe solo metà perimetro. L'animazione dispone i quadratini unitari.",
        "Exactly: 6 · 4 = 24 cm². Not 6 + 4 — that would be only half the perimeter. The animation lays out the unit squares.",
      ),
    },
    manip: {
      kind: "product",
      title: t("Fliese das Rechteck", "Piastrella il rettangolo", "Tile the rectangle"),
      instruction: t(
        "Stelle Länge und Breite so ein, dass genau 21 Fliesen (cm²) hineinpassen.",
        "Regola lunghezza e larghezza in modo che ci stiano esattamente 21 piastrelle (cm²).",
        "Set length and width so exactly 21 tiles (cm²) fit inside.",
      ),
      controls: [
        { label: t("Länge a", "Lunghezza a", "Length a"), min: 1, max: 10, step: 1, initial: 4, unit: "cm" },
        { label: t("Breite b", "Larghezza b", "Width b"), min: 1, max: 10, step: 1, initial: 4, unit: "cm" },
      ],
      target: 21,
      resultLabel: t("Flächeninhalt A = a · b", "Flächeninhalt A = a · b", "Flächeninhalt A = a · b"),
      resultUnit: "cm²",
      targetLabel: o("21 cm²"),
      success: t("Geschafft: 7 · 3 = 21 cm². Jede Fliese ist ein Einheitsquadrat.", "Fatto: 7 · 3 = 21 cm². Ogni piastrella è un quadratino unitario.", "Done: 7 · 3 = 21 cm². Every tile is one unit square."),
      hint: t("21 = 7 · 3.", "21 = 7 · 3.", "21 = 7 · 3."),
    },
    checkpoint: {
      question: t(
        "Ein Rechteck ist 5 cm × 3 cm. Wie groß ist sein Umfang?",
        "Un rettangolo misura 5 cm × 3 cm. Quanto vale il suo perimetro (Umfang)?",
        "A rectangle is 5 cm × 3 cm. How big is its perimeter (Umfang)?",
      ),
      options: [o("8 cm"), o("15 cm"), o("16 cm"), o("30 cm")],
      answer: 2,
      hint: t("Umfang: alle vier Seiten zusammen, 5 + 3 + 5 + 3.", "Perimetro: tutti e quattro i lati insieme, 5 + 3 + 5 + 3.", "Perimeter: all four sides together, 5 + 3 + 5 + 3."),
      feedback: t("Richtig: U = 16 cm. Fläche wäre 15 cm² — nicht verwechseln!", "Giusto: U = 16 cm. L'area sarebbe 15 cm²: non confonderli!", "Right: U = 16 cm. The area would be 15 cm² — don't mix them up!"),
    },
    tryIt: t(
      "Im Labor „Fliese das Zimmer“ legst du ein ganzes Zimmer aus. Ziel: keine Fliese zu viel kaufen.",
      "Nel laboratorio «Piastrella la stanza» rivesti un'intera stanza. Obiettivo: non comprare neanche una piastrella di troppo.",
      "In the lab 'Tile the room' you tile a whole room. Goal: don't buy a single tile too many.",
    ),
  },

  "542-flaecheneinheiten": {
    mission: t(
      "Teppich-Kauf: 1 m = 100 cm, also ist 1 m² = 100 cm² — oder? Fast jeder sagt zuerst Ja. Deine Mission: Zeichne es nach und finde den echten Faktor zwischen den Flächeneinheiten.",
      "Acquisto di un tappeto: 1 m = 100 cm, quindi 1 m² = 100 cm² — o no? Quasi tutti dicono subito sì. La tua missione: disegnarlo e trovare il vero fattore tra le unità di area (Flächeneinheiten).",
      "Buying a carpet: 1 m = 100 cm, so 1 m² = 100 cm² — right? Almost everyone says yes first. Your mission: draw it and find the real factor between area units (Flächeneinheiten).",
    ),
    predict: {
      question: t(
        "Wie viele Quadrate von 10 cm × 10 cm passen in 1 m²?",
        "Quanti quadrati da 10 cm × 10 cm stanno in 1 m²?",
        "How many 10 cm × 10 cm squares fit into 1 m²?",
      ),
      options: [o("10"), o("100"), o("1.000"), o("10.000")],
      answer: 1,
      hint: t("Entlang jeder Seite passen 10 Stück. Also 10 Reihen.", "Lungo ogni lato ne stanno 10. Quindi 10 file.", "10 fit along each side. So 10 rows."),
      feedback: t(
        "Genau: 10 · 10 = 100 kleine Quadrate. Darum ist der Faktor bei Flächen 100, nicht 10. Die Animation füllt den Quadratmeter.",
        "Esatto: 10 · 10 = 100 quadratini. Ecco perché per le aree il fattore è 100, non 10. L'animazione riempie il metro quadrato.",
        "Exactly: 10 · 10 = 100 small squares. That is why the factor for areas is 100, not 10. The animation fills the square metre.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Quadratmeter in Quadratzentimeter", "Metri quadrati in centimetri quadrati", "Square metres into square centimetres"),
      instruction: t(
        "Stelle die Teppichfläche in m² so ein, dass es genau 40.000 cm² sind.",
        "Regola la superficie del tappeto in m² in modo che siano esattamente 40.000 cm².",
        "Set the carpet area in m² so it is exactly 40,000 cm².",
      ),
      controls: [{ label: t("Fläche", "Superficie", "Area"), min: 1, max: 6, step: 1, initial: 2, unit: "m²" }],
      factor: 10000,
      target: 40000,
      resultLabel: t("In cm²", "In cm²", "In cm²"),
      resultUnit: "cm²",
      targetLabel: o("40.000 cm²"),
      success: t("Stark: 4 m² = 40.000 cm², weil 1 m² = 10.000 cm² ist.", "Bravo: 4 m² = 40.000 cm², perché 1 m² = 10.000 cm².", "Great: 4 m² = 40,000 cm², because 1 m² = 10,000 cm²."),
      hint: t("40.000 : 10.000 = ?", "40.000 : 10.000 = ?", "40,000 : 10,000 = ?"),
    },
    checkpoint: {
      question: t("Wie viele Ar (a) sind 3 Hektar (ha)?", "Quanti Ar (a) sono 3 ettari (ha)?", "How many Ar (a) are 3 hectares (ha)?"),
      options: [o("30 a"), o("300 a"), o("3.000 a"), o("3 a")],
      answer: 1,
      hint: t("1 ha = 100 a.", "1 ha = 100 a.", "1 ha = 100 a."),
      feedback: t("Richtig: 3 ha = 300 a. Jede Stufe der Flächenleiter ist Faktor 100.", "Giusto: 3 ha = 300 a. Ogni gradino della scala delle aree è fattore 100.", "Right: 3 ha = 300 a. Every step of the area ladder is a factor of 100."),
    },
    tryIt: t(
      "Im Labor „Fliese das Zimmer“ rechnest du zwischen m² und cm² um. Ziel: die richtige Fliesenmenge bestellen.",
      "Nel laboratorio «Piastrella la stanza» converti tra m² e cm². Obiettivo: ordinare la quantità giusta di piastrelle.",
      "In the lab 'Tile the room' you convert between m² and cm². Goal: order the right number of tiles.",
    ),
  },

  "542-zerlegen-ergaenzen": {
    mission: t(
      "Kaum ein Zimmer ist ein perfektes Rechteck — deins hat eine L-Form. Deine Mission: Zerlege die L-Figur in Rechtecke oder ergänze das fehlende Stück, und der Flächeninhalt wird leicht.",
      "Quasi nessuna stanza è un rettangolo perfetto: la tua è a forma di L. La tua missione: scomporre (zerlegen) la figura a L in rettangoli o completare (ergänzen) il pezzo mancante, e l'area diventa facile.",
      "Hardly any room is a perfect rectangle — yours is L-shaped. Your mission: split (zerlegen) the L-shape into rectangles or complete (ergänzen) the missing piece, and the area becomes easy.",
    ),
    predict: {
      question: t(
        "Eine L-Figur passt in 8 cm × 6 cm, oben rechts fehlt ein Stück. Welcher Trick hilft?",
        "Una figura a L sta in 8 cm × 6 cm, in alto a destra manca un pezzo. Che trucco aiuta?",
        "An L-shape fits into 8 cm × 6 cm, with a piece missing at the top right. Which trick helps?",
      ),
      options: [
        t("Großes Rechteck minus fehlendes Stück", "Rettangolo grande meno pezzo mancante", "Big rectangle minus the missing piece"),
        t("Alle Seiten addieren, das ist die Fläche", "Sommo tutti i lati: quella è l'area", "Add all sides, that is the area"),
        t("8 · 6, das fehlende Stück ignorieren", "8 · 6, ignorando il pezzo mancante", "8 · 6, ignore the missing piece"),
        t("Geht nicht, L-Formen haben keine Fläche", "Impossibile, le forme a L non hanno area", "Impossible, L-shapes have no area"),
      ],
      answer: 0,
      hint: t("Ergänzen heißt: erst komplett machen, dann das Extra wegnehmen.", "Ergänzen vuol dire: prima completi, poi togli l'extra.", "Ergänzen means: complete it first, then take the extra away."),
      feedback: t(
        "Genau: Ergänzen — 48 cm² minus fehlendes Stück. Die Animation zeigt Zerlegen und Ergänzen nebeneinander.",
        "Esatto: ergänzen — 48 cm² meno il pezzo mancante. L'animazione mostra zerlegen ed ergänzen uno accanto all'altro.",
        "Exactly: ergänzen — 48 cm² minus the missing piece. The animation shows zerlegen and ergänzen side by side.",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Das fehlende Stück steuern", "Controllare il pezzo mancante", "Control the missing piece"),
      instruction: t(
        "Die L-Figur passt in 8 cm × 6 cm = 48 cm². Das fehlende Stück ist x cm breit und 3 cm hoch. Stelle x so ein, dass die L-Fläche genau 42 cm² ist.",
        "La figura a L sta in 8 cm × 6 cm = 48 cm². Il pezzo mancante è largo x cm e alto 3 cm. Regola x in modo che l'area a L sia esattamente 42 cm².",
        "The L-shape fits into 8 cm × 6 cm = 48 cm². The missing piece is x cm wide and 3 cm high. Set x so the L-area is exactly 42 cm².",
      ),
      controls: [{ label: t("Breite des fehlenden Stücks x", "Larghezza del pezzo mancante x", "Width of the missing piece x"), min: 0, max: 6, step: 1, initial: 0, unit: "cm" }],
      factor: -3,
      offset: 48,
      target: 42,
      resultLabel: t("L-Fläche: 48 − 3 · x", "Area a L: 48 − 3 · x", "L-area: 48 − 3 · x"),
      resultUnit: "cm²",
      targetLabel: o("42 cm²"),
      success: t("Geschafft: x = 2, fehlendes Stück 2 · 3 = 6 cm², L-Fläche 48 − 6 = 42 cm².", "Fatto: x = 2, pezzo mancante 2 · 3 = 6 cm², area a L 48 − 6 = 42 cm².", "Done: x = 2, missing piece 2 · 3 = 6 cm², L-area 48 − 6 = 42 cm²."),
      hint: t("48 − 42 = 6 muss das fehlende Stück sein. 6 : 3 = ?", "48 − 42 = 6 deve essere il pezzo mancante. 6 : 3 = ?", "48 − 42 = 6 must be the missing piece. 6 : 3 = ?"),
    },
    checkpoint: {
      question: t(
        "Eine L-Figur besteht aus 4 cm × 3 cm plus 2 cm × 2 cm. Ihr Flächeninhalt?",
        "Una figura a L è formata da 4 cm × 3 cm più 2 cm × 2 cm. La sua area?",
        "An L-shape consists of 4 cm × 3 cm plus 2 cm × 2 cm. Its area?",
      ),
      options: [o("11 cm²"), o("16 cm²"), o("20 cm²"), o("24 cm²")],
      answer: 1,
      hint: t("Zerlegen: 12 + 4.", "Scomponi: 12 + 4.", "Split it: 12 + 4."),
      feedback: t("Richtig: 12 cm² + 4 cm² = 16 cm².", "Giusto: 12 cm² + 4 cm² = 16 cm².", "Right: 12 cm² + 4 cm² = 16 cm²."),
    },
    tryIt: t(
      "Im Labor „Fliese das Zimmer“ fliest du auch L-förmige Zimmer. Ziel: zerlegen oder ergänzen — du wählst den schnelleren Weg.",
      "Nel laboratorio «Piastrella la stanza» rivesti anche stanze a L. Obiettivo: zerlegen o ergänzen — scegli tu la via più veloce.",
      "In the lab 'Tile the room' you also tile L-shaped rooms. Goal: zerlegen or ergänzen — you choose the faster way.",
    ),
  },

  "542-quader-oberflaeche": {
    mission: t(
      "Geschenkbox bekleben: Wie viel Papier brauchst du für alle Seiten? Deine Mission: Klappe den Quader zum Netz auf — dann ist die Oberfläche nur noch eine Flächenaufgabe.",
      "Rivesti una scatola regalo: quanta carta ti serve per tutti i lati? La tua missione: aprire il Quader (parallelepipedo) nel suo Netz (sviluppo) — poi la superficie (Oberfläche) è solo un problema di aree.",
      "Covering a gift box: how much paper do you need for all sides? Your mission: unfold the Quader (cuboid) into its Netz (net) — then the surface (Oberfläche) is just an area problem.",
    ),
    predict: {
      question: t(
        "Ein Quader hat 6 Flächen. Wie viele verschiedene Flächengrößen gibt es höchstens?",
        "Un Quader ha 6 facce. Quante grandezze di faccia diverse ci sono al massimo?",
        "A Quader has 6 faces. How many different face sizes are there at most?",
      ),
      options: [o("6"), o("3"), o("2"), o("1")],
      answer: 1,
      hint: t("Gegenüberliegende Flächen sind gleich groß — Paare!", "Le facce opposte sono uguali: coppie!", "Opposite faces are equal — pairs!"),
      feedback: t(
        "Genau: 3 Paare, also höchstens 3 Größen: a·b, a·c und b·c. Die Animation klappt das Netz auf.",
        "Esatto: 3 coppie, quindi al massimo 3 grandezze: a·b, a·c e b·c. L'animazione apre lo sviluppo (Netz).",
        "Exactly: 3 pairs, so at most 3 sizes: a·b, a·c and b·c. The animation unfolds the net (Netz).",
      ),
    },
    manip: {
      kind: "scale",
      title: t("Boxhöhe steuern", "Regolare l'altezza della scatola", "Control the box height"),
      instruction: t(
        "Die Box hat a = 3 cm, b = 2 cm. Stelle die Höhe c so ein, dass die Oberfläche genau 32 cm² ist: O = 2 · (3·2 + 3·c + 2·c).",
        "La scatola ha a = 3 cm, b = 2 cm. Regola l'altezza c in modo che la superficie sia esattamente 32 cm²: O = 2 · (3·2 + 3·c + 2·c).",
        "The box has a = 3 cm, b = 2 cm. Set the height c so the surface is exactly 32 cm²: O = 2 · (3·2 + 3·c + 2·c).",
      ),
      controls: [{ label: t("Höhe c", "Altezza c", "Height c"), min: 1, max: 6, step: 1, initial: 1, unit: "cm" }],
      factor: 10,
      offset: 12,
      target: 32,
      resultLabel: t("Oberfläche O", "Oberfläche O", "Oberfläche O"),
      resultUnit: "cm²",
      targetLabel: o("32 cm²"),
      success: t("Stark: c = 2 cm, O = 2 · (6 + 6 + 4) = 32 cm² Papier.", "Bravo: c = 2 cm, O = 2 · (6 + 6 + 4) = 32 cm² di carta.", "Great: c = 2 cm, O = 2 · (6 + 6 + 4) = 32 cm² of paper."),
      hint: t("32 − 12 = 20, und 20 : 10 = ?", "32 − 12 = 20, e 20 : 10 = ?", "32 − 12 = 20, and 20 : 10 = ?"),
    },
    checkpoint: {
      question: t(
        "Quader mit a = 2 cm, b = 3 cm, c = 4 cm. Seine Oberfläche O?",
        "Quader con a = 2 cm, b = 3 cm, c = 4 cm. La sua superficie O?",
        "Quader with a = 2 cm, b = 3 cm, c = 4 cm. Its surface O?",
      ),
      options: [o("24 cm²"), o("52 cm²"), o("26 cm²"), o("48 cm²")],
      answer: 1,
      hint: t("Paare: 2·3 = 6, 2·4 = 8, 3·4 = 12. Summe mal 2.", "Coppie: 2·3 = 6, 2·4 = 8, 3·4 = 12. Somma per 2.", "Pairs: 2·3 = 6, 2·4 = 8, 3·4 = 12. Sum times 2."),
      feedback: t("Richtig: O = 2 · (6 + 8 + 12) = 52 cm².", "Giusto: O = 2 · (6 + 8 + 12) = 52 cm².", "Right: O = 2 · (6 + 8 + 12) = 52 cm²."),
    },
    tryIt: t(
      "Im Labor „Fliese das Zimmer“ wird aus Fläche Oberfläche. Ziel: das Netz eines Quaders fehlerfrei auslegen.",
      "Nel laboratorio «Piastrella la stanza» l'area diventa superficie. Obiettivo: disporre senza errori lo sviluppo di un Quader.",
      "In the lab 'Tile the room', area becomes surface. Goal: lay out the net of a Quader without a mistake.",
    ),
  },
  // fase 5: Klasse 6
  ...interactionsK6A,
  ...interactionsK6B,
};
