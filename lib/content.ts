// Contenuti come dati strutturati, separati dai componenti.
// Per aggiungere un blocco: aggiungere un Block con le sue lezioni qui,
// senza toccare le pagine. Testi originali, allineati al LehrplanPLUS.
import type { L } from "./i18n";

export type Visual =
  | { kind: "place"; n: number; highlightPos?: number; showValues?: boolean }
  | { kind: "line"; min: number; max: number; step: number; markers: { v: number; label?: string; tone?: "a" | "b" | "c" }[]; bracket?: [number, number] }
  | { kind: "round"; n: number; place: number }
  | { kind: "betrag"; values: number[] };

export interface AnimStep { caption: L; visual: Visual }
export interface Lesson {
  id: string;
  minutes: number;
  title: L;
  hook: L;
  explain: L[];
  terms: { de: string; gloss: L }[];
  animation: AnimStep[];
  example: { question: L; steps: L[] };
  mistake: L;
  remember: [L, L, L];
  check: { question: L; options: string[]; answer: number; explain: L };
}
export interface Block {
  code: string;
  nameDe: string;
  hours: number;
  short: L;
  available: boolean;
  lessons: Lesson[];
  labTitle?: L;
}

const t = (de: string, it: string, en: string): L => ({ de, it, en });

export const blocks: Block[] = [
  {
    code: "5.1.1",
    nameDe: "Natürliche Zahlen und ihre Erweiterung zu den ganzen Zahlen",
    hours: 12,
    short: t(
      "Große Zahlen, Zahlengerade, Runden — und warum es negative Zahlen gibt.",
      "Numeri grandi, retta numerica, arrotondamento — e perché esistono i numeri negativi.",
      "Big numbers, the number line, rounding — and why negative numbers exist."
    ),
    available: true,
    labTitle: t("Die lebendige Zahlengerade", "La retta numerica viva", "The living number line"),
    lessons: [
      {
        id: "grosse-zahlen",
        minutes: 12,
        title: t("Große Zahlen und Stellenwert", "Numeri grandi e valore posizionale", "Big numbers and place value"),
        hook: t(
          "In München leben etwa 1.500.000 Menschen. Wie liest du so eine Zahl — und warum ist die 5 darin viel mehr wert als eine 5 allein?",
          "A Monaco vivono circa 1.500.000 persone. Come si legge un numero così — e perché quel 5 vale molto più di un 5 da solo?",
          "About 1,500,000 people live in Munich. How do you read a number like that — and why is that 5 worth much more than a 5 on its own?"
        ),
        explain: [
          t(
            "Unser Zahlensystem hat nur zehn Ziffern: 0 bis 9. Große Zahlen entstehen durch die Stelle: Jede Stelle ist zehnmal so viel wert wie die Stelle rechts von ihr. Das heißt Stellenwertsystem.",
            "Il nostro sistema ha solo dieci cifre: da 0 a 9. I numeri grandi nascono dalla posizione: ogni posizione vale dieci volte quella alla sua destra. Si chiama Stellenwertsystem (sistema posizionale).",
            "Our number system has only ten digits: 0 to 9. Big numbers come from position: each place is worth ten times the place to its right. This is the Stellenwertsystem (place-value system)."
          ),
          t(
            "Von rechts gezählt: Einer, Zehner, Hunderter, Tausender, Zehntausender, Hunderttausender, Millionen. Punkte trennen die Dreiergruppen, damit du die Zahl schneller lesen kannst: 4.721.305.",
            "Contando da destra: unità (Einer), decine (Zehner), centinaia (Hunderter), migliaia (Tausender) e così via. I punti separano i gruppi di tre cifre: 4.721.305 si legge molto più in fretta.",
            "Counting from the right: ones (Einer), tens (Zehner), hundreds (Hunderter), thousands (Tausender) and so on. Dots separate groups of three digits: 4.721.305 is much easier to read."
          ),
          t(
            "Die Null ist kein „Nichts“: Sie hält eine Stelle frei. 305 ist etwas ganz anderes als 35 — die Null schiebt die 3 auf die Hunderterstelle.",
            "Lo zero non è «niente»: tiene libera una posizione. 305 è molto diverso da 35 — lo zero spinge il 3 nella posizione delle centinaia.",
            "Zero is not 'nothing': it holds a place open. 305 is very different from 35 — the zero pushes the 3 into the hundreds place."
          ),
        ],
        terms: [
          { de: "Stellenwertsystem", gloss: t("Jede Stelle ist 10× die Stelle rechts.", "Ogni posizione vale 10× quella a destra.", "Each place is 10× the place to its right.") },
          { de: "Ziffer", gloss: t("Ein einzelnes Zeichen 0–9.", "Un singolo simbolo da 0 a 9.", "A single symbol 0–9.") },
          { de: "natürliche Zahlen", gloss: t("1, 2, 3, 4, … zum Zählen.", "1, 2, 3, 4, … per contare.", "1, 2, 3, 4, … for counting.") },
        ],
        animation: [
          {
            caption: t("Die Zahl 4.721. Jede Ziffer steht an einer Stelle.", "Il numero 4.721. Ogni cifra sta in una posizione.", "The number 4.721. Each digit sits in a place."),
            visual: { kind: "place", n: 4721 },
          },
          {
            caption: t("Die 7 steht an der Hunderterstelle. Sie ist 700 wert, nicht 7.", "Il 7 sta nella posizione delle centinaia. Vale 700, non 7.", "The 7 is in the hundreds place. It is worth 700, not 7."),
            visual: { kind: "place", n: 4721, highlightPos: 2 },
          },
          {
            caption: t("Zerlegt: 4.721 = 4.000 + 700 + 20 + 1.", "Scomposto: 4.721 = 4.000 + 700 + 20 + 1.", "Split up: 4.721 = 4.000 + 700 + 20 + 1."),
            visual: { kind: "place", n: 4721, showValues: true },
          },
          {
            caption: t("Jetzt 40.721: Die 4 rutscht eine Stelle nach links und ist plötzlich 40.000 wert.", "Ora 40.721: il 4 si sposta di una posizione a sinistra e improvvisamente vale 40.000.", "Now 40.721: the 4 moves one place left and is suddenly worth 40.000."),
            visual: { kind: "place", n: 40721, highlightPos: 4 },
          },
          {
            caption: t("Und die Null in 40.721 hält die Tausenderstelle frei: 40.000 + 0 + 700 + 20 + 1.", "E lo zero in 40.721 tiene libera la posizione delle migliaia: 40.000 + 0 + 700 + 20 + 1.", "And the zero in 40.721 holds the thousands place: 40.000 + 0 + 700 + 20 + 1."),
            visual: { kind: "place", n: 40721, showValues: true },
          },
        ],
        example: {
          question: t("Welchen Wert hat die Ziffer 6 in der Zahl 362.508?", "Che valore ha la cifra 6 nel numero 362.508?", "What is the value of the digit 6 in 362.508?"),
          steps: [
            t("Stellen von rechts zählen: 8 Einer, 0 Zehner, 5 Hunderter, 2 Tausender, 6 Zehntausender, 3 Hunderttausender.", "Conta le posizioni da destra: 8 unità, 0 decine, 5 centinaia, 2 migliaia, 6 decine di migliaia, 3 centinaia di migliaia.", "Count places from the right: 8 ones, 0 tens, 5 hundreds, 2 thousands, 6 ten-thousands, 3 hundred-thousands."),
            t("Die 6 steht an der Zehntausenderstelle.", "Il 6 sta nella posizione delle decine di migliaia.", "The 6 is in the ten-thousands place."),
            t("Also ist sie 6 · 10.000 = 60.000 wert.", "Quindi vale 6 · 10.000 = 60.000.", "So it is worth 6 · 10.000 = 60.000."),
          ],
        },
        mistake: t(
          "„Die 7 in 4.721 ist 7 wert.“ Nein — die Ziffer ist 7, ihr Wert ist 700. Ziffer und Wert sind zwei verschiedene Dinge.",
          "«Il 7 in 4.721 vale 7.» No — la cifra è 7, il suo valore è 700. Cifra e valore sono due cose diverse.",
          "'The 7 in 4.721 is worth 7.' No — the digit is 7, its value is 700. Digit and value are two different things."
        ),
        remember: [
          t("Jede Stelle ist 10× die Stelle rechts von ihr.", "Ogni posizione vale 10× quella alla sua destra.", "Each place is worth 10× the place to its right."),
          t("Punkte trennen Dreiergruppen: Tausender, Millionen.", "I punti separano gruppi di tre: migliaia, milioni.", "Dots separate groups of three: thousands, millions."),
          t("Die Null hält eine Stelle frei — sie darf nicht fehlen.", "Lo zero tiene libera una posizione — non può mancare.", "Zero holds a place open — it must not be missing."),
        ],
        check: {
          question: t("Welchen Wert hat die 3 in 53.914?", "Che valore ha il 3 in 53.914?", "What is the value of the 3 in 53.914?"),
          options: ["3", "300", "3.000", "30.000"],
          answer: 2,
          explain: t("Die 3 steht an der Tausenderstelle: 3 · 1.000 = 3.000.", "Il 3 sta nella posizione delle migliaia: 3 · 1.000 = 3.000.", "The 3 is in the thousands place: 3 · 1.000 = 3.000."),
        },
      },
      {
        id: "zahlengerade",
        minutes: 12,
        title: t("Die Zahlengerade und ihre Skala", "La retta numerica e la sua scala", "The number line and its scale"),
        hook: t(
          "Ein Thermometer, ein Lineal, eine Zeitleiste: Überall stehen Zahlen auf einer Linie. Wer die Skala lesen kann, findet jede Zahl — auch die, die nicht beschriftet sind.",
          "Un termometro, un righello, una linea del tempo: ovunque i numeri stanno su una linea. Chi sa leggere la scala trova ogni numero — anche quelli senza etichetta.",
          "A thermometer, a ruler, a timeline: numbers sit on a line everywhere. If you can read the scale, you can find every number — even the unlabelled ones."
        ),
        explain: [
          t(
            "Auf der Zahlengeraden wird es nach rechts immer größer, nach links immer kleiner. Gleiche Abstände bedeuten gleiche Unterschiede — das ist die Skala.",
            "Sulla Zahlengerade (retta numerica) verso destra i numeri crescono, verso sinistra diminuiscono. Distanze uguali significano differenze uguali: questa è la scala.",
            "On the Zahlengerade (number line) numbers grow to the right and shrink to the left. Equal distances mean equal differences — that is the scale."
          ),
          t(
            "Die Skala entscheidet, was ein Strich wert ist. Zwischen 0 und 100 können 10 Striche liegen: Dann ist jeder Strich 10 wert. Zähle nie nur Striche — rechne mit dem Abstand.",
            "La scala decide quanto vale un segno. Tra 0 e 100 possono esserci 10 segni: allora ogni segno vale 10. Non contare mai solo i segni — usa la distanza tra due segni.",
            "The scale decides what one tick is worth. Between 0 and 100 there may be 10 ticks: then each tick is worth 10. Never just count ticks — use the distance between them."
          ),
          t(
            "Zwischen zwei natürlichen Zahlen liegen immer noch mehr Zahlen, zum Beispiel 3,5 zwischen 3 und 4. Die Zahlengerade hat keine Lücken.",
            "Tra due numeri naturali ci sono sempre altri numeri, per esempio 3,5 tra 3 e 4. La retta numerica non ha buchi.",
            "Between two natural numbers there are always more numbers, for example 3,5 between 3 and 4. The number line has no gaps."
          ),
        ],
        terms: [
          { de: "Zahlengerade", gloss: t("Linie, auf der alle Zahlen der Größe nach stehen.", "Linea su cui tutti i numeri stanno in ordine.", "Line where all numbers stand in order.") },
          { de: "Skala", gloss: t("Abstand zwischen zwei Strichen.", "Distanza tra due segni.", "Distance between two ticks.") },
          { de: "Ordnung", gloss: t("Links = kleiner, rechts = größer.", "Sinistra = più piccolo, destra = più grande.", "Left = smaller, right = bigger.") },
        ],
        animation: [
          {
            caption: t("Eine Zahlengerade von 0 bis 10. Jeder Strich ist 1 wert.", "Una retta da 0 a 10. Ogni segno vale 1.", "A number line from 0 to 10. Each tick is worth 1."),
            visual: { kind: "line", min: 0, max: 10, step: 1, markers: [] },
          },
          {
            caption: t("Die 4 steht vier Striche rechts von der 0. Rechts heißt: größer.", "Il 4 sta quattro segni a destra dello 0. Destra significa: più grande.", "4 stands four ticks right of 0. Right means: bigger."),
            visual: { kind: "line", min: 0, max: 10, step: 1, markers: [{ v: 4, tone: "a" }] },
          },
          {
            caption: t("Jetzt dieselbe Linie, aber von 0 bis 100. Jeder Strich ist jetzt 10 wert.", "Ora la stessa linea, ma da 0 a 100. Ora ogni segno vale 10.", "Now the same line, but from 0 to 100. Now each tick is worth 10."),
            visual: { kind: "line", min: 0, max: 100, step: 10, markers: [] },
          },
          {
            caption: t("Vier Striche rechts von 0 ist hier nicht 4, sondern 40. Die Skala entscheidet!", "Quattro segni a destra dello 0 qui non è 4, ma 40. Decide la scala!", "Four ticks right of 0 is not 4 here, but 40. The scale decides!"),
            visual: { kind: "line", min: 0, max: 100, step: 10, markers: [{ v: 40, tone: "a" }] },
          },
          {
            caption: t("Und zwischen 30 und 40 liegt zum Beispiel 35 — genau in der Mitte.", "E tra 30 e 40 c'è per esempio 35 — esattamente in mezzo.", "And between 30 and 40 lies, for example, 35 — exactly in the middle."),
            visual: { kind: "line", min: 0, max: 100, step: 10, markers: [{ v: 35, tone: "b" }] },
          },
        ],
        example: {
          question: t("Auf einer Zahlengeraden von 0 bis 1.000 ist jeder Strich 100 wert. Der markierte Punkt liegt 7 Striche rechts von 0. Welche Zahl ist es?", "Su una retta da 0 a 1.000 ogni segno vale 100. Il punto segnato sta 7 segni a destra dello 0. Che numero è?", "On a number line from 0 to 1.000 each tick is worth 100. The marked point is 7 ticks right of 0. Which number is it?"),
          steps: [
            t("Skala lesen: 1 Strich = 100.", "Leggi la scala: 1 segno = 100.", "Read the scale: 1 tick = 100."),
            t("7 Striche sind 7 · 100 = 700.", "7 segni sono 7 · 100 = 700.", "7 ticks are 7 · 100 = 700."),
            t("Start bei 0: 0 + 700 = 700.", "Partendo da 0: 0 + 700 = 700.", "Starting at 0: 0 + 700 = 700."),
          ],
        },
        mistake: t(
          "Striche zählen statt Skala lesen: „4 Striche, also 4.“ Wenn jeder Strich 10 wert ist, sind 4 Striche 40. Schau immer zuerst: Was ist ein Strich wert, und wo startet die Linie?",
          "Contare i segni invece di leggere la scala: «4 segni, quindi 4.» Se ogni segno vale 10, 4 segni sono 40. Guarda sempre prima: quanto vale un segno, e da dove parte la linea?",
          "Counting ticks instead of reading the scale: '4 ticks, so 4.' If each tick is worth 10, 4 ticks are 40. Always check first: what is one tick worth, and where does the line start?"
        ),
        remember: [
          t("Rechts = größer, links = kleiner.", "Destra = più grande, sinistra = più piccolo.", "Right = bigger, left = smaller."),
          t("Gleiche Abstände, gleiche Unterschiede.", "Distanze uguali, differenze uguali.", "Equal distances, equal differences."),
          t("Erst die Skala lesen, dann zählen.", "Prima leggi la scala, poi conta.", "Read the scale first, then count."),
        ],
        check: {
          question: t("Zahlengerade von 0 bis 50, jeder Strich 5 wert. Ein Punkt liegt 6 Striche rechts von 0. Welche Zahl?", "Retta da 0 a 50, ogni segno vale 5. Un punto sta 6 segni a destra dello 0. Che numero è?", "Number line 0 to 50, each tick worth 5. A point is 6 ticks right of 0. Which number?"),
          options: ["6", "11", "30", "35"],
          answer: 2,
          explain: t("6 Striche · 5 = 30.", "6 segni · 5 = 30.", "6 ticks · 5 = 30."),
        },
      },
      {
        id: "runden",
        minutes: 11,
        title: t("Runden: Zahlen sinnvoll abkürzen", "Runden: arrotondare con senso", "Rounding: shortening numbers sensibly"),
        hook: t(
          "„Etwa 1.500.000 Einwohner“ — niemand zählt jeden einzelnen. Runden macht Zahlen kürzer und ehrlicher: Es zeigt, wie genau wir es wirklich wissen.",
          "«Circa 1.500.000 abitanti» — nessuno li conta uno per uno. Arrotondare rende i numeri più brevi e più onesti: mostra quanto sappiamo davvero.",
          "'About 1.500.000 inhabitants' — nobody counts every single one. Rounding makes numbers shorter and more honest: it shows how exact we really are."
        ),
        explain: [
          t(
            "Beim Runden ersetzt du eine Zahl durch die nächste „glatte“ Zahl: den nächsten Zehner, Hunderter oder Tausender. Welche von beiden näher liegt, entscheidet die Ziffer direkt rechts von der Rundungsstelle.",
            "Arrotondare (Runden) significa sostituire un numero con il numero «tondo» più vicino: la decina, il centinaio o il migliaio più vicino. Decide la cifra subito a destra della posizione di arrotondamento.",
            "Rounding (Runden) means replacing a number with the nearest 'round' number: the nearest ten, hundred or thousand. The digit directly right of the rounding place decides."
          ),
          t(
            "Die Regel: 0, 1, 2, 3, 4 — abrunden, die Stelle bleibt. 5, 6, 7, 8, 9 — aufrunden, die Stelle wird um 1 größer. Alles rechts von der Rundungsstelle wird zu Nullen.",
            "La regola: 0, 1, 2, 3, 4 — arrotonda giù, la posizione resta. 5, 6, 7, 8, 9 — arrotonda su, la posizione aumenta di 1. Tutto a destra diventa zero.",
            "The rule: 0, 1, 2, 3, 4 — round down, the place stays. 5, 6, 7, 8, 9 — round up, the place grows by 1. Everything to the right becomes zeros."
          ),
          t(
            "Das Zeichen ≈ heißt „ungefähr gleich“: 4.721 ≈ 4.700 (auf Hunderter gerundet).",
            "Il simbolo ≈ significa «circa uguale»: 4.721 ≈ 4.700 (arrotondato alle centinaia).",
            "The sign ≈ means 'approximately equal': 4.721 ≈ 4.700 (rounded to hundreds)."
          ),
        ],
        terms: [
          { de: "runden", gloss: t("Auf Zehner, Hunderter … abkürzen.", "Accorciare a decine, centinaia…", "Shorten to tens, hundreds …") },
          { de: "abrunden / aufrunden", gloss: t("Nach unten / nach oben runden.", "Arrotondare giù / su.", "Round down / round up.") },
          { de: "≈", gloss: t("„ungefähr gleich“", "«circa uguale»", "'approximately equal'") },
        ],
        animation: [
          {
            caption: t("47 auf Zehner runden: Die Nachbarn sind 40 und 50.", "Arrotonda 47 alle decine: i vicini sono 40 e 50.", "Round 47 to tens: the neighbours are 40 and 50."),
            visual: { kind: "round", n: 47, place: 10 },
          },
          {
            caption: t("47 liegt näher bei 50 als bei 40. Also: 47 ≈ 50. Die 7 rechts von der Zehnerstelle sagt „aufrunden“.", "47 è più vicino a 50 che a 40. Quindi: 47 ≈ 50. Il 7 a destra delle decine dice «su».", "47 is closer to 50 than to 40. So: 47 ≈ 50. The 7 right of the tens place says 'round up'."),
            visual: { kind: "round", n: 47, place: 10 },
          },
          {
            caption: t("Jetzt 4.721 auf Hunderter: Nachbarn 4.700 und 4.800.", "Ora 4.721 alle centinaia: vicini 4.700 e 4.800.", "Now 4.721 to hundreds: neighbours 4.700 and 4.800."),
            visual: { kind: "round", n: 4721, place: 100 },
          },
          {
            caption: t("Rechts von der Hunderterstelle steht die 2 — abrunden: 4.721 ≈ 4.700.", "A destra delle centinaia c'è il 2 — giù: 4.721 ≈ 4.700.", "Right of the hundreds place is 2 — round down: 4.721 ≈ 4.700."),
            visual: { kind: "round", n: 4721, place: 100 },
          },
          {
            caption: t("Und 4.750? Genau in der Mitte. Regel: ab 5 aufrunden, also 4.750 ≈ 4.800.", "E 4.750? Esattamente in mezzo. Regola: dal 5 in su si arrotonda su, quindi 4.750 ≈ 4.800.", "And 4.750? Exactly in the middle. Rule: 5 and up rounds up, so 4.750 ≈ 4.800."),
            visual: { kind: "round", n: 4750, place: 100 },
          },
        ],
        example: {
          question: t("Runde 36.482 auf Tausender.", "Arrotonda 36.482 alle migliaia.", "Round 36.482 to thousands."),
          steps: [
            t("Rundungsstelle markieren: die 6 (Tausender).", "Segna la posizione: il 6 (migliaia).", "Mark the rounding place: the 6 (thousands)."),
            t("Ziffer rechts davon: 4. Das heißt abrunden.", "Cifra a destra: 4. Significa arrotondare giù.", "Digit to its right: 4. That means round down."),
            t("Die 6 bleibt, alles rechts wird Null: 36.482 ≈ 36.000.", "Il 6 resta, tutto a destra diventa zero: 36.482 ≈ 36.000.", "The 6 stays, everything right becomes zero: 36.482 ≈ 36.000."),
          ],
        },
        mistake: t(
          "An der falschen Stelle runden: „36.482 auf Tausender ≈ 36.500“ — das wäre auf Hunderter gerundet. Markiere die Rundungsstelle immer zuerst, bevor du irgendetwas anschaust.",
          "Arrotondare alla posizione sbagliata: «36.482 alle migliaia ≈ 36.500» — quello è arrotondato alle centinaia. Segna sempre prima la posizione.",
          "Rounding to the wrong place: '36.482 to thousands ≈ 36.500' — that is rounded to hundreds. Always mark the rounding place first."
        ),
        remember: [
          t("Zuerst die Rundungsstelle markieren.", "Prima segna la posizione di arrotondamento.", "Mark the rounding place first."),
          t("Nur die Ziffer direkt rechts entscheidet: 0–4 runter, 5–9 rauf.", "Decide solo la cifra subito a destra: 0–4 giù, 5–9 su.", "Only the digit directly right decides: 0–4 down, 5–9 up."),
          t("Alles rechts von der Stelle wird zu Nullen.", "Tutto a destra della posizione diventa zero.", "Everything right of the place becomes zeros."),
        ],
        check: {
          question: t("Runde 8.356 auf Hunderter.", "Arrotonda 8.356 alle centinaia.", "Round 8.356 to hundreds."),
          options: ["8.300", "8.360", "8.400", "8.000"],
          answer: 2,
          explain: t("Hunderterstelle ist die 3, rechts davon steht 5 — aufrunden: 8.400.", "La posizione delle centinaia è il 3, a destra c'è 5 — su: 8.400.", "The hundreds digit is 3, to its right is 5 — round up: 8.400."),
        },
      },
      {
        id: "ganze-zahlen-betrag",
        minutes: 14,
        title: t("Ganze Zahlen und der Betrag", "Numeri interi e il Betrag", "Integers and the Betrag"),
        hook: t(
          "−3 °C im Winter, ein Konto mit −50 €, ein Aufzug ins Untergeschoss −2: Unter null geht es weiter. Dafür brauchen wir neue Zahlen.",
          "−3 °C in inverno, un conto a −50 €, un ascensore al piano −2: sotto lo zero si continua. Servono numeri nuovi.",
          "−3 °C in winter, an account at −50 €, a lift to floor −2: below zero, numbers continue. We need new numbers for that."
        ),
        explain: [
          t(
            "Die ganzen Zahlen sind …, −3, −2, −1, 0, 1, 2, 3, … Auf der Zahlengeraden liegen die negativen Zahlen links von der Null. Je weiter links, desto kleiner die Zahl.",
            "I numeri interi (ganze Zahlen) sono …, −3, −2, −1, 0, 1, 2, 3, … Sulla retta i negativi stanno a sinistra dello zero. Più a sinistra, più piccolo è il numero.",
            "The integers (ganze Zahlen) are …, −3, −2, −1, 0, 1, 2, 3, … On the number line, negatives lie left of zero. The further left, the smaller the number."
          ),
          t(
            "Deshalb ist −8 kleiner als −3, obwohl 8 größer ist als 3: −8 °C ist kälter als −3 °C. Das Minuszeichen dreht den Vergleich um.",
            "Per questo −8 è più piccolo di −3, anche se 8 è più grande di 3: −8 °C è più freddo di −3 °C. Il segno meno ribalta il confronto.",
            "That is why −8 is smaller than −3, even though 8 is bigger than 3: −8 °C is colder than −3 °C. The minus sign flips the comparison."
          ),
          t(
            "Der Betrag einer Zahl ist ihr Abstand zur Null: |−8| = 8 und |8| = 8. Ein Abstand ist nie negativ. Gegenzahlen wie −5 und +5 haben denselben Betrag.",
            "Il Betrag di un numero è la sua distanza dallo zero: |−8| = 8 e |8| = 8. Una distanza non è mai negativa. Numeri opposti (Gegenzahlen) come −5 e +5 hanno lo stesso Betrag.",
            "The Betrag of a number is its distance from zero: |−8| = 8 and |8| = 8. A distance is never negative. Opposite numbers (Gegenzahlen) like −5 and +5 have the same Betrag."
          ),
        ],
        terms: [
          { de: "ganze Zahlen", gloss: t("…, −2, −1, 0, 1, 2, …", "…, −2, −1, 0, 1, 2, …", "…, −2, −1, 0, 1, 2, …") },
          { de: "Betrag |x|", gloss: t("Abstand zur Null, nie negativ.", "Distanza dallo zero, mai negativa.", "Distance from zero, never negative.") },
          { de: "Gegenzahl", gloss: t("−5 ist die Gegenzahl von +5.", "−5 è l'opposto di +5.", "−5 is the opposite of +5.") },
        ],
        animation: [
          {
            caption: t("Die Zahlengerade geht links von der Null weiter: −1, −2, −3 …", "La retta continua a sinistra dello zero: −1, −2, −3 …", "The number line continues left of zero: −1, −2, −3 …"),
            visual: { kind: "line", min: -10, max: 10, step: 1, markers: [] },
          },
          {
            caption: t("−3 und −8: Welche Zahl ist größer? Die weiter rechts: −3.", "−3 e −8: qual è più grande? Quello più a destra: −3.", "−3 and −8: which is bigger? The one further right: −3."),
            visual: { kind: "line", min: -10, max: 10, step: 1, markers: [{ v: -3, tone: "a" }, { v: -8, tone: "b" }] },
          },
          {
            caption: t("Der Betrag von −8 ist der Abstand zur Null: 8 Schritte. |−8| = 8.", "Il Betrag di −8 è la distanza dallo zero: 8 passi. |−8| = 8.", "The Betrag of −8 is the distance to zero: 8 steps. |−8| = 8."),
            visual: { kind: "betrag", values: [-8] },
          },
          {
            caption: t("Auch +8 ist 8 Schritte von der Null entfernt: |8| = 8. −8 und +8 sind Gegenzahlen.", "Anche +8 è a 8 passi dallo zero: |8| = 8. −8 e +8 sono opposti.", "+8 is also 8 steps from zero: |8| = 8. −8 and +8 are opposites."),
            visual: { kind: "betrag", values: [-8, 8] },
          },
          {
            caption: t("Ordnen heißt: von links nach rechts lesen. −8 < −3 < 0 < 5.", "Ordinare significa leggere da sinistra a destra. −8 < −3 < 0 < 5.", "Ordering means reading left to right. −8 < −3 < 0 < 5."),
            visual: { kind: "line", min: -10, max: 10, step: 1, markers: [{ v: -8, tone: "b" }, { v: -3, tone: "a" }, { v: 0, tone: "c" }, { v: 5, tone: "a" }] },
          },
        ],
        example: {
          question: t("Ordne: 4, −6, 0, −1, 7. Und wie groß ist |−6|?", "Ordina: 4, −6, 0, −1, 7. E quanto vale |−6|?", "Order: 4, −6, 0, −1, 7. And what is |−6|?"),
          steps: [
            t("Auf der Zahlengeraden von links nach rechts: erst die Negativen, dann 0, dann die Positiven.", "Sulla retta da sinistra a destra: prima i negativi, poi 0, poi i positivi.", "On the number line left to right: negatives first, then 0, then positives."),
            t("Bei den Negativen ist −6 weiter links als −1, also kleiner: −6 < −1 < 0 < 4 < 7.", "Tra i negativi, −6 è più a sinistra di −1, quindi più piccolo: −6 < −1 < 0 < 4 < 7.", "Among the negatives, −6 is further left than −1, so smaller: −6 < −1 < 0 < 4 < 7."),
            t("|−6| ist der Abstand zur Null: 6.", "|−6| è la distanza dallo zero: 6.", "|−6| is the distance to zero: 6."),
          ],
        },
        mistake: t(
          "„−8 ist größer als −3, weil 8 größer ist als 3.“ Falsch: Die 8 beschreibt nur den Abstand zur Null (den Betrag). Die Zahl −8 selbst liegt weiter links und ist kleiner.",
          "«−8 è più grande di −3, perché 8 è più grande di 3.» Sbagliato: l'8 descrive solo la distanza dallo zero (il Betrag). Il numero −8 sta più a sinistra ed è più piccolo.",
          "'−8 is bigger than −3 because 8 is bigger than 3.' Wrong: the 8 only describes the distance from zero (the Betrag). The number −8 itself lies further left and is smaller."
        ),
        remember: [
          t("Links von der Null: negativ. Weiter links = kleiner.", "A sinistra dello zero: negativo. Più a sinistra = più piccolo.", "Left of zero: negative. Further left = smaller."),
          t("−8 < −3, obwohl 8 > 3.", "−8 < −3, anche se 8 > 3.", "−8 < −3, even though 8 > 3."),
          t("Betrag = Abstand zur Null, nie negativ.", "Betrag = distanza dallo zero, mai negativa.", "Betrag = distance from zero, never negative."),
        ],
        check: {
          question: t("Welche Aussage stimmt?", "Quale affermazione è vera?", "Which statement is true?"),
          options: ["−9 > −2", "−9 < −2", "|−9| = −9", "−2 < −9"],
          answer: 1,
          explain: t("−9 liegt weiter links als −2, also −9 < −2. Und |−9| = 9.", "−9 sta più a sinistra di −2, quindi −9 < −2. E |−9| = 9.", "−9 lies further left than −2, so −9 < −2. And |−9| = 9."),
        },
      },
    ],
  },
  {
    code: "5.1.2", hours: 18, available: false, lessons: [],
    nameDe: "Addition und Subtraktion ganzer Zahlen",
    short: t("Plus und Minus mit negativen Zahlen — Guthaben und Schulden.", "Addizioni e sottrazioni con i negativi — crediti e debiti.", "Adding and subtracting with negatives — credit and debt."),
  },
  {
    code: "5.2", hours: 14, available: false, lessons: [],
    nameDe: "Geometrische Figuren und Lagebeziehungen",
    short: t("Koordinaten, Winkel, Vierecke.", "Coordinate, angoli, quadrilateri.", "Coordinates, angles, quadrilaterals."),
  },
  {
    code: "5.3.1", hours: 20, available: false, lessons: [],
    nameDe: "Multiplikation und Division ganzer Zahlen",
    short: t("Mal und geteilt, Primzahlen, Potenzen.", "Moltiplicazioni, divisioni, numeri primi, potenze.", "Multiplication, division, primes, powers."),
  },
  {
    code: "5.3.2", hours: 14, available: false, lessons: [],
    nameDe: "Verbindung der Grundrechenarten bei ganzen Zahlen",
    short: t("Punkt vor Strich, Klammern, geschickt rechnen.", "Punkt vor Strich, parentesi, calcoli furbi.", "Order of operations, brackets, clever calculating."),
  },
  {
    code: "5.4.1", hours: 18, available: false, lessons: [],
    nameDe: "Geld, Länge, Masse und Zeit",
    short: t("Einheiten umrechnen, Dreisatz, Maßstab.", "Conversioni di unità, Dreisatz, scala.", "Converting units, rule of three, scale."),
  },
  {
    code: "5.4.2", hours: 16, available: false, lessons: [],
    nameDe: "Flächeninhalt",
    short: t("Flächen messen und zerlegen, Oberfläche des Quaders.", "Misurare e scomporre aree, superficie del parallelepipedo.", "Measuring and splitting areas, surface of a cuboid."),
  },
];

export const firstBlock = blocks[0];
export function findLesson(id: string): { block: Block; lesson: Lesson; index: number } | null {
  for (const block of blocks) {
    const index = block.lessons.findIndex((l) => l.id === id);
    if (index >= 0) return { block, lesson: block.lessons[index], index };
  }
  return null;
}
