import type { L } from "./i18n.ts";
import { t } from "./types.ts";
import type { LessonInteraction } from "./lesson-interactions.ts";

// Klasse 6, filone B — overlay interattivo per 6.1.5, 6.2.1, 6.2.2, 6.3.
// Missione concreta, previsione, manipolazione con obiettivo raggiungibile
// (mai già raggiunto all'inizio), checkpoint, mini-sfida nel laboratorio.

const o = (s: string): L => t(s, s, s);

export const interactionsK6B: Record<string, LessonInteraction> = {
  // ---------- 6.1.5 ----------
  "k6-termstruktur-rational": {
    mission: t(
      "Die Term-Maschine ist falsch eingestellt: Sie rechnet stur von links und spuckt falsche Werte aus. Deine Mission: Lies die Bauanleitung jedes Terms — Klammer, Punkt, Strich — und stelle die Maschine richtig ein.",
      "La macchina dei termini è regolata male: calcola da sinistra e sputa valori sbagliati. La tua missione: leggere le istruzioni di ogni termine — parentesi, Punkt, Strich — e regolare bene la macchina.",
      "The term machine is set up wrongly: it calculates stubbornly from the left and spits out false values. Your mission: read each term's blueprint — brackets, Punkt, Strich — and set the machine correctly."
    ),
    predict: {
      question: t("Was rechnest du bei 10 − 2 · (3 + 1) zuerst?", "In 10 − 2 · (3 + 1) cosa calcoli per primo?", "In 10 − 2 · (3 + 1), what do you calculate first?"),
      options: [o("10 − 2"), o("3 + 1"), o("2 · 3"), t("Alles gleichzeitig", "Tutto insieme", "Everything at once")],
      answer: 1,
      hint: t("Die Klammer ist ein Paket: Sie wird zuerst geöffnet.", "La parentesi è un pacchetto: si apre per prima.", "The bracket is a package: it is opened first."),
      feedback: t(
        "Genau: Erst 3 + 1 = 4, dann 2 · 4 = 8, dann 10 − 8 = 2. Die Animation zerlegt den Term Glied für Glied.",
        "Esatto: prima 3 + 1 = 4, poi 2 · 4 = 8, poi 10 − 8 = 2. L'animazione smonta il termine Glied per Glied.",
        "Exactly: first 3 + 1 = 4, then 2 · 4 = 8, then 10 − 8 = 2. The animation takes the term apart Glied by Glied."
      ),
    },
    manip: {
      kind: "fraction",
      title: t("Baue den Bruch 3/4", "Costruisci la frazione 3/4", "Build the fraction 3/4"),
      instruction: t(
        "Der Nenner 4 steht fest. Stelle den Zähler so ein, dass der Bruch genau 0,75 wert ist.",
        "Il denominatore 4 è fisso. Regola il numeratore in modo che la frazione valga esattamente 0,75.",
        "The denominator 4 is fixed. Set the numerator so the fraction is worth exactly 0.75."
      ),
      controls: [
        { label: t("Zähler", "Numeratore (Zähler)", "Numerator (Zähler)"), min: 0, max: 8, step: 1, initial: 1 },
        { label: t("Nenner (fest)", "Denominatore (Nenner, fisso)", "Denominator (Nenner, fixed)"), min: 4, max: 4, step: 1, initial: 4, locked: true },
      ],
      target: 0.75,
      resultLabel: t("Wert des Bruchs", "Valore della frazione", "Value of the fraction"),
      resultDecimals: 2,
      targetLabel: o("0,75"),
      success: t("Stark: 3/4 = 0,75. Bruch und Kommazahl sind dieselbe rationale Zahl.", "Bravo: 3/4 = 0,75. Frazione e decimale sono lo stesso numero razionale.", "Great: 3/4 = 0.75. Fraction and decimal are the same rational number."),
      hint: t("0,75 sind drei Viertel. Wie viele Viertel brauchst du?", "0,75 sono tre quarti. Quanti quarti ti servono?", "0.75 is three quarters. How many quarters do you need?"),
    },
    checkpoint: {
      question: t("Der Term 5 + 3 · 2 ist eine …", "Il termine 5 + 3 · 2 è una…", "The term 5 + 3 · 2 is a …"),
      options: [t("Summe", "Summe (somma)", "Summe (sum)"), t("Differenz", "Differenz (differenza)", "Differenz (difference)"), t("Produkt", "Produkt (prodotto)", "Produkt (product)"), t("Quotient", "Quotient (quoziente)", "Quotient")],
      answer: 0,
      hint: t("Welche Rechenart kommt zuletzt dran?", "Quale operazione viene per ultima?", "Which operation comes last?"),
      feedback: t("Richtig: Erst 3 · 2 = 6, zuletzt 5 + 6 — eine Summe mit den Summanden 5 und 6.", "Giusto: prima 3 · 2 = 6, per ultimo 5 + 6 — una Summe con i Summanden 5 e 6.", "Right: first 3 · 2 = 6, last 5 + 6 — a Summe with the Summanden 5 and 6."),
    },
    tryIt: t(
      "Im Labor „Term-Maschine: Rationale Zahlen“ stellst du die Maschine auf Zielwerte ein. Ziel: Runde 1 ohne Fehlversuch.",
      "Nel laboratorio «Macchina dei termini: numeri razionali» regoli la macchina sui valori obiettivo. Obiettivo: round 1 senza errori.",
      "In the lab 'Term machine: rational numbers' you set the machine to target values. Goal: round 1 with no misses."
    ),
  },

  "k6-punkt-vor-strich-rational": {
    mission: t(
      "Zwei Taschenrechner, zwei Ergebnisse: 3/4 + 2 · 1/2 gibt einmal 11/8 und einmal 1 3/4. Deine Mission: Finde heraus, welcher Rechner die Regel Punkt vor Strich kennt — auch mit Minus.",
      "Due calcolatrici, due risultati: 3/4 + 2 · 1/2 dà una volta 11/8 e una volta 1 3/4. La tua missione: scoprire quale calcolatrice conosce la regola Punkt vor Strich, anche col meno.",
      "Two calculators, two results: 3/4 + 2 · 1/2 gives 11/8 once and 1 3/4 once. Your mission: find out which calculator knows the rule Punkt vor Strich — with minus too."
    ),
    predict: {
      question: t("Welchen Wert hat 2 + 3 · (−4)?", "Quanto vale 2 + 3 · (−4)?", "What is the value of 2 + 3 · (−4)?"),
      options: [o("−20"), o("−10"), o("14"), o("−14")],
      answer: 1,
      hint: t("Erst das Produkt: 3 · (−4) = −12.", "Prima il prodotto: 3 · (−4) = −12.", "Product first: 3 · (−4) = −12."),
      feedback: t(
        "Genau: 2 + (−12) = −10. Die −20 käme vom Rechnen von links. Die Animation zeigt beide Wege.",
        "Esatto: 2 + (−12) = −10. Il −20 verrebbe dal calcolo da sinistra. L'animazione mostra entrambe le strade.",
        "Exactly: 2 + (−12) = −10. The −20 would come from calculating from the left. The animation shows both ways."
      ),
    },
    manip: {
      kind: "scale",
      title: t("Triff die −11", "Colpisci il −11", "Hit the −11"),
      instruction: t(
        "Die Maschine rechnet −5 + 3 · x. Stelle x so ein, dass genau −11 herauskommt.",
        "La macchina calcola −5 + 3 · x. Regola x in modo che il risultato sia esattamente −11.",
        "The machine calculates −5 + 3 · x. Set x so the result is exactly −11."
      ),
      controls: [{ label: o("x"), min: -5, max: 5, step: 1, initial: 1 }],
      factor: 3,
      offset: -5,
      target: -11,
      resultLabel: o("−5 + 3 · x"),
      targetLabel: o("−11"),
      success: t("Treffer: x = −2, denn −5 + 3 · (−2) = −5 − 6 = −11.", "Colpito: x = −2, perché −5 + 3 · (−2) = −5 − 6 = −11.", "Spot on: x = −2, because −5 + 3 · (−2) = −5 − 6 = −11."),
      hint: t("Von −5 bis −11 fehlen −6. Das Produkt 3 · x muss −6 sein.", "Da −5 a −11 mancano −6. Il prodotto 3 · x deve fare −6.", "From −5 to −11 you need −6 more. The product 3 · x must be −6."),
    },
    checkpoint: {
      question: t("Was ist 20 : 5 · 2?", "Quanto fa 20 : 5 · 2?", "What is 20 : 5 · 2?"),
      options: [o("2"), o("8"), o("10"), o("50")],
      answer: 1,
      hint: t("Gleich stark heißt von links nach rechts.", "Pari forza vuol dire da sinistra a destra.", "Equal strength means left to right."),
      feedback: t("Richtig: 20 : 5 = 4, dann 4 · 2 = 8.", "Giusto: 20 : 5 = 4, poi 4 · 2 = 8.", "Right: 20 : 5 = 4, then 4 · 2 = 8."),
    },
    tryIt: t(
      "Im Labor „Term-Maschine: Rationale Zahlen“ entscheidet Punkt vor Strich über jeden Zielwert. Ziel: auch die Runde mit negativen Zahlen knacken.",
      "Nel laboratorio «Macchina dei termini: numeri razionali» Punkt vor Strich decide ogni valore obiettivo. Obiettivo: superare anche il round con i numeri negativi.",
      "In the lab 'Term machine: rational numbers', Punkt vor Strich decides every target value. Goal: crack the round with negative numbers too."
    ),
  },

  "k6-distributiv-rational": {
    mission: t(
      "Kopfrechen-Duell: 7 · 13 + 7 · 7 gegen die Stoppuhr. Deine Mission: Gewinne mit dem Distributivgesetz — ausklammern statt zweimal mühsam malnehmen.",
      "Duello di calcolo mentale: 7 · 13 + 7 · 7 contro il cronometro. La tua missione: vincere con la legge distributiva — raccogli invece di moltiplicare due volte con fatica.",
      "Mental-maths duel: 7 · 13 + 7 · 7 against the stopwatch. Your mission: win with the distributive law — factor out instead of multiplying twice the hard way."
    ),
    predict: {
      question: t("9 · 17 + 9 · 3 ist gleich …", "9 · 17 + 9 · 3 è uguale a…", "9 · 17 + 9 · 3 equals …"),
      options: [o("9 · 20"), o("18 · 20"), o("9 · 51"), o("12 · 17")],
      answer: 0,
      hint: t("Die 9 steckt in beiden Gliedern.", "Il 9 sta in entrambi i Glieder.", "The 9 sits in both Glieder."),
      feedback: t(
        "Genau: Ausklammern gibt 9 · (17 + 3) = 9 · 20 = 180. Die Animation zeigt den Trick an der Klammer.",
        "Esatto: raccogliendo ottieni 9 · (17 + 3) = 9 · 20 = 180. L'animazione mostra il trucco sulla parentesi.",
        "Exactly: factoring out gives 9 · (17 + 3) = 9 · 20 = 180. The animation shows the trick on the bracket."
      ),
    },
    manip: {
      kind: "product",
      title: t("Der Ausklammer-Trick", "Il trucco del raccoglimento", "The factoring trick"),
      instruction: t(
        "7 · 13 + 7 · 7 = 7 · (13 + 7). Stelle den zweiten Faktor so ein, dass das Produkt genau 140 ist.",
        "7 · 13 + 7 · 7 = 7 · (13 + 7). Regola il secondo fattore in modo che il prodotto sia esattamente 140.",
        "7 · 13 + 7 · 7 = 7 · (13 + 7). Set the second factor so the product is exactly 140."
      ),
      controls: [
        { label: t("Gemeinsamer Faktor (fest)", "Fattore comune (fisso)", "Common factor (fixed)"), min: 7, max: 7, step: 1, initial: 7, locked: true },
        { label: t("Summe in der Klammer", "Somma nella parentesi", "Sum in the bracket"), min: 5, max: 30, step: 1, initial: 13 },
      ],
      target: 140,
      resultLabel: t("Produkt", "Prodotto", "Product"),
      targetLabel: o("140"),
      success: t("Perfekt: 7 · 20 = 140. Die Klammer-Summe 13 + 7 = 20 macht es leicht.", "Perfetto: 7 · 20 = 140. La somma in parentesi 13 + 7 = 20 lo rende facile.", "Perfect: 7 · 20 = 140. The bracket sum 13 + 7 = 20 makes it easy."),
      hint: t("140 : 7 verrät die Klammer-Summe.", "140 : 7 ti dice la somma in parentesi.", "140 : 7 tells you the bracket sum."),
    },
    checkpoint: {
      question: t("Was ist −3 · (4 − 6)?", "Quanto fa −3 · (4 − 6)?", "What is −3 · (4 − 6)?"),
      options: [o("−6"), o("6"), o("−18"), o("18")],
      answer: 1,
      hint: t("Klammer zuerst: 4 − 6 = −2. Dann mal −3.", "Prima la parentesi: 4 − 6 = −2. Poi per −3.", "Bracket first: 4 − 6 = −2. Then times −3."),
      feedback: t("Richtig: −3 · (−2) = 6. Minus mal Minus gibt Plus.", "Giusto: −3 · (−2) = 6. Meno per meno fa più.", "Right: −3 · (−2) = 6. Minus times minus gives plus."),
    },
    tryIt: t(
      "Im Labor „Term-Maschine: Rationale Zahlen“ baust du Terme mit dem Distributivgesetz um. Ziel: Runde 2 mit dem Umbau-Trick schaffen.",
      "Nel laboratorio «Macchina dei termini: numeri razionali» trasformi i termini con la legge distributiva. Obiettivo: superare il round 2 col trucco della trasformazione.",
      "In the lab 'Term machine: rational numbers' you rebuild terms with the distributive law. Goal: clear round 2 with the rebuilding trick."
    ),
  },

  "k6-ueberschlag-sachprobleme": {
    mission: t(
      "Kassen-Detektiv: Auf dem Bon steht ein falscher Betrag. Deine Mission: Entlarve ihn mit einem Überschlag, bevor du genau rechnest — schätzen ist deine Superkraft.",
      "Detective della cassa: sullo scontrino c'è un importo sbagliato. La tua missione: smascherarlo con un Überschlag prima di calcolare esatto — stimare è il tuo superpotere.",
      "Till detective: the receipt shows a wrong amount. Your mission: expose it with an Überschlag before calculating exactly — estimating is your superpower."
    ),
    predict: {
      question: t("8 Hefte zu je 3,95 €. Welcher Überschlag passt?", "8 quaderni a 3,95 € ciascuno. Quale Überschlag va bene?", "8 notebooks at €3.95 each. Which Überschlag fits?"),
      options: [o("≈ 12 €"), o("≈ 32 €"), o("≈ 320 €"), o("≈ 3,20 €")],
      answer: 1,
      hint: t("3,95 ≈ 4. Also 8 · 4.", "3,95 ≈ 4. Quindi 8 · 4.", "3.95 ≈ 4. So 8 · 4."),
      feedback: t(
        "Genau: 8 · 4 € = 32 €, genau wären es 31,60 €. Die Animation zeigt Schätzung und genauen Wert nebeneinander.",
        "Esatto: 8 · 4 € = 32 €, esatto sarebbe 31,60 €. L'animazione mostra stima e valore esatto uno accanto all'altro.",
        "Exactly: 8 · €4 = €32; exactly it would be €31.60. The animation shows estimate and exact value side by side."
      ),
    },
    manip: {
      kind: "product",
      title: t("Finde den genauen Preis", "Trova il prezzo esatto", "Find the exact price"),
      instruction: t(
        "6 Flaschen, Überschlag ungefähr 60 €. Stelle den Stückpreis so ein, dass der Gesamtpreis genau 59,70 € ist.",
        "6 bottiglie, Überschlag circa 60 €. Regola il prezzo unitario in modo che il totale sia esattamente 59,70 €.",
        "6 bottles, Überschlag about €60. Set the price per bottle so the total is exactly €59.70."
      ),
      controls: [
        { label: t("Anzahl (fest)", "Quantità (fissa)", "Number (fixed)"), min: 6, max: 6, step: 1, initial: 6, locked: true },
        { label: t("Preis pro Flasche", "Prezzo per bottiglia", "Price per bottle"), min: 8, max: 11, step: 0.05, initial: 8.5, unit: "€", decimals: 2 },
      ],
      target: 59.7,
      resultLabel: t("Gesamtpreis", "Prezzo totale", "Total price"),
      resultUnit: "€",
      resultDecimals: 2,
      targetLabel: o("59,70 €"),
      success: t("Gefunden: 6 · 9,95 € = 59,70 € — knapp unter dem Überschlag 60 €, plausibel.", "Trovato: 6 · 9,95 € = 59,70 € — appena sotto l'Überschlag 60 €, plausibile.", "Found it: 6 · €9.95 = €59.70 — just under the Überschlag €60, plausible."),
      hint: t("59,70 : 6 verrät den Stückpreis.", "59,70 : 6 ti dice il prezzo unitario.", "59.70 : 6 tells you the price per bottle."),
    },
    checkpoint: {
      question: t("Ein Ergebnis lautet 4 · 19,90 € = 795,60 €. Was sagt der Überschlag?", "Un risultato dice 4 · 19,90 € = 795,60 €. Cosa dice l'Überschlag?", "A result says 4 · €19.90 = €795.60. What does the Überschlag say?"),
      options: [
        t("Stimmt, ungefähr 80 € wären falsch", "Giusto, circa 80 € sarebbe sbagliato", "Correct, about €80 would be wrong"),
        t("Falsch: ungefähr 4 · 20 € = 80 €, Komma verrutscht", "Sbagliato: circa 4 · 20 € = 80 €, virgola spostata", "Wrong: about 4 · €20 = €80, comma slipped"),
        t("Kann man nicht schätzen", "Non si può stimare", "You cannot estimate that"),
        t("Stimmt genau", "È esatto", "It is exact"),
      ],
      answer: 1,
      hint: t("19,90 ≈ 20. Viermal 20 ist keine Zahl mit 700.", "19,90 ≈ 20. Quattro volte 20 non è un numero con 700.", "19.90 ≈ 20. Four times 20 is not a number with 700."),
      feedback: t("Richtig: Genau sind es 79,60 €. Der Überschlag 80 € entlarvt die verrutschte Komma-Stelle.", "Giusto: esatto è 79,60 €. L'Überschlag 80 € smaschera la virgola spostata.", "Right: exactly it is €79.60. The Überschlag €80 exposes the slipped comma."),
    },
    tryIt: t(
      "Im Labor „Term-Maschine: Rationale Zahlen“ schätzt du Sachaufgaben erst und prüfst dann. Ziel: Runde 3 ohne einen einzigen unplausiblen Wert.",
      "Nel laboratorio «Macchina dei termini: numeri razionali» prima stimi i problemi e poi controlli. Obiettivo: round 3 senza un solo valore implausibile.",
      "In the lab 'Term machine: rational numbers' you estimate word problems first, then check. Goal: round 3 without a single implausible value."
    ),
  },

  // ---------- 6.2.1 ----------
  "k6-parallelogramm-flaeche": {
    mission: t(
      "Du nähst ein schräges Kissen: Parallelogramm, Grundseite 8 cm, Höhe 5 cm, schräge Seite 6 cm. Deine Mission: Bestelle genau den richtigen Stoff — nicht zu viel, nicht zu wenig.",
      "Cuci un cuscino storto: Parallelogramm, Grundseite 8 cm, Höhe 5 cm, lato obliquo 6 cm. La tua missione: ordinare esattamente la stoffa giusta — né troppa né poca.",
      "You sew a slanted cushion: parallelogram, Grundseite 8 cm, Höhe 5 cm, slanted side 6 cm. Your mission: order exactly the right amount of fabric — not too much, not too little."
    ),
    predict: {
      question: t("Parallelogramm g = 8 cm, h = 5 cm, schräge Seite 6 cm. Welche Fläche hat es?", "Parallelogramm g = 8 cm, h = 5 cm, lato obliquo 6 cm. Che area ha?", "Parallelogram g = 8 cm, h = 5 cm, slanted side 6 cm. What is its area?"),
      options: [o("48 cm²"), o("40 cm²"), o("20 cm²"), o("28 cm²")],
      answer: 1,
      hint: t("Nur die senkrechte Höhe zählt, nicht die schräge Seite.", "Conta solo l'altezza perpendicolare, non il lato obliquo.", "Only the perpendicular height counts, not the slanted side."),
      feedback: t(
        "Genau: A = g · h = 8 · 5 = 40 cm². Die Animation schneidet das Parallelogramm zum Rechteck um.",
        "Esatto: A = g · h = 8 · 5 = 40 cm². L'animazione taglia il Parallelogramm e lo trasforma in rettangolo.",
        "Exactly: A = g · h = 8 · 5 = 40 cm². The animation cuts the parallelogram into a rectangle."
      ),
    },
    manip: {
      kind: "product",
      title: t("Stoff genau abmessen", "Misura la stoffa esatta", "Measure the fabric exactly"),
      instruction: t(
        "Grundseite g = 8 cm steht fest. Stelle die Höhe h so ein, dass die Fläche genau 40 cm² ist.",
        "La Grundseite g = 8 cm è fissa. Regola l'altezza h in modo che l'area sia esattamente 40 cm².",
        "Grundseite g = 8 cm is fixed. Set the height h so the area is exactly 40 cm²."
      ),
      controls: [
        { label: t("Grundseite g (fest)", "Grundseite g (fissa)", "Grundseite g (fixed)"), min: 8, max: 8, step: 1, initial: 8, locked: true, unit: "cm" },
        { label: t("Höhe h", "Höhe h (altezza)", "Höhe h (height)"), min: 1, max: 10, step: 1, initial: 3, unit: "cm" },
      ],
      target: 40,
      resultLabel: t("Flächeninhalt A", "Area A", "Area A"),
      resultUnit: "cm²",
      targetLabel: o("40 cm²"),
      success: t("Genau: h = 5 cm, denn 8 · 5 = 40. Die schräge Seite 6 hätte zu viel Stoff bestellt.", "Esatto: h = 5 cm, perché 8 · 5 = 40. Il lato obliquo 6 avrebbe ordinato troppa stoffa.", "Exactly: h = 5 cm, because 8 · 5 = 40. The slanted side 6 would have ordered too much fabric."),
      hint: t("40 : 8 verrät die Höhe.", "40 : 8 ti dice l'altezza.", "40 : 8 tells you the height."),
    },
    checkpoint: {
      question: t("Ein Parallelogramm wird schräger, g und h bleiben gleich. Was passiert mit A?", "Un Parallelogramm diventa più storto, g e h restano uguali. Cosa succede ad A?", "A parallelogram leans more, g and h stay the same. What happens to A?"),
      options: [
        t("A wird größer", "A diventa più grande", "A gets bigger"),
        t("A wird kleiner", "A diventa più piccola", "A gets smaller"),
        t("A bleibt gleich", "A resta uguale", "A stays the same"),
        t("A halbiert sich", "A si dimezza", "A halves"),
      ],
      answer: 2,
      hint: t("A = g · h. Kommt die Schräge in der Formel vor?", "A = g · h. La pendenza compare nella formula?", "A = g · h. Does the slant appear in the formula?"),
      feedback: t("Richtig: Nur g und h zählen. Schräger heißt längere Seite, aber gleiche Fläche.", "Giusto: contano solo g e h. Più storto vuol dire lato più lungo, ma stessa area.", "Right: only g and h count. More slant means a longer side, but the same area."),
    },
    tryIt: t(
      "Im Labor „Flächen-Zerleger“ baust du ein Parallelogramm zum Rechteck um. Ziel: Runde 1 mit gleicher Fläche schaffen.",
      "Nel laboratorio «Smontatore di aree» trasformi un Parallelogramm in rettangolo. Obiettivo: superare il round 1 con la stessa area.",
      "In the lab 'Area splitter' you rebuild a parallelogram into a rectangle. Goal: clear round 1 with the same area."
    ),
  },

  "k6-dreieck-flaeche": {
    mission: t(
      "Segel für dein Modellboot: Dreieck mit g = 10 cm und h = 6 cm. Deine Mission: Schneide den Stoff zu — aber denk dran, das Dreieck ist nur ein halbes Parallelogramm.",
      "Vela per la tua barca modello: Dreieck con g = 10 cm e h = 6 cm. La tua missione: tagliare la stoffa — ma ricorda, il Dreieck è solo mezzo Parallelogramm.",
      "Sail for your model boat: triangle with g = 10 cm and h = 6 cm. Your mission: cut the fabric — but remember, the triangle is only half a parallelogram."
    ),
    predict: {
      question: t("Dreieck g = 10 cm, h = 6 cm. Wie groß ist A?", "Dreieck g = 10 cm, h = 6 cm. Quanto vale A?", "Triangle g = 10 cm, h = 6 cm. How big is A?"),
      options: [o("60 cm²"), o("30 cm²"), o("16 cm²"), o("32 cm²")],
      answer: 1,
      hint: t("Zwei Dreiecke wären das Parallelogramm. Du hast nur eins.", "Due Dreieck sarebbero il Parallelogramm. Tu ne hai uno solo.", "Two triangles would be the parallelogram. You have only one."),
      feedback: t(
        "Genau: A = (10 · 6) : 2 = 30 cm². Die Animation legt das zweite Dreieck dazu und halbiert dann.",
        "Esatto: A = (10 · 6) : 2 = 30 cm². L'animazione aggiunge il secondo Dreieck e poi dimezza.",
        "Exactly: A = (10 · 6) : 2 = 30 cm². The animation adds the second triangle and then halves."
      ),
    },
    manip: {
      kind: "quotient",
      title: t("Halbieren nicht vergessen", "Non dimenticare di dimezzare", "Do not forget to halve"),
      instruction: t(
        "Das doppelte Dreieck hat 60 cm². Stelle den Teiler so ein, dass genau die Fläche eines Dreiecks, 30 cm², herauskommt.",
        "Il Dreieck doppio ha 60 cm². Regola il divisore in modo che esca esattamente l'area di un Dreieck, 30 cm².",
        "The doubled triangle has 60 cm². Set the divisor so exactly the area of one triangle, 30 cm², comes out."
      ),
      controls: [
        { label: t("Doppeltes Dreieck (fest)", "Dreieck doppio (fisso)", "Doubled triangle (fixed)"), min: 60, max: 60, step: 1, initial: 60, locked: true, unit: "cm²" },
        { label: t("Teiler", "Divisore", "Divisor"), min: 1, max: 6, step: 1, initial: 1 },
      ],
      target: 30,
      resultLabel: t("Flächeninhalt A", "Area A", "Area A"),
      resultUnit: "cm²",
      targetLabel: o("30 cm²"),
      success: t("Genau: 60 : 2 = 30. Das Halbieren ist die ganze Idee der Dreiecksformel.", "Esatto: 60 : 2 = 30. Dimezzare è tutta l'idea della formula del Dreieck.", "Exactly: 60 : 2 = 30. Halving is the whole idea of the triangle formula."),
      hint: t("Ein Dreieck ist die Hälfte von zweien. Durch was teilst du?", "Un Dreieck è la metà di due. Per cosa dividi?", "One triangle is half of two. What do you divide by?"),
    },
    checkpoint: {
      question: t("Dreieck g = 8 cm, h = 3 cm. A = ?", "Dreieck g = 8 cm, h = 3 cm. A = ?", "Triangle g = 8 cm, h = 3 cm. A = ?"),
      options: [o("24 cm²"), o("12 cm²"), o("11 cm²"), o("22 cm²")],
      answer: 1,
      hint: t("(g · h) : 2, nicht g · h.", "(g · h) : 2, non g · h.", "(g · h) : 2, not g · h."),
      feedback: t("Richtig: (8 · 3) : 2 = 12 cm².", "Giusto: (8 · 3) : 2 = 12 cm².", "Right: (8 · 3) : 2 = 12 cm²."),
    },
    tryIt: t(
      "Im Labor „Flächen-Zerleger“ verdoppelst du Dreiecke und leitest die Formel selbst her. Ziel: Runde 2 schaffen.",
      "Nel laboratorio «Smontatore di aree» raddoppi i Dreieck e ricavi tu la formula. Obiettivo: superare il round 2.",
      "In the lab 'Area splitter' you double triangles and derive the formula yourself. Goal: clear round 2."
    ),
  },

  "k6-trapez-flaeche": {
    mission: t(
      "Ein Tisch mit schrägen Beinen, von der Seite ein Trapez: a = 10 cm, c = 6 cm, h = 4 cm. Deine Mission: Berechne die Seitenfläche — die schrägen Beine brauchst du dafür nicht.",
      "Un tavolo con le gambe oblique, di lato un Trapez: a = 10 cm, c = 6 cm, h = 4 cm. La tua missione: calcolare l'area laterale — le gambe oblique non ti servono.",
      "A table with slanted legs, from the side a trapezoid: a = 10 cm, c = 6 cm, h = 4 cm. Your mission: calculate the side area — you do not need the slanted legs for that."
    ),
    predict: {
      question: t("Trapez a = 10 cm, c = 6 cm, h = 4 cm. A = ?", "Trapez a = 10 cm, c = 6 cm, h = 4 cm. A = ?", "Trapezoid a = 10 cm, c = 6 cm, h = 4 cm. A = ?"),
      options: [o("64 cm²"), o("32 cm²"), o("40 cm²"), o("24 cm²")],
      answer: 1,
      hint: t("Erst a + c, dann mal h, dann halbieren.", "Prima a + c, poi per h, poi dimezza.", "First a + c, then times h, then halve."),
      feedback: t(
        "Genau: ((10 + 6) · 4) : 2 = 32 cm². Die Animation verdoppelt das Trapez zum Parallelogramm.",
        "Esatto: ((10 + 6) · 4) : 2 = 32 cm². L'animazione raddoppia il Trapez fino al Parallelogramm.",
        "Exactly: ((10 + 6) · 4) : 2 = 32 cm². The animation doubles the trapezoid into a parallelogram."
      ),
    },
    manip: {
      kind: "scale",
      title: t("Höhe einstellen", "Regola l'altezza", "Set the height"),
      instruction: t(
        "a + c = 16 cm, halbiert sind das 8 cm Mittellinie. Stelle die Höhe h so ein, dass A genau 32 cm² ist.",
        "a + c = 16 cm, dimezzati sono 8 cm di linea media. Regola l'altezza h in modo che A sia esattamente 32 cm².",
        "a + c = 16 cm; halved that is an 8 cm midline. Set the height h so A is exactly 32 cm²."
      ),
      controls: [{ label: t("Höhe h", "Höhe h (altezza)", "Höhe h (height)"), min: 1, max: 8, step: 1, initial: 2, unit: "cm" }],
      factor: 8,
      target: 32,
      resultLabel: t("Flächeninhalt A", "Area A", "Area A"),
      resultUnit: "cm²",
      targetLabel: o("32 cm²"),
      success: t("Genau: h = 4 cm, denn 8 · 4 = 32. Mittellinie mal Höhe — so einfach ist das Trapez.", "Esatto: h = 4 cm, perché 8 · 4 = 32. Linea media per altezza: così semplice è il Trapez.", "Exactly: h = 4 cm, because 8 · 4 = 32. Midline times height — that is how simple the trapezoid is."),
      hint: t("32 : 8 verrät die Höhe.", "32 : 8 ti dice l'altezza.", "32 : 8 tells you the height."),
    },
    checkpoint: {
      question: t("Welche Seiten kommen in die Trapez-Formel?", "Quali lati entrano nella formula del Trapez?", "Which sides enter the trapezoid formula?"),
      options: [
        t("Die schrägen Seiten", "I lati obliqui", "The slanted sides"),
        t("Die parallelen Seiten a und c plus Höhe h", "I lati paralleli a e c più l'altezza h", "The parallel sides a and c plus height h"),
        t("Alle vier Seiten", "Tutti e quattro i lati", "All four sides"),
        t("Nur die längste Seite", "Solo il lato più lungo", "Only the longest side"),
      ],
      answer: 1,
      hint: t("Verdoppeln gibt ein Parallelogramm mit Grundseite a + c.", "Raddoppiare dà un Parallelogramm con Grundseite a + c.", "Doubling gives a parallelogram with Grundseite a + c."),
      feedback: t("Richtig: A = ((a + c) · h) : 2. Die schrägen Seiten bleiben draußen.", "Giusto: A = ((a + c) · h) : 2. I lati obliqui restano fuori.", "Right: A = ((a + c) · h) : 2. The slanted sides stay out."),
    },
    tryIt: t(
      "Im Labor „Flächen-Zerleger“ verdoppelst du auch das Trapez. Ziel: Runde 2 mit beiden Formeln schaffen.",
      "Nel laboratorio «Smontatore di aree» raddoppi anche il Trapez. Obiettivo: superare il round 2 con entrambe le formule.",
      "In the lab 'Area splitter' you double the trapezoid too. Goal: clear round 2 with both formulas."
    ),
  },

  "k6-zusammengesetzte-flaechen": {
    mission: t(
      "Die Hausfront soll gestrichen werden: Wand 10 m × 6 m, Dach-Dreieck obendrauf. Deine Mission: Zerlege die Front in Stücke, die du kannst, und bestelle die Farbe für genau 75 m².",
      "La facciata va pitturata: parete 10 m × 6 m, triangolo del tetto sopra. La tua missione: scomporre la facciata in pezzi che conosci e ordinare la vernice per esattamente 75 m².",
      "The house front needs painting: wall 10 m × 6 m, roof triangle on top. Your mission: split the front into pieces you know and order paint for exactly 75 m²."
    ),
    predict: {
      question: t("Wand 60 m², Dach-Dreieck g = 10 m, h = 3 m. Gesamtfläche?", "Parete 60 m², triangolo del tetto g = 10 m, h = 3 m. Area totale?", "Wall 60 m², roof triangle g = 10 m, h = 3 m. Total area?"),
      options: [o("90 m²"), o("75 m²"), o("63 m²"), o("60 m²")],
      answer: 1,
      hint: t("Dach: (10 · 3) : 2. Dann zur Wand dazu.", "Tetto: (10 · 3) : 2. Poi aggiungi alla parete.", "Roof: (10 · 3) : 2. Then add to the wall."),
      feedback: t(
        "Genau: Dach 15 m², zusammen 60 + 15 = 75 m². Die Animation zerlegt die Front Stück für Stück.",
        "Esatto: tetto 15 m², in tutto 60 + 15 = 75 m². L'animazione scompone la facciata pezzo per pezzo.",
        "Exactly: roof 15 m², together 60 + 15 = 75 m². The animation splits the front piece by piece."
      ),
    },
    manip: {
      kind: "sum",
      title: t("Wand plus Dach", "Parete più tetto", "Wall plus roof"),
      instruction: t(
        "Die Wand hat 60 m². Stelle die Dachfläche so ein, dass die Gesamtfläche genau 75 m² ist.",
        "La parete ha 60 m². Regola l'area del tetto in modo che il totale sia esattamente 75 m².",
        "The wall has 60 m². Set the roof area so the total is exactly 75 m²."
      ),
      controls: [
        { label: t("Wand (fest)", "Parete (fissa)", "Wall (fixed)"), min: 60, max: 60, step: 1, initial: 60, locked: true, unit: "m²" },
        { label: t("Dach-Dreieck", "Triangolo del tetto", "Roof triangle"), min: 0, max: 30, step: 5, initial: 5, unit: "m²" },
      ],
      target: 75,
      resultLabel: t("Gesamtfläche", "Area totale", "Total area"),
      resultUnit: "m²",
      targetLabel: o("75 m²"),
      success: t("Genau: 60 + 15 = 75 m². Teilflächen addieren — mehr ist es nicht.", "Esatto: 60 + 15 = 75 m². Sommare le aree parziali: non è altro.", "Exactly: 60 + 15 = 75 m². Add the part areas — that is all it is."),
      hint: t("Was fehlt von 60 bis 75?", "Cosa manca da 60 a 75?", "What is missing from 60 to 75?"),
    },
    checkpoint: {
      question: t("Eine Figur passt in ein Rechteck 10 × 9. Ihre Fläche ist 120. Was sagst du?", "Una figura sta in un rettangolo 10 × 9. La sua area è 120. Cosa dici?", "A shape fits in a rectangle 10 × 9. Its area is 120. What do you say?"),
      options: [
        t("Geht, großzügig gerechnet", "Va bene, calcolo generoso", "Fine, generously calculated"),
        t("Unmöglich: Das Rechteck selbst hat nur 90", "Impossibile: il rettangolo stesso ha solo 90", "Impossible: the rectangle itself has only 90"),
        t("Geht, wenn sie schräg ist", "Va bene se è storta", "Fine if it is slanted"),
        t("Kommt auf die Farbe an", "Dipende dal colore", "Depends on the colour"),
      ],
      answer: 1,
      hint: t("Die Figur kann nicht größer sein als ihre Schachtel.", "La figura non può essere più grande della sua scatola.", "The shape cannot be bigger than its box."),
      feedback: t("Richtig: 10 · 9 = 90 ist die Obergrenze. 120 muss ein Fehler sein — gute Probe!", "Giusto: 10 · 9 = 90 è il limite massimo. 120 deve essere un errore: ottima prova!", "Right: 10 · 9 = 90 is the upper limit. 120 must be a mistake — great check!"),
    },
    tryIt: t(
      "Im Labor „Flächen-Zerleger“ zerlegst du eine Gartenfläche in bekannte Stücke. Ziel: Runde 3 und damit alle 70 XP.",
      "Nel laboratorio «Smontatore di aree» scomponi un giardino in pezzi noti. Obiettivo: round 3 e così tutti i 70 XP.",
      "In the lab 'Area splitter' you split a garden into known pieces. Goal: round 3 and with it all 70 XP."
    ),
  },

  // ---------- 6.2.2 ----------
  "k6-volumen-quader": {
    mission: t(
      "Füllstation: Ein Quader 5 cm × 3 cm × 4 cm wartet auf Einheitswürfel. Deine Mission: Sage vorher, wie viele hineinpassen — Schicht für Schicht, ohne zu raten.",
      "Stazione di riempimento: un Quader 5 cm × 3 cm × 4 cm aspetta i cubi unitari. La tua missione: prevedere quanti ci stanno, strato per strato, senza indovinare.",
      "Filling station: a cuboid 5 cm × 3 cm × 4 cm waits for unit cubes. Your mission: predict how many fit in — layer by layer, without guessing."
    ),
    predict: {
      question: t("Quader 5 × 3 × 4 cm. Wie viele Einheitswürfel passen hinein?", "Quader 5 × 3 × 4 cm. Quanti cubi unitari ci stanno?", "Cuboid 5 × 3 × 4 cm. How many unit cubes fit in?"),
      options: [o("15"), o("60"), o("12"), o("94")],
      answer: 1,
      hint: t("Eine Schicht hat 5 · 3 = 15. Wie viele Schichten gibt es?", "Uno strato ha 5 · 3 = 15. Quanti strati ci sono?", "One layer has 5 · 3 = 15. How many layers are there?"),
      feedback: t(
        "Genau: 4 Schichten · 15 = 60 cm³. Die 94 wäre die Oberfläche. Die Animation füllt Schicht für Schicht.",
        "Esatto: 4 strati · 15 = 60 cm³. Il 94 sarebbe la superficie. L'animazione riempie strato per strato.",
        "Exactly: 4 layers · 15 = 60 cm³. The 94 would be the surface. The animation fills layer by layer."
      ),
    },
    manip: {
      kind: "product",
      title: t("Schichten stapeln", "Impila gli strati", "Stack the layers"),
      instruction: t(
        "Eine Schicht hat 15 Einheitswürfel. Stelle die Zahl der Schichten so ein, dass das Volumen genau 60 cm³ ist.",
        "Uno strato ha 15 cubi unitari. Regola il numero di strati in modo che il volume sia esattamente 60 cm³.",
        "One layer has 15 unit cubes. Set the number of layers so the volume is exactly 60 cm³."
      ),
      controls: [
        { label: t("Würfel pro Schicht (fest)", "Cubi per strato (fisso)", "Cubes per layer (fixed)"), min: 15, max: 15, step: 1, initial: 15, locked: true },
        { label: t("Schichten", "Strati", "Layers"), min: 1, max: 8, step: 1, initial: 2 },
      ],
      target: 60,
      resultLabel: t("Volumen V", "Volume V", "Volume V"),
      resultUnit: "cm³",
      targetLabel: o("60 cm³"),
      success: t("Voll: 4 Schichten · 15 = 60 cm³. Grundfläche mal Höhe, genau wie die Formel.", "Pieno: 4 strati · 15 = 60 cm³. Area di base per altezza, proprio come la formula.", "Full: 4 layers · 15 = 60 cm³. Base area times height, just like the formula."),
      hint: t("60 : 15 verrät die Schichten.", "60 : 15 ti dice gli strati.", "60 : 15 tells you the layers."),
    },
    checkpoint: {
      question: t("Würfel mit Kante 3 cm. V = ?", "Würfel di spigolo 3 cm. V = ?", "Cube with edge 3 cm. V = ?"),
      options: [o("9 cm³"), o("27 cm³"), o("12 cm³"), o("54 cm³")],
      answer: 1,
      hint: t("V = a · a · a, drei Kanten.", "V = a · a · a, tre spigoli.", "V = a · a · a, three edges."),
      feedback: t("Richtig: 3 · 3 · 3 = 27 cm³. Die 54 wäre die Oberfläche 6 · 9.", "Giusto: 3 · 3 · 3 = 27 cm³. Il 54 sarebbe la superficie 6 · 9.", "Right: 3 · 3 · 3 = 27 cm³. The 54 would be the surface 6 · 9."),
    },
    tryIt: t(
      "Im Labor „Volumen-Füllstation“ füllst du Quader Schicht für Schicht. Ziel: Runde 1 mit richtiger Vorhersage.",
      "Nel laboratorio «Stazione di riempimento del volume» riempi i Quader strato per strato. Obiettivo: round 1 con la previsione giusta.",
      "In the lab 'Volume filling station' you fill cuboids layer by layer. Goal: round 1 with a correct prediction."
    ),
  },

  "k6-volumeneinheiten": {
    mission: t(
      "An der Füllstation wird in dm³ bestellt, geliefert wird in cm³. Deine Mission: Wandle um, ohne eine Null zu verlieren — der Faktor heißt 1000, nicht 100.",
      "Alla stazione di riempimento si ordina in dm³, si consegna in cm³. La tua missione: convertire senza perdere uno zero — il fattore si chiama 1000, non 100.",
      "At the filling station orders come in dm³, deliveries in cm³. Your mission: convert without losing a zero — the factor is called 1000, not 100."
    ),
    predict: {
      question: t("Wie viele cm³ sind 1 dm³?", "Quanti cm³ sono 1 dm³?", "How many cm³ is 1 dm³?"),
      options: [o("10 cm³"), o("100 cm³"), o("1000 cm³"), o("10.000 cm³")],
      answer: 2,
      hint: t("Drei Kanten, jede ·10: 10 · 10 · 10.", "Tre spigoli, ognuno ·10: 10 · 10 · 10.", "Three edges, each ·10: 10 · 10 · 10."),
      feedback: t(
        "Genau: 1 dm³ = 1000 cm³. Die Animation zählt die Schichten im dm-Würfel.",
        "Esatto: 1 dm³ = 1000 cm³. L'animazione conta gli strati nel cubo da dm.",
        "Exactly: 1 dm³ = 1000 cm³. The animation counts the layers in the dm cube."
      ),
    },
    manip: {
      kind: "scale",
      title: t("Von dm³ zu cm³", "Da dm³ a cm³", "From dm³ to cm³"),
      instruction: t(
        "Stelle das Volumen in dm³ so ein, dass es genau 2500 cm³ sind.",
        "Regola il volume in dm³ in modo che siano esattamente 2500 cm³.",
        "Set the volume in dm³ so that it is exactly 2500 cm³."
      ),
      controls: [{ label: t("Volumen", "Volume", "Volume"), min: 0.5, max: 5, step: 0.5, initial: 1, unit: "dm³", decimals: 1 }],
      factor: 1000,
      target: 2500,
      resultLabel: t("In cm³", "In cm³", "In cm³"),
      resultUnit: "cm³",
      targetLabel: o("2500 cm³"),
      success: t("Genau: 2,5 dm³ = 2500 cm³. Komma drei Stellen weiter, Faktor 1000.", "Esatto: 2,5 dm³ = 2500 cm³. Virgola tre posizioni avanti, fattore 1000.", "Exactly: 2.5 dm³ = 2500 cm³. Comma three places on, factor 1000."),
      hint: t("2500 : 1000 verrät die dm³.", "2500 : 1000 ti dice i dm³.", "2500 : 1000 tells you the dm³."),
    },
    checkpoint: {
      question: t("4500 cm³ sind wie viele dm³?", "4500 cm³ quanti dm³ sono?", "4500 cm³ is how many dm³?"),
      options: [o("45 dm³"), o("4,5 dm³"), o("0,45 dm³"), o("450 dm³")],
      answer: 1,
      hint: t("Ein Schritt zurück heißt :1000.", "Un passo indietro vuol dire :1000.", "One step back means :1000."),
      feedback: t("Richtig: 4500 : 1000 = 4,5 dm³.", "Giusto: 4500 : 1000 = 4,5 dm³.", "Right: 4500 : 1000 = 4.5 dm³."),
    },
    tryIt: t(
      "Im Labor „Volumen-Füllstation“ wandelst du zwischen m³, dm³ und cm³ um. Ziel: Runde 2 ohne verlorene Null.",
      "Nel laboratorio «Stazione di riempimento del volume» converti tra m³, dm³ e cm³. Obiettivo: round 2 senza perdere uno zero.",
      "In the lab 'Volume filling station' you convert between m³, dm³ and cm³. Goal: round 2 without a lost zero."
    ),
  },

  "k6-liter-milliliter": {
    mission: t(
      "Aquarium füllen: 50 cm × 30 cm × 40 cm. Deine Mission: Sage vorher, wie viele Liter Wasser du brauchst — cm³ und Milliliter sind heimlich dieselbe Zahl.",
      "Riempi l'acquario: 50 cm × 30 cm × 40 cm. La tua missione: prevedere quanti litri d'acqua ti servono — cm³ e millilitri sono segretamente lo stesso numero.",
      "Fill the aquarium: 50 cm × 30 cm × 40 cm. Your mission: predict how many litres of water you need — cm³ and millilitres are secretly the same number."
    ),
    predict: {
      question: t("Eine Flasche fasst 750 ml. Wie viele Liter sind das?", "Una bottiglia contiene 750 ml. Quanti litri sono?", "A bottle holds 750 ml. How many litres is that?"),
      options: [o("7,5 l"), o("0,75 l"), o("75 l"), o("0,075 l")],
      answer: 1,
      hint: t("Zwischen ml und l liegt der Faktor 1000.", "Tra ml e l c'è il fattore 1000.", "Between ml and l lies the factor 1000."),
      feedback: t(
        "Genau: 750 : 1000 = 0,75 l. Die Animation zeigt Flasche und Literwürfel nebeneinander.",
        "Esatto: 750 : 1000 = 0,75 l. L'animazione mostra bottiglia e cubo-litro uno accanto all'altro.",
        "Exactly: 750 : 1000 = 0.75 l. The animation shows bottle and litre cube side by side."
      ),
    },
    manip: {
      kind: "scale",
      title: t("Liter in Milliliter", "Litri in millilitri", "Litres into millilitres"),
      instruction: t(
        "Stelle die Liter so ein, dass es genau 2500 ml sind.",
        "Regola i litri in modo che siano esattamente 2500 ml.",
        "Set the litres so that it is exactly 2500 ml."
      ),
      controls: [{ label: t("Menge", "Quantità", "Amount"), min: 0.25, max: 4, step: 0.25, initial: 1, unit: "l", decimals: 2 }],
      factor: 1000,
      target: 2500,
      resultLabel: t("In ml", "In ml", "In ml"),
      resultUnit: "ml",
      targetLabel: o("2500 ml"),
      success: t("Genau: 2,5 l = 2500 ml. Und 2,5 l sind auch 2,5 dm³.", "Esatto: 2,5 l = 2500 ml. E 2,5 l sono anche 2,5 dm³.", "Exactly: 2.5 l = 2500 ml. And 2.5 l is also 2.5 dm³."),
      hint: t("2500 : 1000 verrät die Liter.", "2500 : 1000 ti dice i litri.", "2500 : 1000 tells you the litres."),
    },
    checkpoint: {
      question: t("Ein Quader hat V = 3000 cm³. Wie viele Liter passen hinein?", "Un Quader ha V = 3000 cm³. Quanti litri ci stanno?", "A cuboid has V = 3000 cm³. How many litres fit in?"),
      options: [o("300 l"), o("30 l"), o("3 l"), o("0,3 l")],
      answer: 2,
      hint: t("3000 cm³ = 3000 ml. Dann durch 1000.", "3000 cm³ = 3000 ml. Poi dividi per 1000.", "3000 cm³ = 3000 ml. Then divide by 1000."),
      feedback: t("Richtig: 3000 cm³ = 3 dm³ = 3 l.", "Giusto: 3000 cm³ = 3 dm³ = 3 l.", "Right: 3000 cm³ = 3 dm³ = 3 l."),
    },
    tryIt: t(
      "Im Labor „Volumen-Füllstation“ rechnest du auch mit Litern und Millilitern. Ziel: Runde 2 komplett schaffen.",
      "Nel laboratorio «Stazione di riempimento del volume» calcoli anche con litri e millilitri. Obiettivo: superare tutto il round 2.",
      "In the lab 'Volume filling station' you also calculate with litres and millilitres. Goal: clear round 2 completely."
    ),
  },

  "k6-zusammengesetzte-koerper": {
    mission: t(
      "Du baust eine Treppe aus zwei Quadern: unten 10 × 6 × 2 cm, oben 4 × 6 × 3 cm. Deine Mission: Berechne das Holzvolumen — und streiche später nur die Außenflächen, nicht die Kontaktfläche.",
      "Costruisci una scala di due Quader: sotto 10 × 6 × 2 cm, sopra 4 × 6 × 3 cm. La tua missione: calcolare il volume del legno — e dopo verniciare solo le facce esterne, non quella di contatto.",
      "You build a staircase from two cuboids: below 10 × 6 × 2 cm, above 4 × 6 × 3 cm. Your mission: calculate the wood volume — and later paint only the outside faces, not the contact face."
    ),
    predict: {
      question: t("Unten 120 cm³, oben 72 cm³. Gesamtvolumen der Treppe?", "Sotto 120 cm³, sopra 72 cm³. Volume totale della scala?", "Below 120 cm³, above 72 cm³. Total volume of the staircase?"),
      options: [o("48 cm³"), o("192 cm³"), o("8640 cm³"), o("96 cm³")],
      answer: 1,
      hint: t("Teilvolumina darf man addieren.", "I volumi parziali si possono sommare.", "Part volumes may be added."),
      feedback: t(
        "Genau: 120 + 72 = 192 cm³. Die Animation stapelt die beiden Quader.",
        "Esatto: 120 + 72 = 192 cm³. L'animazione impila i due Quader.",
        "Exactly: 120 + 72 = 192 cm³. The animation stacks the two cuboids."
      ),
    },
    manip: {
      kind: "sum",
      title: t("Unten plus oben", "Sotto più sopra", "Below plus above"),
      instruction: t(
        "Die untere Stufe hat 120 cm³. Stelle das Volumen der oberen Stufe so ein, dass die Treppe genau 192 cm³ hat.",
        "Il gradino sotto ha 120 cm³. Regola il volume del gradino sopra in modo che la scala abbia esattamente 192 cm³.",
        "The lower step has 120 cm³. Set the volume of the upper step so the staircase has exactly 192 cm³."
      ),
      controls: [
        { label: t("Untere Stufe (fest)", "Gradino sotto (fisso)", "Lower step (fixed)"), min: 120, max: 120, step: 1, initial: 120, locked: true, unit: "cm³" },
        { label: t("Obere Stufe", "Gradino sopra", "Upper step"), min: 0, max: 120, step: 24, initial: 24, unit: "cm³" },
      ],
      target: 192,
      resultLabel: t("Gesamtvolumen", "Volume totale", "Total volume"),
      resultUnit: "cm³",
      targetLabel: o("192 cm³"),
      success: t("Genau: 120 + 72 = 192 cm³. Die obere Stufe 4 · 6 · 3 bringt 72.", "Esatto: 120 + 72 = 192 cm³. Il gradino sopra 4 · 6 · 3 porta 72.", "Exactly: 120 + 72 = 192 cm³. The upper step 4 · 6 · 3 brings 72."),
      hint: t("Was fehlt von 120 bis 192?", "Cosa manca da 120 a 192?", "What is missing from 120 to 192?"),
    },
    checkpoint: {
      question: t("Zwei Quader kleben aneinander. Was gilt für die Oberfläche?", "Due Quader sono attaccati. Cosa vale per la superficie?", "Two cuboids stick together. What holds for the surface?"),
      options: [
        t("Teiloberflächen einfach addieren", "Somma semplicemente le superfici parziali", "Simply add the part surfaces"),
        t("Kontaktfläche zählt nicht, sie liegt innen", "La faccia di contatto non conta, sta dentro", "The contact face does not count, it lies inside"),
        t("Oberfläche verdoppelt sich", "La superficie raddoppia", "The surface doubles"),
        t("Oberfläche wird null", "La superficie diventa zero", "The surface becomes zero"),
      ],
      answer: 1,
      hint: t("Wo die Quader sich berühren, kommt keine Farbe hin.", "Dove i Quader si toccano, la vernice non arriva.", "Where the cuboids touch, no paint reaches."),
      feedback: t("Richtig: Volumen addieren, Oberfläche außen zählen. Die Kontaktfläche verschwindet innen.", "Giusto: volume si somma, superficie si conta fuori. La faccia di contatto sparisce dentro.", "Right: add volumes, count the surface outside. The contact face disappears inside."),
    },
    tryIt: t(
      "Im Labor „Volumen-Füllstation“ baust du einen zusammengesetzten Körper aus Quadern. Ziel: Runde 3 und alle 70 XP.",
      "Nel laboratorio «Stazione di riempimento del volume» costruisci un solido composto da Quader. Obiettivo: round 3 e tutti i 70 XP.",
      "In the lab 'Volume filling station' you build a composite solid from cuboids. Goal: round 3 and all 70 XP."
    ),
  },

  // ---------- 6.3 ----------
  "k6-prozent-grundbegriffe": {
    mission: t(
      "Im Prozent- und Diagramm-Studio blinkt der Regler: Von 80 Schülern kommen 25 % mit dem Rad. Deine Mission: Benenne Grundwert, Prozentsatz und Prozentwert, bevor du irgendetwas rechnest.",
      "Nello Studio percentuali e diagrammi lampeggia il cursore: di 80 alunni, il 25 % viene in bici. La tua missione: nominare Grundwert, Prozentsatz e Prozentwert prima di calcolare qualsiasi cosa.",
      "In the percent and diagram studio the slider blinks: of 80 pupils, 25 % come by bike. Your mission: name Grundwert, Prozentsatz and Prozentwert before you calculate anything."
    ),
    predict: {
      question: t("25 % von 80 Schülern: Was ist der Grundwert G?", "25 % di 80 alunni: qual è il Grundwert G?", "25 % of 80 pupils: what is the Grundwert G?"),
      options: [o("25"), o("80 Schüler"), o("20 Schüler"), o("100")],
      answer: 1,
      hint: t("G ist das Ganze, also alle Schüler.", "G è l'intero, cioè tutti gli alunni.", "G is the whole, that is all the pupils."),
      feedback: t(
        "Genau: G = 80 Schüler, p % = 25 %, W = 20 Schüler. Die Animation färbt ein Viertel des Ganzen.",
        "Esatto: G = 80 alunni, p % = 25 %, W = 20 alunni. L'animazione colora un quarto dell'intero.",
        "Exactly: G = 80 pupils, p % = 25 %, W = 20 pupils. The animation colours a quarter of the whole."
      ),
    },
    manip: {
      kind: "percent",
      title: t("Der Prozent-Regler", "Il cursore delle percentuali", "The percent slider"),
      instruction: t(
        "Grundwert G = 80 Schüler steht fest. Stelle den Prozentsatz so ein, dass der Prozentwert genau 20 Schüler ist.",
        "Il Grundwert G = 80 alunni è fisso. Regola il Prozentsatz in modo che il Prozentwert sia esattamente 20 alunni.",
        "Grundwert G = 80 pupils is fixed. Set the Prozentsatz so the Prozentwert is exactly 20 pupils."
      ),
      controls: [
        { label: t("Prozentsatz p", "Prozentsatz p", "Prozentsatz p"), min: 0, max: 100, step: 5, initial: 10, unit: "%" },
        { label: t("Grundwert G (fest)", "Grundwert G (fisso)", "Grundwert G (fixed)"), min: 80, max: 80, step: 1, initial: 80, locked: true },
      ],
      target: 20,
      resultLabel: t("Prozentwert W", "Prozentwert W", "Prozentwert W"),
      resultUnit: "Schüler",
      targetLabel: o("20"),
      success: t("Genau: 25 % von 80 sind 20. Ein Viertel des Ganzen.", "Esatto: 25 % di 80 sono 20. Un quarto dell'intero.", "Exactly: 25 % of 80 is 20. A quarter of the whole."),
      hint: t("20 ist ein Viertel von 80. Welcher Prozentsatz ist ein Viertel?", "20 è un quarto di 80. Quale Prozentsatz è un quarto?", "20 is a quarter of 80. Which Prozentsatz is a quarter?"),
    },
    checkpoint: {
      question: t("50 % von 60 € sind …", "50 % di 60 € sono…", "50 % of €60 is …"),
      options: [o("50 €"), o("30 €"), o("10 €"), o("120 €")],
      answer: 1,
      hint: t("50 % ist die Hälfte.", "50 % è la metà.", "50 % is half."),
      feedback: t("Richtig: Die Hälfte von 60 € sind 30 €. W = 30 €, G = 60 €.", "Giusto: la metà di 60 € è 30 €. W = 30 €, G = 60 €.", "Right: half of €60 is €30. W = €30, G = €60."),
    },
    tryIt: t(
      "Im Labor „Prozent- und Diagramm-Studio“ triffst du mit dem Regler den Ziel-Prozentwert. Ziel: Runde 1 schaffen.",
      "Nel laboratorio «Studio percentuali e diagrammi» colpisci col cursore il Prozentwert obiettivo. Obiettivo: superare il round 1.",
      "In the lab 'Percent and diagram studio' you hit the target Prozentwert with the slider. Goal: clear round 1."
    ),
  },

  "k6-prozentwert-prozentsatz": {
    mission: t(
      "Drei Fragen, ein Dreieck: Mal fehlt der Anteil, mal der Prozentsatz, mal das Ganze. Deine Mission: Drehe die Beziehung W = G · p/100 in jede Richtung, ohne die Rollen zu vertauschen.",
      "Tre domande, un triangolo: a volte manca la parte, a volte il Prozentsatz, a volte l'intero. La tua missione: girare la relazione W = G · p/100 in ogni direzione senza scambiare i ruoli.",
      "Three questions, one triangle: sometimes the share is missing, sometimes the Prozentsatz, sometimes the whole. Your mission: turn the relationship W = G · p/100 in every direction without swapping the roles."
    ),
    predict: {
      question: t("18 € sind 30 % eines Preises. Der Preis ist …", "18 € sono il 30 % di un prezzo. Il prezzo è…", "€18 is 30 % of a price. The price is …"),
      options: [o("5,40 €"), o("60 €"), o("48 €"), o("180 €")],
      answer: 1,
      hint: t("Das Ganze muss größer sein als der Anteil. 30 % sind fast ein Drittel.", "L'intero deve essere più grande della parte. 30 % è quasi un terzo.", "The whole must be bigger than the share. 30 % is almost a third."),
      feedback: t(
        "Genau: G = 18 : 0,30 = 60 €. Die Animation zeigt Anteil und Ganzes in der Tabelle.",
        "Esatto: G = 18 : 0,30 = 60 €. L'animazione mostra parte e intero nella tabella.",
        "Exactly: G = 18 : 0.30 = €60. The animation shows share and whole in the table."
      ),
    },
    manip: {
      kind: "percent",
      title: t("Finde den Prozentsatz", "Trova il Prozentsatz", "Find the Prozentsatz"),
      instruction: t(
        "36 von 240 Schülern sind im Chor. Grundwert G = 240 steht fest. Stelle den Prozentsatz so ein, dass der Prozentwert genau 36 ist.",
        "36 alunni su 240 sono nel coro. Il Grundwert G = 240 è fisso. Regola il Prozentsatz in modo che il Prozentwert sia esattamente 36.",
        "36 out of 240 pupils are in the choir. Grundwert G = 240 is fixed. Set the Prozentsatz so the Prozentwert is exactly 36."
      ),
      controls: [
        { label: t("Prozentsatz p", "Prozentsatz p", "Prozentsatz p"), min: 0, max: 50, step: 5, initial: 10, unit: "%" },
        { label: t("Grundwert G (fest)", "Grundwert G (fisso)", "Grundwert G (fixed)"), min: 240, max: 240, step: 1, initial: 240, locked: true },
      ],
      target: 36,
      resultLabel: t("Prozentwert W", "Prozentwert W", "Prozentwert W"),
      resultUnit: "Schüler",
      targetLabel: o("36"),
      success: t("Genau: 15 % von 240 sind 36. Also sind 36/240 = 15 % im Chor.", "Esatto: 15 % di 240 sono 36. Quindi 36/240 = 15 % è nel coro.", "Exactly: 15 % of 240 is 36. So 36/240 = 15 % are in the choir."),
      hint: t("10 % von 240 sind 24. Wie viel fehlt bis 36?", "10 % di 240 sono 24. Quanto manca fino a 36?", "10 % of 240 is 24. How much is missing to 36?"),
    },
    checkpoint: {
      question: t("30 % von 90 € sind …", "30 % di 90 € sono…", "30 % of €90 is …"),
      options: [o("30 €"), o("27 €"), o("63 €"), o("3 €")],
      answer: 1,
      hint: t("W = G · p/100 = 90 · 0,30.", "W = G · p/100 = 90 · 0,30.", "W = G · p/100 = 90 · 0.30."),
      feedback: t("Richtig: 90 · 0,30 = 27 €.", "Giusto: 90 · 0,30 = 27 €.", "Right: 90 · 0.30 = €27."),
    },
    tryIt: t(
      "Im Labor „Prozent- und Diagramm-Studio“ drehst du die Prozent-Beziehung in alle Richtungen. Ziel: Runde 1 komplett.",
      "Nel laboratorio «Studio percentuali e diagrammi» giri la relazione percentuale in tutte le direzioni. Obiettivo: tutto il round 1.",
      "In the lab 'Percent and diagram studio' you turn the percent relationship in all directions. Goal: all of round 1."
    ),
  },

  "k6-rabatt-zins": {
    mission: t(
      "Rabatt-Shop: Jacke 120 €, 25 % Rabatt, und dein Sparbuch gibt 3 % Zinsen. Deine Mission: Rechne aus, was du zahlst und was du verdienst — Prozent in beide Richtungen.",
      "Negozio degli sconti: giacca 120 €, 25 % di Rabatt, e il tuo libretto dà il 3 % di Zinsen. La tua missione: calcolare cosa paghi e cosa guadagni — Prozent in entrambe le direzioni.",
      "Discount shop: jacket €120, 25 % Rabatt, and your savings book gives 3 % Zinsen. Your mission: work out what you pay and what you earn — percent in both directions."
    ),
    predict: {
      question: t("Jacke 120 €, 25 % Rabatt. Was zahlst du?", "Giacca 120 €, 25 % di Rabatt. Quanto paghi?", "Jacket €120, 25 % Rabatt. What do you pay?"),
      options: [o("25 €"), o("30 €"), o("90 €"), o("95 €")],
      answer: 2,
      hint: t("Rabatt ist der Nachlass, nicht der neue Preis.", "Lo sconto è la riduzione, non il nuovo prezzo.", "The discount is the reduction, not the new price."),
      feedback: t(
        "Genau: Rabatt 30 €, du zahlst 90 €, also 75 % von 120 €. Die Animation zeigt beide Balken.",
        "Esatto: sconto 30 €, paghi 90 €, cioè il 75 % di 120 €. L'animazione mostra entrambe le barre.",
        "Exactly: discount €30, you pay €90, that is 75 % of €120. The animation shows both bars."
      ),
    },
    manip: {
      kind: "percent",
      title: t("Rabatt einstellen", "Regola lo sconto", "Set the discount"),
      instruction: t(
        "Alter Preis G = 120 € steht fest. Stelle den Rabatt-Prozentsatz so ein, dass der Rabatt genau 30 € ist.",
        "Il prezzo vecchio G = 120 € è fisso. Regola il Prozentsatz di sconto in modo che lo sconto sia esattamente 30 €.",
        "Old price G = €120 is fixed. Set the discount Prozentsatz so the discount is exactly €30."
      ),
      controls: [
        { label: t("Rabatt p", "Rabatt p (sconto)", "Rabatt p (discount)"), min: 0, max: 60, step: 5, initial: 10, unit: "%" },
        { label: t("Alter Preis G (fest)", "Prezzo vecchio G (fisso)", "Old price G (fixed)"), min: 120, max: 120, step: 1, initial: 120, locked: true, unit: "€" },
      ],
      target: 30,
      resultLabel: t("Rabatt in Euro", "Sconto in euro", "Discount in euros"),
      resultUnit: "€",
      targetLabel: o("30 €"),
      success: t("Genau: 25 % von 120 € sind 30 € Rabatt. Zahlen musst du 90 €.", "Esatto: 25 % di 120 € sono 30 € di sconto. Devi pagare 90 €.", "Exactly: 25 % of €120 is €30 discount. You must pay €90."),
      hint: t("30 ist ein Viertel von 120. Welcher Prozentsatz ist ein Viertel?", "30 è un quarto di 120. Quale Prozentsatz è un quarto?", "30 is a quarter of 120. Which Prozentsatz is a quarter?"),
    },
    checkpoint: {
      question: t("2000 € Kapital, 3 % Zinsen. Zinsen in einem Jahr?", "2000 € di capitale, 3 % di Zinsen. Interessi in un anno?", "€2000 capital, 3 % Zinsen. Interest in one year?"),
      options: [o("6 €"), o("60 €"), o("600 €"), o("2060 €")],
      answer: 1,
      hint: t("Z = K · p/100 = 2000 · 0,03.", "Z = K · p/100 = 2000 · 0,03.", "Z = K · p/100 = 2000 · 0.03."),
      feedback: t("Richtig: 60 € Zinsen pro Jahr. Mit Kapital wären es 2060 €.", "Giusto: 60 € di interessi all'anno. Col capitale sarebbero 2060 €.", "Right: €60 interest per year. With capital it would be €2060."),
    },
    tryIt: t(
      "Im Labor „Prozent- und Diagramm-Studio“ kaufst du im Rabatt-Shop ein und sparst mit Zinsen. Ziel: Runde 2 schaffen.",
      "Nel laboratorio «Studio percentuali e diagrammi» compri nel negozio degli sconti e risparmi con gli interessi. Obiettivo: superare il round 2.",
      "In the lab 'Percent and diagram studio' you shop in the discount store and save with interest. Goal: clear round 2."
    ),
  },

  "k6-daten-diagramme": {
    mission: t(
      "Umfrage in der Klasse: 8 Rad, 5 Bus, 7 zu Fuß. Deine Mission: Baue daraus ein ehrliches Diagramm — und entlarve das manipulierte, dessen Achse nicht bei 0 beginnt.",
      "Sondaggio in classe: 8 bici, 5 autobus, 7 a piedi. La tua missione: costruirne un diagramma onesto — e smascherare quello manipolato, il cui asse non parte da 0.",
      "Class survey: 8 bike, 5 bus, 7 on foot. Your mission: build an honest diagram from it — and expose the manipulated one whose axis does not start at 0."
    ),
    predict: {
      question: t("8 von 20 Schülern kommen mit dem Rad. Relative Häufigkeit?", "8 alunni su 20 vengono in bici. Frequenza relativa?", "8 out of 20 pupils come by bike. Relative Häufigkeit?"),
      options: [o("8 %"), o("40 %"), o("28 %"), o("80 %")],
      answer: 1,
      hint: t("Anteil durch Ganzes: 8/20.", "Parte diviso intero: 8/20.", "Share over whole: 8/20."),
      feedback: t(
        "Genau: 8/20 = 0,40 = 40 %. Absolut sind es 8 Schüler. Die Animation baut Tabelle und Diagramm.",
        "Esatto: 8/20 = 0,40 = 40 %. In assoluto sono 8 alunni. L'animazione costruisce tabella e diagramma.",
        "Exactly: 8/20 = 0.40 = 40 %. Absolutely it is 8 pupils. The animation builds table and diagram."
      ),
    },
    manip: {
      kind: "percent",
      title: t("Vom Anteil zur Zahl", "Dalla parte al numero", "From share to count"),
      instruction: t(
        "20 Schüler insgesamt stehen fest. Stelle den Prozentsatz so ein, dass genau 8 Schüler herauskommen — die Radfahrer.",
        "20 alunni in tutto sono fissi. Regola il Prozentsatz in modo che escano esattamente 8 alunni — quelli in bici.",
        "20 pupils in total are fixed. Set the Prozentsatz so exactly 8 pupils come out — the cyclists."
      ),
      controls: [
        { label: t("Relative Häufigkeit p", "Frequenza relativa p", "Relative Häufigkeit p"), min: 0, max: 100, step: 5, initial: 10, unit: "%" },
        { label: t("Alle Schüler (fest)", "Tutti gli alunni (fisso)", "All pupils (fixed)"), min: 20, max: 20, step: 1, initial: 20, locked: true },
      ],
      target: 8,
      resultLabel: t("Absolute Häufigkeit", "Frequenza assoluta", "Absolute Häufigkeit"),
      resultUnit: "Schüler",
      targetLabel: o("8"),
      success: t("Genau: 40 % von 20 sind 8. Relative und absolute Häufigkeit passen zusammen.", "Esatto: 40 % di 20 sono 8. Frequenza relativa e assoluta tornano.", "Exactly: 40 % of 20 is 8. Relative and absolute Häufigkeit fit together."),
      hint: t("8 von 20 sind 4 von 10. Welcher Prozentsatz ist das?", "8 su 20 sono 4 su 10. Che percentuale è?", "8 out of 20 is 4 out of 10. What percent is that?"),
    },
    checkpoint: {
      question: t("Ein Säulendiagramm beginnt die Achse bei 4 statt bei 0. Was passiert?", "Un Säulendiagramm fa partire l'asse da 4 invece che da 0. Cosa succede?", "A bar chart starts its axis at 4 instead of 0. What happens?"),
      options: [
        t("Nichts, Achsen sind Dekoration", "Niente, gli assi sono decorazione", "Nothing, axes are decoration"),
        t("Unterschiede wirken viel größer, als sie sind", "Le differenze sembrano molto più grandi di quanto sono", "Differences look much bigger than they are"),
        t("Alle Säulen werden gleich hoch", "Tutte le colonne diventano uguali", "All bars become the same height"),
        t("Das Diagramm wird genauer", "Il diagramma diventa più preciso", "The diagram becomes more exact"),
      ],
      answer: 1,
      hint: t("Säule 8 zeigt nur 4 über der Achse, Säule 5 nur 1.", "La colonna 8 mostra solo 4 sopra l'asse, la colonna 5 solo 1.", "Bar 8 shows only 4 above the axis, bar 5 only 1."),
      feedback: t("Richtig: Die 8 wirkt viermal so hoch wie die 5. Ehrliche Diagramme beginnen bei 0.", "Giusto: l'8 sembra alto quattro volte il 5. I diagrammi onesti partono da 0.", "Right: the 8 looks four times as tall as the 5. Honest diagrams start at 0."),
    },
    tryIt: t(
      "Im Labor „Prozent- und Diagramm-Studio“ baust du ein Diagramm und entlarvst ein manipuliertes. Ziel: Runde 3 und alle 80 XP.",
      "Nel laboratorio «Studio percentuali e diagrammi» costruisci un diagramma e ne smascheri uno manipolato. Obiettivo: round 3 e tutti gli 80 XP.",
      "In the lab 'Percent and diagram studio' you build a diagram and expose a manipulated one. Goal: round 3 and all 80 XP."
    ),
  },
};
