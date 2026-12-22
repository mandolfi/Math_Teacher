import { t } from "./types.ts";
import type { L } from "./i18n.ts";
import type { LessonInteraction } from "./lesson-interactions.ts";

// Klasse 6, filone A (6.1.1–6.1.4) — overlay interattivo delle 16 lezioni
// in lib/blocks/k6a.ts. Stesso pattern di lib/lesson-interactions.ts:
// missione concreta, previsione, manipolazione con obiettivo raggiungibile
// (mai già raggiunto all'iniziale), checkpoint, mini-sfida nel laboratorio.

const o = (s: string): L => t(s, s, s);

export const interactionsK6A: Record<string, LessonInteraction> = {
  // ---------- 6.1.1 Bruch-Werkstatt ----------
  "k6-anteile": {
    mission: t(
      "Pizzeria-Duell: Du und drei Freunde teilen eine Pizza, aber du hast den größten Hunger und bekommst 3 von 4 Stücken. Deine Mission: Lies jeden Bruch wie einen Bauplan — Nenner teilt, Zähler zählt.",
      "Duello in pizzeria: tu e tre amici dividete una pizza, ma tu hai più fame e ricevi 3 pezzi su 4. La tua missione: leggere ogni frazione come un progetto — il Nenner divide, lo Zähler conta.",
      "Pizzeria duel: you and three friends share a pizza, but you are hungriest and get 3 of the 4 pieces. Your mission: read every fraction like a building plan — Nenner divides, Zähler counts."
    ),
    predict: {
      question: t("Bei 5/8: Was sagt die 8 unten?", "In 5/8: cosa dice l'8 sotto?", "In 5/8: what does the 8 below say?"),
      options: [
        t("Du nimmst 8 Stücke", "Prendi 8 pezzi", "You take 8 pieces"),
        t("Das Ganze ist in 8 gleich große Teile geteilt", "L'intero è diviso in 8 parti uguali", "The whole is divided into 8 equal parts"),
        t("Es bleiben 8 Stücke übrig", "Restano 8 pezzi", "8 pieces are left over"),
        t("Die Pizza kostet 8 Euro", "La pizza costa 8 euro", "The pizza costs 8 euros"),
      ],
      answer: 1,
      hint: t("Der Nenner nennt die Stückgröße, nicht die Anzahl deiner Stücke.", "Il Nenner nomina la grandezza dei pezzi, non quanti ne prendi.", "The Nenner names the piece size, not how many you take."),
      feedback: t("Genau: Nenner 8 heißt Achtel-Stücke, Zähler 5 heißt fünf davon. Die Animation baut 3/4 Stück für Stück.", "Esatto: Nenner 8 vuol dire pezzi da un ottavo, Zähler 5 vuol dire cinque di quelli. L'animazione costruisce 3/4 pezzo per pezzo.", "Exactly: Nenner 8 means eighth-pieces, Zähler 5 means five of them. The animation builds 3/4 piece by piece."),
    },
    manip: {
      kind: "fraction",
      title: t("Baue 3/4", "Costruisci 3/4", "Build 3/4"),
      instruction: t("Stelle Zähler und Nenner so ein, dass der Bruch genau 3/4 = 0,75 ist.", "Regola Zähler e Nenner in modo che la frazione sia esattamente 3/4 = 0,75.", "Set numerator and denominator so the fraction is exactly 3/4 = 0.75."),
      controls: [
        { label: t("Zähler (Stücke)", "Zähler (pezzi)", "Zähler (pieces)"), min: 0, max: 8, step: 1, initial: 1 },
        { label: t("Nenner (Teile)", "Nenner (parti)", "Nenner (parts)"), min: 1, max: 8, step: 1, initial: 4 },
      ],
      target: 0.75,
      resultLabel: t("Dein Bruch als Dezimalzahl", "La tua frazione come decimale", "Your fraction as a decimal"),
      resultDecimals: 2,
      targetLabel: t("3/4 = 0,75", "3/4 = 0,75", "3/4 = 0.75"),
      success: t("Stark: 3 von 4 Teilen — oder ein gleichwertiger Bruch wie 6/8. Der Wert zählt!", "Bravo: 3 parti su 4 — o una frazione equivalente come 6/8. Conta il valore!", "Great: 3 of 4 parts — or an equivalent fraction like 6/8. The value is what counts!"),
      hint: t("Bei Nenner 4 brauchst du 3 Stücke.", "Con Nenner 4 ti servono 3 pezzi.", "With Nenner 4 you need 3 pieces."),
    },
    checkpoint: {
      question: t("Wie viel ist 3/4 von 20?", "Quanto fa 3/4 di 20?", "How much is 3/4 of 20?"),
      options: [o("5"), o("10"), o("15"), o("16")],
      answer: 2,
      hint: t("20 : 4 = 5 pro Viertel. Dann mal 3.", "20 : 4 = 5 per ogni quarto. Poi per 3.", "20 : 4 = 5 per quarter. Then times 3."),
      feedback: t("Richtig: 3 · 5 = 15.", "Giusto: 3 · 5 = 15.", "Right: 3 · 5 = 15."),
    },
    tryIt: t("In der „Bruch-Werkstatt“ teilst du Pizzen und Schokotafeln gerecht. Ziel: Runde 1 ohne Fehlteilung schaffen.", "Nella «Bruch-Werkstatt» dividi pizze e tavolette in parti uguali. Obiettivo: superare il round 1 senza divisioni sbagliate.", "In the 'Bruch-Werkstatt' you share pizzas and chocolate bars fairly. Goal: clear round 1 with no wrong sharing."),
  },

  "k6-erweitern-kuerzen": {
    mission: t(
      "Zwei Pizzen, zwei Schnitte: 2/3 gegen 4/6. Wer bekommt mehr? Niemand — aber das musst du beweisen. Deine Mission: Verkleide Brüche durch Erweitern und Kürzen, ohne ihren Wert zu ändern.",
      "Due pizze, due tagli: 2/3 contro 4/6. Chi riceve di più? Nessuno — ma devi dimostrarlo. La tua missione: travestire le frazioni ampliando e semplificando, senza cambiarne il valore.",
      "Two pizzas, two cuts: 2/3 against 4/6. Who gets more? Nobody — but you have to prove it. Your mission: disguise fractions by expanding and cancelling, without changing their value."
    ),
    predict: {
      question: t("2/3 mit 3 erweitert ergibt …", "2/3 ampliato con 3 dà…", "2/3 expanded by 3 gives …"),
      options: [o("5/6"), o("6/9"), o("2/9"), o("6/3")],
      answer: 1,
      hint: t("Oben und unten mal 3, nicht plus 3.", "Sopra e sotto per 3, non più 3.", "Top and bottom times 3, not plus 3."),
      feedback: t("Genau: 2 · 3 = 6 und 3 · 3 = 9, also 6/9. Die Animation schneidet die Stücke immer feiner.", "Esatto: 2 · 3 = 6 e 3 · 3 = 9, quindi 6/9. L'animazione taglia i pezzi sempre più fini.", "Exactly: 2 · 3 = 6 and 3 · 3 = 9, so 6/9. The animation cuts the pieces finer and finer."),
    },
    manip: {
      kind: "scale",
      title: t("Erweitere 2/3", "Amplia 2/3", "Expand 2/3"),
      instruction: t("Der Zähler von 2/3 wird mit deiner Erweiterungszahl malgenommen. Erreiche den neuen Zähler 8 — welcher Bruch entsteht dann?", "Lo Zähler di 2/3 viene moltiplicato per il tuo numero di ampliamento. Raggiungi il nuovo Zähler 8 — che frazione nasce?", "The numerator of 2/3 is multiplied by your expansion number. Reach the new numerator 8 — which fraction do you get?"),
      controls: [{ label: t("Erweiterungszahl", "Numero di ampliamento", "Expansion number"), min: 1, max: 6, step: 1, initial: 1 }],
      factor: 2,
      target: 8,
      resultLabel: t("Neuer Zähler", "Nuovo Zähler", "New numerator"),
      targetLabel: o("8"),
      success: t("Geschafft: Mit 4 erweitert wird aus 2/3 der Bruch 8/12 — gleicher Wert, feinere Stücke.", "Fatto: ampliando con 4, da 2/3 nasce 8/12 — stesso valore, pezzi più fini.", "Done: expanding by 4 turns 2/3 into 8/12 — same value, finer pieces."),
      hint: t("2 · ? = 8.", "2 · ? = 8.", "2 · ? = 8."),
    },
    checkpoint: {
      question: t("Kürze 10/15 vollständig.", "Semplifica del tutto 10/15.", "Cancel 10/15 fully."),
      options: [o("5/10"), o("2/3"), o("1/5"), o("10/3")],
      answer: 1,
      hint: t("Beide durch 5 teilen.", "Dividi entrambi per 5.", "Divide both by 5."),
      feedback: t("Richtig: 10/15 = 2/3.", "Giusto: 10/15 = 2/3.", "Right: 10/15 = 2/3."),
    },
    tryIt: t("In der „Bruch-Werkstatt“ erweiterst und kürzt du Brüche, bis sie in die Schablone passen. Ziel: Runde 2 knacken.", "Nella «Bruch-Werkstatt» ampli e semplifichi le frazioni finché entrano nella sagoma. Obiettivo: superare il round 2.", "In the 'Bruch-Werkstatt' you expand and cancel fractions until they fit the template. Goal: crack round 2."),
  },

  "k6-brueche-zahlengerade": {
    mission: t(
      "Zwischen 0 und 1 soll angeblich kein Platz sein — bis die Brüche kommen. Deine Mission: Finde jedem Bruch seinen Punkt auf der Zahlengeraden, auch denen über der 1.",
      "Tra 0 e 1 non ci sarebbe posto — finché arrivano le frazioni. La tua missione: trovare a ogni frazione il suo punto sulla retta numerica, anche a quelle sopra l'1.",
      "Between 0 and 1 there is supposedly no room — until fractions arrive. Your mission: find every fraction its point on the number line, even those above 1."
    ),
    predict: {
      question: t("Wo liegt 3/4 auf der Zahlengeraden?", "Dove sta 3/4 sulla retta numerica?", "Where does 3/4 lie on the number line?"),
      options: [
        t("Genau in der Mitte zwischen 0 und 1", "Esattamente in mezzo tra 0 e 1", "Exactly halfway between 0 and 1"),
        t("Zwischen 1/2 und 1, näher an der 1", "Tra 1/2 e 1, più vicino all'1", "Between 1/2 and 1, closer to 1"),
        t("Links von 1/2", "A sinistra di 1/2", "Left of 1/2"),
        t("Rechts von der 1", "A destra dell'1", "Right of 1"),
      ],
      answer: 1,
      hint: t("Drei Viertel-Schritte von der 0: Der vierte wäre die 1.", "Tre passi da un quarto dallo 0: il quarto sarebbe l'1.", "Three quarter-steps from 0: the fourth would be 1."),
      feedback: t("Genau: 3/4 ist ein Viertel vor der 1. Die Animation teilt die Strecke in Viertel.", "Esatto: 3/4 è un quarto prima dell'1. L'animazione divide il tratto in quarti.", "Exactly: 3/4 is one quarter before 1. The animation divides the stretch into quarters."),
    },
    manip: {
      kind: "line",
      title: t("Finde 5/4", "Trova 5/4", "Find 5/4"),
      instruction: t("Jeder Schritt ist 1/4 = 0,25 lang. Schiebe den Punkt genau auf 5/4 = 1,25.", "Ogni passo è lungo 1/4 = 0,25. Sposta il punto esattamente su 5/4 = 1,25.", "Each step is 1/4 = 0.25 long. Move the point exactly onto 5/4 = 1.25."),
      controls: [{ label: t("Punkt auf der Zahlengeraden", "Punto sulla retta", "Point on the number line"), min: 0, max: 2, step: 0.25, initial: 0.25, decimals: 2 }],
      target: 1.25,
      resultLabel: t("Deine Zahl", "Il tuo numero", "Your number"),
      resultDecimals: 2,
      targetLabel: t("5/4 = 1,25", "5/4 = 1,25", "5/4 = 1.25"),
      success: t("Treffer: Fünf Viertel-Schritte — einer mehr als ein Ganzes.", "Colpito: cinque passi da un quarto — uno più di un intero.", "Spot on: five quarter-steps — one more than a whole."),
      hint: t("4/4 = 1, dann noch ein Viertel weiter.", "4/4 = 1, poi ancora un quarto avanti.", "4/4 = 1, then one more quarter."),
    },
    checkpoint: {
      question: t("Welcher Bruch liegt zwischen 1/2 und 3/4?", "Quale frazione sta tra 1/2 e 3/4?", "Which fraction lies between 1/2 and 3/4?"),
      options: [o("1/4"), o("5/8"), o("7/8"), o("1/8")],
      answer: 1,
      hint: t("In Achteln: 1/2 = 4/8 und 3/4 = 6/8. Was liegt dazwischen?", "In ottavi: 1/2 = 4/8 e 3/4 = 6/8. Cosa sta in mezzo?", "In eighths: 1/2 = 4/8 and 3/4 = 6/8. What lies between?"),
      feedback: t("Richtig: 5/8 liegt genau dazwischen.", "Giusto: 5/8 sta esattamente in mezzo.", "Right: 5/8 lies exactly between."),
    },
    tryIt: t("In der „Bruch-Werkstatt“ sortierst du Brüche auf der Zahlengeraden. Ziel: auch die unechten Brüche richtig einsortieren.", "Nella «Bruch-Werkstatt» ordini le frazioni sulla retta numerica. Obiettivo: sistemare bene anche le frazioni improprie.", "In the 'Bruch-Werkstatt' you sort fractions on the number line. Goal: place the improper fractions correctly too."),
  },

  "k6-vergleichen-gemischt": {
    mission: t(
      "Saft-Duell: 3/4 Liter gegen 5/6 Liter. Wer hat mehr? Die Nenner sind verschieden, Raten hilft nicht. Deine Mission: Mache Brüche mit dem Hauptnenner vergleichbar und schreibe unechte Brüche gemischt.",
      "Duello di succo: 3/4 di litro contro 5/6 di litro. Chi ne ha di più? I Nenner sono diversi, indovinare non aiuta. La tua missione: rendere le frazioni confrontabili con il Hauptnenner e scrivere le improprie come miste.",
      "Juice duel: 3/4 of a litre against 5/6 of a litre. Who has more? The denominators differ, guessing does not help. Your mission: make fractions comparable with the Hauptnenner and write improper fractions mixed."
    ),
    predict: {
      question: t("Was ist größer: 3/4 oder 5/6?", "Cosa è più grande: 3/4 o 5/6?", "Which is bigger: 3/4 or 5/6?"),
      options: [o("3/4"), o("5/6"), t("Beide gleich", "Uguali", "Both the same"), t("Kann man nicht sagen", "Non si può dire", "You cannot tell")],
      answer: 1,
      hint: t("Hauptnenner 12: 3/4 = 9/12, 5/6 = 10/12.", "Hauptnenner 12: 3/4 = 9/12, 5/6 = 10/12.", "Hauptnenner 12: 3/4 = 9/12, 5/6 = 10/12."),
      feedback: t("Genau: 10/12 schlägt 9/12, also ist 5/6 größer. Die Animation erweitert beide auf Zwölftel.", "Esatto: 10/12 batte 9/12, quindi 5/6 è più grande. L'animazione amplia entrambe a dodicesimi.", "Exactly: 10/12 beats 9/12, so 5/6 is bigger. The animation expands both to twelfths."),
    },
    manip: {
      kind: "fraction",
      title: t("1 3/4 als unechter Bruch", "1 3/4 come frazione impropria", "1 3/4 as an improper fraction"),
      instruction: t("Stelle den Bruch so ein, dass er genau 1 3/4 = 1,75 ist. Tipp: Der Nenner 4 bleibt.", "Regola la frazione in modo che sia esattamente 1 3/4 = 1,75. Consiglio: il Nenner 4 resta.", "Set the fraction so it is exactly 1 3/4 = 1.75. Tip: the denominator 4 stays."),
      controls: [
        { label: t("Zähler", "Zähler", "Zähler"), min: 1, max: 12, step: 1, initial: 5 },
        { label: t("Nenner", "Nenner", "Nenner"), min: 1, max: 8, step: 1, initial: 4 },
      ],
      target: 1.75,
      resultLabel: t("Dein Bruch als Dezimalzahl", "La tua frazione come decimale", "Your fraction as a decimal"),
      resultDecimals: 2,
      targetLabel: t("1 3/4 = 1,75", "1 3/4 = 1,75", "1 3/4 = 1.75"),
      success: t("Stark: 7/4 = 1 3/4. Ein Ganzes sind 4/4, plus 3/4 dazu.", "Bravo: 7/4 = 1 3/4. Un intero è 4/4, più 3/4.", "Great: 7/4 = 1 3/4. One whole is 4/4, plus 3/4 more."),
      hint: t("1 3/4 = (1 · 4 + 3)/4. Wie groß ist der Zähler?", "1 3/4 = (1 · 4 + 3)/4. Quanto vale lo Zähler?", "1 3/4 = (1 · 4 + 3)/4. How big is the numerator?"),
    },
    checkpoint: {
      question: t("Ordne: Was ist am kleinsten?", "Ordina: cosa è il più piccolo?", "Order: which is smallest?"),
      options: [o("2/3"), o("3/5"), o("7/10"), o("5/6")],
      answer: 1,
      hint: t("Hauptnenner 30: 20/30, 18/30, 21/30, 25/30.", "Hauptnenner 30: 20/30, 18/30, 21/30, 25/30.", "Hauptnenner 30: 20/30, 18/30, 21/30, 25/30."),
      feedback: t("Richtig: 3/5 = 18/30 ist am kleinsten.", "Giusto: 3/5 = 18/30 è il più piccolo.", "Right: 3/5 = 18/30 is the smallest."),
    },
    tryIt: t("In der „Bruch-Werkstatt“ sortierst du Brüche und gemischte Zahlen auf der Zahlengeraden. Ziel: Runde 3 fehlerfrei.", "Nella «Bruch-Werkstatt» ordini frazioni e numeri misti sulla retta numerica. Obiettivo: round 3 senza errori.", "In the 'Bruch-Werkstatt' you sort fractions and mixed numbers on the number line. Goal: round 3 without a mistake."),
  },

  // ---------- 6.1.2 Dezimal-Labor ----------
  "k6-dezimal-stellenwert": {
    mission: t(
      "Die Waage zeigt 3,407 kg. Drei Stellen hinter dem Komma — jede ist etwas wert. Deine Mission: Lies die Stellenwerttafel auch rechts vom Komma und baue Dezimalzahlen Stelle für Stelle.",
      "La bilancia mostra 3,407 kg. Tre cifre dopo la virgola — ognuna vale qualcosa. La tua missione: leggere la Stellenwerttafel anche a destra della virgola e costruire i decimali posizione per posizione.",
      "The scales show 3.407 kg. Three digits after the decimal point — each one is worth something. Your mission: read the Stellenwerttafel to the right of the point too and build decimals place by place."
    ),
    predict: {
      question: t("Was ist die 4 in 3,407 wert?", "Quanto vale il 4 in 3,407?", "What is the 4 in 3.407 worth?"),
      options: [o("4"), o("0,4"), o("0,04"), o("0,004")],
      answer: 1,
      hint: t("Die erste Stelle hinter dem Komma heißt Zehntel.", "La prima posizione dopo la virgola si chiama decimi (Zehntel).", "The first place after the decimal point is called tenths (Zehntel)."),
      feedback: t("Genau: 4 Zehntel = 0,4. Die Animation zeigt die ganze Stellenwerttafel.", "Esatto: 4 decimi = 0,4. L'animazione mostra tutta la Stellenwerttafel.", "Exactly: 4 tenths = 0.4. The animation shows the whole Stellenwerttafel."),
    },
    manip: {
      kind: "scale",
      title: t("Baue 3,46", "Costruisci 3,46", "Build 3.46"),
      instruction: t("3,4 steht schon fest. Stelle die Hundertstel-Ziffer so ein, dass genau 3,46 entsteht.", "3,4 è già fisso. Regola la cifra dei centesimi in modo che nasca esattamente 3,46.", "3.4 is already fixed. Set the hundredths digit so you get exactly 3.46."),
      controls: [{ label: t("Hundertstel-Ziffer", "Cifra dei centesimi", "Hundredths digit"), min: 0, max: 9, step: 1, initial: 2 }],
      factor: 0.01,
      offset: 3.4,
      target: 3.46,
      resultLabel: t("Deine Zahl", "Il tuo numero", "Your number"),
      resultDecimals: 2,
      targetLabel: t("3,46", "3,46", "3.46"),
      success: t("Genau: 3 Einer, 4 Zehntel, 6 Hundertstel.", "Esatto: 3 unità, 4 decimi, 6 centesimi.", "Exactly: 3 ones, 4 tenths, 6 hundredths."),
      hint: t("Von 3,40 bis 3,46 fehlen 6 Hundertstel.", "Da 3,40 a 3,46 mancano 6 centesimi.", "From 3.40 to 3.46 is 6 hundredths."),
    },
    checkpoint: {
      question: t("Schreibe 7/100 als Dezimalzahl.", "Scrivi 7/100 come numero decimale.", "Write 7/100 as a decimal."),
      options: [o("0,7"), o("0,07"), o("0,007"), o("7,0")],
      answer: 1,
      hint: t("Hundertstel stehen an der zweiten Stelle hinter dem Komma.", "I centesimi stanno nella seconda posizione dopo la virgola.", "Hundredths stand in the second place after the decimal point."),
      feedback: t("Richtig: 7/100 = 0,07. Die Null an der Zehntelstelle darf nicht fehlen.", "Giusto: 7/100 = 0,07. Lo zero nella posizione dei decimi non può mancare.", "Right: 7/100 = 0.07. The zero in the tenths place must not be missing."),
    },
    tryIt: t("Im „Dezimal-Labor“ baust du Zahlen in der Stellenwerttafel. Ziel: die Zielzahl auf die Tausendstel genau treffen.", "Nel «Dezimal-Labor» costruisci numeri nella Stellenwerttafel. Obiettivo: colpire il numero obiettivo al millesimo esatto.", "In the 'Dezimal-Labor' you build numbers in the Stellenwerttafel. Goal: hit the target number to the exact thousandth."),
  },

  "k6-dezimal-runden-vergleichen": {
    mission: t(
      "Sprint-Finale: 9,58 s gegen 9,6 s. Wer gewinnt? Nur, wer die Stellen richtig liest. Deine Mission: Vergleiche und runde Dezimalzahlen, ohne auf ihre Länge hereinzufallen.",
      "Finale dello sprint: 9,58 s contro 9,6 s. Chi vince? Solo chi legge bene le posizioni. La tua missione: confrontare e arrotondare i decimali senza cadere nella trappola della lunghezza.",
      "Sprint final: 9.58 s against 9.6 s. Who wins? Only if you read the places correctly. Your mission: compare and round decimals without falling for their length."
    ),
    predict: {
      question: t("Was ist größer: 0,7 oder 0,69?", "Cosa è più grande: 0,7 o 0,69?", "Which is bigger: 0.7 or 0.69?"),
      options: [o("0,7"), o("0,69"), t("Beide gleich", "Uguali", "Both the same"), t("Kommt auf die Einheit an", "Dipende dall'unità", "Depends on the unit")],
      answer: 0,
      hint: t("Vergleiche die Zehntel: 7 gegen 6. Die Länge täuscht.", "Confronta i decimi: 7 contro 6. La lunghezza inganna.", "Compare the tenths: 7 against 6. Length deceives."),
      feedback: t("Genau: 0,7 = 0,70, und 70 Hundertstel schlagen 69. Die Animation hängt die Endnull an.", "Esatto: 0,7 = 0,70, e 70 centesimi battono 69. L'animazione aggiunge lo zero finale.", "Exactly: 0.7 = 0.70, and 70 hundredths beat 69. The animation adds the trailing zero."),
    },
    manip: {
      kind: "line",
      title: t("Die Rundungsgrenze", "Il confine dell'arrotondamento", "The rounding boundary"),
      instruction: t("Schiebe die Zahl von 2,30 aus nach oben. Finde die kleinste Zahl, die auf Zehntel gerundet 2,4 ergibt.", "Sposta il numero da 2,30 in su. Trova il numero più piccolo che, arrotondato ai decimi, dà 2,4.", "Slide the number up from 2.30. Find the smallest number that rounds to 2.4 to tenths."),
      controls: [{ label: t("Deine Zahl", "Il tuo numero", "Your number"), min: 2.3, max: 2.45, step: 0.01, initial: 2.31, decimals: 2 }],
      target: 2.35,
      resultLabel: t("Deine Zahl", "Il tuo numero", "Your number"),
      resultDecimals: 2,
      targetLabel: t("2,35", "2,35", "2.35"),
      success: t("Gefunden: Ab 2,35 kippt es auf 2,4 — die 5 an der Hundertstelstelle entscheidet.", "Trovato: da 2,35 in su scatta a 2,4 — decide il 5 nella posizione dei centesimi.", "Found it: from 2.35 upwards it tips to 2.4 — the 5 in the hundredths place decides."),
      hint: t("Die Hundertstelziffer muss 5 sein, nicht mehr.", "La cifra dei centesimi deve essere 5, non di più.", "The hundredths digit must be 5, no more."),
    },
    checkpoint: {
      question: t("Runde 7,249 auf Hundertstel.", "Arrotonda 7,249 ai centesimi.", "Round 7.249 to hundredths."),
      options: [o("7,24"), o("7,25"), o("7,2"), o("7,3")],
      answer: 1,
      hint: t("Die Tausendstelziffer ist 9 — das heißt hoch.", "La cifra dei millesimi è 9 — vuol dire su.", "The thousandths digit is 9 — that means up."),
      feedback: t("Richtig: 7,249 ≈ 7,25.", "Giusto: 7,249 ≈ 7,25.", "Right: 7.249 ≈ 7.25."),
    },
    tryIt: t("Im „Dezimal-Labor“ vergleichst und rundest du gegen die Laboruhr. Ziel: keine Längen-Falle mehr.", "Nel «Dezimal-Labor» confronti e arrotondi contro il tempo. Obiettivo: niente più trappole di lunghezza.", "In the 'Dezimal-Labor' you compare and round against the lab clock. Goal: no more length traps."),
  },

  "k6-bruch-dezimal": {
    mission: t(
      "Preisschild 0,6 €, Rezept 3/5 Liter: dieselbe Zahl, zwei Sprachen. Deine Mission: Übersetze Brüche und Dezimalzahlen in beide Richtungen, ohne Taschenrechner.",
      "Cartellino 0,6 €, ricetta 3/5 di litro: lo stesso numero, due lingue. La tua missione: tradurre frazioni e decimali in entrambe le direzioni, senza calcolatrice.",
      "Price tag €0.6, recipe 3/5 of a litre: the same number, two languages. Your mission: translate fractions and decimals in both directions, without a calculator."
    ),
    predict: {
      question: t("Was ist 1/4 als Dezimalzahl?", "Quanto fa 1/4 come numero decimale?", "What is 1/4 as a decimal?"),
      options: [o("0,14"), o("0,25"), o("0,4"), o("1,4")],
      answer: 1,
      hint: t("Erweitere auf Hundertstel: 1/4 = 25/100.", "Amplia a centesimi: 1/4 = 25/100.", "Expand to hundredths: 1/4 = 25/100."),
      feedback: t("Genau: 1/4 = 0,25. Die Ziffern des Bruchs sind keine Dezimalstellen. Die Animation zeigt beide Wege.", "Esatto: 1/4 = 0,25. Le cifre della frazione non sono cifre decimali. L'animazione mostra entrambe le strade.", "Exactly: 1/4 = 0.25. The digits of the fraction are not decimal digits. The animation shows both ways."),
    },
    manip: {
      kind: "fraction",
      title: t("7/20 als Dezimalzahl", "7/20 come decimale", "7/20 as a decimal"),
      instruction: t("Der Zähler 7 steht fest. Stelle den Nenner so ein, dass der Bruch genau 0,35 ist.", "Lo Zähler 7 è fisso. Regola il Nenner in modo che la frazione sia esattamente 0,35.", "The numerator 7 is fixed. Set the denominator so the fraction is exactly 0.35."),
      controls: [
        { label: t("Zähler (fest)", "Zähler (fisso)", "Zähler (fixed)"), min: 7, max: 7, step: 1, initial: 7, locked: true },
        { label: t("Nenner", "Nenner", "Nenner"), min: 2, max: 40, step: 1, initial: 10 },
      ],
      target: 0.35,
      resultLabel: t("Dein Bruch als Dezimalzahl", "La tua frazione come decimale", "Your fraction as a decimal"),
      resultDecimals: 2,
      targetLabel: t("0,35", "0,35", "0.35"),
      success: t("Stark: 7/20 = 35/100 = 0,35. Erweitern auf Hundertstel macht es sichtbar.", "Bravo: 7/20 = 35/100 = 0,35. Ampliare a centesimi lo rende visibile.", "Great: 7/20 = 35/100 = 0.35. Expanding to hundredths makes it visible."),
      hint: t("0,35 = 35/100. Kürze mit 5: Welcher Nenner bleibt?", "0,35 = 35/100. Semplifica con 5: che Nenner resta?", "0.35 = 35/100. Cancel by 5: which denominator remains?"),
    },
    checkpoint: {
      question: t("Schreibe 0,45 als vollständig gekürzten Bruch.", "Scrivi 0,45 come frazione semplificata del tutto.", "Write 0.45 as a fully cancelled fraction."),
      options: [o("45/10"), o("9/20"), o("4/5"), o("45/1000")],
      answer: 1,
      hint: t("0,45 = 45/100. Dann mit 5 kürzen.", "0,45 = 45/100. Poi semplifica con 5.", "0.45 = 45/100. Then cancel by 5."),
      feedback: t("Richtig: 45/100 = 9/20.", "Giusto: 45/100 = 9/20.", "Right: 45/100 = 9/20."),
    },
    tryIt: t("Im „Dezimal-Labor“ verwandelst du Brüche in Dezimalzahlen und zurück. Ziel: Runde 2 vor Ablauf der Laboruhr.", "Nel «Dezimal-Labor» trasformi frazioni in decimali e viceversa. Obiettivo: round 2 prima che scada il tempo.", "In the 'Dezimal-Labor' you turn fractions into decimals and back. Goal: round 2 before the lab clock runs out."),
  },

  "k6-periodisch": {
    mission: t(
      "1 : 3 auf dem Taschenrechner: 0,3333333… Die 3 hört nie auf. Deine Mission: Schreibe solche Zahlen exakt — mit Periodenstrich statt unendlich vieler Ziffern.",
      "1 : 3 sulla calcolatrice: 0,3333333… Il 3 non finisce mai. La tua missione: scrivere questi numeri in modo esatto — con la linea del periodo invece di infinite cifre.",
      "1 : 3 on the calculator: 0.3333333… The 3 never ends. Your mission: write such numbers exactly — with a recurring bar instead of infinitely many digits."
    ),
    predict: {
      question: t("Welche Dezimalzahl ist periodisch?", "Quale decimale è periodico?", "Which decimal is recurring?"),
      options: [o("1/8 = 0,125"), o("1/3 = 0,333…"), o("3/4 = 0,75"), o("1/5 = 0,2")],
      answer: 1,
      hint: t("Nur einer hört hinter dem Komma nie auf.", "Solo uno non finisce mai dopo la virgola.", "Only one never ends after the decimal point."),
      feedback: t("Genau: 1/3 = 0,3̄. Die anderen hören auf, weil ihre Nenner nur aus 2 und 5 bestehen. Die Animation zeigt den Rest, der sich wiederholt.", "Esatto: 1/3 = 0,3̄. Gli altri finiscono perché i loro Nenner sono fatti solo di 2 e 5. L'animazione mostra il resto che si ripete.", "Exactly: 1/3 = 0.3̄. The others end because their denominators consist only of 2 and 5. The animation shows the repeating remainder."),
    },
    manip: {
      kind: "quotient",
      title: t("Baue 2/9", "Costruisci 2/9", "Build 2/9"),
      instruction: t("2 steht fest. Stelle den Divisor so ein, dass 2 : ? genau 2/9 = 0,222… ergibt.", "Il 2 è fisso. Regola il divisore in modo che 2 : ? dia esattamente 2/9 = 0,222…", "The 2 is fixed. Set the divisor so 2 : ? gives exactly 2/9 = 0.222…"),
      controls: [
        { label: t("Dividend (fest)", "Dividendo (fisso)", "Dividend (fixed)"), min: 2, max: 2, step: 1, initial: 2, locked: true },
        { label: t("Divisor", "Divisore", "Divisor"), min: 2, max: 12, step: 1, initial: 5 },
      ],
      target: 2 / 9,
      resultLabel: t("Dein Quotient", "Il tuo quoziente", "Your quotient"),
      resultDecimals: 3,
      targetLabel: t("2/9 = 0,2̄", "2/9 = 0,2̄", "2/9 = 0.2̄"),
      success: t("Genau: 2 : 9 = 0,222… Die 2 wiederholt sich endlos — Periode 2.", "Esatto: 2 : 9 = 0,222… Il 2 si ripete all'infinito — periodo 2.", "Exactly: 2 : 9 = 0.222… The 2 repeats endlessly — recurring part 2."),
      hint: t("Der Bruch heißt 2/9. Durch welche Zahl teilst du also?", "La frazione si chiama 2/9. Per quale numero dividi quindi?", "The fraction is called 2/9. So which number do you divide by?"),
    },
    checkpoint: {
      question: t("Was ist 1/6 als Dezimalzahl?", "Quanto fa 1/6 come numero decimale?", "What is 1/6 as a decimal?"),
      options: [o("0,16"), o("0,16̄"), o("0,1̄6"), o("0,6̄")],
      answer: 1,
      hint: t("1 : 6 = 0,1666… Wo fängt die Wiederholung an?", "1 : 6 = 0,1666… Dove inizia la ripetizione?", "1 : 6 = 0.1666… Where does the repetition start?"),
      feedback: t("Richtig: 0,16̄ — die Periode ist nur die 6.", "Giusto: 0,16̄ — il periodo è solo il 6.", "Right: 0.16̄ — the recurring part is only the 6."),
    },
    tryIt: t("Im „Dezimal-Labor“ erkennst du endliche und periodische Zahlen. Ziel: den Periodenstrich immer richtig setzen.", "Nel «Dezimal-Labor» riconosci numeri finiti e periodici. Obiettivo: mettere sempre bene la linea del periodo.", "In the 'Dezimal-Labor' you spot terminating and recurring numbers. Goal: always place the recurring bar correctly."),
  },

  // ---------- 6.1.3 Bruch-Rechenmaschine ----------
  "k6-add-gleichnamig": {
    mission: t(
      "Du isst 2/7 Pizza, dann noch 3/7. Die Stücke sind gleich groß — Zählen reicht. Deine Mission: Addiere und subtrahiere gleichnamige Brüche, ohne den Nenner anzufassen.",
      "Mangi 2/7 di pizza, poi ancora 3/7. I pezzi sono uguali — basta contarli. La tua missione: sommare e sottrarre frazioni con lo stesso Nenner senza toccare il Nenner.",
      "You eat 2/7 of a pizza, then another 3/7. The pieces are the same size — counting is enough. Your mission: add and subtract fractions with the same denominator without touching the denominator."
    ),
    predict: {
      question: t("Was ist 2/7 + 3/7?", "Quanto fa 2/7 + 3/7?", "What is 2/7 + 3/7?"),
      options: [o("5/14"), o("5/7"), o("6/7"), o("1/7")],
      answer: 1,
      hint: t("Der Nenner nennt die Stückgröße. Ändert sie sich beim Zusammenlegen?", "Il Nenner nomina la grandezza dei pezzi. Cambia mettendoli insieme?", "The denominator names the piece size. Does it change when you put pieces together?"),
      feedback: t("Genau: 5 Siebtel-Stücke, also 5/7. Die Animation legt die Stücke zusammen.", "Esatto: 5 pezzi da un settimo, quindi 5/7. L'animazione mette insieme i pezzi.", "Exactly: 5 seventh-pieces, so 5/7. The animation puts the pieces together."),
    },
    manip: {
      kind: "sum",
      title: t("Achtel zählen", "Conta gli ottavi", "Count the eighths"),
      instruction: t("2/8 stehen fest. Wie viele Achtel musst du dazulegen, damit es genau 5/8 werden?", "2/8 sono fissi. Quanti ottavi devi aggiungere perché diventino esattamente 5/8?", "2/8 is fixed. How many eighths do you add to make exactly 5/8?"),
      controls: [
        { label: t("Erste Achtel (fest)", "Primi ottavi (fissi)", "First eighths (fixed)"), min: 2, max: 2, step: 1, initial: 2, locked: true },
        { label: t("Dazu gelegte Achtel", "Ottavi aggiunti", "Eighths added"), min: 0, max: 8, step: 1, initial: 1 },
      ],
      target: 5,
      resultLabel: t("Zähler des Ergebnisses (Nenner 8)", "Zähler del risultato (Nenner 8)", "Numerator of the result (denominator 8)"),
      targetLabel: o("5/8"),
      success: t("Stark: 2/8 + 3/8 = 5/8. Nur die Zähler werden addiert.", "Bravo: 2/8 + 3/8 = 5/8. Si sommano solo gli Zähler.", "Great: 2/8 + 3/8 = 5/8. Only the numerators are added."),
      hint: t("5 − 2 verrät, wie viele fehlen.", "5 − 2 ti dice quanti mancano.", "5 − 2 tells you how many are missing."),
    },
    checkpoint: {
      question: t("Was ist 7/10 − 3/10?", "Quanto fa 7/10 − 3/10?", "What is 7/10 − 3/10?"),
      options: [o("4/20"), o("2/5"), o("10/10"), o("4/0")],
      answer: 1,
      hint: t("7 − 3 = 4 Zehntel. Dann kürzen.", "7 − 3 = 4 decimi. Poi semplifica.", "7 − 3 = 4 tenths. Then cancel."),
      feedback: t("Richtig: 4/10 = 2/5.", "Giusto: 4/10 = 2/5.", "Right: 4/10 = 2/5."),
    },
    tryIt: t("In der „Bruch-Rechenmaschine“ fütterst du die Maschine mit gleichnamigen Brüchen. Ziel: Runde 1 mit exakten Ergebnissen am Laufen halten.", "Nella «Bruch-Rechenmaschine» alimenti la macchina con frazioni con lo stesso Nenner. Obiettivo: tenere in funzione il round 1 con risultati esatti.", "In the 'Bruch-Rechenmaschine' you feed the machine fractions with the same denominator. Goal: keep round 1 running with exact results."),
  },

  "k6-add-ungleichnamig": {
    mission: t(
      "1/3 Pizza plus 1/4 Pizza: Drittel und Viertel sind verschieden groß. Deine Mission: Schneide beide mit dem Hauptnenner so um, dass die Stücke gleich groß werden — dann erst addieren.",
      "1/3 di pizza più 1/4 di pizza: terzi e quarti sono di grandezza diversa. La tua missione: ritagliare entrambi con il Hauptnenner in modo che i pezzi diventino uguali — e solo poi sommare.",
      "1/3 of a pizza plus 1/4 of a pizza: thirds and quarters are different sizes. Your mission: re-cut both with the Hauptnenner so the pieces become the same size — only then add."
    ),
    predict: {
      question: t("Was ist der Hauptnenner von 1/3 und 1/4?", "Qual è il Hauptnenner di 1/3 e 1/4?", "What is the Hauptnenner of 1/3 and 1/4?"),
      options: [o("7"), o("12"), o("24"), o("3")],
      answer: 1,
      hint: t("Vielfache von 3: 3, 6, 9, 12 … Vielfache von 4: 4, 8, 12 …", "Multipli di 3: 3, 6, 9, 12… Multipli di 4: 4, 8, 12…", "Multiples of 3: 3, 6, 9, 12 … Multiples of 4: 4, 8, 12 …"),
      feedback: t("Genau: 12 ist das kleinste gemeinsame Vielfache. Die Animation macht aus Dritteln und Vierteln Zwölftel.", "Esatto: 12 è il minimo comune multiplo. L'animazione trasforma terzi e quarti in dodicesimi.", "Exactly: 12 is the lowest common multiple. The animation turns thirds and quarters into twelfths."),
    },
    manip: {
      kind: "sum",
      title: t("Zwölftel addieren", "Somma i dodicesimi", "Add the twelfths"),
      instruction: t("1/3 sind 4/12 — die stehen fest. 1/4 musst du in Zwölftel verwandeln: Wie viele Zwölftel sind 1/4, damit 1/3 + 1/4 = 7/12 wird?", "1/3 sono 4/12 — fissi. Devi trasformare 1/4 in dodicesimi: quanti dodicesimi sono 1/4, perché 1/3 + 1/4 = 7/12?", "1/3 is 4/12 — fixed. You must turn 1/4 into twelfths: how many twelfths is 1/4, so that 1/3 + 1/4 = 7/12?"),
      controls: [
        { label: t("Zwölftel von 1/3 (fest)", "Dodicesimi di 1/3 (fissi)", "Twelfths of 1/3 (fixed)"), min: 4, max: 4, step: 1, initial: 4, locked: true },
        { label: t("Zwölftel von 1/4", "Dodicesimi di 1/4", "Twelfths of 1/4"), min: 0, max: 12, step: 1, initial: 2 },
      ],
      target: 7,
      resultLabel: t("Zähler des Ergebnisses (Nenner 12)", "Zähler del risultato (Nenner 12)", "Numerator of the result (denominator 12)"),
      targetLabel: o("7/12"),
      success: t("Geschafft: 1/4 = 3/12, also 4/12 + 3/12 = 7/12.", "Fatto: 1/4 = 3/12, quindi 4/12 + 3/12 = 7/12.", "Done: 1/4 = 3/12, so 4/12 + 3/12 = 7/12."),
      hint: t("Erweitere 1/4 mit 3: Was steht dann oben?", "Amplia 1/4 con 3: cosa sta sopra?", "Expand 1/4 by 3: what stands on top?"),
    },
    checkpoint: {
      question: t("Was ist 1/2 + 1/3?", "Quanto fa 1/2 + 1/3?", "What is 1/2 + 1/3?"),
      options: [o("2/5"), o("5/6"), o("2/6"), o("1/6")],
      answer: 1,
      hint: t("Hauptnenner 6: 3/6 + 2/6.", "Hauptnenner 6: 3/6 + 2/6.", "Hauptnenner 6: 3/6 + 2/6."),
      feedback: t("Richtig: 3/6 + 2/6 = 5/6.", "Giusto: 3/6 + 2/6 = 5/6.", "Right: 3/6 + 2/6 = 5/6."),
    },
    tryIt: t("In der „Bruch-Rechenmaschine“ findest du den Hauptnenner, bevor die Maschine heiß läuft. Ziel: Runde 2 knacken.", "Nella «Bruch-Rechenmaschine» trovi il Hauptnenner prima che la macchina si surriscaldi. Obiettivo: superare il round 2.", "In the 'Bruch-Rechenmaschine' you find the Hauptnenner before the machine overheats. Goal: crack round 2."),
  },

  "k6-gemischte-addieren": {
    mission: t(
      "Party-Saft: 1 2/3 Liter plus 2 1/6 Liter. Ganze und Bruchteile getrennt — bis beim Subtrahieren der Bruchteil zu klein ist und du borgen musst. Deine Mission: Meistere beides.",
      "Succo per la festa: 1 2/3 litri più 2 1/6 litri. Interi e parti frazionarie separati — finché nella sottrazione la parte è troppo piccola e devi prendere in prestito. La tua missione: padroneggiare entrambi.",
      "Party juice: 1 2/3 litres plus 2 1/6 litres. Wholes and fraction parts separately — until in subtraction the fraction part is too small and you must borrow. Your mission: master both."
    ),
    predict: {
      question: t("3 1/4 − 1 3/4: Was ist das Problem?", "3 1/4 − 1 3/4: qual è il problema?", "3 1/4 − 1 3/4: what is the problem?"),
      options: [
        t("Die Ganzen sind zu groß", "Gli interi sono troppo grandi", "The wholes are too big"),
        t("1/4 ist kleiner als 3/4 — du musst ein Ganzes borgen", "1/4 è minore di 3/4 — devi prendere in prestito un intero", "1/4 is smaller than 3/4 — you must borrow a whole"),
        t("Die Nenner sind verschieden", "I Nenner sono diversi", "The denominators are different"),
        t("Es gibt kein Problem", "Non c'è nessun problema", "There is no problem"),
      ],
      answer: 1,
      hint: t("Vergleiche nur die Bruchteile: 1/4 gegen 3/4.", "Confronta solo le parti frazionarie: 1/4 contro 3/4.", "Compare only the fraction parts: 1/4 against 3/4."),
      feedback: t("Genau: 3 1/4 wird zu 2 5/4, dann geht die Subtraktion. Die Animation borgt das Ganze.", "Esatto: 3 1/4 diventa 2 5/4, poi la sottrazione funziona. L'animazione prende in prestito l'intero.", "Exactly: 3 1/4 becomes 2 5/4, then the subtraction works. The animation borrows the whole."),
    },
    manip: {
      kind: "sum",
      title: t("Sechstel über die Ganzen", "Sesti oltre gli interi", "Sixths past the wholes"),
      instruction: t("1 2/3 sind 10/6 — fest. 2 1/6 musst du in Sechstel verwandeln: Wie viele Sechstel sind das, damit die Summe 3 5/6 = 23/6 wird?", "1 2/3 sono 10/6 — fissi. Devi trasformare 2 1/6 in sesti: quanti sesti sono, perché la somma diventi 3 5/6 = 23/6?", "1 2/3 is 10/6 — fixed. You must turn 2 1/6 into sixths: how many sixths is that, so the sum becomes 3 5/6 = 23/6?"),
      controls: [
        { label: t("Sechstel von 1 2/3 (fest)", "Sesti di 1 2/3 (fissi)", "Sixths of 1 2/3 (fixed)"), min: 10, max: 10, step: 1, initial: 10, locked: true },
        { label: t("Sechstel von 2 1/6", "Sesti di 2 1/6", "Sixths of 2 1/6"), min: 0, max: 20, step: 1, initial: 4 },
      ],
      target: 23,
      resultLabel: t("Sechstel insgesamt", "Sesti in tutto", "Sixths in total"),
      targetLabel: t("23/6 = 3 5/6", "23/6 = 3 5/6", "23/6 = 3 5/6"),
      success: t("Stark: 2 1/6 = 13/6, und 10/6 + 13/6 = 23/6 = 3 5/6.", "Bravo: 2 1/6 = 13/6, e 10/6 + 13/6 = 23/6 = 3 5/6.", "Great: 2 1/6 = 13/6, and 10/6 + 13/6 = 23/6 = 3 5/6."),
      hint: t("2 Ganze sind 12/6. Plus 1/6 dazu.", "2 interi sono 12/6. Più 1/6.", "2 wholes are 12/6. Plus 1/6 more."),
    },
    checkpoint: {
      question: t("Was ist 2 1/2 + 1 3/4?", "Quanto fa 2 1/2 + 1 3/4?", "What is 2 1/2 + 1 3/4?"),
      options: [o("3 1/4"), o("4 1/4"), o("3 4/6"), o("4 3/4")],
      answer: 1,
      hint: t("Ganze 3, Brüche 1/2 + 3/4 = 5/4 — das ist mehr als ein Ganzes.", "Interi 3, frazioni 1/2 + 3/4 = 5/4 — è più di un intero.", "Wholes 3, fractions 1/2 + 3/4 = 5/4 — that is more than a whole."),
      feedback: t("Richtig: 3 + 5/4 = 4 1/4. Der Überlauf wird ein Ganzes.", "Giusto: 3 + 5/4 = 4 1/4. L'eccesso diventa un intero.", "Right: 3 + 5/4 = 4 1/4. The overflow becomes a whole."),
    },
    tryIt: t("In der „Bruch-Rechenmaschine“ rechnest du gemischte Zahlen im Party-Modus. Ziel: Borgen ohne Fehler.", "Nella «Bruch-Rechenmaschine» calcoli numeri misti in modalità festa. Obiettivo: prestito senza errori.", "In the 'Bruch-Rechenmaschine' you calculate mixed numbers in party mode. Goal: borrowing without mistakes."),
  },

  "k6-negative-rational": {
    mission: t(
      "Konto bei −3/4 €, du zahlst 1/2 € ein. Im Plus? Noch nicht ganz. Deine Mission: Rechne mit negativen Brüchen wie mit Schulden und Guthaben — Vorzeichenregeln inklusive.",
      "Conto a −3/4 €, versi 1/2 €. In positivo? Non ancora del tutto. La tua missione: calcolare con frazioni negative come con debiti e crediti — regole dei segni incluse.",
      "Account at −€3/4, you pay in €1/2. In credit? Not quite yet. Your mission: calculate with negative fractions like debts and credit — sign rules included."
    ),
    predict: {
      question: t("−3/4 + 1/2 ergibt …", "−3/4 + 1/2 dà…", "−3/4 + 1/2 gives …"),
      options: [o("+1/4"), o("−1/4"), o("−5/4"), o("−2/2")],
      answer: 1,
      hint: t("Hauptnenner 4: −3/4 + 2/4. Reicht die Einzahlung für die Schulden?", "Hauptnenner 4: −3/4 + 2/4. Il versamento basta per i debiti?", "Hauptnenner 4: −3/4 + 2/4. Is the payment enough for the debt?"),
      feedback: t("Genau: −1/4, noch ein Viertel Schulden. Die Animation geht auf der Zahlengeraden nach rechts.", "Esatto: −1/4, ancora un quarto di debiti. L'animazione va a destra sulla retta numerica.", "Exactly: −1/4, still a quarter of debt. The animation moves right on the number line."),
    },
    manip: {
      kind: "line",
      title: t("Steuere das Konto ins Plus", "Porta il conto in positivo", "Steer the account into credit"),
      instruction: t("Start bei −3/4 = −0,75. Schiebe den Kontostand genau auf +1/4 = +0,25.", "Partenza a −3/4 = −0,75. Sposta il saldo esattamente su +1/4 = +0,25.", "Start at −3/4 = −0.75. Slide the balance exactly onto +1/4 = +0.25."),
      controls: [{ label: t("Kontostand", "Saldo", "Balance"), min: -1, max: 1, step: 0.25, initial: -0.75, decimals: 2, unit: "€" }],
      target: 0.25,
      resultLabel: t("Kontostand", "Saldo", "Balance"),
      resultUnit: "€",
      resultDecimals: 2,
      targetLabel: t("+1/4 €", "+1/4 €", "+€1/4"),
      success: t("Geschafft: Von −3/4 bis +1/4 sind es vier Viertel-Schritte nach rechts — ein ganzer Euro Einzahlung.", "Fatto: da −3/4 a +1/4 sono quattro passi da un quarto a destra — un euro intero di versamento.", "Done: from −3/4 to +1/4 is four quarter-steps to the right — a whole euro paid in."),
      hint: t("Zähle die Viertel-Schritte bis zur 0 und einen weiter.", "Conta i passi da un quarto fino allo 0 e uno in più.", "Count the quarter-steps to 0 and one more."),
    },
    checkpoint: {
      question: t("Was ist −1/2 − (−1/4)?", "Quanto fa −1/2 − (−1/4)?", "What is −1/2 − (−1/4)?"),
      options: [o("−3/4"), o("−1/4"), o("+1/4"), o("−1/8")],
      answer: 1,
      hint: t("Minus eine negative Zahl wird zu Plus: −1/2 + 1/4.", "Meno un numero negativo diventa più: −1/2 + 1/4.", "Minus a negative number becomes plus: −1/2 + 1/4."),
      feedback: t("Richtig: −2/4 + 1/4 = −1/4.", "Giusto: −2/4 + 1/4 = −1/4.", "Right: −2/4 + 1/4 = −1/4."),
    },
    tryIt: t("In der „Bruch-Rechenmaschine“ läuft der Schulden-Modus mit negativen Zahlen. Ziel: Runde 3 schaffen.", "Nella «Bruch-Rechenmaschine» gira la modalità debiti con numeri negativi. Obiettivo: superare il round 3.", "In the 'Bruch-Rechenmaschine' debt mode runs with negative numbers. Goal: clear round 3."),
  },

  // ---------- 6.1.4 Kehrwert-Arena ----------
  "k6-anteil-von-anteil": {
    mission: t(
      "Von der Pizza ist 1/3 übrig, du isst die Hälfte davon. Wie viel von der ganzen Pizza war das? Deine Mission: Finde den Anteil vom Anteil mit dem Bild — „von“ heißt malnehmen.",
      "Della pizza resta 1/3, ne mangi la metà. Quanto era dell'intera pizza? La tua missione: trovare la parte di una parte con l'immagine — «di» vuol dire moltiplicare.",
      "1/3 of the pizza is left, you eat half of it. How much of the whole pizza was that? Your mission: find the part of a part with the picture — 'of' means multiply."
    ),
    predict: {
      question: t("Die Hälfte von 1/3 ist …", "La metà di 1/3 è…", "Half of 1/3 is …"),
      options: [o("1/5"), o("1/6"), o("2/3"), o("1/2")],
      answer: 1,
      hint: t("Halbiere jedes Drittel: In wie viele Stücke ist die Pizza dann geteilt?", "Dimezza ogni terzo: in quanti pezzi è divisa allora la pizza?", "Halve every third: into how many pieces is the pizza divided then?"),
      feedback: t("Genau: 1/2 · 1/3 = 1/6. Die Animation halbiert die Drittel zu Sechsteln.", "Esatto: 1/2 · 1/3 = 1/6. L'animazione dimezza i terzi in sesti.", "Exactly: 1/2 · 1/3 = 1/6. The animation halves the thirds into sixths."),
    },
    manip: {
      kind: "fraction",
      title: t("Baue 1/6", "Costruisci 1/6", "Build 1/6"),
      instruction: t("Stelle den Bruch so ein, dass er genau 1/6 ist — die Hälfte von 1/3.", "Regola la frazione in modo che sia esattamente 1/6 — la metà di 1/3.", "Set the fraction so it is exactly 1/6 — half of 1/3."),
      controls: [
        { label: t("Zähler", "Zähler", "Zähler"), min: 1, max: 6, step: 1, initial: 1 },
        { label: t("Nenner", "Nenner", "Nenner"), min: 1, max: 12, step: 1, initial: 2 },
      ],
      target: 1 / 6,
      resultLabel: t("Dein Bruch als Dezimalzahl", "La tua frazione come decimale", "Your fraction as a decimal"),
      resultDecimals: 3,
      targetLabel: o("1/6"),
      success: t("Stark: 1/6 — kleiner als 1/3 und kleiner als 1/2, wie es sich für einen Anteil vom Anteil gehört.", "Bravo: 1/6 — più piccolo di 1/3 e di 1/2, come deve essere una parte di una parte.", "Great: 1/6 — smaller than 1/3 and smaller than 1/2, as a part of a part should be."),
      hint: t("Zähler 1 bleibt. Der Nenner ist 2 · 3.", "Lo Zähler 1 resta. Il Nenner è 2 · 3.", "Numerator 1 stays. The denominator is 2 · 3."),
    },
    checkpoint: {
      question: t("Wie viel ist 3/4 von 2/3?", "Quanto fa 3/4 di 2/3?", "How much is 3/4 of 2/3?"),
      options: [o("5/7"), o("1/2"), o("6/7"), o("1/6")],
      answer: 1,
      hint: t("3/4 · 2/3 = 6/12. Dann kürzen.", "3/4 · 2/3 = 6/12. Poi semplifica.", "3/4 · 2/3 = 6/12. Then cancel."),
      feedback: t("Richtig: 6/12 = 1/2.", "Giusto: 6/12 = 1/2.", "Right: 6/12 = 1/2."),
    },
    tryIt: t("In der „Kehrwert-Arena“ triffst du Zielmengen als Anteil vom Anteil. Ziel: Runde 1 schaffen.", "Nella «Kehrwert-Arena» colpisci quantità obiettivo come parte di una parte. Obiettivo: superare il round 1.", "In the 'Kehrwert-Arena' you hit target amounts as a part of a part. Goal: clear round 1."),
  },

  "k6-brueche-multiplizieren": {
    mission: t(
      "4/9 · 3/8 sieht nach großen Zahlen aus — ist aber nur 1/6. Deine Mission: Multipliziere Brüche clever, kürze über Kreuz vor dem Rechnen und beachte die Vorzeichen.",
      "4/9 · 3/8 sembra fatto di numeri grandi — ma è solo 1/6. La tua missione: moltiplicare le frazioni con furbizia, semplificare in croce prima di calcolare e badare ai segni.",
      "4/9 · 3/8 looks like big numbers — but it is only 1/6. Your mission: multiply fractions cleverly, cancel crosswise before calculating and watch the signs."
    ),
    predict: {
      question: t("Was ist 2/3 · 4/5?", "Quanto fa 2/3 · 4/5?", "What is 2/3 · 4/5?"),
      options: [o("6/8"), o("8/15"), o("8/8"), o("6/15")],
      answer: 1,
      hint: t("Zähler mal Zähler, Nenner mal Nenner. Kein Hauptnenner!", "Zähler per Zähler, Nenner per Nenner. Niente Hauptnenner!", "Numerator times numerator, denominator times denominator. No Hauptnenner!"),
      feedback: t("Genau: 8/15. Die Animation zeigt die 8 markierten von 15 Feldern im Gitter.", "Esatto: 8/15. L'animazione mostra le 8 caselle marcate su 15 nella griglia.", "Exactly: 8/15. The animation shows the 8 marked of 15 fields in the grid."),
    },
    manip: {
      kind: "product",
      title: t("Zähler mal Zähler", "Zähler per Zähler", "Numerator times numerator"),
      instruction: t("Bei 4/9 · 3/8: Stelle die beiden Zähler so ein, dass ihr Produkt genau 12 ist.", "In 4/9 · 3/8: regola i due Zähler in modo che il loro prodotto sia esattamente 12.", "In 4/9 · 3/8: set the two numerators so their product is exactly 12."),
      controls: [
        { label: t("Erster Zähler", "Primo Zähler", "First numerator"), min: 1, max: 9, step: 1, initial: 2 },
        { label: t("Zweiter Zähler", "Secondo Zähler", "Second numerator"), min: 1, max: 9, step: 1, initial: 3 },
      ],
      target: 12,
      resultLabel: t("Produkt der Zähler", "Prodotto degli Zähler", "Product of the numerators"),
      targetLabel: o("12"),
      success: t("Geschafft: 4 · 3 = 12, und unten 9 · 8 = 72. 12/72 gekürzt ist 1/6 — über Kreuz geht es noch schneller.", "Fatto: 4 · 3 = 12, e sotto 9 · 8 = 72. 12/72 semplificato è 1/6 — in croce è ancora più veloce.", "Done: 4 · 3 = 12, and below 9 · 8 = 72. 12/72 cancelled is 1/6 — crosswise is even faster."),
      hint: t("Die Zähler stehen in der Aufgabe: 4/9 und 3/8.", "Gli Zähler stanno nel problema: 4/9 e 3/8.", "The numerators are in the problem: 4/9 and 3/8."),
    },
    checkpoint: {
      question: t("Was ist −2/3 · 3/5?", "Quanto fa −2/3 · 3/5?", "What is −2/3 · 3/5?"),
      options: [o("2/5"), o("−2/5"), o("−6/15"), o("−5/8")],
      answer: 1,
      hint: t("Ein Minus: Ergebnis negativ. 2/3 · 3/5 kürzt sich zu 2/5.", "Un meno: risultato negativo. 2/3 · 3/5 si semplifica a 2/5.", "One minus: negative result. 2/3 · 3/5 cancels to 2/5."),
      feedback: t("Richtig: −2/5. Die −6/15 wäre ungekürzt — kürzen gehört dazu.", "Giusto: −2/5. Il −6/15 sarebbe non semplificato — semplificare fa parte del gioco.", "Right: −2/5. The −6/15 would be uncancelled — cancelling is part of it."),
    },
    tryIt: t("In der „Kehrwert-Arena“ multiplizierst du gegen die Uhr und kürzt vorher. Ziel: Runde 2 schlagen.", "Nella «Kehrwert-Arena» moltiplichi contro il tempo e semplifichi prima. Obiettivo: battere il round 2.", "In the 'Kehrwert-Arena' you multiply against the clock and cancel first. Goal: beat round 2."),
  },

  "k6-kehrwert-dividieren": {
    mission: t(
      "Wie oft passen 2/5 Liter in 3/4 Liter? Keine ganze Zahl — aber exakt rechenbar. Deine Mission: Verwandle jede Division mit dem Kehrwert in eine Multiplikation.",
      "Quante volte 2/5 di litro stanno in 3/4 di litro? Nessun numero intero — ma calcolabile in modo esatto. La tua missione: trasformare ogni divisione con il Kehrwert in una moltiplicazione.",
      "How many times does 2/5 of a litre fit into 3/4 of a litre? Not a whole number — but exactly calculable. Your mission: turn every division into a multiplication with the Kehrwert."
    ),
    predict: {
      question: t("3/4 : 2/5 wird zu welcher Multiplikation?", "3/4 : 2/5 diventa quale moltiplicazione?", "3/4 : 2/5 becomes which multiplication?"),
      options: [o("4/3 · 2/5"), o("3/4 · 5/2"), o("4/3 · 5/2"), o("3/4 · 2/5")],
      answer: 1,
      hint: t("Nur der Divisor wird umgedreht — die Zahl hinter dem Geteiltzeichen.", "Si gira solo il divisore — il numero dopo il segno di divisione.", "Only the divisor is flipped — the number after the division sign."),
      feedback: t("Genau: 3/4 · 5/2 = 15/8. Die Animation dreht nur den zweiten Bruch um.", "Esatto: 3/4 · 5/2 = 15/8. L'animazione gira solo la seconda frazione.", "Exactly: 3/4 · 5/2 = 15/8. The animation flips only the second fraction."),
    },
    manip: {
      kind: "quotient",
      title: t("Der Kehrwert-Trick", "Il trucco del Kehrwert", "The Kehrwert trick"),
      instruction: t("5/6 : 1/3 wird zu 5/6 · 3 = 15/6 = 5/2. Stelle den Quotienten 5 : ? so ein, dass genau 5/2 = 2,5 herauskommt.", "5/6 : 1/3 diventa 5/6 · 3 = 15/6 = 5/2. Regola il quoziente 5 : ? in modo che dia esattamente 5/2 = 2,5.", "5/6 : 1/3 becomes 5/6 · 3 = 15/6 = 5/2. Set the quotient 5 : ? so it gives exactly 5/2 = 2.5."),
      controls: [
        { label: t("Dividend (fest)", "Dividendo (fisso)", "Dividend (fixed)"), min: 5, max: 5, step: 1, initial: 5, locked: true },
        { label: t("Divisor", "Divisore", "Divisor"), min: 1, max: 10, step: 1, initial: 4 },
      ],
      target: 2.5,
      resultLabel: t("Dein Quotient", "Il tuo quoziente", "Your quotient"),
      resultDecimals: 1,
      targetLabel: t("5/2 = 2,5", "5/2 = 2,5", "5/2 = 2.5"),
      success: t("Stark: 5 : 2 = 2,5. In 5/6 passen zweieinhalb Drittel.", "Bravo: 5 : 2 = 2,5. In 5/6 stanno due terzi e mezzo.", "Great: 5 : 2 = 2.5. Two and a half thirds fit into 5/6."),
      hint: t("5/2 heißt 5 : 2. Welcher Divisor steht da?", "5/2 vuol dire 5 : 2. Che divisore c'è?", "5/2 means 5 : 2. Which divisor stands there?"),
    },
    checkpoint: {
      question: t("Was ist der Doppelbruch (1/2)/(1/4)?", "Quanto fa la frazione doppia (1/2)/(1/4)?", "What is the double fraction (1/2)/(1/4)?"),
      options: [o("1/8"), o("2"), o("1/2"), o("4")],
      answer: 1,
      hint: t("1/2 : 1/4 = 1/2 · 4. Wie oft passt ein Viertel in ein Halbes?", "1/2 : 1/4 = 1/2 · 4. Quante volte un quarto sta in un mezzo?", "1/2 : 1/4 = 1/2 · 4. How often does a quarter fit into a half?"),
      feedback: t("Richtig: 2. Zwei Viertel machen ein Halbes.", "Giusto: 2. Due quarti fanno un mezzo.", "Right: 2. Two quarters make a half."),
    },
    tryIt: t("In der „Kehrwert-Arena“ dividierst du mit Kehrwert und Doppelbrüchen. Ziel: Runde 3 ohne Umdreh-Fehler.", "Nella «Kehrwert-Arena» dividi con Kehrwert e frazioni doppie. Obiettivo: round 3 senza errori di giro.", "In the 'Kehrwert-Arena' you divide with Kehrwert and double fractions. Goal: round 3 with no flipping mistakes."),
  },

  "k6-potenzen-rational": {
    mission: t(
      "(−2/3)² und −(2/3)² sehen fast gleich aus — eines ist positiv, das andere negativ. Deine Mission: Rechne Potenzen rationaler Zahlen und falle nicht auf die Vorzeichen-Falle herein.",
      "(−2/3)² e −(2/3)² sembrano quasi uguali — uno è positivo, l'altro negativo. La tua missione: calcolare le potenze dei numeri razionali senza cadere nella trappola dei segni.",
      "(−2/3)² and −(2/3)² look almost the same — one is positive, the other negative. Your mission: calculate powers of rational numbers and do not fall into the sign trap."
    ),
    predict: {
      question: t("Was ist (−1/2)²?", "Quanto fa (−1/2)²?", "What is (−1/2)²?"),
      options: [o("−1/4"), o("+1/4"), o("−1/2"), o("+1/2")],
      answer: 1,
      hint: t("(−1/2) · (−1/2): Minus mal Minus gibt …?", "(−1/2) · (−1/2): meno per meno dà…?", "(−1/2) · (−1/2): minus times minus gives …?"),
      feedback: t("Genau: +1/4. Gerader Exponent, positives Ergebnis. Die Animation vergleicht mit (−1/2)³.", "Esatto: +1/4. Esponente pari, risultato positivo. L'animazione confronta con (−1/2)³.", "Exactly: +1/4. Even exponent, positive result. The animation compares with (−1/2)³."),
    },
    manip: {
      kind: "power",
      title: t("Halbieren hoch Exponent", "Un mezzo elevato a esponente", "A half to the exponent"),
      instruction: t("Stelle den Exponenten so ein, dass (1/2) hoch Exponent genau 1/4 = 0,25 ergibt.", "Regola l'esponente in modo che (1/2) elevato a esponente dia esattamente 1/4 = 0,25.", "Set the exponent so (1/2) to that exponent gives exactly 1/4 = 0.25."),
      controls: [{ label: t("Exponent", "Esponente", "Exponent"), min: 1, max: 5, step: 1, initial: 1 }],
      base: 0.5,
      target: 0.25,
      resultLabel: t("Deine Potenz", "La tua potenza", "Your power"),
      resultDecimals: 3,
      targetLabel: t("1/4 = 0,25", "1/4 = 0,25", "1/4 = 0.25"),
      success: t("Geschafft: (1/2)² = 1/4. Zähler und Nenner werden beide quadriert.", "Fatto: (1/2)² = 1/4. Zähler e Nenner vengono entrambi elevati al quadrato.", "Done: (1/2)² = 1/4. Numerator and denominator are both squared."),
      hint: t("1/2 · 1/2 = 1/4. Wie oft steht die Basis als Faktor da?", "1/2 · 1/2 = 1/4. Quante volte la base sta come fattore?", "1/2 · 1/2 = 1/4. How many times does the base appear as a factor?"),
    },
    checkpoint: {
      question: t("Was ist −(2/3)²?", "Quanto fa −(2/3)²?", "What is −(2/3)²?"),
      options: [o("+4/9"), o("−4/9"), o("−4/3"), o("+4/3")],
      answer: 1,
      hint: t("Das Minus steht vor der Klammer, nicht in der Basis. Es bleibt stehen.", "Il meno sta davanti alla parentesi, non nella base. Resta lì.", "The minus stands in front of the bracket, not in the base. It stays."),
      feedback: t("Richtig: −4/9. Nur (−2/3)² wäre positiv.", "Giusto: −4/9. Solo (−2/3)² sarebbe positivo.", "Right: −4/9. Only (−2/3)² would be positive."),
    },
    tryIt: t("In der „Kehrwert-Arena“ warten Potenzen mit Vorzeichen-Fallen. Ziel: Runde 3 fehlerfrei beenden.", "Nella «Kehrwert-Arena» aspettano potenze con trappole di segno. Obiettivo: finire il round 3 senza errori.", "In the 'Kehrwert-Arena' powers with sign traps are waiting. Goal: finish round 3 without a mistake."),
  },
};
