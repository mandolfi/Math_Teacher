import { t, type Block } from "../types.ts";

// Klasse 6, filone B: 6.1.5 Terme mit rationalen Zahlen, 6.2.1 Flächen,
// 6.2.2 Volumen, 6.3 Prozentrechnung und Diagramme (LehrplanPLUS Bayern).
// Idee guida: erst die Struktur sehen (Term, Zerlegung, Schicht, Grundwert),
// dann rechnen. Alle Zahlen von Hand geprüft.

export const blocksK6B: Block[] = [
  {
    code: "6.1.5",
    grade: 6,
    nameDe: "Terme mit rationalen Zahlen",
    hours: 15,
    available: true,
    short: t(
      "Die Term-Maschine: Glieder erkennen, Punkt vor Strich, Klammern, Distributivgesetz und ehrliche Überschläge — auch mit Brüchen und negativen Zahlen.",
      "La macchina dei termini: riconoscere i Glieder, Punkt vor Strich, parentesi, legge distributiva e stime oneste — anche con frazioni e numeri negativi.",
      "The term machine: spotting Glieder, Punkt vor Strich, brackets, the distributive law and honest estimates — with fractions and negative numbers too."
    ),
    labTitle: t("Term-Maschine: Rationale Zahlen", "Macchina dei termini: numeri razionali", "Term machine: rational numbers"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Stelle die Maschine so ein, dass sie den Zielwert ausspuckt — Klammern und Punkt vor Strich entscheiden. Runde 2: Baue mit dem Distributivgesetz einen Term um, ohne seinen Wert zu ändern. Runde 3: Schätze Sachaufgaben erst mit einem Überschlag und prüfe dann, ob dein Ergebnis plausibel ist. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: regola la macchina in modo che sputi il valore obiettivo — decidono parentesi e Punkt vor Strich. Round 2: trasforma un termine con la legge distributiva senza cambiarne il valore. Round 3: stima prima i problemi con un Überschlag e poi controlla se il risultato è plausibile. Tutti e 3 i round = 70 XP.",
      "Round 1: set the machine so it spits out the target value — brackets and Punkt vor Strich decide. Round 2: rebuild a term with the distributive law without changing its value. Round 3: estimate word problems first with an Überschlag, then check whether your result is plausible. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["6.1.3", "6.1.4"],
    lessons: [
      {
        id: "k6-termstruktur-rational",
        minutes: 15,
        title: t("Termstruktur: Erst die Bauanleitung lesen", "Struttura del termine: prima leggi le istruzioni", "Term structure: read the blueprint first"),
        hook: t(
          "4 − 2 · (3 + 1/2): Wer stur von links rechnet, landet bei 2 · 3,5 = 7 und dann … Moment. Ein Term ist eine Bauanleitung: Erst schauen, wie er gebaut ist, dann rechnen.",
          "4 − 2 · (3 + 1/2): chi calcola da sinistra finisce a 2 · 3,5 = 7 e poi… un momento. Un termine (Term) è un libretto di istruzioni: prima guarda com'è costruito, poi calcola.",
          "4 − 2 · (3 + 1/2): if you plod from the left you get 2 · 3.5 = 7 and then … wait. A term (Term) is a blueprint: first look at how it is built, then calculate."
        ),
        explain: [
          t(
            "Jeder Term besteht aus Gliedern. Die letzte Rechenart, die du ausführen würdest, gibt dem Term seinen Namen: Bei 4 − 2 · (3 + 1/2) rechnest du zuletzt minus, also ist es eine Differenz mit den Gliedern 4 und 2 · (3 + 1/2). Die Klammer ist ein eigenes Glied-Paket.",
            "Ogni termine è fatto di Glieder (membri). L'ultima operazione che eseguiresti dà il nome al termine: in 4 − 2 · (3 + 1/2) per ultimo fai il meno, quindi è una Differenz con i Glieder 4 e 2 · (3 + 1/2). La parentesi è un pacchetto a sé.",
            "Every term consists of Glieder (parts). The last operation you would carry out names the term: in 4 − 2 · (3 + 1/2) you subtract last, so it is a Differenz with the Glieder 4 and 2 · (3 + 1/2). The bracket is its own package."
          ),
          t(
            "In einer Summe heißen die Glieder Summanden, in einem Produkt Faktoren. Bei −3/4 + 2 · 3,5 sind −3/4 und 2 · 3,5 die Summanden; im zweiten Summanden sind 2 und 3,5 Faktoren. Das Vorzeichen gehört immer zu seinem Glied: −3/4 ist ein Glied, nicht „minus irgendwas“.",
            "In una Summe i Glieder si chiamano Summanden, in un Produkt si chiamano Faktoren. In −3/4 + 2 · 3,5 i Summanden sono −3/4 e 2 · 3,5; nel secondo, 2 e 3,5 sono Faktoren. Il segno appartiene sempre al suo Glied: −3/4 è un Glied, non «meno qualcosa».",
            "In a Summe the Glieder are called Summanden, in a Produkt they are Faktoren. In −3/4 + 2 · 3.5 the Summanden are −3/4 and 2 · 3.5; inside the second one, 2 and 3.5 are Faktoren. The sign always belongs to its Glied: −3/4 is one Glied, not 'minus something'."
          ),
          t(
            "So rechnest du sicher: Klammer zuerst, dann Punktrechnung (· und :), dann Strichrechnung (+ und −). Für unseren Term: 3 + 1/2 = 3,5; dann 2 · 3,5 = 7; dann 4 − 7 = −3. Negative Ergebnisse sind bei rationalen Zahlen ganz normal.",
            "Così calcoli in sicurezza: prima la parentesi, poi Punktrechnung (· e :), poi Strichrechnung (+ e −). Per il nostro termine: 3 + 1/2 = 3,5; poi 2 · 3,5 = 7; poi 4 − 7 = −3. Con i numeri razionali i risultati negativi sono normalissimi.",
            "Calculate safely like this: brackets first, then Punktrechnung (· and :), then Strichrechnung (+ and −). For our term: 3 + 1/2 = 3.5; then 2 · 3.5 = 7; then 4 − 7 = −3. Negative results are perfectly normal with rational numbers."
          ),
        ],
        terms: [
          { de: "Term / Glied", gloss: t("Rechenausdruck und seine Bauteile.", "Espressione di calcolo e le sue parti.", "A calculation expression and its parts.") },
          { de: "Summand / Faktor", gloss: t("Glied einer Summe / Glied eines Produkts.", "Glied di una Summe / Glied di un Produkt.", "Part of a Summe / part of a Produkt.") },
          { de: "rationale Zahl", gloss: t("Bruch, Kommazahl oder ganze Zahl, auch negativ.", "Frazione, decimale o intero, anche negativo.", "Fraction, decimal or integer, negative ones too.") },
        ],
        animation: [
          { caption: t("Der ganze Term: 4 − 2 · (3 + 1/2). Noch nichts gerechnet — erst die Struktur ansehen.", "Tutto il termine: 4 − 2 · (3 + 1/2). Ancora nessun calcolo: prima guarda la struttura.", "The whole term: 4 − 2 · (3 + 1/2). Nothing calculated yet — look at the structure first."), visual: { kind: "term", expr: "4 − 2 · (3 + 1/2)" } },
          { caption: t("Die Klammer ist ein Paket: 3 + 1/2 = 3,5. Sie wird immer zuerst geöffnet.", "La parentesi è un pacchetto: 3 + 1/2 = 3,5. Si apre sempre per prima.", "The bracket is a package: 3 + 1/2 = 3.5. It is always opened first."), visual: { kind: "term", expr: "4 − 2 · (3 + 1/2)", highlight: "(3 + 1/2)", note: "= 3,5" } },
          { caption: t("Jetzt die Punktrechnung: 2 · 3,5 = 7. Das Produkt ist ein einziges Glied.", "Ora la Punktrechnung: 2 · 3,5 = 7. Il prodotto è un unico Glied.", "Now the Punktrechnung: 2 · 3.5 = 7. The product is a single Glied."), visual: { kind: "term", expr: "4 − 2 · 3,5", highlight: "2 · 3,5", note: "= 7" } },
          { caption: t("Zuletzt die Strichrechnung: 4 − 7 = −3. Darum heißt der Term Differenz.", "Per ultima la Strichrechnung: 4 − 7 = −3. Per questo il termine si chiama Differenz.", "Last the Strichrechnung: 4 − 7 = −3. That is why the term is called a Differenz."), visual: { kind: "term", expr: "4 − 7", note: "= −3" } },
          { caption: t("Auf der Zahlengeraden: Von 4 aus 7 Schritte nach links landet bei −3. Plausibel!", "Sulla retta: da 4, sette passi a sinistra e arrivi a −3. Plausibile!", "On the number line: from 4, seven steps left lands on −3. Plausible!"), visual: { kind: "line", min: -5, max: 6, step: 1, markers: [{ v: 4, label: "4", tone: "a" }, { v: -3, label: "−3", tone: "b" }], bracket: [-3, 4] } },
        ],
        example: {
          question: t("Berechne 5 − 2 · (3/4 + 1,25) und benenne die Glieder.", "Calcola 5 − 2 · (3/4 + 1,25) e nomina i Glieder.", "Calculate 5 − 2 · (3/4 + 1.25) and name the Glieder."),
          steps: [
            t("Klammer: 3/4 + 1,25 = 0,75 + 1,25 = 2.", "Parentesi: 3/4 + 1,25 = 0,75 + 1,25 = 2.", "Bracket: 3/4 + 1.25 = 0.75 + 1.25 = 2."),
            t("Punktrechnung: 2 · 2 = 4. Die Faktoren sind 2 und 2.", "Punktrechnung: 2 · 2 = 4. I Faktoren sono 2 e 2.", "Punktrechnung: 2 · 2 = 4. The Faktoren are 2 and 2."),
            t("Strichrechnung: 5 − 4 = 1. Der Term ist eine Differenz mit den Gliedern 5 und 4.", "Strichrechnung: 5 − 4 = 1. Il termine è una Differenz con i Glieder 5 e 4.", "Strichrechnung: 5 − 4 = 1. The term is a Differenz with the Glieder 5 and 4."),
          ],
        },
        mistake: t(
          "Von links nach rechts durchrechnen: (4 − 2) · 3,5 = 7. Die Klammer und die Punktrechnung gehen aber vor — das Minus kommt zuletzt. Wer die Struktur überspringt, rechnet einen anderen Term.",
          "Calcolare da sinistra a destra: (4 − 2) · 3,5 = 7. Ma parentesi e Punktrechnung hanno la precedenza: il meno viene per ultimo. Chi salta la struttura calcola un altro termine.",
          "Calculating left to right: (4 − 2) · 3.5 = 7. But brackets and Punktrechnung come first — the minus comes last. Skip the structure and you calculate a different term."
        ),
        remember: [
          t("Die letzte Rechenart benennt den Term: Summe, Differenz, Produkt, Quotient.", "L'ultima operazione dà il nome al termine: Summe, Differenz, Produkt, Quotient.", "The last operation names the term: Summe, Differenz, Produkt, Quotient."),
          t("Reihenfolge: Klammer, dann Punkt, dann Strich.", "Ordine: parentesi, poi Punkt, poi Strich.", "Order: brackets, then Punkt, then Strich."),
          t("Das Vorzeichen gehört zu seinem Glied.", "Il segno appartiene al suo Glied.", "The sign belongs to its Glied."),
        ],
        check: {
          question: t("Welchen Wert hat 7 − 3 · (2 − 0,5)?", "Quanto vale 7 − 3 · (2 − 0,5)?", "What is the value of 7 − 3 · (2 − 0.5)?"),
          options: ["6", "2,5", "−2,5", "10,5"],
          answer: 1,
          explain: t("Klammer: 2 − 0,5 = 1,5. Punkt: 3 · 1,5 = 4,5. Strich: 7 − 4,5 = 2,5.", "Parentesi: 2 − 0,5 = 1,5. Punkt: 3 · 1,5 = 4,5. Strich: 7 − 4,5 = 2,5.", "Bracket: 2 − 0.5 = 1.5. Punkt: 3 · 1.5 = 4.5. Strich: 7 − 4.5 = 2.5."),
        },
      },
      {
        id: "k6-punkt-vor-strich-rational",
        minutes: 15,
        title: t("Punkt vor Strich — auch mit Brüchen und Minus", "Punkt vor Strich — anche con frazioni e meno", "Punkt vor Strich — with fractions and minus too"),
        hook: t(
          "3/4 + 2 · 1/2: Ist das 11/8 oder 7/4? Zwei Antworten, ein Term. Die Regel Punkt vor Strich entscheidet — sie gilt auch, wenn Brüche und negative Zahlen mitspielen.",
          "3/4 + 2 · 1/2: fa 11/8 o 7/4? Due risposte, un termine. Decide la regola Punkt vor Strich, e vale anche con frazioni e numeri negativi.",
          "3/4 + 2 · 1/2: is it 11/8 or 7/4? Two answers, one term. The rule Punkt vor Strich decides — it holds with fractions and negative numbers too."
        ),
        explain: [
          t(
            "Punktrechnung (· und :) bindet stärker als Strichrechnung (+ und −). Also zuerst 2 · 1/2 = 1, dann 3/4 + 1 = 1 3/4. Wer erst addiert, rechnet (3/4 + 2) · 1/2 = 11/8 — ein anderer Term mit Klammer, die gar nicht dasteht.",
            "La Punktrechnung (· e :) lega più forte della Strichrechnung (+ e −). Quindi prima 2 · 1/2 = 1, poi 3/4 + 1 = 1 3/4. Chi somma prima calcola (3/4 + 2) · 1/2 = 11/8: un altro termine, con una parentesi che non c'è.",
            "Punktrechnung (· and :) binds more strongly than Strichrechnung (+ and −). So first 2 · 1/2 = 1, then 3/4 + 1 = 1 3/4. Adding first means calculating (3/4 + 2) · 1/2 = 11/8 — a different term, with a bracket that is not there."
          ),
          t(
            "Mit Vorzeichen bleibt alles gleich: −5 + 3 · (−2). Erst das Produkt: 3 · (−2) = −6, dann −5 + (−6) = −11. Das Minus vor der 5 ist das Vorzeichen des ersten Glieds, kein Rechenzeichen, das warten muss.",
            "Con i segni non cambia niente: −5 + 3 · (−2). Prima il prodotto: 3 · (−2) = −6, poi −5 + (−6) = −11. Il meno davanti al 5 è il segno del primo Glied, non un'operazione in attesa.",
            "With signs nothing changes: −5 + 3 · (−2). Product first: 3 · (−2) = −6, then −5 + (−6) = −11. The minus in front of the 5 is the sign of the first Glied, not an operation waiting its turn."
          ),
          t(
            "Gleich starke Rechenarten rechnest du von links nach rechts: 12 : 3 · 2 = 4 · 2 = 8, nicht 12 : 6 = 2. Und 10 − 4 + 1 = 7, nicht 10 − 5 = 5. Klammern dürfen diese Reihenfolge ändern — sonst nichts.",
            "Operazioni di pari forza si calcolano da sinistra a destra: 12 : 3 · 2 = 4 · 2 = 8, non 12 : 6 = 2. E 10 − 4 + 1 = 7, non 10 − 5 = 5. Solo le parentesi possono cambiare quest'ordine.",
            "Operations of equal strength go left to right: 12 : 3 · 2 = 4 · 2 = 8, not 12 : 6 = 2. And 10 − 4 + 1 = 7, not 10 − 5 = 5. Only brackets may change this order."
          ),
        ],
        terms: [
          { de: "Punktrechnung", gloss: t("Malnehmen und Teilen: · und :.", "Moltiplicazione e divisione: · e :.", "Multiplying and dividing: · and :.") },
          { de: "Strichrechnung", gloss: t("Addieren und Subtrahieren: + und −.", "Addizione e sottrazione: + e −.", "Adding and subtracting: + and −.") },
          { de: "Vorzeichen", gloss: t("Plus oder Minus, das zu einer Zahl gehört.", "Più o meno che appartiene a un numero.", "The plus or minus belonging to a number.") },
        ],
        animation: [
          { caption: t("3/4 + 2 · 1/2: Die Punktrechnung sitzt im zweiten Glied und kommt zuerst.", "3/4 + 2 · 1/2: la Punktrechnung sta nel secondo Glied e viene prima.", "3/4 + 2 · 1/2: the Punktrechnung sits in the second Glied and comes first."), visual: { kind: "term", expr: "3/4 + 2 · 1/2", highlight: "2 · 1/2", note: "= 1" } },
          { caption: t("Als Bild: Zwei halbe Balken sind ein ganzer. 2 · 1/2 = 1.", "Come immagine: due mezze barre fanno una intera. 2 · 1/2 = 1.", "As a picture: two half bars make a whole one. 2 · 1/2 = 1."), visual: { kind: "fraction", num: 1, den: 2, shape: "bar", label: "1/2" } },
          { caption: t("Dann die Strichrechnung: 3/4 + 1 = 1 3/4.", "Poi la Strichrechnung: 3/4 + 1 = 1 3/4.", "Then the Strichrechnung: 3/4 + 1 = 1 3/4."), visual: { kind: "term", expr: "3/4 + 1", note: "= 1 3/4" } },
          { caption: t("Mit Minus: −5 + 3 · (−2). Erst 3 · (−2) = −6, dann −5 − 6 = −11.", "Con il meno: −5 + 3 · (−2). Prima 3 · (−2) = −6, poi −5 − 6 = −11.", "With minus: −5 + 3 · (−2). First 3 · (−2) = −6, then −5 − 6 = −11."), visual: { kind: "term", expr: "−5 + 3 · (−2)", highlight: "3 · (−2)", note: "= −6" } },
          { caption: t("Gleich stark heißt links nach rechts: 12 : 3 · 2 = 4 · 2 = 8.", "Pari forza vuol dire da sinistra a destra: 12 : 3 · 2 = 4 · 2 = 8.", "Equal strength means left to right: 12 : 3 · 2 = 4 · 2 = 8."), visual: { kind: "term", expr: "12 : 3 · 2", highlight: "12 : 3", note: "= 4, dann · 2 = 8" } },
        ],
        example: {
          question: t("Berechne 2,5 − 0,5 · 3 + 1/4.", "Calcola 2,5 − 0,5 · 3 + 1/4.", "Calculate 2.5 − 0.5 · 3 + 1/4."),
          steps: [
            t("Punktrechnung zuerst: 0,5 · 3 = 1,5.", "Prima la Punktrechnung: 0,5 · 3 = 1,5.", "Punktrechnung first: 0.5 · 3 = 1.5."),
            t("Jetzt Strichrechnung von links: 2,5 − 1,5 = 1.", "Ora Strichrechnung da sinistra: 2,5 − 1,5 = 1.", "Now Strichrechnung from the left: 2.5 − 1.5 = 1."),
            t("1 + 1/4 = 1,25. Ergebnis: 1,25.", "1 + 1/4 = 1,25. Risultato: 1,25.", "1 + 1/4 = 1.25. Result: 1.25."),
          ],
        },
        mistake: t(
          "„12 : 3 · 2 = 2, weil erst 3 · 2 = 6.“ Falsch: · und : sind gleich stark, also von links: 12 : 3 = 4, dann 4 · 2 = 8. Punkt vor Strich heißt nicht Mal vor Geteilt.",
          "«12 : 3 · 2 = 2, perché prima 3 · 2 = 6.» Sbagliato: · e : hanno pari forza, quindi da sinistra: 12 : 3 = 4, poi 4 · 2 = 8. Punkt vor Strich non vuol dire per prima del diviso.",
          "'12 : 3 · 2 = 2, because 3 · 2 = 6 first.' Wrong: · and : are equally strong, so go left to right: 12 : 3 = 4, then 4 · 2 = 8. Punkt vor Strich does not mean times before divide."
        ),
        remember: [
          t("Klammer vor Punkt vor Strich — auch bei Brüchen und Minus.", "Parentesi prima di Punkt prima di Strich — anche con frazioni e meno.", "Brackets before Punkt before Strich — with fractions and minus too."),
          t("Gleich stark: von links nach rechts.", "Pari forza: da sinistra a destra.", "Equal strength: left to right."),
          t("Das Vorzeichen bleibt bei seinem Glied.", "Il segno resta con il suo Glied.", "The sign stays with its Glied."),
        ],
        check: {
          question: t("Welchen Wert hat −1 + 6 : (−3)?", "Quanto vale −1 + 6 : (−3)?", "What is the value of −1 + 6 : (−3)?"),
          options: ["−3", "1", "−7/3", "−2"],
          answer: 0,
          explain: t("Erst teilen: 6 : (−3) = −2. Dann −1 + (−2) = −3.", "Prima dividi: 6 : (−3) = −2. Poi −1 + (−2) = −3.", "Divide first: 6 : (−3) = −2. Then −1 + (−2) = −3."),
        },
      },
      {
        id: "k6-distributiv-rational",
        minutes: 15,
        title: t("Distributivgesetz: Ausmultiplizieren und Ausklammern", "Legge distributiva: espandere e raccogliere", "Distributive law: expanding and factoring out"),
        hook: t(
          "7 · 13 + 7 · 7 im Kopf? Zwei Malaufgaben, eine Addition. Oder du siehst: 7 steckt in beiden Gliedern — 7 · (13 + 7) = 7 · 20 = 140. Ein Blick, fertig.",
          "7 · 13 + 7 · 7 a mente? Due moltiplicazioni e una somma. Oppure vedi: il 7 sta in entrambi i Glieder — 7 · (13 + 7) = 7 · 20 = 140. Uno sguardo e via.",
          "7 · 13 + 7 · 7 in your head? Two multiplications and an addition. Or you spot it: 7 is in both Glieder — 7 · (13 + 7) = 7 · 20 = 140. One glance, done."
        ),
        explain: [
          t(
            "Das Distributivgesetz sagt: a · (b + c) = a · b + a · c. Von links nach rechts heißt ausmultiplizieren: 3 · (2,4 − 0,9) = 3 · 2,4 − 3 · 0,9 = 7,2 − 2,7 = 4,5. Der Faktor vor der Klammer besucht jedes Glied in der Klammer — keins wird vergessen.",
            "La legge distributiva (Distributivgesetz) dice: a · (b + c) = a · b + a · c. Da sinistra a destra si chiama ausmultiplizieren (espandere): 3 · (2,4 − 0,9) = 3 · 2,4 − 3 · 0,9 = 7,2 − 2,7 = 4,5. Il fattore davanti alla parentesi visita ogni Glied dentro: nessuno viene dimenticato.",
            "The distributive law (Distributivgesetz) says: a · (b + c) = a · b + a · c. Left to right is called ausmultiplizieren (expanding): 3 · (2.4 − 0.9) = 3 · 2.4 − 3 · 0.9 = 7.2 − 2.7 = 4.5. The factor in front of the bracket visits every Glied inside — none is forgotten."
          ),
          t(
            "Von rechts nach links heißt ausklammern: Steckt derselbe Faktor in jedem Glied, darf er vor die Klammer. 7 · 13 + 7 · 7 = 7 · (13 + 7) = 140. Das ist der Kopfrechen-Trick für viele Aufgaben — und später der Schlüssel zu Gleichungen.",
            "Da destra a sinistra si chiama ausklammern (raccogliere): se lo stesso fattore sta in ogni Glied, può uscire davanti alla parentesi. 7 · 13 + 7 · 7 = 7 · (13 + 7) = 140. È il trucco di calcolo mentale per tanti esercizi — e più avanti la chiave delle equazioni.",
            "Right to left is called ausklammern (factoring out): if the same factor sits in every Glied, it may move in front of the bracket. 7 · 13 + 7 · 7 = 7 · (13 + 7) = 140. That is the mental-maths trick for many problems — and later the key to equations."
          ),
          t(
            "Achtung Minus: −2 · (3 − 5) = −2 · 3 − (−2) · 5 = −6 + 10 = 4. Das Minus vor der Klammer dreht jedes Vorzeichen in der Klammer um. Probe über die Klammer: 3 − 5 = −2, und −2 · (−2) = 4. Stimmt.",
            "Attenzione al meno: −2 · (3 − 5) = −2 · 3 − (−2) · 5 = −6 + 10 = 4. Il meno davanti alla parentesi ribalta ogni segno dentro. Prova con la parentesi: 3 − 5 = −2, e −2 · (−2) = 4. Torna.",
            "Watch the minus: −2 · (3 − 5) = −2 · 3 − (−2) · 5 = −6 + 10 = 4. The minus in front of the bracket flips every sign inside. Check via the bracket: 3 − 5 = −2, and −2 · (−2) = 4. It matches."
          ),
        ],
        terms: [
          { de: "Distributivgesetz", gloss: t("a · (b + c) = a · b + a · c.", "a · (b + c) = a · b + a · c.", "a · (b + c) = a · b + a · c.") },
          { de: "ausmultiplizieren", gloss: t("Klammer auflösen: Faktor mal jedes Glied.", "Sciogliere la parentesi: fattore per ogni Glied.", "Open the bracket: factor times every Glied.") },
          { de: "ausklammern", gloss: t("Gemeinsamen Faktor vor die Klammer ziehen.", "Portare il fattore comune davanti alla parentesi.", "Pull the common factor in front of the bracket.") },
        ],
        animation: [
          { caption: t("Ein Rechteck 3 × (2,4 − 0,9): Die Breite ist eine Differenz.", "Un rettangolo 3 × (2,4 − 0,9): la larghezza è una differenza.", "A rectangle 3 × (2.4 − 0.9): the width is a difference."), visual: { kind: "term", expr: "3 · (2,4 − 0,9)" } },
          { caption: t("Ausmultipliziert: 3 · 2,4 − 3 · 0,9. Der Faktor 3 besucht beide Glieder.", "Espanso: 3 · 2,4 − 3 · 0,9. Il fattore 3 visita entrambi i Glieder.", "Expanded: 3 · 2.4 − 3 · 0.9. The factor 3 visits both Glieder."), visual: { kind: "term", expr: "3 · 2,4 − 3 · 0,9", highlight: "3 · 0,9", note: "7,2 − 2,7" } },
          { caption: t("7,2 − 2,7 = 4,5. Probe: 2,4 − 0,9 = 1,5 und 3 · 1,5 = 4,5.", "7,2 − 2,7 = 4,5. Prova: 2,4 − 0,9 = 1,5 e 3 · 1,5 = 4,5.", "7.2 − 2.7 = 4.5. Check: 2.4 − 0.9 = 1.5 and 3 · 1.5 = 4.5."), visual: { kind: "term", expr: "7,2 − 2,7", note: "= 4,5" } },
          { caption: t("Umgekehrt ausklammern: In 7 · 13 + 7 · 7 steckt zweimal die 7.", "Al contrario, raccogli: in 7 · 13 + 7 · 7 il 7 c'è due volte.", "The other way, factor out: in 7 · 13 + 7 · 7 the 7 appears twice."), visual: { kind: "term", expr: "7 · 13 + 7 · 7", highlight: "7", note: "gemeinsamer Faktor" } },
          { caption: t("7 · (13 + 7) = 7 · 20 = 140. Aus zwei Malaufgaben wird eine leichte.", "7 · (13 + 7) = 7 · 20 = 140. Da due moltiplicazioni una facile.", "7 · (13 + 7) = 7 · 20 = 140. Two multiplications become one easy one."), visual: { kind: "term", expr: "7 · (13 + 7)", note: "= 140" } },
        ],
        example: {
          question: t("Berechne 4 · (5/8 + 3/8) auf zwei Wegen.", "Calcola 4 · (5/8 + 3/8) in due modi.", "Calculate 4 · (5/8 + 3/8) in two ways."),
          steps: [
            t("Klammer zuerst: 5/8 + 3/8 = 1, also 4 · 1 = 4.", "Prima la parentesi: 5/8 + 3/8 = 1, quindi 4 · 1 = 4.", "Bracket first: 5/8 + 3/8 = 1, so 4 · 1 = 4."),
            t("Ausmultiplizieren: 4 · 5/8 + 4 · 3/8 = 20/8 + 12/8 = 32/8 = 4.", "Espandi: 4 · 5/8 + 4 · 3/8 = 20/8 + 12/8 = 32/8 = 4.", "Expand: 4 · 5/8 + 4 · 3/8 = 20/8 + 12/8 = 32/8 = 4."),
            t("Beide Wege geben 4 — das Distributivgesetz ändert den Wert nie, nur die Form.", "Entrambe le strade danno 4: la legge distributiva non cambia mai il valore, solo la forma.", "Both ways give 4 — the distributive law never changes the value, only the form."),
          ],
        },
        mistake: t(
          "Nur das erste Glied malnehmen: 3 · (2,4 − 0,9) = 7,2 − 0,9 = 6,3. Die 0,9 wurde vergessen! Der Faktor muss jedes Glied in der Klammer besuchen, auch das zweite.",
          "Moltiplicare solo il primo Glied: 3 · (2,4 − 0,9) = 7,2 − 0,9 = 6,3. Lo 0,9 è stato dimenticato! Il fattore deve visitare ogni Glied nella parentesi, anche il secondo.",
          "Multiplying only the first Glied: 3 · (2.4 − 0.9) = 7.2 − 0.9 = 6.3. The 0.9 was forgotten! The factor must visit every Glied in the bracket, the second one too."
        ),
        remember: [
          t("a · (b + c) = a · b + a · c — jedes Glied wird besucht.", "a · (b + c) = a · b + a · c — ogni Glied viene visitato.", "a · (b + c) = a · b + a · c — every Glied gets visited."),
          t("Ausklammern macht aus zwei Malaufgaben eine leichte.", "Raccogliere trasforma due moltiplicazioni in una facile.", "Factoring out turns two multiplications into one easy one."),
          t("Minus vor der Klammer dreht alle Vorzeichen um.", "Il meno davanti alla parentesi ribalta tutti i segni.", "A minus in front of the bracket flips all signs."),
        ],
        check: {
          question: t("Welchen Wert hat 6 · 19 + 6 · 1?", "Quanto vale 6 · 19 + 6 · 1?", "What is the value of 6 · 19 + 6 · 1?"),
          options: ["114", "120", "126", "100"],
          answer: 1,
          explain: t("Ausklammern: 6 · (19 + 1) = 6 · 20 = 120.", "Raccogli: 6 · (19 + 1) = 6 · 20 = 120.", "Factor out: 6 · (19 + 1) = 6 · 20 = 120."),
        },
      },
      {
        id: "k6-ueberschlag-sachprobleme",
        minutes: 15,
        title: t("Überschlag: Erst schätzen, dann trauen", "Überschlag: prima stima, poi fidati", "Überschlag: estimate first, then trust"),
        hook: t(
          "An der Kasse: 3 Hefte zu 2,98 €. Der Kassierer sagt 89,40 €. Dein Überschlag sagt: ungefähr 3 · 3 € = 9 €. Jemand hat sich vertippt — und du hast es gemerkt, ohne genau zu rechnen.",
          "Alla cassa: 3 quaderni a 2,98 €. Il cassiere dice 89,40 €. Il tuo Überschlag (stima) dice: circa 3 · 3 € = 9 €. Qualcuno ha sbagliato a digitare — e tu te ne sei accorto senza calcolare esatto.",
          "At the till: 3 notebooks at €2.98. The cashier says €89.40. Your Überschlag (estimate) says: about 3 · €3 = €9. Someone mistyped — and you noticed without calculating exactly."
        ),
        explain: [
          t(
            "Ein Überschlag ersetzt jede Zahl durch eine nahe, leichte Zahl und rechnet damit im Kopf: 4 · 2,98 € ≈ 4 · 3 € = 12 €. Das genaue Ergebnis 11,92 € muss in der Nähe liegen. Liegt es weit weg, ist irgendwo ein Fehler — Komma, Vorzeichen oder Rechenart.",
            "Un Überschlag sostituisce ogni numero con uno vicino e facile e calcola a mente: 4 · 2,98 € ≈ 4 · 3 € = 12 €. Il risultato esatto 11,92 € deve stare lì vicino. Se è lontano, da qualche parte c'è un errore: virgola, segno o operazione.",
            "An Überschlag replaces every number with a nearby easy one and calculates in your head: 4 · €2.98 ≈ 4 · €3 = €12. The exact result €11.92 must lie nearby. If it lies far away, there is a mistake somewhere — comma, sign or operation."
          ),
          t(
            "Bei Sachproblemen hilft der Dreischritt: Term aufstellen, Überschlag machen, genau rechnen und vergleichen. Beispiel: 3 · 19,90 € + 2 · 4,95 € ≈ 3 · 20 € + 2 · 5 € = 70 €. Genau: 59,70 € + 9,90 € = 69,60 €. Passt zum Überschlag — also plausibel.",
            "Nei problemi (Sachprobleme) aiuta il triplo passo: imposta il termine, fai l'Überschlag, calcola esatto e confronta. Esempio: 3 · 19,90 € + 2 · 4,95 € ≈ 3 · 20 € + 2 · 5 € = 70 €. Esatto: 59,70 € + 9,90 € = 69,60 €. Torna con la stima: plausibile.",
            "For word problems (Sachprobleme) the three-step helps: set up the term, make an Überschlag, calculate exactly and compare. Example: 3 · €19.90 + 2 · €4.95 ≈ 3 · €20 + 2 · €5 = €70. Exactly: €59.70 + €9.90 = €69.60. Matches the estimate — plausible."
          ),
          t(
            "Auch das Vorzeichen schätzt du mit: −4,8 °C am Morgen, dann wird es um 7,3 Grad wärmer. Überschlag: −5 + 7 = +2, also knapp über null. Genau: −4,8 + 7,3 = 2,5 °C. Wer −12,1 herausbekommt, hat die Richtung verwechselt — der Überschlag fängt es.",
            "Anche il segno si stima: −4,8 °C al mattino, poi la temperatura sale di 7,3 gradi. Überschlag: −5 + 7 = +2, appena sopra zero. Esatto: −4,8 + 7,3 = 2,5 °C. Chi ottiene −12,1 ha sbagliato direzione: la stima lo scopre.",
            "You estimate the sign too: −4.8 °C in the morning, then it gets 7.3 degrees warmer. Überschlag: −5 + 7 = +2, just above zero. Exactly: −4.8 + 7.3 = 2.5 °C. Anyone getting −12.1 mixed up the direction — the estimate catches it."
          ),
        ],
        terms: [
          { de: "Überschlag", gloss: t("Schnelle Rechnung mit gerundeten Zahlen.", "Calcolo rapido con numeri arrotondati.", "A quick calculation with rounded numbers.") },
          { de: "plausibel", gloss: t("Das Ergebnis passt zur Schätzung und zur Sache.", "Il risultato torna con la stima e con la situazione.", "The result fits the estimate and the situation.") },
          { de: "Sachproblem", gloss: t("Rechenaufgabe aus dem echten Leben.", "Problema di calcolo della vita vera.", "A calculation problem from real life.") },
        ],
        animation: [
          { caption: t("4 Hefte zu je 2,98 €. Für den Überschlag wird daraus 4 · 3 €.", "4 quaderni a 2,98 € ciascuno. Per l'Überschlag diventa 4 · 3 €.", "4 notebooks at €2.98 each. For the Überschlag that becomes 4 · €3."), visual: { kind: "bars", items: [{ label: "Heft 1", value: 2.98, tone: "a" }, { label: "Heft 2", value: 2.98, tone: "a" }, { label: "Heft 3", value: 2.98, tone: "a" }, { label: "Heft 4", value: 2.98, tone: "a" }], unit: "€" } },
          { caption: t("Überschlag: 4 · 3 € = 12 €. Die Antwort muss in der Nähe von 12 € liegen.", "Überschlag: 4 · 3 € = 12 €. La risposta deve stare vicino a 12 €.", "Überschlag: 4 · €3 = €12. The answer must lie near €12."), visual: { kind: "term", expr: "4 · 2,98 ≈ 4 · 3", note: "≈ 12 €" } },
          { caption: t("Genau gerechnet: 4 · 2,98 € = 11,92 €. Knapp unter 12 — plausibel!", "Calcolo esatto: 4 · 2,98 € = 11,92 €. Appena sotto 12: plausibile!", "Calculated exactly: 4 · €2.98 = €11.92. Just under 12 — plausible!"), visual: { kind: "term", expr: "4 · 2,98", note: "= 11,92 €" } },
          { caption: t("Temperatur: von −4,8 °C um 7,3 Grad wärmer. Überschlag −5 + 7 = +2.", "Temperatura: da −4,8 °C sale di 7,3 gradi. Überschlag −5 + 7 = +2.", "Temperature: from −4.8 °C, 7.3 degrees warmer. Überschlag −5 + 7 = +2."), visual: { kind: "line", min: -6, max: 4, step: 1, markers: [{ v: -4.8, label: "−4,8", tone: "a" }, { v: 2.5, label: "2,5", tone: "b" }], bracket: [-4.8, 2.5] } },
          { caption: t("Genau: −4,8 + 7,3 = 2,5 °C. Über null, wie geschätzt. Der Überschlag hat recht.", "Esatto: −4,8 + 7,3 = 2,5 °C. Sopra zero, come stimato. L'Überschlag aveva ragione.", "Exactly: −4.8 + 7.3 = 2.5 °C. Above zero, as estimated. The Überschlag was right."), visual: { kind: "term", expr: "−4,8 + 7,3", note: "= 2,5 °C" } },
        ],
        example: {
          question: t("Fünf Freunde teilen eine Rechnung von 47,60 €. Wie viel zahlt jeder ungefähr — und genau?", "Cinque amici dividono un conto di 47,60 €. Quanto paga ciascuno circa — ed esattamente?", "Five friends split a bill of €47.60. How much does each pay roughly — and exactly?"),
          steps: [
            t("Überschlag: 47,60 € ≈ 50 €, und 50 : 5 = 10. Jeder zahlt ungefähr 10 €.", "Überschlag: 47,60 € ≈ 50 €, e 50 : 5 = 10. Ciascuno paga circa 10 €.", "Überschlag: €47.60 ≈ €50, and 50 : 5 = 10. Each pays about €10."),
            t("Genau: 47,60 : 5 = 9,52. Jeder zahlt 9,52 €.", "Esatto: 47,60 : 5 = 9,52. Ciascuno paga 9,52 €.", "Exactly: 47.60 : 5 = 9.52. Each pays €9.52."),
            t("9,52 liegt nahe bei 10 — plausibel. 95,20 € wäre es nicht.", "9,52 sta vicino a 10: plausibile. 95,20 € non lo sarebbe.", "9.52 lies near 10 — plausible. €95.20 would not be."),
          ],
        },
        mistake: t(
          "Den Überschlag als Ergebnis hinschreiben: „4 · 2,98 = 12 €“. Der Überschlag ist nur die Kontrolle, nicht die Antwort. Genau sind es 11,92 € — und das ≈-Zeichen verrät, was Schätzung ist und was nicht.",
          "Scrivere l'Überschlag come risultato: «4 · 2,98 = 12 €». La stima è solo il controllo, non la risposta. Esatto è 11,92 € — e il segno ≈ rivela cos'è stima e cosa no.",
          "Writing the estimate as the result: '4 · 2.98 = €12'. The Überschlag is only the check, not the answer. Exactly it is €11.92 — and the ≈ sign shows what is an estimate and what is not."
        ),
        remember: [
          t("Erst Überschlag, dann genau rechnen, dann vergleichen.", "Prima Überschlag, poi calcolo esatto, poi confronto.", "Überschlag first, then calculate exactly, then compare."),
          t("Runde auf leichte Zahlen: 2,98 ≈ 3, 19,90 ≈ 20.", "Arrotonda a numeri facili: 2,98 ≈ 3, 19,90 ≈ 20.", "Round to easy numbers: 2.98 ≈ 3, 19.90 ≈ 20."),
          t("Schätze auch das Vorzeichen mit.", "Stima anche il segno.", "Estimate the sign as well."),
        ],
        check: {
          question: t("6 Flaschen zu je 9,95 €. Welcher Überschlag passt?", "6 bottiglie a 9,95 € ciascuna. Quale Überschlag va bene?", "6 bottles at €9.95 each. Which Überschlag fits?"),
          options: ["≈ 6 €", "≈ 60 €", "≈ 600 €", "≈ 16 €"],
          answer: 1,
          explain: t("9,95 ≈ 10, also 6 · 10 € = 60 €. Genau wären es 59,70 €.", "9,95 ≈ 10, quindi 6 · 10 € = 60 €. Esatto sarebbe 59,70 €.", "9.95 ≈ 10, so 6 · €10 = €60. Exactly it would be €59.70."),
        },
      },
    ],
  },
  {
    code: "6.2.1",
    grade: 6,
    nameDe: "Flächeninhalt von Parallelogramm, Dreieck und Trapez",
    hours: 12,
    available: true,
    short: t(
      "Flächen-Zerleger: Parallelogramm, Dreieck und Trapez werden zu Rechtecken umgebaut — die Formeln fallen dabei von selbst heraus.",
      "Smontatore di aree: Parallelogramm, Dreieck e Trapez si trasformano in rettangoli — e le formule cadono fuori da sole.",
      "Area splitter: parallelogram, triangle and trapezoid are rebuilt into rectangles — the formulas fall out by themselves."
    ),
    labTitle: t("Flächen-Zerleger", "Smontatore di aree", "Area splitter"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Schneide ein Parallelogramm um und baue daraus ein Rechteck mit gleicher Fläche. Runde 2: Verdopple Dreieck und Trapez, bis du ihre Formeln selbst hergeleitet hast. Runde 3: Zerlege eine zusammengesetzte Gartenfläche in Stücke, die du schon kannst, und berechne die Gesamtfläche. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: taglia un Parallelogramm e costruisci un rettangolo con la stessa area. Round 2: raddoppia Dreieck e Trapez finché hai ricavato tu le loro formule. Round 3: scomponi un giardino composto in pezzi che già conosci e calcola l'area totale. Tutti e 3 i round = 70 XP.",
      "Round 1: cut up a parallelogram and build a rectangle with the same area. Round 2: double triangle and trapezoid until you have derived their formulas yourself. Round 3: split a composite garden into pieces you already know and calculate the total area. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["5.4.2"],
    lessons: [
      {
        id: "k6-parallelogramm-flaeche",
        minutes: 15,
        title: t("Parallelogramm: Schräg, aber ehrlich", "Parallelogramm: storto, ma onesto", "Parallelogram: slanted, but honest"),
        hook: t(
          "Ein Parallelogramm sieht aus wie ein geschobenes Rechteck. Ist seine Fläche kleiner, weil es schräg steht? Schneide links ein Dreieck ab und klebe es rechts wieder an — Überraschung.",
          "Un Parallelogramm sembra un rettangolo spinto di lato. La sua area è più piccola perché è storto? Taglia un triangolo a sinistra e incollalo a destra — sorpresa.",
          "A parallelogram looks like a pushed-over rectangle. Is its area smaller because it leans? Cut a triangle off the left and glue it on the right — surprise."
        ),
        explain: [
          t(
            "Beim Parallelogramm ist die Grundseite g die Seite, auf der es steht. Die Höhe h ist der senkrechte Abstand zur gegenüberliegenden Seite — nicht die schräge Seitenlänge! Die schräge Seite ist immer länger als h, außer beim Rechteck.",
            "Nel Parallelogramm la Grundseite g è il lato su cui sta in piedi. L'altezza h (Höhe) è la distanza perpendicolare dal lato opposto — non la lunghezza del lato obliquo! Il lato obliquo è sempre più lungo di h, tranne nel rettangolo.",
            "In a parallelogram the Grundseite g is the side it stands on. The Höhe h is the perpendicular distance to the opposite side — not the slanted side length! The slanted side is always longer than h, except in a rectangle."
          ),
          t(
            "Schneidest du an der Höhe ein Dreieck ab und setzt es auf der anderen Seite an, entsteht ein Rechteck mit den Seiten g und h — gleiche Fläche, neue Form. Darum gilt: A = g · h. Kein Halbieren, das gehört zum Dreieck.",
            "Se tagli un triangolo lungo l'altezza e lo attacchi dall'altra parte, nasce un rettangolo con lati g e h: stessa area, nuova forma. Per questo vale: A = g · h. Niente dimezzare, quello è del triangolo.",
            "Cut a triangle off along the height and attach it on the other side, and you get a rectangle with sides g and h — same area, new shape. That is why A = g · h. No halving; that belongs to the triangle."
          ),
          t(
            "Beispiel: g = 8 cm, h = 5 cm, schräge Seite 6 cm. A = 8 · 5 = 40 cm². Wer 8 · 6 = 48 cm² rechnet, tut so, als wäre die Figur höher, als sie ist — die 6 ist nur der schräge Rand.",
            "Esempio: g = 8 cm, h = 5 cm, lato obliquo 6 cm. A = 8 · 5 = 40 cm². Chi calcola 8 · 6 = 48 cm² fa finta che la figura sia più alta di com'è: il 6 è solo il bordo obliquo.",
            "Example: g = 8 cm, h = 5 cm, slanted side 6 cm. A = 8 · 5 = 40 cm². Calculating 8 · 6 = 48 cm² pretends the shape is taller than it is — the 6 is only the slanted edge."
          ),
        ],
        terms: [
          { de: "Parallelogramm", gloss: t("Viereck mit parallelen Gegenseiten.", "Quadrilatero con lati opposti paralleli.", "Quadrilateral with parallel opposite sides.") },
          { de: "Grundseite (g)", gloss: t("Die Seite, auf der die Figur steht.", "Il lato su cui la figura sta in piedi.", "The side the shape stands on.") },
          { de: "Höhe (h)", gloss: t("Senkrechter Abstand zur Gegenseite.", "Distanza perpendicolare dal lato opposto.", "Perpendicular distance to the opposite side.") },
        ],
        animation: [
          { caption: t("Ein Parallelogramm: Grundseite g = 8 cm, Höhe h = 5 cm, schräge Seite 6 cm.", "Un Parallelogramm: Grundseite g = 8 cm, Höhe h = 5 cm, lato obliquo 6 cm.", "A parallelogram: Grundseite g = 8 cm, Höhe h = 5 cm, slanted side 6 cm."), visual: { kind: "shape", points: [[0, 0], [8, 0], [11.3, 5], [3.3, 5]], labels: ["A", "B", "C", "D"], sideLabels: ["g = 8 cm", "6 cm", "8 cm", "6 cm"] } },
          { caption: t("Die Höhe steht senkrecht: Sie ist kürzer als die schräge Seite. Nur sie zählt.", "L'altezza è perpendicolare: è più corta del lato obliquo. Conta solo lei.", "The height stands at right angles: it is shorter than the slanted side. Only it counts."), visual: { kind: "shape", points: [[0, 0], [8, 0], [11.3, 5], [3.3, 5]], labels: ["A", "B", "C", "D"], sideLabels: ["g = 8 cm", "6 cm", "", "h = 5 cm"] } },
          { caption: t("Links an der Höhe abgeschnitten, rechts angesetzt: ein Rechteck 8 cm × 5 cm.", "Tagliato a sinistra lungo l'altezza, attaccato a destra: un rettangolo 8 cm × 5 cm.", "Cut off on the left along the height, attached on the right: a rectangle 8 cm × 5 cm."), visual: { kind: "rect", w: 8, h: 5, unit: "cm", showArea: true } },
          { caption: t("Gleiche Fläche wie vorher: A = g · h = 8 · 5 = 40 cm². Nicht 8 · 6!", "Stessa area di prima: A = g · h = 8 · 5 = 40 cm². Non 8 · 6!", "Same area as before: A = g · h = 8 · 5 = 40 cm². Not 8 · 6!"), visual: { kind: "term", expr: "A = g · h = 8 · 5", note: "= 40 cm²" } },
        ],
        example: {
          question: t("Ein Parallelogramm hat g = 7,5 cm und h = 4 cm. Wie groß ist A?", "Un Parallelogramm ha g = 7,5 cm e h = 4 cm. Quanto vale A?", "A parallelogram has g = 7.5 cm and h = 4 cm. How big is A?"),
          steps: [
            t("Formel: A = g · h.", "Formula: A = g · h.", "Formula: A = g · h."),
            t("Einsetzen: A = 7,5 cm · 4 cm = 30 cm².", "Sostituisci: A = 7,5 cm · 4 cm = 30 cm².", "Substitute: A = 7.5 cm · 4 cm = 30 cm²."),
            t("Einheit cm², weil es eine Fläche ist.", "Unità cm², perché è un'area.", "Unit cm², because it is an area."),
          ],
        },
        mistake: t(
          "Grundseite mal schräge Seite: 8 · 6 = 48 cm². Die schräge Seite ist nicht die Höhe. Erst fragen: Welche Länge steht senkrecht auf g? Nur die darf in die Formel.",
          "Grundseite per lato obliquo: 8 · 6 = 48 cm². Il lato obliquo non è l'altezza. Prima chiediti: quale lunghezza è perpendicolare a g? Solo quella entra nella formula.",
          "Grundseite times slanted side: 8 · 6 = 48 cm². The slanted side is not the height. Ask first: which length stands at right angles to g? Only that one may enter the formula."
        ),
        remember: [
          t("A = g · h, ohne Halbieren.", "A = g · h, senza dimezzare.", "A = g · h, with no halving."),
          t("h steht senkrecht auf g — die schräge Seite zählt nicht.", "h è perpendicolare a g: il lato obliquo non conta.", "h stands at right angles to g — the slanted side does not count."),
          t("Umbauen zum Rechteck beweist die Formel.", "Trasformarlo in rettangolo dimostra la formula.", "Rebuilding it into a rectangle proves the formula."),
        ],
        check: {
          question: t("Parallelogramm mit g = 9 cm, h = 4 cm, schräge Seite 5 cm. A = ?", "Parallelogramm con g = 9 cm, h = 4 cm, lato obliquo 5 cm. A = ?", "Parallelogram with g = 9 cm, h = 4 cm, slanted side 5 cm. A = ?"),
          options: ["45 cm²", "36 cm²", "18 cm²", "26 cm²"],
          answer: 1,
          explain: t("A = g · h = 9 · 4 = 36 cm². Die 45 käme von der schrägen Seite, die 18 vom falschen Halbieren.", "A = g · h = 9 · 4 = 36 cm². Il 45 verrebbe dal lato obliquo, il 18 dal dimezzare sbagliato.", "A = g · h = 9 · 4 = 36 cm². The 45 would come from the slanted side, the 18 from wrongly halving."),
        },
      },
      {
        id: "k6-dreieck-flaeche",
        minutes: 15,
        title: t("Dreieck: Das halbe Parallelogramm", "Dreieck: il mezzo Parallelogramm", "Triangle: half a parallelogram"),
        hook: t(
          "Nimm zwei gleiche Dreiecke und lege sie aneinander: Es entsteht ein Parallelogramm. Also ist ein Dreieck genau die Hälfte davon — und die Formel schreibt sich fast von allein.",
          "Prendi due Dreieck uguali e mettili uno contro l'altro: nasce un Parallelogramm. Quindi un Dreieck è esattamente la sua metà — e la formula si scrive quasi da sola.",
          "Take two identical triangles and put them together: a parallelogram appears. So one triangle is exactly half of it — and the formula almost writes itself."
        ),
        explain: [
          t(
            "Beim Dreieck ist g eine Seite und h die Höhe von der gegenüberliegenden Ecke senkrecht auf diese Seite (oder ihre Verlängerung). Zwei gleiche Dreiecke ergeben ein Parallelogramm mit Fläche g · h. Darum: A = (g · h) : 2.",
            "Nel Dreieck g è un lato e h è l'altezza dal vertice opposto perpendicolare a quel lato (o al suo prolungamento). Due Dreieck uguali formano un Parallelogramm di area g · h. Per questo: A = (g · h) : 2.",
            "In a triangle, g is one side and h is the height from the opposite corner at right angles to that side (or its extension). Two identical triangles make a parallelogram of area g · h. That is why A = (g · h) : 2."
          ),
          t(
            "Beispiel: g = 10 cm, h = 6 cm. Das doppelte Dreieck hätte 10 · 6 = 60 cm², also hat eins A = 60 : 2 = 30 cm². Das Halbieren ist kein Zusatz-Trick, es ist die ganze Idee.",
            "Esempio: g = 10 cm, h = 6 cm. Il Dreieck doppio avrebbe 10 · 6 = 60 cm², quindi uno ha A = 60 : 2 = 30 cm². Dimezzare non è un trucco in più: è tutta l'idea.",
            "Example: g = 10 cm, h = 6 cm. The doubled triangle would have 10 · 6 = 60 cm², so one has A = 60 : 2 = 30 cm². Halving is not an extra trick; it is the whole idea."
          ),
          t(
            "Beim stumpfwinkligen Dreieck fällt die Höhe nach außen, auf die Verlängerung von g. Die Formel gilt trotzdem: g ist dann die verlängerte Grundseite, h der senkrechte Abstand der Ecke. Zeichne die Verlängerung gestrichelt, dann siehst du es.",
            "Nel Dreieck ottusangolo l'altezza cade fuori, sul prolungamento di g. La formula vale lo stesso: g è la Grundseite prolungata, h la distanza perpendicolare del vertice. Disegna il prolungamento tratteggiato e lo vedi.",
            "In an obtuse triangle the height falls outside, onto the extension of g. The formula still holds: g is then the extended Grundseite, h the perpendicular distance of the corner. Draw the extension dashed and you can see it."
          ),
        ],
        terms: [
          { de: "Dreieck", gloss: t("Figur mit drei Ecken und drei Seiten.", "Figura con tre vertici e tre lati.", "A shape with three corners and three sides.") },
          { de: "Höhe im Dreieck", gloss: t("Senkrechte von einer Ecke auf die Gegenseite.", "Perpendicolare da un vertice al lato opposto.", "Perpendicular from a corner to the opposite side.") },
          { de: "stumpfwinklig", gloss: t("Ein Winkel ist größer als 90°.", "Un angolo è maggiore di 90°.", "One angle is bigger than 90°.") },
        ],
        animation: [
          { caption: t("Ein Dreieck mit g = 10 cm und h = 6 cm. Die Höhe steht senkrecht auf g.", "Un Dreieck con g = 10 cm e h = 6 cm. L'altezza è perpendicolare a g.", "A triangle with g = 10 cm and h = 6 cm. The height stands at right angles to g."), visual: { kind: "shape", points: [[0, 0], [10, 0], [3, 6]], labels: ["A", "B", "C"], sideLabels: ["g = 10 cm", "", ""] } },
          { caption: t("Ein zweites, gleiches Dreieck dazu: zusammen ein Parallelogramm g × h.", "Un secondo Dreieck uguale accanto: insieme un Parallelogramm g × h.", "A second, identical triangle beside it: together a parallelogram g × h."), visual: { kind: "shape", points: [[0, 0], [10, 0], [13, 6], [3, 6]], labels: ["A", "B", "C", "D"], diagonals: true, sideLabels: ["g = 10 cm", "", "", "h = 6 cm"] } },
          { caption: t("Das Parallelogramm hat A = 10 · 6 = 60 cm². Ein Dreieck ist die Hälfte.", "Il Parallelogramm ha A = 10 · 6 = 60 cm². Un Dreieck è la metà.", "The parallelogram has A = 10 · 6 = 60 cm². One triangle is half of it."), visual: { kind: "term", expr: "A = (g · h) : 2 = (10 · 6) : 2", note: "= 30 cm²" } },
          { caption: t("Auch stumpf geht es: Die Höhe fällt auf die Verlängerung von g, die Formel bleibt.", "Anche ottuso funziona: l'altezza cade sul prolungamento di g, la formula resta.", "Obtuse works too: the height falls on the extension of g, the formula stays."), visual: { kind: "shape", points: [[2, 0], [8, 0], [0, 4]], labels: ["A", "B", "C"], sideLabels: ["g", "", ""] } },
        ],
        example: {
          question: t("Ein Dreieck hat g = 7 cm und h = 4 cm. Wie groß ist A?", "Un Dreieck ha g = 7 cm e h = 4 cm. Quanto vale A?", "A triangle has g = 7 cm and h = 4 cm. How big is A?"),
          steps: [
            t("Formel: A = (g · h) : 2.", "Formula: A = (g · h) : 2.", "Formula: A = (g · h) : 2."),
            t("Einsetzen: A = (7 · 4) : 2 = 28 : 2 = 14 cm².", "Sostituisci: A = (7 · 4) : 2 = 28 : 2 = 14 cm².", "Substitute: A = (7 · 4) : 2 = 28 : 2 = 14 cm²."),
          ],
        },
        mistake: t(
          "Das Halbieren vergessen: 10 · 6 = 60 cm² ist das doppelte Dreieck. Oder umgekehrt beim Parallelogramm halbieren. Merksatz: Dreieck halb, Parallelogramm ganz.",
          "Dimenticare di dimezzare: 10 · 6 = 60 cm² è il Dreieck doppio. Oppure dimezzare il Parallelogramm. Regola: Dreieck metà, Parallelogramm intero.",
          "Forgetting to halve: 10 · 6 = 60 cm² is the doubled triangle. Or halving the parallelogram instead. Remember: triangle half, parallelogram whole."
        ),
        remember: [
          t("A = (g · h) : 2 — das Dreieck ist ein halbes Parallelogramm.", "A = (g · h) : 2 — il Dreieck è mezzo Parallelogramm.", "A = (g · h) : 2 — the triangle is half a parallelogram."),
          t("h gehört zur gewählten Grundseite g.", "h appartiene alla Grundseite g scelta.", "h belongs to the chosen Grundseite g."),
          t("Stumpf: Höhe auf der Verlängerung, Formel gleich.", "Ottuso: altezza sul prolungamento, formula uguale.", "Obtuse: height on the extension, same formula."),
        ],
        check: {
          question: t("Dreieck mit g = 12 cm und h = 5 cm. A = ?", "Dreieck con g = 12 cm e h = 5 cm. A = ?", "Triangle with g = 12 cm and h = 5 cm. A = ?"),
          options: ["60 cm²", "30 cm²", "17 cm²", "34 cm²"],
          answer: 1,
          explain: t("A = (12 · 5) : 2 = 60 : 2 = 30 cm². Die 60 wäre ohne Halbieren.", "A = (12 · 5) : 2 = 60 : 2 = 30 cm². Il 60 sarebbe senza dimezzare.", "A = (12 · 5) : 2 = 60 : 2 = 30 cm². The 60 would be without halving."),
        },
      },
      {
        id: "k6-trapez-flaeche",
        minutes: 15,
        title: t("Trapez: Zwei parallele Seiten, eine Formel", "Trapez: due lati paralleli, una formula", "Trapezoid: two parallel sides, one formula"),
        hook: t(
          "Ein Trapez hat zwei parallele Seiten, eine lang, eine kurz — wie ein Tisch mit schrägen Beinen. Verdopple es und drehe die Kopie um: Schon wieder ein Parallelogramm.",
          "Un Trapez ha due lati paralleli, uno lungo e uno corto — come un tavolo con le gambe oblique. Raddoppialo e gira la copia: di nuovo un Parallelogramm.",
          "A trapezoid (Trapez) has two parallel sides, one long, one short — like a table with slanted legs. Double it and turn the copy around: a parallelogram again."
        ),
        explain: [
          t(
            "Beim Trapez heißen die parallelen Seiten a und c, ihr senkrechter Abstand ist die Höhe h. Die anderen Seiten dürfen schräg sein, wie sie wollen — sie kommen in der Formel gar nicht vor.",
            "Nel Trapez i lati paralleli si chiamano a e c, la loro distanza perpendicolare è l'altezza h. Gli altri lati possono essere obliqui quanto vogliono: nella formula non compaiono nemmeno.",
            "In a trapezoid the parallel sides are called a and c, and their perpendicular distance is the height h. The other sides may slant as they like — they do not even appear in the formula."
          ),
          t(
            "Zwei gleiche Trapeze, eins umgedreht, ergeben ein Parallelogramm mit Grundseite a + c und Höhe h, also Fläche (a + c) · h. Ein Trapez ist die Hälfte: A = ((a + c) · h) : 2. Erst addieren, dann mal h, dann halbieren.",
            "Due Trapez uguali, uno capovolto, formano un Parallelogramm con Grundseite a + c e altezza h, quindi area (a + c) · h. Un Trapez è la metà: A = ((a + c) · h) : 2. Prima somma, poi per h, poi dimezza.",
            "Two identical trapezoids, one turned over, make a parallelogram with Grundseite a + c and height h, so area (a + c) · h. One trapezoid is half: A = ((a + c) · h) : 2. Add first, then times h, then halve."
          ),
          t(
            "Beispiel: a = 10 cm, c = 6 cm, h = 4 cm. A = ((10 + 6) · 4) : 2 = (16 · 4) : 2 = 64 : 2 = 32 cm². Probe anders: Rechteck 6 · 4 = 24 plus zwei Dreiecke, die zusammen (10 − 6) · 4 : 2 = 8 geben — wieder 32.",
            "Esempio: a = 10 cm, c = 6 cm, h = 4 cm. A = ((10 + 6) · 4) : 2 = (16 · 4) : 2 = 64 : 2 = 32 cm². Prova diversa: rettangolo 6 · 4 = 24 più due triangoli che insieme fanno (10 − 6) · 4 : 2 = 8 — di nuovo 32.",
            "Example: a = 10 cm, c = 6 cm, h = 4 cm. A = ((10 + 6) · 4) : 2 = (16 · 4) : 2 = 64 : 2 = 32 cm². Check differently: rectangle 6 · 4 = 24 plus two triangles making (10 − 6) · 4 : 2 = 8 together — 32 again."
          ),
        ],
        terms: [
          { de: "Trapez", gloss: t("Viereck mit einem Paar paralleler Seiten a und c.", "Quadrilatero con una coppia di lati paralleli a e c.", "Quadrilateral with one pair of parallel sides a and c.") },
          { de: "parallele Seiten", gloss: t("Seiten mit überall gleichem Abstand.", "Lati con la stessa distanza ovunque.", "Sides keeping the same distance everywhere.") },
          { de: "Mittellinie", gloss: t("Halbe Summe (a + c) : 2, mal h gibt A.", "Metà somma (a + c) : 2, per h dà A.", "Half the sum (a + c) : 2, times h gives A.") },
        ],
        animation: [
          { caption: t("Ein Trapez: a = 10 cm unten, c = 6 cm oben, Höhe h = 4 cm dazwischen.", "Un Trapez: a = 10 cm sotto, c = 6 cm sopra, altezza h = 4 cm in mezzo.", "A trapezoid: a = 10 cm at the bottom, c = 6 cm at the top, height h = 4 cm between them."), visual: { kind: "shape", points: [[0, 0], [10, 0], [8, 4], [2, 4]], labels: ["A", "B", "C", "D"], sideLabels: ["a = 10 cm", "", "c = 6 cm", ""] } },
          { caption: t("Die Kopie umgedreht daneben: zusammen ein Parallelogramm mit Grundseite a + c = 16 cm.", "La copia capovolta accanto: insieme un Parallelogramm con Grundseite a + c = 16 cm.", "The copy turned over beside it: together a parallelogram with Grundseite a + c = 16 cm."), visual: { kind: "shape", points: [[0, 0], [16, 0], [18, 4], [2, 4]], labels: ["A", "B", "C", "D"], sideLabels: ["a + c = 16 cm", "", "16 cm", ""] } },
          { caption: t("Das Parallelogramm hat 16 · 4 = 64 cm². Ein Trapez ist die Hälfte: 32 cm².", "Il Parallelogramm ha 16 · 4 = 64 cm². Un Trapez è la metà: 32 cm².", "The parallelogram has 16 · 4 = 64 cm². One trapezoid is half: 32 cm²."), visual: { kind: "term", expr: "A = ((a + c) · h) : 2", note: "= 32 cm²" } },
          { caption: t("Probe durch Zerlegen: Rechteck 6 × 4 in der Mitte, zwei Dreiecke an den Seiten.", "Prova scomponendo: rettangolo 6 × 4 in mezzo, due triangoli ai lati.", "Check by splitting: rectangle 6 × 4 in the middle, two triangles at the sides."), visual: { kind: "rect", w: 10, h: 4, unit: "cm", splitX: 2 } },
        ],
        example: {
          question: t("Ein Trapez hat a = 9 cm, c = 5 cm und h = 4 cm. Wie groß ist A?", "Un Trapez ha a = 9 cm, c = 5 cm e h = 4 cm. Quanto vale A?", "A trapezoid has a = 9 cm, c = 5 cm and h = 4 cm. How big is A?"),
          steps: [
            t("Parallele Seiten addieren: a + c = 9 + 5 = 14 cm.", "Somma i lati paralleli: a + c = 9 + 5 = 14 cm.", "Add the parallel sides: a + c = 9 + 5 = 14 cm."),
            t("Mal Höhe: 14 · 4 = 56 cm² — das wäre das doppelte Trapez.", "Per l'altezza: 14 · 4 = 56 cm² — sarebbe il Trapez doppio.", "Times height: 14 · 4 = 56 cm² — that would be the doubled trapezoid."),
            t("Halbieren: A = 56 : 2 = 28 cm².", "Dimezza: A = 56 : 2 = 28 cm².", "Halve: A = 56 : 2 = 28 cm²."),
          ],
        },
        mistake: t(
          "Die schrägen Seiten statt a und c nehmen, oder das Halbieren vergessen: (10 + 6) · 4 = 64 cm² ist das doppelte Trapez. Nur die parallelen Seiten plus Höhe, dann halbieren.",
          "Prendere i lati obliqui invece di a e c, o dimenticare di dimezzare: (10 + 6) · 4 = 64 cm² è il Trapez doppio. Solo i lati paralleli più l'altezza, poi dimezza.",
          "Taking the slanted sides instead of a and c, or forgetting to halve: (10 + 6) · 4 = 64 cm² is the doubled trapezoid. Only the parallel sides plus height, then halve."
        ),
        remember: [
          t("A = ((a + c) · h) : 2 — a und c sind die parallelen Seiten.", "A = ((a + c) · h) : 2 — a e c sono i lati paralleli.", "A = ((a + c) · h) : 2 — a and c are the parallel sides."),
          t("Erst addieren, dann mal h, dann halbieren.", "Prima somma, poi per h, poi dimezza.", "Add first, then times h, then halve."),
          t("Die schrägen Seiten kommen nicht in die Formel.", "I lati obliqui non entrano nella formula.", "The slanted sides do not enter the formula."),
        ],
        check: {
          question: t("Trapez mit a = 8 cm, c = 4 cm, h = 5 cm. A = ?", "Trapez con a = 8 cm, c = 4 cm, h = 5 cm. A = ?", "Trapezoid with a = 8 cm, c = 4 cm, h = 5 cm. A = ?"),
          options: ["60 cm²", "30 cm²", "40 cm²", "20 cm²"],
          answer: 1,
          explain: t("A = ((8 + 4) · 5) : 2 = (12 · 5) : 2 = 30 cm². Die 60 wäre ohne Halbieren.", "A = ((8 + 4) · 5) : 2 = (12 · 5) : 2 = 30 cm². Il 60 sarebbe senza dimezzare.", "A = ((8 + 4) · 5) : 2 = (12 · 5) : 2 = 30 cm². The 60 would be without halving."),
        },
      },
      {
        id: "k6-zusammengesetzte-flaechen",
        minutes: 15,
        title: t("Zusammengesetzte Flächen: Zerlegen gewinnt", "Aree composte: scomporre vince", "Composite areas: splitting wins"),
        hook: t(
          "Ein Haus von vorne: Rechteck unten, Dreieck als Dach oben. Kein Mensch braucht eine Haus-Formel — du zerlegst es in Stücke, die du schon kannst, und addierst.",
          "Una casa di fronte: rettangolo sotto, triangolo come tetto sopra. Nessuno ha bisogno di una formula-casa: la scomponi in pezzi che già conosci e sommi.",
          "A house from the front: rectangle below, triangle as the roof above. Nobody needs a house formula — you split it into pieces you already know and add them up."
        ),
        explain: [
          t(
            "Jede zusammengesetzte Fläche zerlegst du mit geraden Schnitten in Rechtecke, Dreiecke, Parallelogramme oder Trapeze. Dann gilt: Gesamtfläche = Summe der Teilflächen. Die Schnitte wählst du so, dass alle Maße bekannt sind oder leicht ausgerechnet werden können.",
            "Ogni area composta si scompone con tagli dritti in rettangoli, Dreieck, Parallelogramm o Trapez. Poi vale: area totale = somma delle aree parziali. Scegli i tagli in modo che tutte le misure siano note o facili da ricavare.",
            "Every composite area splits with straight cuts into rectangles, triangles, parallelograms or trapezoids. Then: total area = sum of the part areas. Choose the cuts so that all measures are known or easy to work out."
          ),
          t(
            "Beispiel Haus: Wand 10 m × 6 m = 60 m², Dach-Dreieck mit g = 10 m und h = 3 m, also (10 · 3) : 2 = 15 m². Zusammen 60 + 15 = 75 m². Die Grundseite des Dreiecks ist die obere Wandseite — sie steht schon da.",
            "Esempio casa: parete 10 m × 6 m = 60 m², triangolo del tetto con g = 10 m e h = 3 m, quindi (10 · 3) : 2 = 15 m². In tutto 60 + 15 = 75 m². La Grundseite del triangolo è il lato superiore della parete: c'è già.",
            "House example: wall 10 m × 6 m = 60 m², roof triangle with g = 10 m and h = 3 m, so (10 · 3) : 2 = 15 m². Together 60 + 15 = 75 m². The triangle's Grundseite is the top of the wall — it is already there."
          ),
          t(
            "Manchmal ist Ergänzen schneller: Figur zum großen Rechteck auffüllen und das Fehlende abziehen. Und immer die Probe: Schätze erst grob — ein Haus von 10 m Breite und 9 m Höhe kann keine 200 m² Front haben, höchstens 90 m².",
            "A volte completare è più veloce: riempi la figura fino al rettangolo grande e sottrai ciò che manca. E sempre la prova: stima prima a occhio — una casa larga 10 m e alta 9 m non può avere 200 m² di facciata, al massimo 90 m².",
            "Sometimes completing is faster: fill the shape up to the big rectangle and subtract what is missing. And always check: estimate roughly first — a house 10 m wide and 9 m tall cannot have a 200 m² front, at most 90 m²."
          ),
        ],
        terms: [
          { de: "zusammengesetzte Fläche", gloss: t("Fläche aus mehreren bekannten Figuren.", "Area fatta di più figure note.", "An area made of several known shapes.") },
          { de: "Teilfläche", gloss: t("Ein Stück nach dem Zerlegen.", "Un pezzo dopo la scomposizione.", "One piece after splitting.") },
          { de: "ergänzen", gloss: t("Auffüllen und das Fehlende abziehen.", "Completare e sottrarre ciò che manca.", "Fill up and subtract what is missing.") },
        ],
        animation: [
          { caption: t("Die Hausfront: unten ein Rechteck 10 m × 6 m, oben ein Dreieck mit Höhe 3 m.", "La facciata: sotto un rettangolo 10 m × 6 m, sopra un triangolo alto 3 m.", "The house front: a rectangle 10 m × 6 m below, a triangle of height 3 m above."), visual: { kind: "shape", points: [[0, 0], [10, 0], [10, 6], [5, 9], [0, 6]], labels: ["A", "B", "C", "D", "E"], sideLabels: ["10 m", "6 m", "", "", "6 m"] } },
          { caption: t("Schnitt entlang der oberen Wandseite: Rechteck und Dreieck sind getrennt.", "Taglio lungo il lato superiore della parete: rettangolo e triangolo sono separati.", "Cut along the top of the wall: rectangle and triangle are separated."), visual: { kind: "rect", w: 10, h: 6, unit: "m", showArea: true } },
          { caption: t("Wand: 10 · 6 = 60 m². Dach: (10 · 3) : 2 = 15 m².", "Parete: 10 · 6 = 60 m². Tetto: (10 · 3) : 2 = 15 m².", "Wall: 10 · 6 = 60 m². Roof: (10 · 3) : 2 = 15 m²."), visual: { kind: "bars", items: [{ label: "Wand", value: 60, tone: "a" }, { label: "Dach", value: 15, tone: "b" }], unit: "m²" } },
          { caption: t("Gesamt: 60 + 15 = 75 m². Weniger als das umschriebene Rechteck 10 · 9 = 90 m² — plausibel.", "Totale: 60 + 15 = 75 m². Meno del rettangolo circoscritto 10 · 9 = 90 m²: plausibile.", "Total: 60 + 15 = 75 m². Less than the surrounding rectangle 10 · 9 = 90 m² — plausible."), visual: { kind: "term", expr: "60 m² + 15 m²", note: "= 75 m²" } },
        ],
        example: {
          question: t("Ein Garten besteht aus einem Rechteck 8 m × 5 m und einem Dreieck mit g = 8 m, h = 3 m an der langen Seite. Wie groß ist er?", "Un giardino è fatto di un rettangolo 8 m × 5 m e un triangolo con g = 8 m, h = 3 m sul lato lungo. Quanto è grande?", "A garden consists of a rectangle 8 m × 5 m and a triangle with g = 8 m, h = 3 m on the long side. How big is it?"),
          steps: [
            t("Rechteck: 8 · 5 = 40 m².", "Rettangolo: 8 · 5 = 40 m².", "Rectangle: 8 · 5 = 40 m²."),
            t("Dreieck: (8 · 3) : 2 = 12 m².", "Triangolo: (8 · 3) : 2 = 12 m².", "Triangle: (8 · 3) : 2 = 12 m²."),
            t("Gesamt: 40 + 12 = 52 m².", "Totale: 40 + 12 = 52 m².", "Total: 40 + 12 = 52 m²."),
          ],
        },
        mistake: t(
          "Die gemeinsame Seite doppelt zählen oder eine Teilfläche vergessen — zum Beispiel nur die Wand rechnen und das Dach unterschlagen. Male jede Teilfläche in einer anderen Farbe an und hake sie ab.",
          "Contare due volte il lato comune o dimenticare una parte — per esempio calcolare solo la parete e saltare il tetto. Colora ogni parte di un colore diverso e spuntala.",
          "Counting the shared side twice or forgetting a part — for example calculating only the wall and skipping the roof. Colour each part differently and tick it off."
        ),
        remember: [
          t("Zerlegen in bekannte Figuren, Teilflächen addieren.", "Scomponi in figure note, somma le aree parziali.", "Split into known shapes, add the part areas."),
          t("Fehlende Maße aus den gegebenen ausrechnen.", "Ricava le misure mancanti da quelle date.", "Work out missing measures from the given ones."),
          t("Probe: kleiner als das umschriebene Rechteck?", "Prova: è più piccola del rettangolo circoscritto?", "Check: smaller than the surrounding rectangle?"),
        ],
        check: {
          question: t("Rechteck 6 cm × 4 cm mit Dreieck g = 6 cm, h = 2 cm obendrauf. Gesamtfläche?", "Rettangolo 6 cm × 4 cm con triangolo g = 6 cm, h = 2 cm sopra. Area totale?", "Rectangle 6 cm × 4 cm with a triangle g = 6 cm, h = 2 cm on top. Total area?"),
          options: ["36 cm²", "30 cm²", "24 cm²", "48 cm²"],
          answer: 1,
          explain: t("Rechteck 6 · 4 = 24 cm², Dreieck (6 · 2) : 2 = 6 cm², zusammen 30 cm².", "Rettangolo 6 · 4 = 24 cm², triangolo (6 · 2) : 2 = 6 cm², in tutto 30 cm².", "Rectangle 6 · 4 = 24 cm², triangle (6 · 2) : 2 = 6 cm², together 30 cm²."),
        },
      },
    ],
  },
  {
    code: "6.2.2",
    grade: 6,
    nameDe: "Volumen von Quadern",
    hours: 12,
    available: true,
    short: t(
      "Volumen-Füllstation: Schichten zählen statt raten, Volumeneinheiten mit Faktor 1000, Liter und Milliliter und zusammengesetzte Körper.",
      "Stazione di riempimento: conta gli strati invece di indovinare, unità di volume con fattore 1000, litri e millilitri e solidi composti.",
      "Volume filling station: count layers instead of guessing, volume units with factor 1000, litres and millilitres and composite solids."
    ),
    labTitle: t("Volumen-Füllstation", "Stazione di riempimento del volume", "Volume filling station"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Fülle einen Quader Schicht für Schicht und sage vorher, wie viele Einheitswürfel hineinpassen. Runde 2: Wandle zwischen m³, dm³, cm³, Liter und Milliliter um, ohne eine Null zu verlieren. Runde 3: Baue einen zusammengesetzten Körper aus Quadern und berechne sein Volumen. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: riempi un Quader strato per strato e prevedi quanti cubi unitari ci stanno. Round 2: converti tra m³, dm³, cm³, litri e millilitri senza perdere uno zero. Round 3: costruisci un solido composto da Quader e calcola il suo volume. Tutti e 3 i round = 70 XP.",
      "Round 1: fill a cuboid layer by layer and predict how many unit cubes fit in. Round 2: convert between m³, dm³, cm³, litres and millilitres without losing a zero. Round 3: build a composite solid from cuboids and calculate its volume. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["5.4.2", "6.2.1"],
    lessons: [
      {
        id: "k6-volumen-quader",
        minutes: 15,
        title: t("Volumen des Quaders: Schichten zählen", "Volume del Quader: conta gli strati", "Volume of a cuboid: count the layers"),
        hook: t(
          "Wie viele Zuckerwürfel passen in die Schachtel? Du musst nicht alle zählen: Eine Schicht zählen, mal die Anzahl der Schichten — das ist das ganze Geheimnis von V = a · b · c.",
          "Quante zollette di zucchero stanno nella scatola? Non devi contarle tutte: conta uno strato, per il numero di strati — è tutto il segreto di V = a · b · c.",
          "How many sugar cubes fit in the box? You do not have to count them all: count one layer, times the number of layers — that is the whole secret of V = a · b · c."
        ),
        explain: [
          t(
            "Das Volumen V sagt, wie viel Platz in einem Körper ist, gemessen in Einheitswürfeln: Ein Würfel 1 cm × 1 cm × 1 cm hat V = 1 cm³. Auf dem Boden eines Quaders 5 cm × 3 cm liegen 5 · 3 = 15 Einheitswürfel in einer Schicht.",
            "Il volume V dice quanto spazio c'è in un solido, misurato in cubi unitari: un cubo 1 cm × 1 cm × 1 cm ha V = 1 cm³. Sul fondo di un Quader 5 cm × 3 cm ci stanno 5 · 3 = 15 cubi unitari in uno strato.",
            "The volume V says how much space is inside a solid, measured in unit cubes: a cube 1 cm × 1 cm × 1 cm has V = 1 cm³. On the floor of a cuboid 5 cm × 3 cm there are 5 · 3 = 15 unit cubes in one layer."
          ),
          t(
            "Ist der Quader 4 cm hoch, gibt es 4 Schichten: V = 15 · 4 = 60 cm³. Allgemein: V = a · b · c — Grundfläche mal Höhe. Beim Würfel mit Kante a ist V = a · a · a = a³, zum Beispiel 4³ = 64 cm³.",
            "Se il Quader è alto 4 cm, gli strati sono 4: V = 15 · 4 = 60 cm³. In generale: V = a · b · c — area di base per altezza. Nel cubo (Würfel) di spigolo a, V = a · a · a = a³, per esempio 4³ = 64 cm³.",
            "If the cuboid is 4 cm tall, there are 4 layers: V = 15 · 4 = 60 cm³. In general: V = a · b · c — base area times height. For a cube (Würfel) with edge a, V = a · a · a = a³, for example 4³ = 64 cm³."
          ),
          t(
            "Volumen ist nicht Oberfläche: Derselbe Quader 5 × 3 × 4 hat V = 60 cm³ Platz innen, aber O = 2 · (15 + 20 + 12) = 94 cm² Haut außen. Die Einheit verrät die Frage: cm³ ist Füllung, cm² ist Papier.",
            "Volume non è superficie: lo stesso Quader 5 × 3 × 4 ha V = 60 cm³ di spazio dentro, ma O = 2 · (15 + 20 + 12) = 94 cm² di pelle fuori. L'unità rivela la domanda: cm³ è riempimento, cm² è carta.",
            "Volume is not surface: the same cuboid 5 × 3 × 4 has V = 60 cm³ of space inside, but O = 2 · (15 + 20 + 12) = 94 cm² of skin outside. The unit reveals the question: cm³ is filling, cm² is paper."
          ),
        ],
        terms: [
          { de: "Volumen (V)", gloss: t("Platz in einem Körper, in cm³, dm³ …", "Spazio dentro un solido, in cm³, dm³…", "Space inside a solid, in cm³, dm³ …") },
          { de: "Einheitswürfel", gloss: t("Würfel 1 × 1 × 1 zum Messen von Volumen.", "Cubo 1 × 1 × 1 per misurare i volumi.", "A 1 × 1 × 1 cube for measuring volume.") },
          { de: "Grundfläche", gloss: t("Fläche, auf der der Körper steht: a · b.", "Superficie su cui sta il solido: a · b.", "The face the solid stands on: a · b.") },
        ],
        animation: [
          { caption: t("Ein Quader 5 cm × 3 cm × 4 cm. Erst nur der Boden: 5 · 3 = 15 Einheitswürfel pro Schicht.", "Un Quader 5 cm × 3 cm × 4 cm. Prima solo il fondo: 5 · 3 = 15 cubi unitari per strato.", "A cuboid 5 cm × 3 cm × 4 cm. First just the floor: 5 · 3 = 15 unit cubes per layer."), visual: { kind: "volume", a: 5, b: 3, c: 4, filledLayers: 1, unit: "cm" } },
          { caption: t("Zwei Schichten: 2 · 15 = 30 cm³. Jede Schicht bringt dieselben 15.", "Due strati: 2 · 15 = 30 cm³. Ogni strato porta gli stessi 15.", "Two layers: 2 · 15 = 30 cm³. Every layer brings the same 15."), visual: { kind: "volume", a: 5, b: 3, c: 4, filledLayers: 2, unit: "cm" } },
          { caption: t("Vier Schichten, voll: V = 4 · 15 = 60 cm³, also V = a · b · c.", "Quattro strati, pieno: V = 4 · 15 = 60 cm³, cioè V = a · b · c.", "Four layers, full: V = 4 · 15 = 60 cm³, that is V = a · b · c."), visual: { kind: "volume", a: 5, b: 3, c: 4, filledLayers: 4, unit: "cm" } },
          { caption: t("Zum Vergleich die Haut: O = 2 · (15 + 20 + 12) = 94 cm². Andere Frage, andere Einheit.", "Per confronto la pelle: O = 2 · (15 + 20 + 12) = 94 cm². Altra domanda, altra unità.", "For comparison the skin: O = 2 · (15 + 20 + 12) = 94 cm². Different question, different unit."), visual: { kind: "cuboid", a: 5, b: 3, c: 4, mode: "net" } },
          { caption: t("Würfel mit Kante 4 cm: V = 4 · 4 · 4 = 64 cm³. Schicht 16, vier Schichten.", "Würfel di spigolo 4 cm: V = 4 · 4 · 4 = 64 cm³. Strato da 16, quattro strati.", "Cube with edge 4 cm: V = 4 · 4 · 4 = 64 cm³. Layer of 16, four layers."), visual: { kind: "volume", a: 4, b: 4, c: 4, filledLayers: 4, unit: "cm" } },
        ],
        example: {
          question: t("Ein Quader ist 6 cm lang, 2,5 cm breit und 2 cm hoch. Wie groß ist V?", "Un Quader è lungo 6 cm, largo 2,5 cm e alto 2 cm. Quanto vale V?", "A cuboid is 6 cm long, 2.5 cm wide and 2 cm tall. How big is V?"),
          steps: [
            t("Grundfläche: 6 · 2,5 = 15 cm².", "Area di base: 6 · 2,5 = 15 cm².", "Base area: 6 · 2.5 = 15 cm²."),
            t("Mal Höhe: V = 15 cm² · 2 cm = 30 cm³.", "Per l'altezza: V = 15 cm² · 2 cm = 30 cm³.", "Times height: V = 15 cm² · 2 cm = 30 cm³."),
          ],
        },
        mistake: t(
          "Nur a · b rechnen und cm³ hinschreiben — das ist die Grundfläche in cm², eine Schicht fehlt. Oder a + b + c addieren. Volumen heißt: Schicht mal Schichten, drei Längen malgenommen.",
          "Calcolare solo a · b e scrivere cm³: quella è l'area di base in cm², manca uno strato. Oppure sommare a + b + c. Volume vuol dire: strato per numero di strati, tre lunghezze moltiplicate.",
          "Calculating only a · b and writing cm³ — that is the base area in cm²; a layer is missing. Or adding a + b + c. Volume means: layer times number of layers, three lengths multiplied."
        ),
        remember: [
          t("V = a · b · c: Grundfläche mal Höhe, in cm³.", "V = a · b · c: area di base per altezza, in cm³.", "V = a · b · c: base area times height, in cm³."),
          t("Würfel: V = a³.", "Würfel: V = a³.", "Cube: V = a³."),
          t("cm³ ist Füllung, cm² ist Haut.", "cm³ è riempimento, cm² è pelle.", "cm³ is filling, cm² is skin."),
        ],
        check: {
          question: t("Quader 7 cm × 3 cm × 2 cm. V = ?", "Quader 7 cm × 3 cm × 2 cm. V = ?", "Cuboid 7 cm × 3 cm × 2 cm. V = ?"),
          options: ["21 cm³", "42 cm³", "12 cm³", "84 cm³"],
          answer: 1,
          explain: t("V = 7 · 3 · 2 = 42 cm³. Die 21 wäre nur die Grundfläche, die 12 die Summe der Kanten.", "V = 7 · 3 · 2 = 42 cm³. Il 21 sarebbe solo l'area di base, il 12 la somma degli spigoli.", "V = 7 · 3 · 2 = 42 cm³. The 21 would be only the base area, the 12 the sum of the edges."),
        },
      },
      {
        id: "k6-volumeneinheiten",
        minutes: 15,
        title: t("Volumeneinheiten: Der Faktor 1000", "Unità di volume: il fattore 1000", "Volume units: the factor 1000"),
        hook: t(
          "Bei Längen ist der Schritt 10, bei Flächen 100. Bei Volumen? Ein Würfel 1 dm × 1 dm × 1 dm fasst 10 · 10 · 10 = 1000 kleine cm-Würfel. Drei Richtungen, dreimal der Faktor 10.",
          "Nelle lunghezze il passo è 10, nelle aree 100. Nei volumi? Un cubo 1 dm × 1 dm × 1 dm contiene 10 · 10 · 10 = 1000 piccoli cubi da cm. Tre direzioni, tre volte il fattore 10.",
          "For lengths the step is 10, for areas 100. For volumes? A cube 1 dm × 1 dm × 1 dm holds 10 · 10 · 10 = 1000 small cm cubes. Three directions, three times the factor 10."
        ),
        explain: [
          t(
            "Die Volumeneinheiten heißen m³, dm³, cm³, mm³. Auf dieser Leiter ist jeder Schritt der Faktor 1000: 1 m³ = 1000 dm³, 1 dm³ = 1000 cm³, 1 cm³ = 1000 mm³. Von m³ zu cm³ sind es zwei Schritte, also ·1000 ·1000 = ·1.000.000.",
            "Le unità di volume si chiamano m³, dm³, cm³, mm³. Su questa scala ogni passo è un fattore 1000: 1 m³ = 1000 dm³, 1 dm³ = 1000 cm³, 1 cm³ = 1000 mm³. Da m³ a cm³ sono due passi, quindi ·1000 ·1000 = ·1.000.000.",
            "The volume units are m³, dm³, cm³, mm³. On this ladder every step is a factor of 1000: 1 m³ = 1000 dm³, 1 dm³ = 1000 cm³, 1 cm³ = 1000 mm³. From m³ to cm³ is two steps, so ·1000 ·1000 = ·1,000,000."
          ),
          t(
            "Warum 1000? Weil alle drei Kanten umgerechnet werden: 1 dm = 10 cm, also 1 dm³ = 10 cm · 10 cm · 10 cm = 1000 cm³. Bei Flächen waren es zwei Kanten und Faktor 100, bei Volumen drei Kanten und Faktor 1000.",
            "Perché 1000? Perché si convertono tutti e tre gli spigoli: 1 dm = 10 cm, quindi 1 dm³ = 10 cm · 10 cm · 10 cm = 1000 cm³. Nelle aree erano due spigoli e fattore 100, nei volumi tre spigoli e fattore 1000.",
            "Why 1000? Because all three edges get converted: 1 dm = 10 cm, so 1 dm³ = 10 cm · 10 cm · 10 cm = 1000 cm³. For areas it was two edges and factor 100; for volumes three edges and factor 1000."
          ),
          t(
            "Kommazahlen gehen genauso: 2,5 dm³ = 2,5 · 1000 cm³ = 2500 cm³. Umgekehrt teilst du: 4500 cm³ = 4,5 dm³. Trick: Pro Schritt wandert das Komma um drei Stellen — nicht um eine wie bei Längen.",
            "I decimali funzionano allo stesso modo: 2,5 dm³ = 2,5 · 1000 cm³ = 2500 cm³. Al contrario dividi: 4500 cm³ = 4,5 dm³. Trucco: a ogni passo la virgola si sposta di tre posizioni, non di una come nelle lunghezze.",
            "Decimals work the same way: 2.5 dm³ = 2.5 · 1000 cm³ = 2500 cm³. The other way you divide: 4500 cm³ = 4.5 dm³. Trick: the comma moves three places per step — not one as with lengths."
          ),
        ],
        terms: [
          { de: "Kubikdezimeter (dm³)", gloss: t("Würfel 1 dm × 1 dm × 1 dm, wie eine Milchtüte.", "Cubo 1 dm × 1 dm × 1 dm, come un cartone di latte.", "A 1 dm × 1 dm × 1 dm cube, like a milk carton.") },
          { de: "umrechnen", gloss: t("Gleiches Volumen, andere Einheit.", "Stesso volume, altra unità.", "Same volume, different unit.") },
          { de: "Faktor 1000", gloss: t("Ein Schritt auf der Volumen-Leiter.", "Un passo sulla scala dei volumi.", "One step on the volume ladder.") },
        ],
        animation: [
          { caption: t("Die Volumen-Leiter: m³, dm³, cm³, mm³. Jeder Schritt ist der Faktor 1000.", "La scala dei volumi: m³, dm³, cm³, mm³. Ogni passo è un fattore 1000.", "The volume ladder: m³, dm³, cm³, mm³. Every step is a factor of 1000."), visual: { kind: "ladder", steps: [{ label: "m³", factor: "·1000" }, { label: "dm³", factor: "·1000" }, { label: "cm³", factor: "·1000" }, { label: "mm³", factor: "·1000" }], highlight: 1 } },
          { caption: t("Ein Würfel 1 dm × 1 dm × 1 dm: In jeder Richtung passen 10 cm-Würfel.", "Un cubo 1 dm × 1 dm × 1 dm: in ogni direzione ci stanno 10 cubi da cm.", "A cube 1 dm × 1 dm × 1 dm: 10 cm cubes fit in each direction."), visual: { kind: "volume", a: 1, b: 1, c: 1, filledLayers: 1, unit: "dm" } },
          { caption: t("Eine Schicht hat 10 · 10 = 100 cm³, zehn Schichten geben 1000 cm³. Also 1 dm³ = 1000 cm³.", "Uno strato ha 10 · 10 = 100 cm³, dieci strati danno 1000 cm³. Quindi 1 dm³ = 1000 cm³.", "One layer has 10 · 10 = 100 cm³, ten layers give 1000 cm³. So 1 dm³ = 1000 cm³."), visual: { kind: "term", expr: "10 · 10 · 10", note: "= 1000" } },
          { caption: t("2,5 dm³ sind 2,5 · 1000 = 2500 cm³. Das Komma wandert drei Stellen.", "2,5 dm³ sono 2,5 · 1000 = 2500 cm³. La virgola si sposta di tre posizioni.", "2.5 dm³ is 2.5 · 1000 = 2500 cm³. The comma moves three places."), visual: { kind: "table", rows: [["dm³", "cm³"], ["1", "1000"], ["2,5", "2500"], ["4,5", "4500"]], highlightRow: 2 } },
        ],
        example: {
          question: t("Ein Kofferraum hat 0,04 m³. Wie viele dm³ sind das?", "Un bagagliaio ha 0,04 m³. Quanti dm³ sono?", "A car boot has 0.04 m³. How many dm³ is that?"),
          steps: [
            t("Ein Schritt auf der Leiter: m³ → dm³ heißt ·1000.", "Un passo sulla scala: m³ → dm³ vuol dire ·1000.", "One step on the ladder: m³ → dm³ means ·1000."),
            t("0,04 · 1000 = 40. Also 0,04 m³ = 40 dm³.", "0,04 · 1000 = 40. Quindi 0,04 m³ = 40 dm³.", "0.04 · 1000 = 40. So 0.04 m³ = 40 dm³."),
          ],
        },
        mistake: t(
          "Mit 100 statt 1000 umrechnen, weil das bei Flächen so war: 2,5 dm³ = 250 cm³ ist falsch, richtig sind 2500 cm³. Volumen hat drei Richtungen — der Faktor ist 10 · 10 · 10.",
          "Convertire con 100 invece di 1000, perché nelle aree era così: 2,5 dm³ = 250 cm³ è sbagliato, giusto è 2500 cm³. Il volume ha tre direzioni: il fattore è 10 · 10 · 10.",
          "Converting with 100 instead of 1000, because that was right for areas: 2.5 dm³ = 250 cm³ is wrong; 2500 cm³ is right. Volume has three directions — the factor is 10 · 10 · 10."
        ),
        remember: [
          t("Leiter m³ – dm³ – cm³ – mm³, jeder Schritt ·1000.", "Scala m³ – dm³ – cm³ – mm³, ogni passo ·1000.", "Ladder m³ – dm³ – cm³ – mm³, every step ·1000."),
          t("Pro Schritt wandert das Komma drei Stellen.", "A ogni passo la virgola si sposta di tre posizioni.", "The comma moves three places per step."),
          t("Länge 10, Fläche 100, Volumen 1000.", "Lunghezza 10, area 100, volume 1000.", "Length 10, area 100, volume 1000."),
        ],
        check: {
          question: t("Wie viele cm³ sind 3,2 dm³?", "Quanti cm³ sono 3,2 dm³?", "How many cm³ is 3.2 dm³?"),
          options: ["32 cm³", "320 cm³", "3200 cm³", "32.000 cm³"],
          answer: 2,
          explain: t("3,2 · 1000 = 3200, also 3,2 dm³ = 3200 cm³.", "3,2 · 1000 = 3200, quindi 3,2 dm³ = 3200 cm³.", "3.2 · 1000 = 3200, so 3.2 dm³ = 3200 cm³."),
        },
      },
      {
        id: "k6-liter-milliliter",
        minutes: 15,
        title: t("Liter und Milliliter: Volumen zum Trinken", "Litri e millilitri: volume da bere", "Litres and millilitres: volume you can drink"),
        hook: t(
          "Auf der Flasche steht 750 ml, im Rezept 0,75 l. Dieselbe Menge, zwei Namen. Und beide haben eine geheime Verbindung zu dm³ und cm³, die dir jede Umrechnung schenkt.",
          "Sulla bottiglia c'è scritto 750 ml, nella ricetta 0,75 l. Stessa quantità, due nomi. E entrambi hanno un legame segreto con dm³ e cm³ che ti regala ogni conversione.",
          "The bottle says 750 ml, the recipe says 0.75 l. Same amount, two names. And both have a secret link to dm³ and cm³ that gives you every conversion for free."
        ),
        explain: [
          t(
            "Der Liter ist ein dm³ mit anderem Namen: 1 l = 1 dm³, ein Würfel 10 cm × 10 cm × 10 cm voll Wasser. Darum ist 1 ml = 1 cm³, ein kleiner Würfel 1 cm × 1 cm × 1 cm — ungefähr ein Teelöffel voll.",
            "Il litro è un dm³ con un altro nome: 1 l = 1 dm³, un cubo 10 cm × 10 cm × 10 cm pieno d'acqua. Per questo 1 ml = 1 cm³, un cubetto 1 cm × 1 cm × 1 cm — circa un cucchiaino.",
            "The litre is a dm³ with another name: 1 l = 1 dm³, a cube 10 cm × 10 cm × 10 cm full of water. That is why 1 ml = 1 cm³, a little cube 1 cm × 1 cm × 1 cm — about a teaspoonful."
          ),
          t(
            "Zwischen Liter und Milliliter liegt der Faktor 1000: 1 l = 1000 ml. Also 750 ml = 0,75 l und 2,5 l = 2500 ml. Das Komma wandert wieder drei Stellen, genau wie auf der Volumen-Leiter.",
            "Tra litro e millilitro c'è il fattore 1000: 1 l = 1000 ml. Quindi 750 ml = 0,75 l e 2,5 l = 2500 ml. La virgola si sposta di nuovo di tre posizioni, proprio come sulla scala dei volumi.",
            "Between litre and millilitre lies the factor 1000: 1 l = 1000 ml. So 750 ml = 0.75 l and 2.5 l = 2500 ml. The comma moves three places again, just like on the volume ladder."
          ),
          t(
            "Damit wird aus jeder Quader-Aufgabe eine Füllaufgabe: Aquarium 50 cm × 30 cm × 40 cm, V = 50 · 30 · 40 = 60.000 cm³ = 60 dm³ = 60 l. Sechzig Liter Wasser — und du weißt es, ohne einen Tropfen zu gießen.",
            "Così ogni esercizio sul Quader diventa un riempimento: acquario 50 cm × 30 cm × 40 cm, V = 50 · 30 · 40 = 60.000 cm³ = 60 dm³ = 60 l. Sessanta litri d'acqua — e lo sai senza versare una goccia.",
            "That turns every cuboid problem into a filling problem: aquarium 50 cm × 30 cm × 40 cm, V = 50 · 30 · 40 = 60,000 cm³ = 60 dm³ = 60 l. Sixty litres of water — and you know it without pouring a drop."
          ),
        ],
        terms: [
          { de: "Liter (l)", gloss: t("1 l = 1 dm³ = 1000 ml.", "1 l = 1 dm³ = 1000 ml.", "1 l = 1 dm³ = 1000 ml.") },
          { de: "Milliliter (ml)", gloss: t("1 ml = 1 cm³, etwa ein Teelöffel.", "1 ml = 1 cm³, circa un cucchiaino.", "1 ml = 1 cm³, about a teaspoon.") },
          { de: "Fassungsvermögen", gloss: t("Wie viel Flüssigkeit in ein Gefäß passt.", "Quanto liquido sta in un recipiente.", "How much liquid fits in a container.") },
        ],
        animation: [
          { caption: t("Eine Flasche mit 750 ml. In Litern: 750 : 1000 = 0,75 l.", "Una bottiglia da 750 ml. In litri: 750 : 1000 = 0,75 l.", "A bottle with 750 ml. In litres: 750 : 1000 = 0.75 l."), visual: { kind: "bars", items: [{ label: "Flasche", value: 750, tone: "a" }, { label: "1 l", value: 1000, tone: "b" }], unit: "ml" } },
          { caption: t("1 l ist ein Würfel 1 dm × 1 dm × 1 dm, also 1 dm³ Wasser.", "1 l è un cubo 1 dm × 1 dm × 1 dm, cioè 1 dm³ d'acqua.", "1 l is a cube 1 dm × 1 dm × 1 dm, that is 1 dm³ of water."), visual: { kind: "volume", a: 1, b: 1, c: 1, filledLayers: 1, unit: "dm" } },
          { caption: t("1 ml ist der kleine Würfel 1 cm × 1 cm × 1 cm, also 1 cm³.", "1 ml è il cubetto 1 cm × 1 cm × 1 cm, cioè 1 cm³.", "1 ml is the little cube 1 cm × 1 cm × 1 cm, that is 1 cm³."), visual: { kind: "volume", a: 1, b: 1, c: 1, filledLayers: 1, unit: "cm" } },
          { caption: t("Aquarium 50 × 30 × 40 cm: V = 60.000 cm³ = 60 l. Erst cm³, dann Liter.", "Acquario 50 × 30 × 40 cm: V = 60.000 cm³ = 60 l. Prima cm³, poi litri.", "Aquarium 50 × 30 × 40 cm: V = 60,000 cm³ = 60 l. cm³ first, then litres."), visual: { kind: "volume", a: 50, b: 30, c: 40, filledLayers: 40, unit: "cm" } },
        ],
        example: {
          question: t("Eine Kanne fasst 2,5 l. Wie viele Gläser zu 250 ml kannst du füllen?", "Una brocca contiene 2,5 l. Quanti bicchieri da 250 ml puoi riempire?", "A jug holds 2.5 l. How many 250 ml glasses can you fill?"),
          steps: [
            t("In Milliliter umrechnen: 2,5 l = 2500 ml.", "Converti in millilitri: 2,5 l = 2500 ml.", "Convert to millilitres: 2.5 l = 2500 ml."),
            t("Teilen: 2500 : 250 = 10. Es sind 10 Gläser.", "Dividi: 2500 : 250 = 10. Sono 10 bicchieri.", "Divide: 2500 : 250 = 10. That is 10 glasses."),
          ],
        },
        mistake: t(
          "750 ml = 7,5 l schreiben — das Komma ist nur zwei Stellen gewandert. Zwischen l und ml liegt der Faktor 1000, also drei Stellen: 750 ml = 0,75 l. Eine Flasche ist kein Eimer.",
          "Scrivere 750 ml = 7,5 l: la virgola si è spostata di due sole posizioni. Tra l e ml c'è il fattore 1000, quindi tre posizioni: 750 ml = 0,75 l. Una bottiglia non è un secchio.",
          "Writing 750 ml = 7.5 l — the comma moved only two places. Between l and ml lies the factor 1000, so three places: 750 ml = 0.75 l. A bottle is not a bucket."
        ),
        remember: [
          t("1 l = 1 dm³ und 1 ml = 1 cm³.", "1 l = 1 dm³ e 1 ml = 1 cm³.", "1 l = 1 dm³ and 1 ml = 1 cm³."),
          t("1 l = 1000 ml — Komma wandert drei Stellen.", "1 l = 1000 ml — la virgola si sposta di tre posizioni.", "1 l = 1000 ml — the comma moves three places."),
          t("Quader-Volumen in cm³ ist zugleich ml.", "Il volume del Quader in cm³ è anche ml.", "A cuboid volume in cm³ is also ml."),
        ],
        check: {
          question: t("Wie viele ml sind 1,8 l?", "Quanti ml sono 1,8 l?", "How many ml is 1.8 l?"),
          options: ["18 ml", "180 ml", "1800 ml", "18.000 ml"],
          answer: 2,
          explain: t("1,8 · 1000 = 1800, also 1,8 l = 1800 ml.", "1,8 · 1000 = 1800, quindi 1,8 l = 1800 ml.", "1.8 · 1000 = 1800, so 1.8 l = 1800 ml."),
        },
      },
      {
        id: "k6-zusammengesetzte-koerper",
        minutes: 15,
        title: t("Zusammengesetzte Körper: Quader plus Quader", "Solidi composti: Quader più Quader", "Composite solids: cuboid plus cuboid"),
        hook: t(
          "Eine Treppe, ein L-förmiger Schrank, ein Haus mit Anbau: Kaum ein Körper ist ein einzelner Quader. Aber fast jeder ist aus Quadern gebaut — zerlegen, einzeln rechnen, addieren.",
          "Una scala, un armadio a L, una casa con dependance: quasi nessun solido è un singolo Quader. Ma quasi tutti sono fatti di Quader — scomponi, calcola uno per uno, somma.",
          "A staircase, an L-shaped cupboard, a house with an extension: hardly any solid is a single cuboid. But almost every one is built from cuboids — split, calculate each, add up."
        ),
        explain: [
          t(
            "Zerlege den Körper mit geraden Schnitten in Quader, berechne jedes Teilvolumen mit V = a · b · c und addiere. Beispiel Treppe: untere Stufe 10 × 6 × 2 = 120 cm³, obere Stufe 4 × 6 × 3 = 72 cm³, zusammen 192 cm³.",
            "Scomponi il solido con tagli dritti in Quader, calcola ogni volume parziale con V = a · b · c e somma. Esempio scala: gradino sotto 10 × 6 × 2 = 120 cm³, gradino sopra 4 × 6 × 3 = 72 cm³, in tutto 192 cm³.",
            "Split the solid with straight cuts into cuboids, calculate each part volume with V = a · b · c and add. Staircase example: lower step 10 × 6 × 2 = 120 cm³, upper step 4 × 6 × 3 = 72 cm³, together 192 cm³."
          ),
          t(
            "Oder ergänzen: Den Körper zum großen Quader auffüllen und die fehlende Ecke abziehen. Wähle den Weg, bei dem alle Maße bekannt sind. Fehlende Kanten rechnest du aus den gegebenen aus, zum Beispiel 10 − 4 = 6, und schreibst sie an die Skizze.",
            "Oppure completa: riempi il solido fino al Quader grande e sottrai l'angolo mancante. Scegli la strada in cui tutte le misure sono note. Gli spigoli mancanti li ricavi da quelli dati, per esempio 10 − 4 = 6, e li scrivi sul disegno.",
            "Or complete: fill the solid up to the big cuboid and subtract the missing corner. Choose the way where all measures are known. Work out missing edges from the given ones, for example 10 − 4 = 6, and write them on the sketch."
          ),
          t(
            "Vorsicht bei der Oberfläche: Teilvolumina darfst du einfach addieren, Teiloberflächen nicht. Wo zwei Quader aneinanderkleben, verschwinden zwei Flächen im Inneren. Für O musst du die Außenflächen zählen, nicht die Stücke.",
            "Attenzione alla superficie: i volumi parziali si sommano e basta, le superfici parziali no. Dove due Quader si toccano, due facce spariscono dentro. Per O devi contare le facce esterne, non i pezzi.",
            "Careful with surface area: part volumes you may simply add, part surfaces you may not. Where two cuboids stick together, two faces disappear inside. For O you must count the outside faces, not the pieces."
          ),
        ],
        terms: [
          { de: "zusammengesetzter Körper", gloss: t("Körper aus mehreren Quadern.", "Solido fatto di più Quader.", "A solid made of several cuboids.") },
          { de: "Teilvolumen", gloss: t("Volumen eines Stücks nach dem Zerlegen.", "Volume di un pezzo dopo la scomposizione.", "Volume of one piece after splitting.") },
          { de: "Kontaktfläche", gloss: t("Fläche, an der zwei Teile aneinanderkleben.", "Faccia in cui due pezzi si toccano.", "The face where two parts stick together.") },
        ],
        animation: [
          { caption: t("Eine Treppe aus zwei Quadern: unten breit und flach, oben schmal und hoch.", "Una scala di due Quader: sotto larga e bassa, sopra stretta e alta.", "A staircase of two cuboids: wide and flat below, narrow and tall above."), visual: { kind: "volume", a: 10, b: 6, c: 2, filledLayers: 2, unit: "cm" } },
          { caption: t("Untere Stufe: 10 · 6 · 2 = 120 cm³.", "Gradino sotto: 10 · 6 · 2 = 120 cm³.", "Lower step: 10 · 6 · 2 = 120 cm³."), visual: { kind: "term", expr: "10 · 6 · 2", note: "= 120 cm³" } },
          { caption: t("Obere Stufe: 4 · 6 · 3 = 72 cm³. Die Tiefe 6 bleibt gleich.", "Gradino sopra: 4 · 6 · 3 = 72 cm³. La profondità 6 resta uguale.", "Upper step: 4 · 6 · 3 = 72 cm³. The depth 6 stays the same."), visual: { kind: "volume", a: 4, b: 6, c: 3, filledLayers: 3, unit: "cm" } },
          { caption: t("Gesamt: 120 + 72 = 192 cm³. Teilvolumina darf man addieren.", "Totale: 120 + 72 = 192 cm³. I volumi parziali si possono sommare.", "Total: 120 + 72 = 192 cm³. Part volumes may be added."), visual: { kind: "bars", items: [{ label: "unten", value: 120, tone: "a" }, { label: "oben", value: 72, tone: "b" }], unit: "cm³" } },
          { caption: t("Aber Vorsicht: Die Kontaktfläche oben auf der unteren Stufe ist innen — sie zählt nicht zur Oberfläche.", "Ma attenzione: la faccia di contatto sopra il gradino sotto è interna — non conta nella superficie.", "But careful: the contact face on top of the lower step is inside — it does not count towards the surface."), visual: { kind: "cuboid", a: 10, b: 6, c: 2, mode: "solid" } },
        ],
        example: {
          question: t("Ein L-Körper besteht aus einem Quader 8 × 5 × 2 cm und einem Quader 3 × 5 × 2 cm darauf. Wie groß ist V?", "Un solido a L è fatto di un Quader 8 × 5 × 2 cm e un Quader 3 × 5 × 2 cm sopra. Quanto vale V?", "An L-solid consists of a cuboid 8 × 5 × 2 cm and a cuboid 3 × 5 × 2 cm on top. How big is V?"),
          steps: [
            t("Unterer Quader: 8 · 5 · 2 = 80 cm³.", "Quader sotto: 8 · 5 · 2 = 80 cm³.", "Lower cuboid: 8 · 5 · 2 = 80 cm³."),
            t("Oberer Quader: 3 · 5 · 2 = 30 cm³.", "Quader sopra: 3 · 5 · 2 = 30 cm³.", "Upper cuboid: 3 · 5 · 2 = 30 cm³."),
            t("Gesamt: V = 80 + 30 = 110 cm³.", "Totale: V = 80 + 30 = 110 cm³.", "Total: V = 80 + 30 = 110 cm³."),
          ],
        },
        mistake: t(
          "Die Oberflächen der Teilquader addieren: Die Kontaktfläche wird doppelt gezählt, obwohl sie innen liegt und keine Farbe braucht. Beim Volumen addieren, bei der Oberfläche außen zählen.",
          "Sommare le superfici dei Quader parziali: la faccia di contatto viene contata due volte, anche se sta dentro e non vuole vernice. Nel volume somma, nella superficie conta fuori.",
          "Adding the surfaces of the part cuboids: the contact face gets counted twice, although it lies inside and needs no paint. For volume add; for surface count the outside."
        ),
        remember: [
          t("In Quader zerlegen, Teilvolumina addieren.", "Scomponi in Quader, somma i volumi parziali.", "Split into cuboids, add the part volumes."),
          t("Fehlende Kanten aus den gegebenen ausrechnen.", "Ricava gli spigoli mancanti da quelli dati.", "Work out missing edges from the given ones."),
          t("Oberfläche: Kontaktflächen verschwinden innen.", "Superficie: le facce di contatto spariscono dentro.", "Surface: contact faces disappear inside."),
        ],
        check: {
          question: t("Treppe: unten 6 × 4 × 2 cm, oben 2 × 4 × 2 cm. V = ?", "Scala: sotto 6 × 4 × 2 cm, sopra 2 × 4 × 2 cm. V = ?", "Staircase: below 6 × 4 × 2 cm, above 2 × 4 × 2 cm. V = ?"),
          options: ["48 cm³", "64 cm³", "16 cm³", "96 cm³"],
          answer: 1,
          explain: t("Unten 6 · 4 · 2 = 48 cm³, oben 2 · 4 · 2 = 16 cm³, zusammen 64 cm³.", "Sotto 6 · 4 · 2 = 48 cm³, sopra 2 · 4 · 2 = 16 cm³, in tutto 64 cm³.", "Below 6 · 4 · 2 = 48 cm³, above 2 · 4 · 2 = 16 cm³, together 64 cm³."),
        },
      },
    ],
  },
  {
    code: "6.3",
    grade: 6,
    nameDe: "Prozentrechnung und Diagramme",
    hours: 20,
    available: true,
    short: t(
      "Prozent- und Diagramm-Studio: Grundwert, Prozentsatz und Prozentwert sicher unterscheiden, Rabatt und Zinsen rechnen und Diagramme lesen, ohne sich täuschen zu lassen.",
      "Studio percentuali e diagrammi: distinguere con sicurezza Grundwert, Prozentsatz e Prozentwert, calcolare sconti e interessi e leggere i diagrammi senza farsi ingannare.",
      "Percent and diagram studio: tell Grundwert, Prozentsatz and Prozentwert apart reliably, calculate discounts and interest, and read diagrams without being fooled."
    ),
    labTitle: t("Prozent- und Diagramm-Studio", "Studio percentuali e diagrammi", "Percent and diagram studio"),
    labXp: 80,
    labGoal: t(
      "Runde 1: Stelle am Prozent-Regler Grundwert und Prozentsatz ein und triff den Ziel-Prozentwert. Runde 2: Kaufe im Rabatt-Shop ein und berechne, was du wirklich zahlst — inklusive Zinsen fürs Sparen. Runde 3: Baue aus einer Umfrage ein Diagramm und entlarve ein manipuliertes Diagramm mit abgeschnittener Achse. Alle 3 Runden geschafft = 80 XP.",
      "Round 1: regola Grundwert e Prozentsatz sul cursore delle percentuali e colpisci il Prozentwert obiettivo. Round 2: compra nel negozio degli sconti e calcola cosa paghi davvero, interessi del risparmio inclusi. Round 3: costruisci un diagramma da un sondaggio e smaschera un diagramma manipolato con l'asse tagliato. Tutti e 3 i round = 80 XP.",
      "Round 1: set Grundwert and Prozentsatz on the percent slider and hit the target Prozentwert. Round 2: shop in the discount store and calculate what you really pay — including interest for saving. Round 3: build a diagram from a survey and expose a manipulated diagram with a cut-off axis. Clear all 3 rounds = 80 XP."
    ),
    prerequisites: ["6.1.1", "6.1.2"],
    lessons: [
      {
        id: "k6-prozent-grundbegriffe",
        minutes: 15,
        title: t("Prozent: Von hundert, für alles", "Prozent: su cento, per tutto", "Percent: out of a hundred, for everything"),
        hook: t(
          "„25 % Rabatt“, „80 % Akku“, „50 % Chance“: Prozent heißt einfach „von hundert“. Wer die drei Rollen kennt — Grundwert, Prozentsatz, Prozentwert — kann jede Prozentaufgabe knacken.",
          "«25 % di sconto», «80 % di batteria», «50 % di probabilità»: Prozent vuol dire semplicemente «su cento». Chi conosce i tre ruoli — Grundwert, Prozentsatz, Prozentwert — può risolvere ogni esercizio sulle percentuali.",
          "'25 % off', '80 % battery', '50 % chance': Prozent simply means 'out of a hundred'. Know the three roles — Grundwert, Prozentsatz, Prozentwert — and you can crack every percent problem."
        ),
        explain: [
          t(
            "Prozent ist ein Bruch mit Nenner 100: 25 % = 25/100 = 1/4 = 0,25. Der Grundwert G ist das Ganze, also 100 %. Der Prozentsatz p % sagt, welcher Anteil gemeint ist. Der Prozentwert W ist der Anteil als echte Zahl, zum Beispiel in Euro oder Schülern.",
            "Prozent è una frazione con denominatore 100: 25 % = 25/100 = 1/4 = 0,25. Il Grundwert G è l'intero, cioè il 100 %. Il Prozentsatz p % dice quale parte si intende. Il Prozentwert W è la parte come numero vero, per esempio in euro o in alunni.",
            "Percent is a fraction with denominator 100: 25 % = 25/100 = 1/4 = 0.25. The Grundwert G is the whole, that is 100 %. The Prozentsatz p % says which share is meant. The Prozentwert W is the share as a real number, for example in euros or pupils."
          ),
          t(
            "Beispiel: Von 80 Schülern kommen 25 % mit dem Rad. G = 80 Schüler, p % = 25 %, W = 20 Schüler, denn 25 % von 80 ist ein Viertel von 80, also 20. Die drei Zahlen haben drei verschiedene Jobs — verwechsle sie nicht.",
            "Esempio: di 80 alunni, il 25 % viene in bici. G = 80 alunni, p % = 25 %, W = 20 alunni, perché il 25 % di 80 è un quarto di 80, cioè 20. I tre numeri hanno tre lavori diversi: non confonderli.",
            "Example: Of 80 pupils, 25 % come by bike. G = 80 pupils, p % = 25 %, W = 20 pupils, because 25 % of 80 is a quarter of 80, that is 20. The three numbers have three different jobs — do not mix them up."
          ),
          t(
            "Einige Prozentsätze solltest du als Brüche kennen: 50 % = 1/2, 25 % = 1/4, 20 % = 1/5, 10 % = 1/10, 75 % = 3/4. Damit rechnest du viele Aufgaben im Kopf, ganz ohne Formel.",
            "Alcuni Prozentsätze dovresti conoscerli come frazioni: 50 % = 1/2, 25 % = 1/4, 20 % = 1/5, 10 % = 1/10, 75 % = 3/4. Così risolvi tanti esercizi a mente, senza formula.",
            "You should know some Prozentsätze as fractions: 50 % = 1/2, 25 % = 1/4, 20 % = 1/5, 10 % = 1/10, 75 % = 3/4. With those you solve many problems in your head, no formula needed."
          ),
        ],
        terms: [
          { de: "Grundwert (G)", gloss: t("Das Ganze, also 100 %.", "L'intero, cioè il 100 %.", "The whole, that is 100 %.") },
          { de: "Prozentsatz (p %)", gloss: t("Der Anteil in Prozent.", "La parte in percentuale.", "The share in percent.") },
          { de: "Prozentwert (W)", gloss: t("Der Anteil als echte Zahl mit Einheit.", "La parte come numero vero con unità.", "The share as a real number with a unit.") },
        ],
        animation: [
          { caption: t("25 % heißt 25 von 100 Feldern. Ein Viertel des Ganzen ist gefärbt.", "25 % vuol dire 25 caselle su 100. Un quarto dell'intero è colorato.", "25 % means 25 out of 100 squares. A quarter of the whole is coloured."), visual: { kind: "percent", value: 25, label: "25 % = 1/4" } },
          { caption: t("Als Bruch: 25/100 kürzt sich zu 1/4. Als Kommazahl: 0,25.", "Come frazione: 25/100 si semplifica a 1/4. Come decimale: 0,25.", "As a fraction: 25/100 simplifies to 1/4. As a decimal: 0.25."), visual: { kind: "fraction", num: 1, den: 4, shape: "bar", label: "1/4" } },
          { caption: t("Von 80 Schülern sind 25 % mit dem Rad da: ein Viertel von 80, also 20.", "Di 80 alunni, il 25 % è in bici: un quarto di 80, cioè 20.", "Of 80 pupils, 25 % are here by bike: a quarter of 80, that is 20."), visual: { kind: "bars", items: [{ label: "alle (G)", value: 80, tone: "a" }, { label: "Rad (W)", value: 20, tone: "b" }], unit: "Schüler" } },
          { caption: t("50 % ist die Hälfte, 75 % sind drei Viertel. Diese Anker helfen beim Schätzen.", "50 % è la metà, 75 % sono tre quarti. Questi ancoraggi aiutano a stimare.", "50 % is half, 75 % is three quarters. These anchors help you estimate."), visual: { kind: "percent", value: 75, label: "75 % = 3/4" } },
        ],
        example: {
          question: t("40 % von 250 Fans tragen einen Schal. Wie viele sind das? Benenne G, p % und W.", "Il 40 % di 250 tifosi porta una sciarpa. Quanti sono? Nomina G, p % e W.", "40 % of 250 fans wear a scarf. How many is that? Name G, p % and W."),
          steps: [
            t("G = 250 Fans (das Ganze), p % = 40 %.", "G = 250 tifosi (l'intero), p % = 40 %.", "G = 250 fans (the whole), p % = 40 %."),
            t("10 % von 250 sind 25, also sind 40 % viermal so viel: 4 · 25 = 100.", "Il 10 % di 250 è 25, quindi il 40 % è quattro volte tanto: 4 · 25 = 100.", "10 % of 250 is 25, so 40 % is four times that: 4 · 25 = 100."),
            t("W = 100 Fans tragen einen Schal.", "W = 100 tifosi portano una sciarpa.", "W = 100 fans wear a scarf."),
          ],
        },
        mistake: t(
          "Grundwert und Prozentwert vertauschen: „25 % von 80“ — die 80 ist das Ganze (G), die 20 ist der Anteil (W). Wer G und W tauscht, rechnet später alles rückwärts und merkt es nicht.",
          "Scambiare Grundwert e Prozentwert: «25 % di 80» — l'80 è l'intero (G), il 20 è la parte (W). Chi scambia G e W poi calcola tutto al contrario senza accorgersene.",
          "Swapping Grundwert and Prozentwert: '25 % of 80' — the 80 is the whole (G), the 20 is the share (W). Swap G and W and you calculate everything backwards without noticing."
        ),
        remember: [
          t("G ist das Ganze (100 %), p % der Anteil, W die echte Zahl.", "G è l'intero (100 %), p % la parte, W il numero vero.", "G is the whole (100 %), p % the share, W the real number."),
          t("25 % = 1/4, 50 % = 1/2, 10 % = 1/10.", "25 % = 1/4, 50 % = 1/2, 10 % = 1/10.", "25 % = 1/4, 50 % = 1/2, 10 % = 1/10."),
          t("Erst die Rollen benennen, dann rechnen.", "Prima nomina i ruoli, poi calcola.", "Name the roles first, then calculate."),
        ],
        check: {
          question: t("15 % von 200 € sind wie viel Euro?", "Il 15 % di 200 € quanti euro sono?", "15 % of €200 is how many euros?"),
          options: ["15 €", "30 €", "45 €", "3 €"],
          answer: 1,
          explain: t("10 % von 200 € sind 20 €, 5 % sind 10 €, zusammen 30 €. G = 200 €, W = 30 €.", "Il 10 % di 200 € è 20 €, il 5 % è 10 €, in tutto 30 €. G = 200 €, W = 30 €.", "10 % of €200 is €20, 5 % is €10, together €30. G = €200, W = €30."),
        },
      },
      {
        id: "k6-prozentwert-prozentsatz",
        minutes: 15,
        title: t("Prozentwert, Prozentsatz, Grundwert: Drei Fragen, ein Dreieck", "Prozentwert, Prozentsatz, Grundwert: tre domande, un triangolo", "Prozentwert, Prozentsatz, Grundwert: three questions, one triangle"),
        hook: t(
          "Mal ist der Anteil gesucht, mal der Prozentsatz, mal das Ganze. Alle drei Fragen hängen an einer einzigen Beziehung: W = G · p/100. Wer sie kennt, dreht sie einfach um.",
          "A volte si cerca la parte, a volte il Prozentsatz, a volte l'intero. Tutte e tre le domande pendono da un'unica relazione: W = G · p/100. Chi la conosce la gira e basta.",
          "Sometimes the share is missing, sometimes the Prozentsatz, sometimes the whole. All three questions hang on one single relationship: W = G · p/100. Know it, and you just turn it around."
        ),
        explain: [
          t(
            "Prozentwert gesucht: W = G · p/100. Beispiel: 30 % von 90 € sind 90 · 30/100 = 27 €. Der Faktor p/100 ist die Kommazahl zum Prozentsatz, hier 0,30.",
            "Prozentwert cercato: W = G · p/100. Esempio: il 30 % di 90 € è 90 · 30/100 = 27 €. Il fattore p/100 è il decimale del Prozentsatz, qui 0,30.",
            "Prozentwert missing: W = G · p/100. Example: 30 % of €90 is 90 · 30/100 = €27. The factor p/100 is the decimal for the Prozentsatz, here 0.30."
          ),
          t(
            "Prozentsatz gesucht: p % = W/G. Beispiel: 36 von 240 Schülern sind im Chor. 36/240 = 0,15 = 15 %. Erst der Bruch Anteil durch Ganzes, dann als Prozent schreiben.",
            "Prozentsatz cercato: p % = W/G. Esempio: 36 alunni su 240 sono nel coro. 36/240 = 0,15 = 15 %. Prima la frazione parte diviso intero, poi scrivila in percentuale.",
            "Prozentsatz missing: p % = W/G. Example: 36 out of 240 pupils are in the choir. 36/240 = 0.15 = 15 %. First the fraction share over whole, then write it as a percent."
          ),
          t(
            "Grundwert gesucht: G = W : (p/100). Beispiel: 18 € sind 30 % des Preises. G = 18 : 0,30 = 60 €. Probe: 30 % von 60 € sind 18 €. Stimmt. Die Probe fängt jeden Rollentausch ab.",
            "Grundwert cercato: G = W : (p/100). Esempio: 18 € sono il 30 % del prezzo. G = 18 : 0,30 = 60 €. Prova: il 30 % di 60 € è 18 €. Torna. La prova scopre ogni scambio di ruoli.",
            "Grundwert missing: G = W : (p/100). Example: €18 is 30 % of the price. G = 18 : 0.30 = €60. Check: 30 % of €60 is €18. It matches. The check catches every role swap."
          ),
        ],
        terms: [
          { de: "Prozentwert (W)", gloss: t("W = G · p/100.", "W = G · p/100.", "W = G · p/100.") },
          { de: "Prozentsatz (p %)", gloss: t("p % = W/G, als Prozent geschrieben.", "p % = W/G, scritto in percentuale.", "p % = W/G, written as a percent.") },
          { de: "Grundwert (G)", gloss: t("G = W : (p/100).", "G = W : (p/100).", "G = W : (p/100).") },
        ],
        animation: [
          { caption: t("30 % von 90 €: Der Balken zeigt 30 von 100 Teilen, also 27 €.", "30 % di 90 €: la barra mostra 30 parti su 100, cioè 27 €.", "30 % of €90: the bar shows 30 of 100 parts, that is €27."), visual: { kind: "percent", value: 30, label: "30 % von 90 €" } },
          { caption: t("W = G · p/100 = 90 · 0,30 = 27 €.", "W = G · p/100 = 90 · 0,30 = 27 €.", "W = G · p/100 = 90 · 0.30 = €27."), visual: { kind: "term", expr: "W = 90 · 30/100", note: "= 27 €" } },
          { caption: t("Umgekehrt: 36 von 240 sind 36/240 = 0,15, also 15 %.", "Al contrario: 36 su 240 sono 36/240 = 0,15, cioè 15 %.", "The other way: 36 out of 240 is 36/240 = 0.15, that is 15 %."), visual: { kind: "fraction", num: 36, den: 240, shape: "bar", label: "36/240" } },
          { caption: t("Und rückwärts zum Ganzen: 18 € sind 30 %, also G = 18 : 0,30 = 60 €.", "E indietro all'intero: 18 € sono il 30 %, quindi G = 18 : 0,30 = 60 €.", "And back to the whole: €18 is 30 %, so G = 18 : 0.30 = €60."), visual: { kind: "table", rows: [["", "€", "%"], ["Anteil W", "18", "30"], ["Ganzes G", "60", "100"]], highlightRow: 2 } },
        ],
        example: {
          question: t("Ein Akku hat 45 von 180 Minuten Laufzeit verbraucht. Wie viel Prozent sind das?", "Una batteria ha consumato 45 minuti su 180. Quanti percento sono?", "A battery has used 45 out of 180 minutes. What percent is that?"),
          steps: [
            t("Rollen: W = 45 Minuten, G = 180 Minuten, p % gesucht.", "Ruoli: W = 45 minuti, G = 180 minuti, si cerca p %.", "Roles: W = 45 minutes, G = 180 minutes, p % missing."),
            t("p % = W/G = 45/180 = 1/4 = 0,25 = 25 %.", "p % = W/G = 45/180 = 1/4 = 0,25 = 25 %.", "p % = W/G = 45/180 = 1/4 = 0.25 = 25 %."),
            t("Probe: 25 % von 180 sind 45. Stimmt.", "Prova: il 25 % di 180 è 45. Torna.", "Check: 25 % of 180 is 45. It matches."),
          ],
        },
        mistake: t(
          "Beim Grundwert malnehmen statt teilen: 18 · 0,30 = 5,40 € als Preis — aber 18 € sollen doch 30 % davon sein, das Ganze muss größer sein als der Anteil. Überschlag: 30 % sind fast ein Drittel, also G ≈ 3 · 18 = 54 €, nahe bei 60 €.",
          "Nel Grundwert moltiplicare invece di dividere: 18 · 0,30 = 5,40 € come prezzo — ma 18 € dovrebbero esserne il 30 %, l'intero deve essere più grande della parte. Überschlag: 30 % è quasi un terzo, quindi G ≈ 3 · 18 = 54 €, vicino a 60 €.",
          "Multiplying instead of dividing for the Grundwert: 18 · 0.30 = €5.40 as the price — but €18 is supposed to be 30 % of it, so the whole must be bigger than the share. Überschlag: 30 % is almost a third, so G ≈ 3 · 18 = €54, near €60."
        ),
        remember: [
          t("W = G · p/100 ist die eine Beziehung für alles.", "W = G · p/100 è l'unica relazione per tutto.", "W = G · p/100 is the one relationship for everything."),
          t("p % = W/G und G = W : (p/100).", "p % = W/G e G = W : (p/100).", "p % = W/G and G = W : (p/100)."),
          t("Immer die Probe mit dem Überschlag machen.", "Fai sempre la prova con l'Überschlag.", "Always check with an Überschlag."),
        ],
        check: {
          question: t("24 € sind 40 % eines Preises. Wie hoch ist der Preis?", "24 € sono il 40 % di un prezzo. Quanto è il prezzo?", "€24 is 40 % of a price. How high is the price?"),
          options: ["9,60 €", "60 €", "64 €", "40 €"],
          answer: 1,
          explain: t("G = 24 : 0,40 = 60 €. Probe: 40 % von 60 € sind 24 €.", "G = 24 : 0,40 = 60 €. Prova: il 40 % di 60 € è 24 €.", "G = 24 : 0.40 = €60. Check: 40 % of €60 is €24."),
        },
      },
      {
        id: "k6-rabatt-zins",
        minutes: 15,
        title: t("Rabatt und Zinsen: Prozent im echten Leben", "Sconto e interessi: Prozent nella vita vera", "Discount and interest: percent in real life"),
        hook: t(
          "Jacke 120 €, 25 % Rabatt: Zahlst du 25 € weniger oder 25 €? Und die Bank gibt dir 3 % Zinsen fürs Sparen. Beides ist dieselbe Rechnung — nur die Richtung wechselt.",
          "Giacca 120 €, 25 % di sconto (Rabatt): paghi 25 € in meno o 25 €? E la banca ti dà il 3 % di interessi (Zinsen) per il risparmio. È lo stesso calcolo: cambia solo la direzione.",
          "Jacket €120, 25 % discount (Rabatt): do you pay €25 less or €25? And the bank gives you 3 % interest (Zinsen) for saving. Both are the same calculation — only the direction changes."
        ),
        explain: [
          t(
            "Beim Rabatt ist der alte Preis der Grundwert. 25 % von 120 € sind 30 € Rabatt, du zahlst 120 − 30 = 90 €. Schneller mit Faktor: Du zahlst 75 %, also 120 · 0,75 = 90 €. Der Faktor heißt: 100 % minus Prozentsatz.",
            "Nello sconto il prezzo vecchio è il Grundwert. Il 25 % di 120 € è 30 € di sconto, paghi 120 − 30 = 90 €. Più veloce col fattore: paghi il 75 %, cioè 120 · 0,75 = 90 €. Il fattore è: 100 % meno Prozentsatz.",
            "With a discount the old price is the Grundwert. 25 % of €120 is €30 discount; you pay 120 − 30 = €90. Faster with a factor: you pay 75 %, that is 120 · 0.75 = €90. The factor is: 100 % minus Prozentsatz."
          ),
          t(
            "Bei einer Erhöhung läuft es umgekehrt: 80 € plus 10 % sind 80 · 1,10 = 88 €. Der Faktor ist 100 % plus Prozentsatz. Rabatt-Faktor unter 1, Erhöhungs-Faktor über 1 — daran erkennst du die Richtung.",
            "In un aumento è il contrario: 80 € più 10 % sono 80 · 1,10 = 88 €. Il fattore è 100 % più Prozentsatz. Fattore sconto sotto 1, fattore aumento sopra 1: così riconosci la direzione.",
            "With an increase it runs the other way: €80 plus 10 % is 80 · 1.10 = €88. The factor is 100 % plus Prozentsatz. Discount factor below 1, increase factor above 1 — that is how you recognise the direction."
          ),
          t(
            "Zinsen sind Prozent für Geld: Kapital K ist der Grundwert, Zinssatz p % der Prozentsatz, Zinsen Z der Prozentwert für ein Jahr. K = 2000 €, p % = 3 % gibt Z = 2000 · 0,03 = 60 € pro Jahr. Für 9 Monate nimmst du 9/12 davon: 45 €.",
            "Gli interessi sono Prozent per i soldi: il capitale K è il Grundwert, il tasso p % il Prozentsatz, gli interessi Z il Prozentwert per un anno. K = 2000 €, p % = 3 % dà Z = 2000 · 0,03 = 60 € all'anno. Per 9 mesi ne prendi 9/12: 45 €.",
            "Interest is percent for money: capital K is the Grundwert, the rate p % the Prozentsatz, interest Z the Prozentwert for one year. K = €2000, p % = 3 % gives Z = 2000 · 0.03 = €60 per year. For 9 months you take 9/12 of it: €45."
          ),
        ],
        terms: [
          { de: "Rabatt", gloss: t("Preisnachlass in Prozent vom alten Preis.", "Riduzione di prezzo in percentuale dal prezzo vecchio.", "Price reduction as a percent of the old price.") },
          { de: "Kapital (K)", gloss: t("Das Geld, für das es Zinsen gibt: der Grundwert.", "I soldi su cui maturano gli interessi: il Grundwert.", "The money that earns interest: the Grundwert.") },
          { de: "Zinsen (Z) / Zinssatz", gloss: t("Ertrag pro Jahr / Prozentsatz der Bank.", "Guadagno all'anno / Prozentsatz della banca.", "Earnings per year / the bank's Prozentsatz.") },
        ],
        animation: [
          { caption: t("Jacke 120 €, 25 % Rabatt: Der Rabatt ist ein Viertel des Preises.", "Giacca 120 €, 25 % di Rabatt: lo sconto è un quarto del prezzo.", "Jacket €120, 25 % Rabatt: the discount is a quarter of the price."), visual: { kind: "percent", value: 25, label: "25 % Rabatt" } },
          { caption: t("Rabatt: 25 % von 120 € = 30 €. Du zahlst 120 − 30 = 90 €.", "Rabatt: 25 % di 120 € = 30 €. Paghi 120 − 30 = 90 €.", "Rabatt: 25 % of €120 = €30. You pay 120 − 30 = €90."), visual: { kind: "bars", items: [{ label: "alt", value: 120, tone: "a" }, { label: "Rabatt", value: 30, tone: "c" }, { label: "neu", value: 90, tone: "b" }], unit: "€" } },
          { caption: t("Mit Faktor: Du zahlst 75 %, also 120 · 0,75 = 90 €. Ein Schritt statt zwei.", "Col fattore: paghi il 75 %, cioè 120 · 0,75 = 90 €. Un passo invece di due.", "With a factor: you pay 75 %, that is 120 · 0.75 = €90. One step instead of two."), visual: { kind: "term", expr: "120 · 0,75", note: "= 90 €" } },
          { caption: t("Erhöhung umgekehrt: 80 € + 10 % = 80 · 1,10 = 88 €. Faktor über 1.", "Aumento al contrario: 80 € + 10 % = 80 · 1,10 = 88 €. Fattore sopra 1.", "Increase the other way: €80 + 10 % = 80 · 1.10 = €88. Factor above 1."), visual: { kind: "term", expr: "80 · 1,10", note: "= 88 €" } },
          { caption: t("Zinsen: 2000 € zu 3 % geben 60 € im Jahr. Für 9 Monate: 45 €.", "Zinsen: 2000 € al 3 % danno 60 € all'anno. Per 9 mesi: 45 €.", "Zinsen: €2000 at 3 % gives €60 a year. For 9 months: €45."), visual: { kind: "table", rows: [["Kapital K", "Zinssatz", "Zinsen Z"], ["2000 €", "3 %", "60 € / Jahr"], ["2000 €", "3 %", "45 € / 9 Monate"]], highlightRow: 1 } },
        ],
        example: {
          question: t("Ein Spiel kostet 90 € und ist um 20 % reduziert. Was zahlst du?", "Un gioco costa 90 € ed è scontato del 20 %. Quanto paghi?", "A game costs €90 and is reduced by 20 %. What do you pay?"),
          steps: [
            t("Du zahlst 100 % − 20 % = 80 % des Preises.", "Paghi il 100 % − 20 % = 80 % del prezzo.", "You pay 100 % − 20 % = 80 % of the price."),
            t("90 · 0,80 = 72. Du zahlst 72 €, der Rabatt ist 18 €.", "90 · 0,80 = 72. Paghi 72 €, lo sconto è 18 €.", "90 · 0.80 = 72. You pay €72; the discount is €18."),
          ],
        },
        mistake: t(
          "„25 % Rabatt auf 120 €, also zahle ich 25 €.“ Nein: 25 % ist der Anteil, nicht der Preis. Rabatt sind 30 €, zahlen musst du 90 €. Immer fragen: Prozent wovon — und was bleibt übrig?",
          "«25 % di sconto su 120 €, quindi pago 25 €.» No: 25 % è la parte, non il prezzo. Lo sconto è 30 €, devi pagare 90 €. Chiediti sempre: percentuale di cosa — e cosa resta?",
          "'25 % off €120, so I pay €25.' No: 25 % is the share, not the price. The discount is €30; you must pay €90. Always ask: percent of what — and what remains?"
        ),
        remember: [
          t("Rabatt: neuer Preis = alt · (1 − p/100).", "Rabatt: prezzo nuovo = vecchio · (1 − p/100).", "Rabatt: new price = old · (1 − p/100)."),
          t("Erhöhung: neu = alt · (1 + p/100).", "Aumento: nuovo = vecchio · (1 + p/100).", "Increase: new = old · (1 + p/100)."),
          t("Zinsen Z = K · p/100 pro Jahr.", "Zinsen Z = K · p/100 all'anno.", "Zinsen Z = K · p/100 per year."),
        ],
        check: {
          question: t("1500 € Kapital, Zinssatz 2 %. Wie viele Zinsen gibt es in einem Jahr?", "1500 € di capitale, tasso 2 %. Quanti interessi in un anno?", "€1500 capital, rate 2 %. How much interest in one year?"),
          options: ["15 €", "30 €", "300 €", "3 €"],
          answer: 1,
          explain: t("Z = 1500 · 0,02 = 30 € pro Jahr.", "Z = 1500 · 0,02 = 30 € all'anno.", "Z = 1500 · 0.02 = €30 per year."),
        },
      },
      {
        id: "k6-daten-diagramme",
        minutes: 15,
        title: t("Daten und Diagramme: Zahlen, die man sieht", "Dati e diagrammi: numeri che si vedono", "Data and diagrams: numbers you can see"),
        hook: t(
          "Umfrage in der Klasse: 8 kommen mit dem Rad, 5 mit dem Bus, 7 zu Fuß. Als Tabelle ist das trocken, als Diagramm siehst du es sofort. Aber Vorsicht: Diagramme können auch lügen.",
          "Sondaggio in classe: 8 vengono in bici, 5 in autobus, 7 a piedi. Come tabella è noioso, come diagramma lo vedi subito. Ma attenzione: i diagrammi possono anche mentire.",
          "Class survey: 8 come by bike, 5 by bus, 7 on foot. As a table that is dry; as a diagram you see it at once. But careful: diagrams can lie too."
        ),
        explain: [
          t(
            "Die absolute Häufigkeit zählt einfach: 8-mal Rad, 5-mal Bus, 7-mal zu Fuß, zusammen 20 Schüler. Die relative Häufigkeit setzt sie ins Verhältnis zum Ganzen: Rad 8/20 = 40 %, Bus 5/20 = 25 %, zu Fuß 7/20 = 35 %. Zusammen immer 100 %.",
            "La frequenza assoluta (absolute Häufigkeit) conta e basta: 8 volte bici, 5 autobus, 7 a piedi, in tutto 20 alunni. La frequenza relativa (relative Häufigkeit) la rapporta all'intero: bici 8/20 = 40 %, autobus 5/20 = 25 %, a piedi 7/20 = 35 %. Insieme sempre 100 %.",
            "The absolute Häufigkeit simply counts: 8 times bike, 5 times bus, 7 times on foot, 20 pupils in all. The relative Häufigkeit sets it against the whole: bike 8/20 = 40 %, bus 5/20 = 25 %, on foot 7/20 = 35 %. Together always 100 %."
          ),
          t(
            "Im Säulendiagramm ist die Höhe der Säulen die Häufigkeit, im Kreisdiagramm der Winkel: 40 % von 360° sind 144°, 25 % sind 90°, 35 % sind 126°. Zusammen 360° — der ganze Kreis, wie die 100 %.",
            "Nel diagramma a colonne (Säulendiagramm) l'altezza delle colonne è la frequenza, nel diagramma a torta (Kreisdiagramm) è l'angolo: 40 % di 360° sono 144°, 25 % sono 90°, 35 % sono 126°. In tutto 360° — tutto il cerchio, come il 100 %.",
            "In a bar chart (Säulendiagramm) the height of the bars is the frequency; in a pie chart (Kreisdiagramm) it is the angle: 40 % of 360° is 144°, 25 % is 90°, 35 % is 126°. Together 360° — the whole circle, like the 100 %."
          ),
          t(
            "Manipulation erkennen: Beginnt die Achse nicht bei 0, sondern bei 4, sieht die Säule 8 doppelt so hoch aus wie die Säule 5 — obwohl 8 nur etwas mehr ist als 5. Prüfe immer: Wo beginnt die Achse? Wie groß sind die Schritte? Was steht an den Säulen?",
            "Riconoscere la manipolazione: se l'asse non parte da 0 ma da 4, la colonna 8 sembra alta il doppio della colonna 5 — anche se 8 è solo un po' più di 5. Controlla sempre: dove parte l'asse? Quanto valgono i passi? Cosa c'è scritto sulle colonne?",
            "Spotting manipulation: if the axis starts not at 0 but at 4, the bar for 8 looks twice as tall as the bar for 5 — although 8 is only a bit more than 5. Always check: where does the axis start? How big are the steps? What is written on the bars?"
          ),
        ],
        terms: [
          { de: "absolute Häufigkeit", gloss: t("Wie oft etwas vorkommt: eine reine Zahl.", "Quante volte succede qualcosa: un numero puro.", "How often something occurs: a plain count.") },
          { de: "relative Häufigkeit", gloss: t("Anteil am Ganzen, oft in Prozent.", "Parte dell'intero, spesso in percentuale.", "Share of the whole, often in percent.") },
          { de: "Säulen-/Kreisdiagramm", gloss: t("Häufigkeiten als Säulenhöhen / Kreiswinkel.", "Frequenze come altezze / angoli del cerchio.", "Frequencies as bar heights / pie angles.") },
        ],
        animation: [
          { caption: t("Die Umfrage als Tabelle: Rad 8, Bus 5, zu Fuß 7 — zusammen 20 Schüler.", "Il sondaggio come tabella: bici 8, autobus 5, a piedi 7 — in tutto 20 alunni.", "The survey as a table: bike 8, bus 5, on foot 7 — 20 pupils in all."), visual: { kind: "table", rows: [["Weg", "Häufigkeit"], ["Rad", "8"], ["Bus", "5"], ["zu Fuß", "7"]], highlightRow: 1 } },
          { caption: t("Als Säulendiagramm: Die Höhen sind die absoluten Häufigkeiten.", "Come Säulendiagramm: le altezze sono le frequenze assolute.", "As a Säulendiagramm: the heights are the absolute Häufigkeiten."), visual: { kind: "bars", items: [{ label: "Rad", value: 8, tone: "a" }, { label: "Bus", value: 5, tone: "b" }, { label: "zu Fuß", value: 7, tone: "c" }], unit: "Schüler" } },
          { caption: t("Relativ: Rad 8/20 = 40 %, Bus 25 %, zu Fuß 35 %. Zusammen 100 %.", "Relativo: bici 8/20 = 40 %, autobus 25 %, a piedi 35 %. In tutto 100 %.", "Relative: bike 8/20 = 40 %, bus 25 %, on foot 35 %. Together 100 %."), visual: { kind: "percent", value: 40, label: "Rad: 40 %" } },
          { caption: t("Im Kreisdiagramm: 40 % von 360° sind 144° für das Rad.", "Nel Kreisdiagramm: 40 % di 360° sono 144° per la bici.", "In the Kreisdiagramm: 40 % of 360° is 144° for the bike."), visual: { kind: "angle", deg: 144, label: "144°" } },
          { caption: t("Achtung Manipulation: Achse ab 4 statt ab 0 — die 8 wirkt doppelt so groß wie die 5.", "Attenzione manipolazione: asse da 4 invece che da 0 — l'8 sembra il doppio del 5.", "Watch out, manipulation: axis from 4 instead of 0 — the 8 looks twice the 5."), visual: { kind: "bars", items: [{ label: "Rad (ab 4)", value: 4, tone: "a" }, { label: "Bus (ab 4)", value: 1, tone: "b" }], unit: "sichtbar" } },
        ],
        example: {
          question: t("25 Kinder wählen ihren Lieblingssport: 10 Fußball, der Rest andere. Absolute und relative Häufigkeit für Fußball?", "25 bambini scelgono lo sport preferito: 10 calcio, gli altri altro. Frequenza assoluta e relativa per il calcio?", "25 children choose their favourite sport: 10 football, the rest others. Absolute and relative Häufigkeit for football?"),
          steps: [
            t("Absolut: 10 Kinder haben Fußball gewählt.", "Assoluta: 10 bambini hanno scelto il calcio.", "Absolute: 10 children chose football."),
            t("Relativ: 10/25 = 0,40 = 40 %.", "Relativa: 10/25 = 0,40 = 40 %.", "Relative: 10/25 = 0.40 = 40 %."),
            t("Im Kreisdiagramm wären das 40 % von 360°, also 144°.", "Nel Kreisdiagramm sarebbero il 40 % di 360°, cioè 144°.", "In the Kreisdiagramm that would be 40 % of 360°, that is 144°."),
          ],
        },
        mistake: t(
          "Absolute und relative Häufigkeit verwechseln: „8 % kommen mit dem Rad“ — nein, es sind 8 Schüler, das sind 40 %. Die absolute Zahl hat eine Einheit (Schüler), die relative ist ein Anteil in Prozent.",
          "Confondere frequenza assoluta e relativa: «l'8 % viene in bici» — no, sono 8 alunni, cioè il 40 %. Il numero assoluto ha un'unità (alunni), quello relativo è una parte in percentuale.",
          "Mixing up absolute and relative Häufigkeit: '8 % come by bike' — no, it is 8 pupils, which is 40 %. The absolute number has a unit (pupils); the relative one is a share in percent."
        ),
        remember: [
          t("Absolut zählt, relativ vergleicht mit dem Ganzen.", "Assoluta conta, relativa confronta con l'intero.", "Absolute counts, relative compares with the whole."),
          t("Relative Häufigkeiten summieren sich zu 100 %.", "Le frequenze relative sommano a 100 %.", "Relative Häufigkeiten add up to 100 %."),
          t("Achse ab 0? Sonst lügt das Diagramm.", "Asse da 0? Altrimenti il diagramma mente.", "Axis from 0? Otherwise the diagram lies."),
        ],
        check: {
          question: t("6 von 24 Schülern spielen ein Instrument. Relative Häufigkeit?", "6 alunni su 24 suonano uno strumento. Frequenza relativa?", "6 out of 24 pupils play an instrument. Relative Häufigkeit?"),
          options: ["6 %", "25 %", "18 %", "40 %"],
          answer: 1,
          explain: t("6/24 = 1/4 = 25 %. Absolut sind es 6 Schüler.", "6/24 = 1/4 = 25 %. In assoluto sono 6 alunni.", "6/24 = 1/4 = 25 %. Absolutely it is 6 pupils."),
        },
      },
    ],
  },
];
