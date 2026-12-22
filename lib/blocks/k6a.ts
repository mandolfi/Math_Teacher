import { t, type Block } from "../types.ts";

// Klasse 6, filone A (LehrplanPLUS Bayern 6.1.1–6.1.4): Bruchzahlen,
// Dezimalzahlen, Addition/Subtraktion und Multiplikation/Division
// rationaler Zahlen. Idee guida: una frazione è insieme parte, quoziente
// e numero sulla retta — chi vede le tre facce, calcola senza trucchi.

export const blocksK6A: Block[] = [
  {
    code: "6.1.1",
    grade: 6,
    nameDe: "Bruchzahlen",
    hours: 13,
    available: true,
    short: t(
      "Anteile und Bruchteile, Erweitern und Kürzen, Brüche auf der Zahlengeraden, gemischte Zahlen und Vergleichen.",
      "Parti e frazioni di un intero, ampliare e semplificare, frazioni sulla retta numerica, numeri misti e confronti.",
      "Parts and fractions of a whole, expanding and cancelling, fractions on the number line, mixed numbers and comparing."
    ),
    labTitle: t("Bruch-Werkstatt", "Officina delle frazioni", "Fraction workshop"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Teile Pizzen und Schokotafeln gerecht und nimm den geforderten Anteil. Runde 2: Erweitere und kürze Brüche, bis sie in die Werkstatt-Schablone passen. Runde 3: Sortiere Brüche und gemischte Zahlen auf der Zahlengeraden. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: dividi pizze e tavolette di cioccolato in parti uguali e prendi la parte richiesta. Round 2: amplia e semplifica le frazioni finché entrano nella sagoma dell'officina. Round 3: ordina frazioni e numeri misti sulla retta numerica. Tutti e 3 i round = 70 XP.",
      "Round 1: share pizzas and chocolate bars fairly and take the required part. Round 2: expand and cancel fractions until they fit the workshop template. Round 3: sort fractions and mixed numbers on the number line. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["5.3.1"],
    lessons: [
      {
        id: "k6-anteile",
        minutes: 14,
        title: t("Anteile: Was 3/4 wirklich heißt", "Parti: cosa significa davvero 3/4", "Parts: what 3/4 really means"),
        hook: t(
          "Vier Freunde, eine Pizza, aber du hast am meisten Hunger: Du bekommst 3 von 4 gleich großen Stücken. Diese Zahl hat einen Namen: 3/4. Deine Mission: Lies jeden Bruch wie einen Bauplan.",
          "Quattro amici, una pizza, ma tu hai più fame di tutti: ricevi 3 dei 4 pezzi uguali. Questo numero ha un nome: 3/4. La tua missione: leggere ogni frazione come un progetto di costruzione.",
          "Four friends, one pizza, but you are the hungriest: you get 3 of the 4 equal pieces. That number has a name: 3/4. Your mission: read every fraction like a building plan."
        ),
        explain: [
          t(
            "Der Nenner unten sagt, in wie viele gleich große Teile das Ganze geteilt wird. Der Zähler oben zählt, wie viele dieser Teile du nimmst. Bei 3/4: in 4 Teile teilen, 3 nehmen. Ein Teil allein heißt 1/4, ein Viertel.",
            "Il Nenner (denominatore) sotto dice in quante parti uguali si divide l'intero. Lo Zähler (numeratore) sopra conta quante di quelle parti prendi. In 3/4: dividi in 4 parti, prendine 3. Una parte da sola si chiama 1/4, un quarto.",
            "The Nenner (denominator) below says into how many equal parts the whole is divided. The Zähler (numerator) above counts how many of those parts you take. In 3/4: divide into 4 parts, take 3. One part alone is called 1/4, a quarter."
          ),
          t(
            "Ein Anteil kann auch von einer Menge sein: 3/4 von 24 Schülern. Erst teilst du durch den Nenner: 24 : 4 = 6 pro Viertel. Dann mal den Zähler: 3 · 6 = 18. Also sind 3/4 von 24 genau 18 Schüler.",
            "Una parte può anche essere di una quantità: 3/4 di 24 alunni. Prima dividi per il Nenner: 24 : 4 = 6 per ogni quarto. Poi moltiplica per lo Zähler: 3 · 6 = 18. Quindi 3/4 di 24 sono esattamente 18 alunni.",
            "A part can also be of an amount: 3/4 of 24 pupils. First divide by the Nenner: 24 : 4 = 6 per quarter. Then multiply by the Zähler: 3 · 6 = 18. So 3/4 of 24 is exactly 18 pupils."
          ),
          t(
            "Ist der Zähler kleiner als der Nenner, ist der Bruch kleiner als 1: ein echter Bruch. Ist der Zähler größer, etwa 5/4, sind es mehr als ein Ganzes: ein unechter Bruch. 4/4 ist genau 1 Ganzes.",
            "Se lo Zähler è minore del Nenner, la frazione è minore di 1: una frazione propria (echter Bruch). Se lo Zähler è maggiore, come 5/4, è più di un intero: una frazione impropria (unechter Bruch). 4/4 è esattamente 1 intero.",
            "If the Zähler is smaller than the Nenner, the fraction is less than 1: a proper fraction (echter Bruch). If the Zähler is bigger, like 5/4, it is more than one whole: an improper fraction (unechter Bruch). 4/4 is exactly 1 whole."
          ),
        ],
        terms: [
          { de: "Zähler", gloss: t("Die Zahl oben: Wie viele Teile nimmst du?", "Il numero sopra: quante parti prendi?", "The number on top: how many parts do you take?") },
          { de: "Nenner", gloss: t("Die Zahl unten: In wie viele gleich große Teile ist geteilt?", "Il numero sotto: in quante parti uguali è diviso?", "The number below: into how many equal parts is it divided?") },
          { de: "Anteil / Bruchteil", gloss: t("Ein Teil eines Ganzen oder einer Menge, z. B. 3/4 von 24.", "Una parte di un intero o di una quantità, es. 3/4 di 24.", "A part of a whole or of an amount, e.g. 3/4 of 24.") },
        ],
        animation: [
          { caption: t("Eine Pizza, in 4 gleich große Stücke geteilt. Jedes Stück ist 1/4.", "Una pizza, divisa in 4 pezzi uguali. Ogni pezzo è 1/4.", "One pizza, cut into 4 equal pieces. Each piece is 1/4."), visual: { kind: "fraction", num: 1, den: 4, shape: "circle", label: "1/4" } },
          { caption: t("Du nimmst ein zweites Stück: 2/4. Der Nenner bleibt 4 — die Stücke werden nicht kleiner.", "Prendi un secondo pezzo: 2/4. Il Nenner resta 4 — i pezzi non diventano più piccoli.", "You take a second piece: 2/4. The Nenner stays 4 — the pieces do not get smaller."), visual: { kind: "fraction", num: 2, den: 4, shape: "circle", label: "2/4" } },
          { caption: t("Drei Stücke: 3/4. Zähler 3 zählt die Stücke, Nenner 4 nennt ihre Größe.", "Tre pezzi: 3/4. Lo Zähler 3 conta i pezzi, il Nenner 4 dice la loro grandezza.", "Three pieces: 3/4. Zähler 3 counts the pieces, Nenner 4 names their size."), visual: { kind: "fraction", num: 3, den: 4, shape: "circle", label: "3/4" } },
          { caption: t("Alle vier Stücke: 4/4 = 1 ganze Pizza. Zähler gleich Nenner heißt: ein Ganzes.", "Tutti e quattro i pezzi: 4/4 = 1 pizza intera. Zähler uguale a Nenner vuol dire: un intero.", "All four pieces: 4/4 = 1 whole pizza. Zähler equal to Nenner means: one whole."), visual: { kind: "fraction", num: 4, den: 4, shape: "circle", label: "4/4 = 1" } },
          { caption: t("Und 5/4? Fünf Viertel sind mehr als eine Pizza: ein unechter Bruch, größer als 1.", "E 5/4? Cinque quarti sono più di una pizza: una frazione impropria, maggiore di 1.", "And 5/4? Five quarters are more than one pizza: an improper fraction, bigger than 1."), visual: { kind: "term", expr: "5/4 > 1", highlight: "5/4" } },
        ],
        example: {
          question: t("In der Klasse sind 20 Kinder. 3/5 von ihnen kommen mit dem Rad. Wie viele sind das?", "In classe ci sono 20 bambini. 3/5 di loro vengono in bici. Quanti sono?", "There are 20 children in the class. 3/5 of them come by bike. How many is that?"),
          steps: [
            t("Durch den Nenner teilen: 20 : 5 = 4 Kinder pro Fünftel.", "Dividi per il Nenner: 20 : 5 = 4 bambini per ogni quinto.", "Divide by the Nenner: 20 : 5 = 4 children per fifth."),
            t("Mit dem Zähler malnehmen: 3 · 4 = 12.", "Moltiplica per lo Zähler: 3 · 4 = 12.", "Multiply by the Zähler: 3 · 4 = 12."),
            t("Also kommen 12 Kinder mit dem Rad — mehr als die Hälfte, das passt zu 3/5.", "Quindi 12 bambini vengono in bici — più della metà, e torna con 3/5.", "So 12 children come by bike — more than half, which fits 3/5."),
          ],
        },
        mistake: t(
          "„3/4 von 24 = 24 · 3 : 4, also erst malnehmen“ — geht zwar auch, aber wer den Nenner als „malnehmen“ liest, vertauscht die Rollen. Merkbild: Der Nenner teilt (er nennt die Teile), der Zähler zählt.",
          "«3/4 di 24 = 24 · 3 : 4, prima moltiplico» — funziona anche, ma chi legge il Nenner come «moltiplica» scambia i ruoli. Immagine da ricordare: il Nenner divide (nomina le parti), lo Zähler conta.",
          "'3/4 of 24 = 24 · 3 : 4, multiply first' — that also works, but reading the Nenner as 'multiply' swaps the roles. Memory picture: the Nenner divides (it names the parts), the Zähler counts."
        ),
        remember: [
          t("Nenner: in wie viele gleiche Teile. Zähler: wie viele davon.", "Nenner: in quante parti uguali. Zähler: quante ne prendi.", "Nenner: into how many equal parts. Zähler: how many of them."),
          t("Anteil von einer Menge: erst : Nenner, dann · Zähler.", "Parte di una quantità: prima : Nenner, poi · Zähler.", "Part of an amount: first : Nenner, then · Zähler."),
          t("Zähler < Nenner: kleiner als 1. Zähler = Nenner: genau 1.", "Zähler < Nenner: minore di 1. Zähler = Nenner: esattamente 1.", "Zähler < Nenner: less than 1. Zähler = Nenner: exactly 1."),
        ],
        check: {
          question: t("Wie viel ist 2/3 von 18?", "Quanto fa 2/3 di 18?", "How much is 2/3 of 18?"),
          options: ["6", "9", "12", "15"],
          answer: 2,
          explain: t("18 : 3 = 6 pro Drittel, 2 · 6 = 12. Die 6 wäre nur ein Drittel.", "18 : 3 = 6 per ogni terzo, 2 · 6 = 12. Il 6 sarebbe un solo terzo.", "18 : 3 = 6 per third, 2 · 6 = 12. The 6 would be just one third."),
        },
      },
      {
        id: "k6-erweitern-kuerzen",
        minutes: 14,
        title: t("Erweitern und Kürzen: Gleicher Wert, neues Kleid", "Ampliare e semplificare: stesso valore, vestito nuovo", "Expanding and cancelling: same value, new outfit"),
        hook: t(
          "2/3 Pizza oder 4/6 Pizza — wer bekommt mehr? Niemand: Es ist dieselbe Menge, nur feiner geschnitten. Deine Mission: Verkleide Brüche, ohne ihren Wert zu ändern.",
          "2/3 di pizza o 4/6 di pizza — chi riceve di più? Nessuno: è la stessa quantità, solo tagliata più fine. La tua missione: travestire le frazioni senza cambiarne il valore.",
          "2/3 of a pizza or 4/6 of a pizza — who gets more? Nobody: it is the same amount, just cut finer. Your mission: disguise fractions without changing their value."
        ),
        explain: [
          t(
            "Erweitern heißt: Zähler und Nenner mit derselben Zahl malnehmen. Aus 2/3 wird mit 2 erweitert 4/6, mit 3 erweitert 6/9. Die Stücke werden kleiner, aber du nimmst entsprechend mehr — der Anteil bleibt gleich.",
            "Erweitern (ampliare) vuol dire: moltiplicare Zähler e Nenner per lo stesso numero. Da 2/3, ampliando con 2, diventa 4/6; con 3 diventa 6/9. I pezzi diventano più piccoli, ma ne prendi di più in proporzione — la parte resta uguale.",
            "Erweitern (expanding) means: multiply Zähler and Nenner by the same number. From 2/3, expanding by 2 gives 4/6, by 3 gives 6/9. The pieces get smaller, but you take proportionally more — the part stays the same."
          ),
          t(
            "Kürzen ist die Umkehrung: Zähler und Nenner durch dieselbe Zahl teilen. 12/18 mit 6 gekürzt ist 2/3. Gekürzt wird, bis Zähler und Nenner keinen gemeinsamen Teiler außer 1 mehr haben — dann ist der Bruch vollständig gekürzt.",
            "Kürzen (semplificare) è l'operazione inversa: dividere Zähler e Nenner per lo stesso numero. 12/18 semplificato con 6 è 2/3. Si semplifica finché Zähler e Nenner non hanno più divisori comuni oltre 1 — allora la frazione è semplificata del tutto.",
            "Kürzen (cancelling) is the reverse: divide Zähler and Nenner by the same number. 12/18 cancelled by 6 is 2/3. You cancel until Zähler and Nenner share no common divisor except 1 — then the fraction is fully cancelled."
          ),
          t(
            "Warum das alles? Zum Vergleichen und später zum Addieren brauchst du denselben Nenner. Erweitern macht Nenner gleich, Kürzen macht Zahlen klein und übersichtlich. Beides ändert nur die Schreibweise, nie den Wert.",
            "Perché tutto questo? Per confrontare e più tardi per sommare ti serve lo stesso Nenner. Ampliare rende i Nenner uguali, semplificare rende i numeri piccoli e chiari. Entrambi cambiano solo la scrittura, mai il valore.",
            "Why all this? To compare and later to add, you need the same Nenner. Expanding makes denominators equal, cancelling makes numbers small and clear. Both change only the writing, never the value."
          ),
        ],
        terms: [
          { de: "erweitern", gloss: t("Zähler und Nenner mit derselben Zahl malnehmen.", "Moltiplicare Zähler e Nenner per lo stesso numero.", "Multiply Zähler and Nenner by the same number.") },
          { de: "kürzen", gloss: t("Zähler und Nenner durch dieselbe Zahl teilen.", "Dividere Zähler e Nenner per lo stesso numero.", "Divide Zähler and Nenner by the same number.") },
          { de: "vollständig gekürzt", gloss: t("Kein gemeinsamer Teiler außer 1 übrig.", "Nessun divisore comune oltre 1.", "No common divisor left except 1.") },
        ],
        animation: [
          { caption: t("Ein Balken, 2 von 3 Teilen gefärbt: 2/3.", "Una barra, 2 parti su 3 colorate: 2/3.", "One bar, 2 of 3 parts coloured: 2/3."), visual: { kind: "fraction", num: 2, den: 3, shape: "bar", label: "2/3" } },
          { caption: t("Jedes Drittel halbieren: Jetzt sind es 4 von 6 Teilen. 2/3 = 4/6 — erweitert mit 2.", "Dimezza ogni terzo: ora sono 4 parti su 6. 2/3 = 4/6 — ampliato con 2.", "Halve every third: now it is 4 of 6 parts. 2/3 = 4/6 — expanded by 2."), visual: { kind: "fraction", num: 4, den: 6, shape: "bar", label: "4/6" } },
          { caption: t("Noch feiner: Jedes Drittel in 3 Teile gibt 6 von 9. 2/3 = 6/9 — erweitert mit 3.", "Ancora più fine: ogni terzo in 3 parti dà 6 su 9. 2/3 = 6/9 — ampliato con 3.", "Even finer: each third into 3 parts gives 6 of 9. 2/3 = 6/9 — expanded by 3."), visual: { kind: "fraction", num: 6, den: 9, shape: "bar", label: "6/9" } },
          { caption: t("Die gefärbte Länge ist immer dieselbe. Nur die Einteilung ändert sich.", "La lunghezza colorata è sempre la stessa. Cambia solo la divisione.", "The coloured length is always the same. Only the division changes."), visual: { kind: "bars", items: [{ label: "2/3", value: 2, tone: "a" }, { label: "4/6", value: 2, tone: "b" }, { label: "6/9", value: 2, tone: "c" }] } },
          { caption: t("Rückwärts ist Kürzen: 6/9 durch 3 gekürzt gibt wieder 2/3.", "All'indietro è semplificare: 6/9 semplificato con 3 ridà 2/3.", "Backwards is cancelling: 6/9 cancelled by 3 gives 2/3 again."), visual: { kind: "term", expr: "6/9 = 2/3", highlight: ": 3" } },
        ],
        example: {
          question: t("Kürze 15/20 vollständig.", "Semplifica del tutto 15/20.", "Cancel 15/20 fully."),
          steps: [
            t("Gemeinsame Teiler von 15 und 20: 5 ist der größte.", "Divisori comuni di 15 e 20: 5 è il più grande.", "Common divisors of 15 and 20: 5 is the biggest."),
            t("Beide durch 5 teilen: 15 : 5 = 3 und 20 : 5 = 4.", "Dividi entrambi per 5: 15 : 5 = 3 e 20 : 5 = 4.", "Divide both by 5: 15 : 5 = 3 and 20 : 5 = 4."),
            t("15/20 = 3/4. 3 und 4 haben keinen gemeinsamen Teiler mehr: fertig.", "15/20 = 3/4. 3 e 4 non hanno più divisori comuni: fatto.", "15/20 = 3/4. 3 and 4 share no common divisor: done."),
          ],
        },
        mistake: t(
          "Nur oben oder nur unten ändern: Aus 2/3 wird „4/3“, weil nur der Zähler mal 2 genommen wurde. Erweitern und Kürzen treffen immer beide Zahlen — sonst ändert sich der Wert.",
          "Cambiare solo sopra o solo sotto: da 2/3 diventa «4/3» perché solo lo Zähler è stato moltiplicato per 2. Ampliare e semplificare colpiscono sempre entrambi i numeri — altrimenti il valore cambia.",
          "Changing only the top or only the bottom: 2/3 becomes '4/3' because only the Zähler was multiplied by 2. Expanding and cancelling always hit both numbers — otherwise the value changes."
        ),
        remember: [
          t("Erweitern: oben und unten mal dieselbe Zahl.", "Erweitern: sopra e sotto per lo stesso numero.", "Expanding: top and bottom times the same number."),
          t("Kürzen: oben und unten durch dieselbe Zahl.", "Kürzen: sopra e sotto diviso lo stesso numero.", "Cancelling: top and bottom divided by the same number."),
          t("Der Wert bleibt gleich — nur die Einteilung ändert sich.", "Il valore resta uguale — cambia solo la divisione.", "The value stays the same — only the division changes."),
        ],
        check: {
          question: t("Erweitere 3/5 mit 4. Was entsteht?", "Amplia 3/5 con 4. Cosa ottieni?", "Expand 3/5 by 4. What do you get?"),
          options: ["7/9", "12/5", "3/20", "12/20"],
          answer: 3,
          explain: t("3 · 4 = 12 und 5 · 4 = 20, also 12/20. Die 7/9 käme vom Addieren statt Malnehmen.", "3 · 4 = 12 e 5 · 4 = 20, quindi 12/20. Il 7/9 verrebbe dal sommare invece di moltiplicare.", "3 · 4 = 12 and 5 · 4 = 20, so 12/20. The 7/9 would come from adding instead of multiplying."),
        },
      },
      {
        id: "k6-brueche-zahlengerade",
        minutes: 13,
        title: t("Brüche auf der Zahlengeraden", "Frazioni sulla retta numerica", "Fractions on the number line"),
        hook: t(
          "Zwischen 0 und 1 ist angeblich kein Platz — bis die Brüche kommen: 1/2, 3/4, 7/8 und unendlich viele mehr. Deine Mission: Finde jedem Bruch seinen Punkt auf der Zahlengeraden.",
          "Tra 0 e 1 non ci sarebbe posto — finché arrivano le frazioni: 1/2, 3/4, 7/8 e infinite altre. La tua missione: trovare a ogni frazione il suo punto sulla retta numerica.",
          "Between 0 and 1 there is supposedly no room — until fractions arrive: 1/2, 3/4, 7/8 and infinitely many more. Your mission: find every fraction its point on the number line."
        ),
        explain: [
          t(
            "Der Nenner teilt die Strecke von 0 bis 1 in gleich große Schritte. Bei Vierteln sind die Schritte 1/4 lang: 0, 1/4, 2/4, 3/4, 4/4 = 1. Der Zähler zählt, wie viele Schritte du von der 0 aus gehst.",
            "Il Nenner divide il tratto da 0 a 1 in passi uguali. Con i quarti i passi sono lunghi 1/4: 0, 1/4, 2/4, 3/4, 4/4 = 1. Lo Zähler conta quanti passi fai dallo 0.",
            "The Nenner divides the stretch from 0 to 1 into equal steps. With quarters the steps are 1/4 long: 0, 1/4, 2/4, 3/4, 4/4 = 1. The Zähler counts how many steps you take from 0."
          ),
          t(
            "Ein Bruch ist auch ein Quotient: 3/4 heißt 3 : 4 — drei Pizzen fair unter vier Freunden geteilt geben je 3/4 Pizza. Bruchstrich und Geteiltzeichen sagen dasselbe.",
            "Una frazione è anche un quoziente (Quotient): 3/4 vuol dire 3 : 4 — tre pizze divise equamente tra quattro amici danno 3/4 di pizza ciascuno. La linea di frazione e il segno di divisione dicono la stessa cosa.",
            "A fraction is also a quotient (Quotient): 3/4 means 3 : 4 — three pizzas shared fairly among four friends give 3/4 of a pizza each. The fraction bar and the division sign say the same thing."
          ),
          t(
            "Unechte Brüche gehen über die 1 hinaus: 5/4 ist ein Schritt weiter als 4/4, also zwischen 1 und 2. Und zwischen zwei Brüchen liegt immer noch einer: Zwischen 1/2 und 3/4 liegt zum Beispiel 5/8.",
            "Le frazioni improprie vanno oltre l'1: 5/4 è un passo più in là di 4/4, quindi tra 1 e 2. E tra due frazioni ce n'è sempre un'altra: tra 1/2 e 3/4 sta per esempio 5/8.",
            "Improper fractions go beyond 1: 5/4 is one step further than 4/4, so between 1 and 2. And between any two fractions there is always another: between 1/2 and 3/4 lies 5/8, for example."
          ),
        ],
        terms: [
          { de: "Zahlengerade", gloss: t("Die Linie, auf der jede Zahl ihren Punkt hat.", "La linea su cui ogni numero ha il suo punto.", "The line on which every number has its point.") },
          { de: "Quotient", gloss: t("Ergebnis einer Division: 3 : 4 = 3/4.", "Risultato di una divisione: 3 : 4 = 3/4.", "Result of a division: 3 : 4 = 3/4.") },
          { de: "Bruchstrich", gloss: t("Die Linie zwischen Zähler und Nenner — bedeutet „geteilt durch“.", "La linea tra Zähler e Nenner — significa «diviso».", "The line between Zähler and Nenner — means 'divided by'.") },
        ],
        animation: [
          { caption: t("Die Strecke von 0 bis 1, in Viertel geteilt: 1/4, 2/4, 3/4.", "Il tratto da 0 a 1, diviso in quarti: 1/4, 2/4, 3/4.", "The stretch from 0 to 1, divided into quarters: 1/4, 2/4, 3/4."), visual: { kind: "line", min: 0, max: 1, step: 0.25, markers: [{ v: 0.25, label: "1/4" }, { v: 0.5, label: "2/4", tone: "b" }, { v: 0.75, label: "3/4", tone: "c" }] } },
          { caption: t("2/4 liegt genau in der Mitte: Das ist 1/2. Kürzen bewegt den Punkt nicht.", "2/4 sta esattamente in mezzo: è 1/2. Semplificare non sposta il punto.", "2/4 lies exactly in the middle: that is 1/2. Cancelling does not move the point."), visual: { kind: "line", min: 0, max: 1, step: 0.25, markers: [{ v: 0.5, label: "2/4 = 1/2", tone: "a" }] } },
          { caption: t("Weiter geht es über die 1: 5/4 ist ein Viertel hinter der 1.", "Si continua oltre l'1: 5/4 è un quarto dopo l'1.", "It continues past 1: 5/4 is one quarter beyond 1."), visual: { kind: "line", min: 0, max: 2, step: 0.25, markers: [{ v: 1, label: "4/4 = 1" }, { v: 1.25, label: "5/4", tone: "b" }, { v: 1.5, label: "6/4", tone: "c" }] } },
          { caption: t("3 Pizzen für 4 Freunde: Jeder bekommt 3 : 4 = 3/4 Pizza. Der Bruch ist ein Quotient.", "3 pizze per 4 amici: ognuno riceve 3 : 4 = 3/4 di pizza. La frazione è un quoziente.", "3 pizzas for 4 friends: everyone gets 3 : 4 = 3/4 of a pizza. The fraction is a quotient."), visual: { kind: "term", expr: "3 : 4 = 3/4", highlight: "3/4" } },
          { caption: t("Zwischen 1/2 und 3/4 passt noch 5/8. Die Zahlengerade ist nie voll.", "Tra 1/2 e 3/4 ci sta ancora 5/8. La retta numerica non è mai piena.", "Between 1/2 and 3/4 there is still room for 5/8. The number line is never full."), visual: { kind: "line", min: 0, max: 1, step: 0.125, markers: [{ v: 0.5, label: "1/2" }, { v: 0.625, label: "5/8", tone: "b" }, { v: 0.75, label: "3/4", tone: "c" }] } },
        ],
        example: {
          question: t("Wo liegt 7/4 auf der Zahlengeraden?", "Dove sta 7/4 sulla retta numerica?", "Where does 7/4 lie on the number line?"),
          steps: [
            t("4/4 = 1, also sind 7/4 vier Viertel bis zur 1 plus drei weitere Viertel.", "4/4 = 1, quindi 7/4 sono quattro quarti fino all'1 più altri tre quarti.", "4/4 = 1, so 7/4 is four quarters up to 1 plus three more quarters."),
            t("7/4 = 1 + 3/4, also zwischen 1 und 2, ein Viertel vor der 2.", "7/4 = 1 + 3/4, quindi tra 1 e 2, un quarto prima del 2.", "7/4 = 1 + 3/4, so between 1 and 2, one quarter before 2."),
          ],
        },
        mistake: t(
          "„1/4 ist größer als 1/2, weil 4 größer ist als 2.“ Umgekehrt: Der Nenner teilt in mehr Teile, also ist jedes Teil kleiner. Große Nenner machen kleine Stücke.",
          "«1/4 è più grande di 1/2 perché 4 è più grande di 2.» Al contrario: il Nenner divide in più parti, quindi ogni parte è più piccola. Nenner grandi fanno pezzi piccoli.",
          "'1/4 is bigger than 1/2 because 4 is bigger than 2.' The opposite: the Nenner divides into more parts, so each part is smaller. Big denominators make small pieces."
        ),
        remember: [
          t("Nenner = Schrittgröße, Zähler = Schritte von der 0.", "Nenner = grandezza del passo, Zähler = passi dallo 0.", "Nenner = step size, Zähler = steps from 0."),
          t("Bruch = Quotient: 3/4 = 3 : 4.", "Frazione = quoziente: 3/4 = 3 : 4.", "Fraction = quotient: 3/4 = 3 : 4."),
          t("Größerer Nenner heißt kleinere Stücke: 1/4 < 1/2.", "Nenner più grande vuol dire pezzi più piccoli: 1/4 < 1/2.", "Bigger Nenner means smaller pieces: 1/4 < 1/2."),
        ],
        check: {
          question: t("Zwischen welchen ganzen Zahlen liegt 5/3?", "Tra quali numeri interi sta 5/3?", "Between which whole numbers does 5/3 lie?"),
          options: ["0–1", "1–2", "2–3", "3–5"],
          answer: 1,
          explain: t("3/3 = 1 und 6/3 = 2. 5/3 liegt dazwischen, näher an der 2.", "3/3 = 1 e 6/3 = 2. 5/3 sta in mezzo, più vicino al 2.", "3/3 = 1 and 6/3 = 2. 5/3 lies between, closer to 2."),
        },
      },
      {
        id: "k6-vergleichen-gemischt",
        minutes: 14,
        title: t("Vergleichen und gemischte Zahlen", "Confrontare e numeri misti", "Comparing and mixed numbers"),
        hook: t(
          "Du hast 3/4 Liter Saft, deine Schwester 5/6 Liter. Wer hat mehr? Die Nenner sind verschieden, also hilft Raten nicht. Deine Mission: Mache Brüche vergleichbar — und schreibe 7/3 als Zahl, die man sich vorstellen kann.",
          "Tu hai 3/4 di litro di succo, tua sorella 5/6 di litro. Chi ne ha di più? I Nenner sono diversi, indovinare non aiuta. La tua missione: rendere le frazioni confrontabili — e scrivere 7/3 come un numero che si può immaginare.",
          "You have 3/4 of a litre of juice, your sister 5/6 of a litre. Who has more? The denominators differ, so guessing does not help. Your mission: make fractions comparable — and write 7/3 as a number you can picture."
        ),
        explain: [
          t(
            "Gleicher Nenner: Der größere Zähler gewinnt, 5/8 > 3/8. Gleicher Zähler: Der kleinere Nenner gewinnt, weil seine Stücke größer sind: 3/4 > 3/5.",
            "Stesso Nenner: vince lo Zähler più grande, 5/8 > 3/8. Stesso Zähler: vince il Nenner più piccolo, perché i suoi pezzi sono più grandi: 3/4 > 3/5.",
            "Same Nenner: the bigger Zähler wins, 5/8 > 3/8. Same Zähler: the smaller Nenner wins because its pieces are bigger: 3/4 > 3/5."
          ),
          t(
            "Sonst bringst du beide auf einen gemeinsamen Nenner, den Hauptnenner. Für 3/4 und 5/6 ist das 12: 3/4 = 9/12 und 5/6 = 10/12. Jetzt entscheidet der Zähler: 10/12 > 9/12, also hat deine Schwester mehr Saft.",
            "Altrimenti porti entrambe a un Nenner comune, il Hauptnenner. Per 3/4 e 5/6 è 12: 3/4 = 9/12 e 5/6 = 10/12. Ora decide lo Zähler: 10/12 > 9/12, quindi tua sorella ha più succo.",
            "Otherwise bring both to a common denominator, the Hauptnenner. For 3/4 and 5/6 that is 12: 3/4 = 9/12 and 5/6 = 10/12. Now the Zähler decides: 10/12 > 9/12, so your sister has more juice."
          ),
          t(
            "Eine gemischte Zahl schreibt einen unechten Bruch als Ganze plus Rest: 7/3 = 6/3 + 1/3 = 2 1/3. Rückwärts: 2 1/3 = (2 · 3 + 1)/3 = 7/3. Gemischt liest man leichter, unecht rechnet man leichter.",
            "Un numero misto (gemischte Zahl) scrive una frazione impropria come interi più resto: 7/3 = 6/3 + 1/3 = 2 1/3. All'indietro: 2 1/3 = (2 · 3 + 1)/3 = 7/3. Il misto si legge meglio, l'improprio si calcola meglio.",
            "A mixed number (gemischte Zahl) writes an improper fraction as wholes plus remainder: 7/3 = 6/3 + 1/3 = 2 1/3. Backwards: 2 1/3 = (2 · 3 + 1)/3 = 7/3. Mixed is easier to read, improper is easier to calculate with."
          ),
        ],
        terms: [
          { de: "Hauptnenner", gloss: t("Gemeinsamer Nenner zweier Brüche, z. B. 12 für Viertel und Sechstel.", "Nenner comune di due frazioni, es. 12 per quarti e sesti.", "Common denominator of two fractions, e.g. 12 for quarters and sixths.") },
          { de: "gemischte Zahl", gloss: t("Ganze plus Bruch: 2 1/3 heißt 2 + 1/3.", "Interi più frazione: 2 1/3 vuol dire 2 + 1/3.", "Wholes plus fraction: 2 1/3 means 2 + 1/3.") },
          { de: "unechter Bruch", gloss: t("Zähler größer als Nenner, Wert über 1: 7/3.", "Zähler maggiore del Nenner, valore sopra 1: 7/3.", "Zähler bigger than Nenner, value above 1: 7/3.") },
        ],
        animation: [
          { caption: t("Gleicher Nenner: 5/8 ist mehr als 3/8 — mehr gleich große Stücke.", "Stesso Nenner: 5/8 è più di 3/8 — più pezzi della stessa grandezza.", "Same Nenner: 5/8 is more than 3/8 — more pieces of the same size."), visual: { kind: "fraction", num: 5, den: 8, shape: "bar", label: "5/8 > 3/8" } },
          { caption: t("3/4 und 5/6: verschiedene Nenner, noch nicht vergleichbar.", "3/4 e 5/6: Nenner diversi, non ancora confrontabili.", "3/4 and 5/6: different denominators, not yet comparable."), visual: { kind: "bars", items: [{ label: "3/4", value: 9, tone: "a" }, { label: "5/6", value: 10, tone: "b" }], unit: "/12" } },
          { caption: t("Auf Zwölftel erweitert: 3/4 = 9/12 und 5/6 = 10/12. Jetzt gewinnt der größere Zähler.", "Ampliate a dodicesimi: 3/4 = 9/12 e 5/6 = 10/12. Ora vince lo Zähler più grande.", "Expanded to twelfths: 3/4 = 9/12 and 5/6 = 10/12. Now the bigger Zähler wins."), visual: { kind: "term", expr: "9/12 < 10/12", highlight: "10/12" } },
          { caption: t("7/3 auf der Zahlengeraden: zwei Ganze und ein Drittel dazu.", "7/3 sulla retta numerica: due interi e un terzo in più.", "7/3 on the number line: two wholes and a third more."), visual: { kind: "line", min: 0, max: 3, step: 0.333, markers: [{ v: 2.333, label: "7/3 = 2 1/3", tone: "a" }] } },
          { caption: t("Gemischt geschrieben: 2 1/3. Dieselbe Zahl, leichter vorzustellen.", "Scritto come misto: 2 1/3. Lo stesso numero, più facile da immaginare.", "Written mixed: 2 1/3. The same number, easier to picture."), visual: { kind: "term", expr: "7/3 = 2 1/3", highlight: "2 1/3" } },
        ],
        example: {
          question: t("Was ist größer: 2/3 oder 3/5?", "Cosa è più grande: 2/3 o 3/5?", "Which is bigger: 2/3 or 3/5?"),
          steps: [
            t("Hauptnenner von 3 und 5 ist 15.", "Il Hauptnenner di 3 e 5 è 15.", "The Hauptnenner of 3 and 5 is 15."),
            t("2/3 = 10/15 und 3/5 = 9/15.", "2/3 = 10/15 e 3/5 = 9/15.", "2/3 = 10/15 and 3/5 = 9/15."),
            t("10/15 > 9/15, also ist 2/3 größer.", "10/15 > 9/15, quindi 2/3 è più grande.", "10/15 > 9/15, so 2/3 is bigger."),
          ],
        },
        mistake: t(
          "„5/6 ist größer als 3/4, weil 5 > 3 und 6 > 4.“ Größere Zahlen oben und unten sagen gar nichts — erst der Hauptnenner macht den Vergleich ehrlich. Und 2 1/3 ist nicht 2 · 1/3, sondern 2 + 1/3.",
          "«5/6 è più grande di 3/4 perché 5 > 3 e 6 > 4.» Numeri più grandi sopra e sotto non dicono niente — solo il Hauptnenner rende il confronto onesto. E 2 1/3 non è 2 · 1/3, ma 2 + 1/3.",
          "'5/6 is bigger than 3/4 because 5 > 3 and 6 > 4.' Bigger numbers on top and bottom say nothing — only the Hauptnenner makes the comparison honest. And 2 1/3 is not 2 · 1/3, but 2 + 1/3."
        ),
        remember: [
          t("Gleicher Nenner: Zähler entscheidet. Gleicher Zähler: kleinerer Nenner gewinnt.", "Stesso Nenner: decide lo Zähler. Stesso Zähler: vince il Nenner più piccolo.", "Same Nenner: Zähler decides. Same Zähler: smaller Nenner wins."),
          t("Sonst Hauptnenner suchen und beide erweitern.", "Altrimenti cerca il Hauptnenner e amplia entrambe.", "Otherwise find the Hauptnenner and expand both."),
          t("Gemischt = Ganze + Rest: 7/3 = 2 1/3.", "Misto = interi + resto: 7/3 = 2 1/3.", "Mixed = wholes + remainder: 7/3 = 2 1/3."),
        ],
        check: {
          question: t("Schreibe 11/4 als gemischte Zahl.", "Scrivi 11/4 come numero misto.", "Write 11/4 as a mixed number."),
          options: ["2 3/4", "3 1/4", "2 1/4", "1 7/4"],
          answer: 0,
          explain: t("11 : 4 = 2 Rest 3, also 2 3/4. Probe: 2 · 4 + 3 = 11.", "11 : 4 = 2 resto 3, quindi 2 3/4. Prova: 2 · 4 + 3 = 11.", "11 : 4 = 2 remainder 3, so 2 3/4. Check: 2 · 4 + 3 = 11."),
        },
      },
    ],
  },
  {
    code: "6.1.2",
    grade: 6,
    nameDe: "Dezimalzahlen",
    hours: 11,
    available: true,
    short: t(
      "Stellenwerttafel und Dezimalbrüche, Runden und Vergleichen, Bruch und Dezimalzahl ineinander verwandeln — auch periodische.",
      "Tabella dei valori posizionali e frazioni decimali, arrotondare e confrontare, trasformare frazioni e decimali — anche periodici.",
      "Place-value table and decimal fractions, rounding and comparing, converting between fractions and decimals — including recurring ones."
    ),
    labTitle: t("Dezimal-Labor", "Laboratorio dei decimali", "Decimal lab"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Baue Dezimalzahlen in der Stellenwerttafel und triff die Zielzahl auf die Tausendstel genau. Runde 2: Verwandle Brüche in Dezimalzahlen und umgekehrt, bevor die Laboruhr abläuft. Runde 3: Erkenne endliche und periodische Dezimalzahlen und setze den Periodenstrich richtig. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: costruisci numeri decimali nella tabella dei valori e colpisci il numero obiettivo al millesimo esatto. Round 2: trasforma frazioni in decimali e viceversa prima che scada il tempo del laboratorio. Round 3: riconosci decimali finiti e periodici e metti la linea del periodo al posto giusto. Tutti e 3 i round = 70 XP.",
      "Round 1: build decimals in the place-value table and hit the target number to the exact thousandth. Round 2: turn fractions into decimals and back before the lab clock runs out. Round 3: spot terminating and recurring decimals and place the recurring bar correctly. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["6.1.1"],
    lessons: [
      {
        id: "k6-dezimal-stellenwert",
        minutes: 13,
        title: t("Die Stellenwerttafel geht nach rechts weiter", "La tabella dei valori continua a destra", "The place-value table continues to the right"),
        hook: t(
          "3,407 € gibt es nicht — aber 3,407 m schon, und auf der Waage stehen sogar Gramm dahinter. Deine Mission: Verstehe, was jede Stelle hinter dem Komma wert ist.",
          "3,407 € non esistono — ma 3,407 m sì, e sulla bilancia ci sono persino i grammi dietro. La tua missione: capire quanto vale ogni posizione dopo la virgola.",
          "€3.407 does not exist — but 3.407 m does, and scales even show grams behind it. Your mission: understand what every place after the decimal point is worth."
        ),
        explain: [
          t(
            "Die Stellenwerttafel endet nicht bei den Einern. Rechts vom Komma geht es weiter: Zehntel, Hundertstel, Tausendstel. Jede Stelle ist ein Zehntel der Stelle links davon — wie links vom Komma, nur umgekehrt.",
            "La tabella dei valori (Stellenwerttafel) non finisce con le unità. A destra della virgola continua: decimi (Zehntel), centesimi (Hundertstel), millesimi (Tausendstel). Ogni posizione è un decimo di quella alla sua sinistra — come a sinistra della virgola, solo al contrario.",
            "The place-value table (Stellenwerttafel) does not end at the ones. Right of the decimal point it continues: tenths (Zehntel), hundredths (Hundertstel), thousandths (Tausendstel). Each place is a tenth of the place to its left — just like left of the point, only reversed."
          ),
          t(
            "3,407 heißt: 3 Einer, 4 Zehntel, 0 Hundertstel, 7 Tausendstel. Als Dezimalbruch: 3 + 4/10 + 0/100 + 7/1000. Die Null an der Hundertstelstelle darf nicht fehlen, sonst rutscht die 7 auf die falsche Stelle.",
            "3,407 vuol dire: 3 unità, 4 decimi, 0 centesimi, 7 millesimi. Come frazione decimale (Dezimalbruch): 3 + 4/10 + 0/100 + 7/1000. Lo zero nella posizione dei centesimi non può mancare, altrimenti il 7 scivola nella posizione sbagliata.",
            "3.407 means: 3 ones, 4 tenths, 0 hundredths, 7 thousandths. As a decimal fraction (Dezimalbruch): 3 + 4/10 + 0/100 + 7/1000. The zero in the hundredths place must not be missing, or the 7 slides into the wrong place."
          ),
          t(
            "Ein Dezimalbruch ist ein Bruch mit Nenner 10, 100 oder 1000: 47/100 = 0,47 und 5/1000 = 0,005. Die Anzahl der Nullen im Nenner sagt, wie viele Stellen hinter dem Komma stehen.",
            "Una frazione decimale è una frazione con Nenner 10, 100 o 1000: 47/100 = 0,47 e 5/1000 = 0,005. Il numero di zeri nel Nenner dice quante cifre ci sono dopo la virgola.",
            "A decimal fraction is a fraction with Nenner 10, 100 or 1000: 47/100 = 0.47 and 5/1000 = 0.005. The number of zeros in the Nenner tells you how many digits stand after the decimal point."
          ),
        ],
        terms: [
          { de: "Stellenwerttafel", gloss: t("Tabelle mit Einer, Zehntel, Hundertstel …", "Tabella con unità, decimi, centesimi…", "Table with ones, tenths, hundredths …") },
          { de: "Dezimalbruch", gloss: t("Bruch mit Nenner 10, 100, 1000 …", "Frazione con Nenner 10, 100, 1000…", "Fraction with Nenner 10, 100, 1000 …") },
          { de: "Zehntel / Hundertstel / Tausendstel", gloss: t("Die ersten drei Stellen hinter dem Komma.", "Le prime tre posizioni dopo la virgola.", "The first three places after the decimal point.") },
        ],
        animation: [
          { caption: t("Die Stellenwerttafel: links vom Komma Einer, rechts Zehntel, Hundertstel, Tausendstel.", "La Stellenwerttafel: a sinistra della virgola le unità, a destra decimi, centesimi, millesimi.", "The Stellenwerttafel: ones left of the point, tenths, hundredths, thousandths to the right."), visual: { kind: "table", rows: [["Einer", "Zehntel", "Hundertstel", "Tausendstel"], ["3", "4", "0", "7"]] } },
          { caption: t("3,407 zerlegt: 3 + 4/10 + 0/100 + 7/1000.", "3,407 scomposto: 3 + 4/10 + 0/100 + 7/1000.", "3.407 split up: 3 + 4/10 + 0/100 + 7/1000."), visual: { kind: "term", expr: "3,407 = 3 + 4/10 + 7/1000", highlight: "7/1000" } },
          { caption: t("47/100 als Balken: 47 von 100 Teilen, also 0,47.", "47/100 come barra: 47 parti su 100, quindi 0,47.", "47/100 as a bar: 47 of 100 parts, so 0.47."), visual: { kind: "fraction", num: 47, den: 100, shape: "bar", label: "47/100 = 0,47" } },
          { caption: t("Auf der Zahlengeraden liegt 0,47 kurz vor der Mitte 0,5.", "Sulla retta numerica 0,47 sta poco prima del mezzo 0,5.", "On the number line 0.47 lies just before the middle 0.5."), visual: { kind: "line", min: 0, max: 1, step: 0.1, markers: [{ v: 0.47, label: "0,47", tone: "a" }, { v: 0.5, label: "0,5", tone: "b" }] } },
          { caption: t("5/1000 = 0,005: drei Stellen hinter dem Komma, zwei davon Nullen.", "5/1000 = 0,005: tre cifre dopo la virgola, due sono zeri.", "5/1000 = 0.005: three digits after the point, two of them zeros."), visual: { kind: "table", rows: [["Einer", "Zehntel", "Hundertstel", "Tausendstel"], ["0", "0", "0", "5"]], highlightRow: 1 } },
        ],
        example: {
          question: t("Schreibe 2 + 3/10 + 5/100 als Dezimalzahl.", "Scrivi 2 + 3/10 + 5/100 come numero decimale.", "Write 2 + 3/10 + 5/100 as a decimal."),
          steps: [
            t("2 Einer vor das Komma.", "2 unità prima della virgola.", "2 ones before the decimal point."),
            t("3 Zehntel an die erste Stelle hinter dem Komma, 5 Hundertstel an die zweite.", "3 decimi nella prima posizione dopo la virgola, 5 centesimi nella seconda.", "3 tenths in the first place after the point, 5 hundredths in the second."),
            t("Ergebnis: 2,35.", "Risultato: 2,35.", "Result: 2.35."),
          ],
        },
        mistake: t(
          "„0,5 ist kleiner als 0,47, weil 5 kleiner ist als 47.“ Falsch: 0,5 = 0,50, und 50 Hundertstel sind mehr als 47. Vergleiche Stelle für Stelle, nicht die Ziffernketten.",
          "«0,5 è minore di 0,47 perché 5 è minore di 47.» Falso: 0,5 = 0,50, e 50 centesimi sono più di 47. Confronta posizione per posizione, non le stringhe di cifre.",
          "'0.5 is smaller than 0.47 because 5 is smaller than 47.' Wrong: 0.5 = 0.50, and 50 hundredths are more than 47. Compare place by place, not the digit strings."
        ),
        remember: [
          t("Rechts vom Komma: Zehntel, Hundertstel, Tausendstel.", "A destra della virgola: decimi, centesimi, millesimi.", "Right of the point: tenths, hundredths, thousandths."),
          t("Jede Stelle ist ein Zehntel der Stelle links davon.", "Ogni posizione è un decimo di quella alla sua sinistra.", "Each place is a tenth of the place to its left."),
          t("Nullen im Nenner = Stellen hinter dem Komma.", "Zeri nel Nenner = cifre dopo la virgola.", "Zeros in the Nenner = digits after the decimal point."),
        ],
        check: {
          question: t("Welche Ziffer steht bei 5,268 an der Hundertstelstelle?", "Quale cifra sta in 5,268 nella posizione dei centesimi (Hundertstel)?", "Which digit is in the hundredths place (Hundertstel) in 5.268?"),
          options: ["2", "6", "8", "5"],
          answer: 1,
          explain: t("5 Einer, 2 Zehntel, 6 Hundertstel, 8 Tausendstel. Also die 6.", "5 unità, 2 decimi, 6 centesimi, 8 millesimi. Quindi il 6.", "5 ones, 2 tenths, 6 hundredths, 8 thousandths. So the 6."),
        },
      },
      {
        id: "k6-dezimal-runden-vergleichen",
        minutes: 13,
        title: t("Dezimalzahlen runden und vergleichen", "Arrotondare e confrontare i decimali", "Rounding and comparing decimals"),
        hook: t(
          "Beim Sprint gewinnt 9,58 s gegen 9,6 s — aber nur, wer die Stellen richtig liest. Deine Mission: Vergleiche und runde Dezimalzahlen, ohne auf die Länge der Zahl hereinzufallen.",
          "Nello sprint 9,58 s batte 9,6 s — ma solo chi legge bene le posizioni. La tua missione: confrontare e arrotondare i decimali senza cadere nella trappola della lunghezza del numero.",
          "In a sprint 9.58 s beats 9.6 s — but only if you read the places correctly. Your mission: compare and round decimals without falling for the length of the number."
        ),
        explain: [
          t(
            "Vergleichen geht Stelle für Stelle von links: Erst die Einer, dann die Zehntel, dann die Hundertstel. 0,7 und 0,69: Zehntel 7 gegen 6 — schon entschieden, 0,7 ist größer, obwohl 0,69 „länger“ aussieht.",
            "Il confronto va posizione per posizione da sinistra: prima le unità, poi i decimi, poi i centesimi. 0,7 e 0,69: decimi 7 contro 6 — già deciso, 0,7 è più grande, anche se 0,69 sembra «più lungo».",
            "Comparing works place by place from the left: ones first, then tenths, then hundredths. 0.7 and 0.69: tenths 7 against 6 — already decided, 0.7 is bigger, even though 0.69 looks 'longer'."
          ),
          t(
            "Endnullen ändern nichts: 0,7 = 0,70 = 0,700. Mit angehängten Nullen machst du beide Zahlen gleich lang und kannst sie wie ganze Zahlen vergleichen: 0,70 > 0,69, weil 70 > 69.",
            "Gli zeri finali non cambiano niente: 0,7 = 0,70 = 0,700. Aggiungendo zeri rendi entrambi i numeri lunghi uguali e puoi confrontarli come interi: 0,70 > 0,69, perché 70 > 69.",
            "Trailing zeros change nothing: 0.7 = 0.70 = 0.700. By adding zeros you make both numbers the same length and can compare them like whole numbers: 0.70 > 0.69 because 70 > 69."
          ),
          t(
            "Runden wie bei ganzen Zahlen: Die Ziffer rechts von der Rundungsstelle entscheidet. 2,348 auf Hundertstel: Die Tausendstelziffer 8 ist 5 oder größer, also wird aus der 4 eine 5: 2,348 ≈ 2,35. Bei 0 bis 4 bleibt die Ziffer stehen.",
            "Arrotondare come con gli interi: decide la cifra a destra della posizione di arrotondamento. 2,348 ai centesimi: la cifra dei millesimi 8 è 5 o più, quindi il 4 diventa 5: 2,348 ≈ 2,35. Da 0 a 4 la cifra resta.",
            "Rounding works like with whole numbers: the digit right of the rounding place decides. 2.348 to hundredths: the thousandths digit 8 is 5 or more, so the 4 becomes a 5: 2.348 ≈ 2.35. With 0 to 4 the digit stays."
          ),
        ],
        terms: [
          { de: "runden", gloss: t("Auf eine Stelle verkürzen: ab 5 hoch, sonst stehen lassen.", "Accorciare a una posizione: da 5 in su si sale, altrimenti resta.", "Shorten to one place: 5 or more goes up, otherwise it stays.") },
          { de: "Endnullen", gloss: t("Nullen am Ende hinter dem Komma: 0,70 = 0,7.", "Zeri alla fine dopo la virgola: 0,70 = 0,7.", "Zeros at the end after the point: 0.70 = 0.7.") },
          { de: "Rundungsstelle", gloss: t("Die Stelle, auf die gerundet wird.", "La posizione a cui si arrotonda.", "The place you round to.") },
        ],
        animation: [
          { caption: t("0,69 und 0,7 auf der Zahlengeraden: 0,7 liegt weiter rechts.", "0,69 e 0,7 sulla retta numerica: 0,7 sta più a destra.", "0.69 and 0.7 on the number line: 0.7 lies further right."), visual: { kind: "line", min: 0.6, max: 0.8, step: 0.05, markers: [{ v: 0.69, label: "0,69" }, { v: 0.7, label: "0,7", tone: "b" }] } },
          { caption: t("Mit Endnull: 0,70 gegen 0,69 — jetzt sieht man es: 70 Hundertstel schlagen 69.", "Con lo zero finale: 0,70 contro 0,69 — ora si vede: 70 centesimi battono 69.", "With a trailing zero: 0.70 against 0.69 — now you see it: 70 hundredths beat 69."), visual: { kind: "table", rows: [["Zahl", "Zehntel", "Hundertstel"], ["0,70", "7", "0"], ["0,69", "6", "9"]] } },
          { caption: t("2,348 auf Hundertstel runden: Die 8 dahinter sagt „hoch“.", "Arrotonda 2,348 ai centesimi: l'8 dietro dice «su».", "Round 2.348 to hundredths: the 8 behind it says 'up'."), visual: { kind: "term", expr: "2,348 ≈ 2,35", highlight: "8" } },
          { caption: t("2,341 dagegen: Die 1 dahinter sagt „stehen lassen“, also ≈ 2,34.", "2,341 invece: l'1 dietro dice «resta», quindi ≈ 2,34.", "2.341, on the other hand: the 1 behind says 'stay', so ≈ 2.34."), visual: { kind: "term", expr: "2,341 ≈ 2,34", highlight: "1" } },
          { caption: t("Sprint-Zeiten geordnet: 9,58 s vor 9,6 s vor 9,61 s.", "Tempi dello sprint in ordine: 9,58 s prima di 9,6 s prima di 9,61 s.", "Sprint times in order: 9.58 s before 9.6 s before 9.61 s."), visual: { kind: "bars", items: [{ label: "9,58", value: 58, tone: "a" }, { label: "9,60", value: 60, tone: "b" }, { label: "9,61", value: 61, tone: "c" }] } },
        ],
        example: {
          question: t("Ordne der Größe nach: 1,25; 1,3; 1,09.", "Ordina dal più piccolo al più grande: 1,25; 1,3; 1,09.", "Put in order of size: 1.25; 1.3; 1.09."),
          steps: [
            t("Endnullen anhängen: 1,25; 1,30; 1,09.", "Aggiungi zeri finali: 1,25; 1,30; 1,09.", "Add trailing zeros: 1.25; 1.30; 1.09."),
            t("Hundertstel vergleichen: 09 < 25 < 30.", "Confronta i centesimi: 09 < 25 < 30.", "Compare hundredths: 09 < 25 < 30."),
            t("Also 1,09 < 1,25 < 1,3.", "Quindi 1,09 < 1,25 < 1,3.", "So 1.09 < 1.25 < 1.3."),
          ],
        },
        mistake: t(
          "„0,69 ist größer als 0,7, weil 69 größer ist als 7.“ Die Länge täuscht: Entscheidend ist die erste Stelle, an der sich die Zahlen unterscheiden — hier die Zehntel, 6 gegen 7.",
          "«0,69 è più grande di 0,7 perché 69 è più grande di 7.» La lunghezza inganna: decide la prima posizione in cui i numeri differiscono — qui i decimi, 6 contro 7.",
          "'0.69 is bigger than 0.7 because 69 is bigger than 7.' Length deceives: what matters is the first place where the numbers differ — here the tenths, 6 against 7."
        ),
        remember: [
          t("Vergleichen: Stelle für Stelle von links.", "Confrontare: posizione per posizione da sinistra.", "Comparing: place by place from the left."),
          t("Endnullen anhängen macht Zahlen gleich lang: 0,7 = 0,70.", "Gli zeri finali rendono i numeri lunghi uguali: 0,7 = 0,70.", "Trailing zeros make numbers the same length: 0.7 = 0.70."),
          t("Runden: Die Ziffer dahinter entscheidet, ab 5 hoch.", "Arrotondare: decide la cifra dietro, da 5 in su si sale.", "Rounding: the digit behind decides, 5 or more goes up."),
        ],
        check: {
          question: t("Runde 4,652 auf Zehntel.", "Arrotonda 4,652 ai decimi.", "Round 4.652 to tenths."),
          options: ["4,6", "4,7", "4,65", "5,0"],
          answer: 1,
          explain: t("Die Hundertstelziffer ist 5, also hoch: 4,652 ≈ 4,7. Die 4,65 wäre auf Hundertstel gerundet.", "La cifra dei centesimi è 5, quindi si sale: 4,652 ≈ 4,7. Il 4,65 sarebbe arrotondato ai centesimi.", "The hundredths digit is 5, so go up: 4.652 ≈ 4.7. The 4.65 would be rounded to hundredths."),
        },
      },
      {
        id: "k6-bruch-dezimal",
        minutes: 14,
        title: t("Bruch oder Dezimalzahl? Beides!", "Frazione o decimale? Entrambi!", "Fraction or decimal? Both!"),
        hook: t(
          "Auf dem Preisschild steht 0,6 €, im Rezept 3/5 Liter. Dieselbe Zahl, zwei Sprachen. Deine Mission: Übersetze in beide Richtungen, ohne Taschenrechner.",
          "Sul cartellino del prezzo c'è 0,6 €, nella ricetta 3/5 di litro. Lo stesso numero, due lingue. La tua missione: tradurre in entrambe le direzioni, senza calcolatrice.",
          "The price tag says €0.6, the recipe says 3/5 of a litre. The same number, two languages. Your mission: translate in both directions, without a calculator."
        ),
        explain: [
          t(
            "Vom Bruch zur Dezimalzahl, Weg 1: Erweitere auf den Nenner 10, 100 oder 1000. 3/5 mit 2 erweitert ist 6/10 = 0,6. 7/20 mit 5 erweitert ist 35/100 = 0,35. Das geht, wenn der Nenner nur aus den Faktoren 2 und 5 besteht.",
            "Dalla frazione al decimale, strada 1: amplia al Nenner 10, 100 o 1000. 3/5 ampliato con 2 è 6/10 = 0,6. 7/20 ampliato con 5 è 35/100 = 0,35. Funziona quando il Nenner è fatto solo dei fattori 2 e 5.",
            "From fraction to decimal, way 1: expand to the Nenner 10, 100 or 1000. 3/5 expanded by 2 is 6/10 = 0.6. 7/20 expanded by 5 is 35/100 = 0.35. This works when the Nenner is made only of the factors 2 and 5."
          ),
          t(
            "Weg 2 geht immer: Der Bruch ist ein Quotient, also dividiere. 5/8 = 5 : 8 = 0,625. Schriftlich dividieren, bis der Rest 0 ist — oder bis du merkst, dass es nie aufhört. Davon handelt die nächste Lektion.",
            "La strada 2 funziona sempre: la frazione è un quoziente, quindi dividi. 5/8 = 5 : 8 = 0,625. Dividi in colonna finché il resto è 0 — o finché ti accorgi che non finisce mai. Di questo parla la prossima lezione.",
            "Way 2 always works: the fraction is a quotient, so divide. 5/8 = 5 : 8 = 0.625. Divide in columns until the remainder is 0 — or until you notice it never ends. The next lesson is about that."
          ),
          t(
            "Rückwärts ist es noch leichter: 0,35 sind 35 Hundertstel, also 35/100, gekürzt 7/20. Und 1,25 = 125/100 = 5/4. Erst als Dezimalbruch schreiben, dann kürzen.",
            "All'indietro è ancora più facile: 0,35 sono 35 centesimi, quindi 35/100, semplificato 7/20. E 1,25 = 125/100 = 5/4. Prima scrivi come frazione decimale, poi semplifica.",
            "Backwards is even easier: 0.35 is 35 hundredths, so 35/100, cancelled 7/20. And 1.25 = 125/100 = 5/4. First write it as a decimal fraction, then cancel."
          ),
        ],
        terms: [
          { de: "Dezimalzahl", gloss: t("Zahl mit Komma: 0,6 oder 2,35.", "Numero con la virgola: 0,6 o 2,35.", "Number with a decimal point: 0.6 or 2.35.") },
          { de: "umwandeln", gloss: t("Dieselbe Zahl anders schreiben: 3/5 = 0,6.", "Scrivere lo stesso numero in altro modo: 3/5 = 0,6.", "Write the same number differently: 3/5 = 0.6.") },
          { de: "endliche Dezimalzahl", gloss: t("Hört hinter dem Komma auf: 0,625.", "Finisce dopo la virgola: 0,625.", "Ends after the decimal point: 0.625.") },
        ],
        animation: [
          { caption: t("3/5 als Balken: 3 von 5 Teilen.", "3/5 come barra: 3 parti su 5.", "3/5 as a bar: 3 of 5 parts."), visual: { kind: "fraction", num: 3, den: 5, shape: "bar", label: "3/5" } },
          { caption: t("Mit 2 erweitert: 6/10. Zehntel liest man direkt als 0,6.", "Ampliato con 2: 6/10. I decimi si leggono direttamente come 0,6.", "Expanded by 2: 6/10. Tenths read directly as 0.6."), visual: { kind: "fraction", num: 6, den: 10, shape: "bar", label: "6/10 = 0,6" } },
          { caption: t("7/20 mit 5 erweitert gibt 35/100 = 0,35.", "7/20 ampliato con 5 dà 35/100 = 0,35.", "7/20 expanded by 5 gives 35/100 = 0.35."), visual: { kind: "term", expr: "7/20 = 35/100 = 0,35", highlight: "0,35" } },
          { caption: t("5/8 geht nicht auf Zehner-Nenner — also dividieren: 5 : 8 = 0,625.", "5/8 non va a Nenner dieci — quindi dividi: 5 : 8 = 0,625.", "5/8 does not expand to a tens denominator — so divide: 5 : 8 = 0.625."), visual: { kind: "term", expr: "5 : 8 = 0,625", highlight: "0,625" } },
          { caption: t("Rückwärts: 0,35 = 35/100, mit 5 gekürzt 7/20.", "All'indietro: 0,35 = 35/100, semplificato con 5 è 7/20.", "Backwards: 0.35 = 35/100, cancelled by 5 is 7/20."), visual: { kind: "term", expr: "0,35 = 35/100 = 7/20", highlight: "7/20" } },
        ],
        example: {
          question: t("Schreibe 9/25 als Dezimalzahl.", "Scrivi 9/25 come numero decimale.", "Write 9/25 as a decimal."),
          steps: [
            t("25 · 4 = 100, also mit 4 erweitern.", "25 · 4 = 100, quindi amplia con 4.", "25 · 4 = 100, so expand by 4."),
            t("9/25 = 36/100.", "9/25 = 36/100.", "9/25 = 36/100."),
            t("36 Hundertstel sind 0,36.", "36 centesimi sono 0,36.", "36 hundredths is 0.36."),
          ],
        },
        mistake: t(
          "„1/4 = 0,14, weil 1 und 4 hinter dem Komma stehen.“ Die Ziffern des Bruchs sind keine Dezimalstellen! 1/4 = 25/100 = 0,25. Erst erweitern oder dividieren, dann ablesen.",
          "«1/4 = 0,14 perché 1 e 4 stanno dopo la virgola.» Le cifre della frazione non sono cifre decimali! 1/4 = 25/100 = 0,25. Prima amplia o dividi, poi leggi.",
          "'1/4 = 0.14 because 1 and 4 stand after the point.' The digits of the fraction are not decimal digits! 1/4 = 25/100 = 0.25. Expand or divide first, then read off."
        ),
        remember: [
          t("Bruch → Dezimalzahl: auf 10/100/1000 erweitern oder dividieren.", "Frazione → decimale: amplia a 10/100/1000 o dividi.", "Fraction → decimal: expand to 10/100/1000 or divide."),
          t("Dezimalzahl → Bruch: als Dezimalbruch schreiben, dann kürzen.", "Decimale → frazione: scrivi come frazione decimale, poi semplifica.", "Decimal → fraction: write as decimal fraction, then cancel."),
          t("Merke: 1/2 = 0,5; 1/4 = 0,25; 3/4 = 0,75; 1/5 = 0,2.", "Ricorda: 1/2 = 0,5; 1/4 = 0,25; 3/4 = 0,75; 1/5 = 0,2.", "Remember: 1/2 = 0.5; 1/4 = 0.25; 3/4 = 0.75; 1/5 = 0.2."),
        ],
        check: {
          question: t("Was ist 3/8 als Dezimalzahl?", "Quanto fa 3/8 come numero decimale?", "What is 3/8 as a decimal?"),
          options: ["0,38", "0,375", "0,83", "0,3"],
          answer: 1,
          explain: t("3 : 8 = 0,375. Die 0,38 wäre gerundet, nicht exakt.", "3 : 8 = 0,375. Lo 0,38 sarebbe arrotondato, non esatto.", "3 : 8 = 0.375. The 0.38 would be rounded, not exact."),
        },
      },
      {
        id: "k6-periodisch",
        minutes: 14,
        title: t("Periodische Dezimalzahlen: Wenn es nie aufhört", "Decimali periodici: quando non finisce mai", "Recurring decimals: when it never ends"),
        hook: t(
          "1 : 3 auf dem Taschenrechner: 0,3333333… Die 3 hört nie auf, egal wie lange du wartest. Deine Mission: Schreibe solche Zahlen exakt — mit einem kleinen Strich statt unendlich vieler Ziffern.",
          "1 : 3 sulla calcolatrice: 0,3333333… Il 3 non finisce mai, per quanto aspetti. La tua missione: scrivere questi numeri in modo esatto — con una piccola linea invece di infinite cifre.",
          "1 : 3 on the calculator: 0.3333333… The 3 never ends, however long you wait. Your mission: write such numbers exactly — with a small bar instead of infinitely many digits."
        ),
        explain: [
          t(
            "Beim Dividieren 1 : 3 bleibt immer Rest 1 übrig, also wiederholt sich dieselbe Rechnung endlos: 1/3 = 0,333… Man schreibt 0,3 mit einem Strich über der 3, dem Periodenstrich. Die sich wiederholende Zifferngruppe heißt Periode.",
            "Dividendo 1 : 3 resta sempre resto 1, quindi lo stesso calcolo si ripete all'infinito: 1/3 = 0,333… Si scrive 0,3 con una linea sopra il 3, la linea del periodo (Periodenstrich). Il gruppo di cifre che si ripete si chiama periodo (Periode).",
            "Dividing 1 : 3 always leaves remainder 1, so the same calculation repeats endlessly: 1/3 = 0.333… You write 0.3 with a bar over the 3, the Periodenstrich. The repeating group of digits is called the Periode (recurring part)."
          ),
          t(
            "Die Periode kann länger sein und später anfangen: 1/6 = 0,1666… — erst eine 1, dann endlos 6. Und 1/7 = 0,142857142857… mit der Periode 142857. Entscheidend ist, ab wo sich die Ziffern wiederholen.",
            "Il periodo può essere più lungo e iniziare più tardi: 1/6 = 0,1666… — prima un 1, poi 6 all'infinito. E 1/7 = 0,142857142857… con periodo 142857. Conta da dove le cifre si ripetono.",
            "The recurring part can be longer and start later: 1/6 = 0.1666… — first a 1, then 6 forever. And 1/7 = 0.142857142857… with recurring part 142857. What matters is where the digits start repeating."
          ),
          t(
            "Ob ein Bruch endlich oder periodisch wird, verrät der gekürzte Nenner: Besteht er nur aus den Faktoren 2 und 5, wird die Dezimalzahl endlich (1/8 = 0,125). Steckt ein anderer Faktor darin wie die 3 in 1/6, wird sie periodisch.",
            "Se una frazione diventa finita o periodica lo rivela il Nenner semplificato: se è fatto solo dei fattori 2 e 5, il decimale è finito (1/8 = 0,125). Se dentro c'è un altro fattore come il 3 in 1/6, diventa periodico.",
            "Whether a fraction becomes terminating or recurring is revealed by the cancelled Nenner: if it consists only of the factors 2 and 5, the decimal terminates (1/8 = 0.125). If another factor is inside, like the 3 in 1/6, it recurs."
          ),
        ],
        terms: [
          { de: "Periode", gloss: t("Die Zifferngruppe, die sich endlos wiederholt.", "Il gruppo di cifre che si ripete all'infinito.", "The group of digits that repeats endlessly.") },
          { de: "Periodenstrich", gloss: t("Strich über der Periode: 0,3̄ heißt 0,333…", "Linea sopra il periodo: 0,3̄ vuol dire 0,333…", "Bar over the recurring part: 0.3̄ means 0.333…") },
          { de: "periodische Dezimalzahl", gloss: t("Dezimalzahl, die nie aufhört: 0,1666…", "Decimale che non finisce mai: 0,1666…", "Decimal that never ends: 0.1666…") },
        ],
        animation: [
          { caption: t("1 : 3 schriftlich: Rest 1, wieder Rest 1, immer Rest 1.", "1 : 3 in colonna: resto 1, di nuovo resto 1, sempre resto 1.", "1 : 3 in columns: remainder 1, remainder 1 again, always remainder 1."), visual: { kind: "term", expr: "1 : 3 = 0,333…", highlight: "333" } },
          { caption: t("Mit Periodenstrich exakt geschrieben: 0,3̄. Kein Runden, kein Weglassen.", "Scritto esatto con la linea del periodo: 0,3̄. Niente arrotondamenti, niente omissioni.", "Written exactly with the recurring bar: 0.3̄. No rounding, no leaving out."), visual: { kind: "term", expr: "1/3 = 0,3̄", highlight: "0,3̄" } },
          { caption: t("1/6 = 0,1666…: Die Periode 6 fängt erst an der zweiten Stelle an.", "1/6 = 0,1666…: il periodo 6 inizia solo alla seconda cifra.", "1/6 = 0.1666…: the recurring 6 only starts at the second digit."), visual: { kind: "term", expr: "1/6 = 0,16̄", highlight: "6̄" } },
          { caption: t("Endlich oder periodisch? 1/8 = 0,125 hört auf, 1/3 hört nie auf.", "Finito o periodico? 1/8 = 0,125 finisce, 1/3 non finisce mai.", "Terminating or recurring? 1/8 = 0.125 ends, 1/3 never ends."), visual: { kind: "table", rows: [["Bruch", "Dezimalzahl", "Art"], ["1/8", "0,125", "endlich"], ["1/3", "0,3̄", "periodisch"]], highlightRow: 2 } },
          { caption: t("Auf der Zahlengeraden liegt 0,3̄ zwischen 0,3 und 0,4 — exakt an seinem Punkt.", "Sulla retta numerica 0,3̄ sta tra 0,3 e 0,4 — esattamente al suo punto.", "On the number line 0.3̄ lies between 0.3 and 0.4 — exactly at its point."), visual: { kind: "line", min: 0, max: 1, step: 0.1, markers: [{ v: 0.333, label: "0,3̄", tone: "a" }] } },
        ],
        example: {
          question: t("Schreibe 2/9 als periodische Dezimalzahl.", "Scrivi 2/9 come decimale periodico.", "Write 2/9 as a recurring decimal."),
          steps: [
            t("Dividieren: 2 : 9 = 0,222… — der Rest 2 wiederholt sich.", "Dividi: 2 : 9 = 0,222… — il resto 2 si ripete.", "Divide: 2 : 9 = 0.222… — the remainder 2 repeats."),
            t("Also 2/9 = 0,2̄ mit Periode 2.", "Quindi 2/9 = 0,2̄ con periodo 2.", "So 2/9 = 0.2̄ with recurring part 2."),
            t("Probe: 0,2̄ ist etwas mehr als 0,22 und etwas weniger als 0,23 — das passt zu 2/9.", "Prova: 0,2̄ è un po' più di 0,22 e un po' meno di 0,23 — torna con 2/9.", "Check: 0.2̄ is a bit more than 0.22 and a bit less than 0.23 — that fits 2/9."),
          ],
        },
        mistake: t(
          "„1/3 = 0,33, fertig.“ Nein: 0,33 ist nur gerundet und ein bisschen zu klein. Exakt ist nur 0,3̄ — der Strich ist kein Schmuck, er sagt „endlos weiter“.",
          "«1/3 = 0,33, fatto.» No: 0,33 è solo arrotondato ed è un po' troppo piccolo. Esatto è solo 0,3̄ — la linea non è decorazione, dice «continua all'infinito».",
          "'1/3 = 0.33, done.' No: 0.33 is only rounded and a bit too small. Only 0.3̄ is exact — the bar is not decoration, it says 'goes on forever'."
        ),
        remember: [
          t("Periode = die Ziffern, die sich endlos wiederholen.", "Periodo = le cifre che si ripetono all'infinito.", "Recurring part = the digits that repeat endlessly."),
          t("0,3̄ ist exakt, 0,33 ist nur gerundet.", "0,3̄ è esatto, 0,33 è solo arrotondato.", "0.3̄ is exact, 0.33 is only rounded."),
          t("Nenner nur aus 2 und 5: endlich. Sonst: periodisch.", "Nenner solo con 2 e 5: finito. Altrimenti: periodico.", "Nenner only from 2 and 5: terminating. Otherwise: recurring."),
        ],
        check: {
          question: t("Was ist 5/6 als Dezimalzahl?", "Quanto fa 5/6 come numero decimale?", "What is 5/6 as a decimal?"),
          options: ["0,56", "0,83̄", "0,8̄3", "0,85"],
          answer: 1,
          explain: t("5 : 6 = 0,8333…, also 0,83̄. Die Periode ist nur die 3, die 8 steht davor.", "5 : 6 = 0,8333…, quindi 0,83̄. Il periodo è solo il 3, l'8 sta prima.", "5 : 6 = 0.8333…, so 0.83̄. The recurring part is only the 3; the 8 stands before it."),
        },
      },
    ],
  },
  {
    code: "6.1.3",
    grade: 6,
    nameDe: "Addition und Subtraktion rationaler Zahlen",
    hours: 15,
    available: true,
    short: t(
      "Gleichnamige und ungleichnamige Brüche addieren und subtrahieren, gemischte Zahlen und negative rationale Zahlen.",
      "Somma e sottrazione di frazioni con lo stesso e con diverso Nenner, numeri misti e numeri razionali negativi.",
      "Adding and subtracting fractions with the same and different denominators, mixed numbers and negative rational numbers."
    ),
    labTitle: t("Bruch-Rechenmaschine", "Macchina calcolatrice di frazioni", "Fraction calculating machine"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Füttere die Rechenmaschine mit gleichnamigen Brüchen und halte die Maschine mit exakten Ergebnissen am Laufen. Runde 2: Ungleichnamige Brüche — finde den Hauptnenner, bevor die Maschine heiß läuft. Runde 3: Gemischte und negative Zahlen im Schulden-Modus. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: alimenta la macchina con frazioni con lo stesso Nenner e tienila in funzione con risultati esatti. Round 2: frazioni con Nenner diversi — trova il Hauptnenner prima che la macchina si surriscaldi. Round 3: numeri misti e negativi in modalità debiti. Tutti e 3 i round = 70 XP.",
      "Round 1: feed the machine fractions with the same denominator and keep it running with exact results. Round 2: fractions with different denominators — find the Hauptnenner before the machine overheats. Round 3: mixed and negative numbers in debt mode. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["6.1.2"],
    lessons: [
      {
        id: "k6-add-gleichnamig",
        minutes: 12,
        title: t("Gleichnamige Brüche: Nur die Zähler zählen", "Frazioni con lo stesso Nenner: contano solo gli Zähler", "Same denominator: only the numerators count"),
        hook: t(
          "Du isst 2/7 Pizza, dann noch 3/7. Wie viel war das? Die Stücke sind gleich groß, also ist es leicht: 5 Stücke, 5/7. Deine Mission: Addiere und subtrahiere Brüche, ohne den Nenner anzufassen.",
          "Mangi 2/7 di pizza, poi ancora 3/7. Quanto era? I pezzi sono uguali, quindi è facile: 5 pezzi, 5/7. La tua missione: sommare e sottrarre frazioni senza toccare il Nenner.",
          "You eat 2/7 of a pizza, then another 3/7. How much was that? The pieces are the same size, so it is easy: 5 pieces, 5/7. Your mission: add and subtract fractions without touching the denominator."
        ),
        explain: [
          t(
            "Gleichnamig heißt: gleicher Nenner, also gleich große Stücke. Dann addierst du nur die Zähler und behältst den Nenner: 2/7 + 3/7 = 5/7. Der Nenner nennt die Stückgröße — die ändert sich beim Zusammenlegen nicht.",
            "Gleichnamig vuol dire: stesso Nenner, quindi pezzi della stessa grandezza. Allora sommi solo gli Zähler e mantieni il Nenner: 2/7 + 3/7 = 5/7. Il Nenner nomina la grandezza dei pezzi — mettendoli insieme non cambia.",
            "Gleichnamig means: same denominator, so pieces of the same size. Then you add only the numerators and keep the denominator: 2/7 + 3/7 = 5/7. The denominator names the piece size — putting pieces together does not change it."
          ),
          t(
            "Subtrahieren geht genauso: 7/9 − 2/9 = 5/9. Und wenn das Ergebnis über ein Ganzes geht, kürzt du oder schreibst gemischt: 5/6 + 3/6 = 8/6 = 4/3 = 1 1/3.",
            "Sottrarre funziona allo stesso modo: 7/9 − 2/9 = 5/9. E se il risultato supera un intero, semplifichi o scrivi come misto: 5/6 + 3/6 = 8/6 = 4/3 = 1 1/3.",
            "Subtracting works the same way: 7/9 − 2/9 = 5/9. And if the result goes past one whole, cancel or write it mixed: 5/6 + 3/6 = 8/6 = 4/3 = 1 1/3."
          ),
          t(
            "Am Ende immer prüfen: Lässt sich das Ergebnis kürzen? 4/8 + 2/8 = 6/8 = 3/4. Ein vollständig gekürztes Ergebnis ist die fertige Antwort.",
            "Alla fine controlla sempre: il risultato si può semplificare? 4/8 + 2/8 = 6/8 = 3/4. Un risultato semplificato del tutto è la risposta finita.",
            "At the end always check: can the result be cancelled? 4/8 + 2/8 = 6/8 = 3/4. A fully cancelled result is the finished answer."
          ),
        ],
        terms: [
          { de: "gleichnamig", gloss: t("Gleicher Nenner, gleich große Stücke.", "Stesso Nenner, pezzi della stessa grandezza.", "Same denominator, pieces of the same size.") },
          { de: "Summe / Differenz", gloss: t("Ergebnis von Addition / Subtraktion.", "Risultato di somma / sottrazione.", "Result of addition / subtraction.") },
          { de: "kürzen (Ergebnis)", gloss: t("Am Ende Zähler und Nenner durch dieselbe Zahl teilen.", "Alla fine dividere Zähler e Nenner per lo stesso numero.", "At the end, divide numerator and denominator by the same number.") },
        ],
        animation: [
          { caption: t("2/7 Pizza: zwei Siebtel-Stücke.", "2/7 di pizza: due pezzi da un settimo.", "2/7 of a pizza: two seventh-pieces."), visual: { kind: "fraction", num: 2, den: 7, shape: "bar", label: "2/7" } },
          { caption: t("3/7 kommen dazu: drei weitere gleich große Stücke.", "Si aggiungono 3/7: altri tre pezzi uguali.", "3/7 are added: three more pieces of the same size."), visual: { kind: "fraction", num: 3, den: 7, shape: "bar", label: "3/7" } },
          { caption: t("Zusammen 5 Stücke: 2/7 + 3/7 = 5/7. Der Nenner bleibt 7.", "Insieme 5 pezzi: 2/7 + 3/7 = 5/7. Il Nenner resta 7.", "Together 5 pieces: 2/7 + 3/7 = 5/7. The denominator stays 7."), visual: { kind: "fraction", num: 5, den: 7, shape: "bar", label: "5/7" } },
          { caption: t("Subtraktion: 7/9 − 2/9 = 5/9. Zwei Neuntel weg, fünf bleiben.", "Sottrazione: 7/9 − 2/9 = 5/9. Via due noni, ne restano cinque.", "Subtraction: 7/9 − 2/9 = 5/9. Two ninths gone, five remain."), visual: { kind: "term", expr: "7/9 − 2/9 = 5/9", highlight: "5/9" } },
          { caption: t("Über ein Ganzes: 5/6 + 3/6 = 8/6, gekürzt 4/3, gemischt 1 1/3.", "Oltre un intero: 5/6 + 3/6 = 8/6, semplificato 4/3, misto 1 1/3.", "Past one whole: 5/6 + 3/6 = 8/6, cancelled 4/3, mixed 1 1/3."), visual: { kind: "term", expr: "8/6 = 4/3 = 1 1/3", highlight: "1 1/3" } },
        ],
        example: {
          question: t("Rechne 7/9 − 2/9 und 5/6 + 3/6.", "Calcola 7/9 − 2/9 e 5/6 + 3/6.", "Calculate 7/9 − 2/9 and 5/6 + 3/6."),
          steps: [
            t("7/9 − 2/9: Zähler 7 − 2 = 5, Nenner bleibt 9. Ergebnis 5/9.", "7/9 − 2/9: Zähler 7 − 2 = 5, il Nenner resta 9. Risultato 5/9.", "7/9 − 2/9: numerator 7 − 2 = 5, denominator stays 9. Result 5/9."),
            t("5/6 + 3/6 = 8/6.", "5/6 + 3/6 = 8/6.", "5/6 + 3/6 = 8/6."),
            t("8/6 mit 2 kürzen: 4/3 = 1 1/3.", "Semplifica 8/6 con 2: 4/3 = 1 1/3.", "Cancel 8/6 by 2: 4/3 = 1 1/3."),
          ],
        },
        mistake: t(
          "„2/7 + 3/7 = 5/14, weil man auch unten addiert.“ Nein! Unten steht die Stückgröße. 5/14 wäre weniger als 3/7 allein — die Probe mit dem Bild entlarvt den Fehler sofort.",
          "«2/7 + 3/7 = 5/14, perché si somma anche sotto.» No! Sotto c'è la grandezza dei pezzi. 5/14 sarebbe meno di 3/7 da solo — la prova con l'immagine smaschera subito l'errore.",
          "'2/7 + 3/7 = 5/14, because you add at the bottom too.' No! The bottom is the piece size. 5/14 would be less than 3/7 alone — checking with the picture exposes the mistake at once."
        ),
        remember: [
          t("Gleichnamig: Zähler addieren/subtrahieren, Nenner bleibt.", "Stesso Nenner: somma/sottrai gli Zähler, il Nenner resta.", "Same denominator: add/subtract numerators, denominator stays."),
          t("Der Nenner nennt die Stückgröße — er wird nie addiert.", "Il Nenner nomina la grandezza dei pezzi — non si somma mai.", "The denominator names the piece size — it is never added."),
          t("Am Ende kürzen oder gemischt schreiben.", "Alla fine semplifica o scrivi come misto.", "At the end, cancel or write mixed."),
        ],
        check: {
          question: t("Was ist 3/8 + 5/8?", "Quanto fa 3/8 + 5/8?", "What is 3/8 + 5/8?"),
          options: ["8/16", "1/2", "8/8 = 1", "15/8"],
          answer: 2,
          explain: t("3 + 5 = 8 Achtel, also 8/8 = 1 Ganzes. Die 8/16 käme vom falschen Addieren der Nenner.", "3 + 5 = 8 ottavi, quindi 8/8 = 1 intero. L'8/16 verrebbe dal sommare i Nenner, che è sbagliato.", "3 + 5 = 8 eighths, so 8/8 = 1 whole. The 8/16 would come from wrongly adding the denominators."),
        },
      },
      {
        id: "k6-add-ungleichnamig",
        minutes: 15,
        title: t("Ungleichnamige Brüche: Erst der Hauptnenner", "Frazioni con Nenner diversi: prima il Hauptnenner", "Different denominators: Hauptnenner first"),
        hook: t(
          "1/3 Pizza plus 1/4 Pizza: Drittel und Viertel sind verschieden große Stücke — zusammenzählen geht nicht direkt. Deine Mission: Schneide beide so um, dass die Stücke gleich groß werden.",
          "1/3 di pizza più 1/4 di pizza: terzi e quarti sono pezzi di grandezza diversa — contarli insieme non si può direttamente. La tua missione: ritagliare entrambi in modo che i pezzi diventino uguali.",
          "1/3 of a pizza plus 1/4 of a pizza: thirds and quarters are different-sized pieces — you cannot just count them together. Your mission: re-cut both so the pieces become the same size."
        ),
        explain: [
          t(
            "Ungleichnamige Brüche machst du erst gleichnamig: Suche den Hauptnenner, das kleinste gemeinsame Vielfache der Nenner. Für 3 und 4 ist das 12. Erweitere beide: 1/3 = 4/12 und 1/4 = 3/12.",
            "Le frazioni con Nenner diversi (ungleichnamig) le rendi prima gleichnamig: cerca il Hauptnenner, il minimo comune multiplo dei Nenner. Per 3 e 4 è 12. Amplia entrambe: 1/3 = 4/12 e 1/4 = 3/12.",
            "Fractions with different denominators (ungleichnamig) first have to be made gleichnamig: find the Hauptnenner, the lowest common multiple of the denominators. For 3 and 4 that is 12. Expand both: 1/3 = 4/12 and 1/4 = 3/12."
          ),
          t(
            "Jetzt sind die Stücke gleich groß und du addierst die Zähler: 4/12 + 3/12 = 7/12. Also 1/3 + 1/4 = 7/12 — etwas mehr als eine halbe Pizza, das passt.",
            "Ora i pezzi sono uguali e sommi gli Zähler: 4/12 + 3/12 = 7/12. Quindi 1/3 + 1/4 = 7/12 — un po' più di mezza pizza, e torna.",
            "Now the pieces are the same size and you add the numerators: 4/12 + 3/12 = 7/12. So 1/3 + 1/4 = 7/12 — a bit more than half a pizza, which fits."
          ),
          t(
            "Subtrahieren läuft gleich: 5/6 − 1/4 mit Hauptnenner 12 gibt 10/12 − 3/12 = 7/12. Merksatz in drei Schritten: Hauptnenner suchen, erweitern, Zähler rechnen — am Ende kürzen.",
            "Sottrarre funziona uguale: 5/6 − 1/4 con Hauptnenner 12 dà 10/12 − 3/12 = 7/12. Regola in tre passi: cerca il Hauptnenner, amplia, calcola gli Zähler — alla fine semplifica.",
            "Subtracting runs the same: 5/6 − 1/4 with Hauptnenner 12 gives 10/12 − 3/12 = 7/12. Rule in three steps: find the Hauptnenner, expand, work on the numerators — cancel at the end."
          ),
        ],
        terms: [
          { de: "ungleichnamig", gloss: t("Verschiedene Nenner, verschieden große Stücke.", "Nenner diversi, pezzi di grandezza diversa.", "Different denominators, different-sized pieces.") },
          { de: "Hauptnenner", gloss: t("Kleinstes gemeinsames Vielfaches der Nenner.", "Minimo comune multiplo dei Nenner.", "Lowest common multiple of the denominators.") },
          { de: "gleichnamig machen", gloss: t("Beide Brüche auf den Hauptnenner erweitern.", "Ampliare entrambe le frazioni al Hauptnenner.", "Expand both fractions to the Hauptnenner.") },
        ],
        animation: [
          { caption: t("1/3 und 1/4: verschieden große Stücke, noch nicht addierbar.", "1/3 e 1/4: pezzi di grandezza diversa, non ancora sommabili.", "1/3 and 1/4: different-sized pieces, not yet addable."), visual: { kind: "bars", items: [{ label: "1/3", value: 4, tone: "a" }, { label: "1/4", value: 3, tone: "b" }], unit: "/12" } },
          { caption: t("Hauptnenner 12: 1/3 wird zu 4/12.", "Hauptnenner 12: 1/3 diventa 4/12.", "Hauptnenner 12: 1/3 becomes 4/12."), visual: { kind: "fraction", num: 4, den: 12, shape: "bar", label: "4/12" } },
          { caption: t("Und 1/4 wird zu 3/12. Jetzt sind alle Stücke Zwölftel.", "E 1/4 diventa 3/12. Ora tutti i pezzi sono dodicesimi.", "And 1/4 becomes 3/12. Now all pieces are twelfths."), visual: { kind: "fraction", num: 3, den: 12, shape: "bar", label: "3/12" } },
          { caption: t("Zusammen: 4/12 + 3/12 = 7/12.", "Insieme: 4/12 + 3/12 = 7/12.", "Together: 4/12 + 3/12 = 7/12."), visual: { kind: "fraction", num: 7, den: 12, shape: "bar", label: "7/12" } },
          { caption: t("Probe am Bild: 7/12 ist mehr als die Hälfte 6/12 — richtig, denn 1/3 + 1/4 ist mehr als 1/2.", "Prova con l'immagine: 7/12 è più della metà 6/12 — giusto, perché 1/3 + 1/4 è più di 1/2.", "Picture check: 7/12 is more than half, 6/12 — right, because 1/3 + 1/4 is more than 1/2."), visual: { kind: "line", min: 0, max: 1, step: 0.083, markers: [{ v: 0.5, label: "1/2" }, { v: 0.583, label: "7/12", tone: "b" }] } },
        ],
        example: {
          question: t("Rechne 2/5 + 1/3.", "Calcola 2/5 + 1/3.", "Calculate 2/5 + 1/3."),
          steps: [
            t("Hauptnenner von 5 und 3 ist 15.", "Il Hauptnenner di 5 e 3 è 15.", "The Hauptnenner of 5 and 3 is 15."),
            t("Erweitern: 2/5 = 6/15 und 1/3 = 5/15.", "Amplia: 2/5 = 6/15 e 1/3 = 5/15.", "Expand: 2/5 = 6/15 and 1/3 = 5/15."),
            t("Addieren: 6/15 + 5/15 = 11/15. Nicht kürzbar, fertig.", "Somma: 6/15 + 5/15 = 11/15. Non semplificabile, fatto.", "Add: 6/15 + 5/15 = 11/15. Cannot be cancelled, done."),
          ],
        },
        mistake: t(
          "„1/3 + 1/4 = 2/7“ — Zähler plus Zähler, Nenner plus Nenner. Das Ergebnis 2/7 ist kleiner als 1/3 allein, obwohl du etwas dazugelegt hast. Wer Stücke verschiedener Größe zählt, muss sie erst gleich groß schneiden.",
          "«1/3 + 1/4 = 2/7» — Zähler più Zähler, Nenner più Nenner. Il risultato 2/7 è minore di 1/3 da solo, anche se hai aggiunto qualcosa. Chi conta pezzi di grandezza diversa deve prima tagliarli uguali.",
          "'1/3 + 1/4 = 2/7' — numerator plus numerator, denominator plus denominator. The result 2/7 is smaller than 1/3 alone, even though you added something. Counting different-sized pieces means cutting them to the same size first."
        ),
        remember: [
          t("Ungleichnamig: erst Hauptnenner, dann Zähler rechnen.", "Nenner diversi: prima il Hauptnenner, poi gli Zähler.", "Different denominators: Hauptnenner first, then numerators."),
          t("Hauptnenner = kleinstes gemeinsames Vielfaches der Nenner.", "Hauptnenner = minimo comune multiplo dei Nenner.", "Hauptnenner = lowest common multiple of the denominators."),
          t("Bildprobe: Das Ergebnis muss größer sein als jeder Summand.", "Prova con l'immagine: il risultato deve essere maggiore di ogni addendo.", "Picture check: the result must be bigger than each summand."),
        ],
        check: {
          question: t("Was ist 3/4 − 1/6?", "Quanto fa 3/4 − 1/6?", "What is 3/4 − 1/6?"),
          options: ["2/2", "7/12", "1/2", "5/12"],
          answer: 1,
          explain: t("Hauptnenner 12: 9/12 − 2/12 = 7/12. Die 2/2 käme vom Subtrahieren oben und unten.", "Hauptnenner 12: 9/12 − 2/12 = 7/12. Il 2/2 verrebbe dal sottrarre sopra e sotto.", "Hauptnenner 12: 9/12 − 2/12 = 7/12. The 2/2 would come from subtracting top and bottom."),
        },
      },
      {
        id: "k6-gemischte-addieren",
        minutes: 14,
        title: t("Gemischte Zahlen addieren und subtrahieren", "Sommare e sottrarre numeri misti", "Adding and subtracting mixed numbers"),
        hook: t(
          "1 2/3 Liter plus 2 1/6 Liter Saft für die Party: Ganze und Bruchteile getrennt rechnen ist der Trick — bis beim Subtrahieren der Bruchteil zu klein ist und du dir ein Ganzes borgen musst.",
          "1 2/3 litri più 2 1/6 litri di succo per la festa: calcolare interi e parti frazionarie separatamente è il trucco — finché nella sottrazione la parte frazionaria è troppo piccola e devi prendere in prestito un intero.",
          "1 2/3 litres plus 2 1/6 litres of juice for the party: working out wholes and fraction parts separately is the trick — until in subtraction the fraction part is too small and you have to borrow a whole."
        ),
        explain: [
          t(
            "Addieren: Ganze zu Ganzen, Brüche zu Brüchen. 1 2/3 + 2 1/6: Ganze 1 + 2 = 3. Brüche mit Hauptnenner 6: 2/3 + 1/6 = 4/6 + 1/6 = 5/6. Ergebnis: 3 5/6.",
            "Sommare: interi con interi, frazioni con frazioni. 1 2/3 + 2 1/6: interi 1 + 2 = 3. Frazioni con Hauptnenner 6: 2/3 + 1/6 = 4/6 + 1/6 = 5/6. Risultato: 3 5/6.",
            "Adding: wholes with wholes, fractions with fractions. 1 2/3 + 2 1/6: wholes 1 + 2 = 3. Fractions with Hauptnenner 6: 2/3 + 1/6 = 4/6 + 1/6 = 5/6. Result: 3 5/6."
          ),
          t(
            "Wird der Bruchteil größer als 1, verwandelst du den Überlauf in ein Ganzes: 2 3/4 + 1 2/4 = 3 5/4 = 3 + 1 1/4 = 4 1/4.",
            "Se la parte frazionaria supera 1, trasformi l'eccesso in un intero: 2 3/4 + 1 2/4 = 3 5/4 = 3 + 1 1/4 = 4 1/4.",
            "If the fraction part exceeds 1, turn the overflow into a whole: 2 3/4 + 1 2/4 = 3 5/4 = 3 + 1 1/4 = 4 1/4."
          ),
          t(
            "Subtrahieren mit Borgen: 3 1/4 − 1 3/4. 1/4 ist kleiner als 3/4, also borgst du ein Ganzes: 3 1/4 = 2 5/4. Jetzt geht es: 2 5/4 − 1 3/4 = 1 2/4 = 1 1/2. Alternativ verwandelst du alles in unechte Brüche.",
            "Sottrarre prendendo in prestito: 3 1/4 − 1 3/4. 1/4 è minore di 3/4, quindi prendi in prestito un intero: 3 1/4 = 2 5/4. Ora funziona: 2 5/4 − 1 3/4 = 1 2/4 = 1 1/2. In alternativa trasformi tutto in frazioni improprie.",
            "Subtracting with borrowing: 3 1/4 − 1 3/4. 1/4 is smaller than 3/4, so borrow a whole: 3 1/4 = 2 5/4. Now it works: 2 5/4 − 1 3/4 = 1 2/4 = 1 1/2. Alternatively, turn everything into improper fractions."
          ),
        ],
        terms: [
          { de: "gemischte Zahl", gloss: t("Ganze plus Bruchteil: 3 5/6.", "Interi più parte frazionaria: 3 5/6.", "Wholes plus fraction part: 3 5/6.") },
          { de: "borgen", gloss: t("Ein Ganzes in Bruchteile verwandeln: 3 1/4 = 2 5/4.", "Trasformare un intero in parti frazionarie: 3 1/4 = 2 5/4.", "Turn a whole into fraction parts: 3 1/4 = 2 5/4.") },
          { de: "unechter Bruch", gloss: t("Alles in einen Bruch: 3 5/6 = 23/6.", "Tutto in una frazione: 3 5/6 = 23/6.", "Everything in one fraction: 3 5/6 = 23/6.") },
        ],
        animation: [
          { caption: t("1 2/3 + 2 1/6: erst die Ganzen, 1 + 2 = 3.", "1 2/3 + 2 1/6: prima gli interi, 1 + 2 = 3.", "1 2/3 + 2 1/6: wholes first, 1 + 2 = 3."), visual: { kind: "term", expr: "1 + 2 = 3", highlight: "3" } },
          { caption: t("Dann die Brüche auf Sechstel: 2/3 = 4/6, plus 1/6 gibt 5/6.", "Poi le frazioni a sesti: 2/3 = 4/6, più 1/6 dà 5/6.", "Then the fractions to sixths: 2/3 = 4/6, plus 1/6 gives 5/6."), visual: { kind: "fraction", num: 5, den: 6, shape: "bar", label: "5/6" } },
          { caption: t("Zusammen: 3 5/6 Liter Saft.", "Insieme: 3 5/6 litri di succo.", "Together: 3 5/6 litres of juice."), visual: { kind: "term", expr: "1 2/3 + 2 1/6 = 3 5/6", highlight: "3 5/6" } },
          { caption: t("Subtraktion mit Borgen: 3 1/4 wird zu 2 5/4, weil 1/4 zu klein ist.", "Sottrazione con prestito: 3 1/4 diventa 2 5/4, perché 1/4 è troppo piccolo.", "Subtraction with borrowing: 3 1/4 becomes 2 5/4, because 1/4 is too small."), visual: { kind: "term", expr: "3 1/4 = 2 5/4", highlight: "2 5/4" } },
          { caption: t("2 5/4 − 1 3/4 = 1 2/4 = 1 1/2. Am Ende kürzen nicht vergessen.", "2 5/4 − 1 3/4 = 1 2/4 = 1 1/2. Alla fine non dimenticare di semplificare.", "2 5/4 − 1 3/4 = 1 2/4 = 1 1/2. Do not forget to cancel at the end."), visual: { kind: "term", expr: "= 1 1/2", highlight: "1 1/2" } },
        ],
        example: {
          question: t("Rechne 2 3/5 + 1 1/5.", "Calcola 2 3/5 + 1 1/5.", "Calculate 2 3/5 + 1 1/5."),
          steps: [
            t("Ganze: 2 + 1 = 3.", "Interi: 2 + 1 = 3.", "Wholes: 2 + 1 = 3."),
            t("Brüche: 3/5 + 1/5 = 4/5.", "Frazioni: 3/5 + 1/5 = 4/5.", "Fractions: 3/5 + 1/5 = 4/5."),
            t("Ergebnis: 3 4/5.", "Risultato: 3 4/5.", "Result: 3 4/5."),
          ],
        },
        mistake: t(
          "Bei 3 1/4 − 1 3/4 einfach die Brüche vertauschen, weil 3/4 größer ist: „1/2“ ohne Borgen und ohne die Ganzen anzupassen. Wer borgt, muss die Ganzen um 1 verkleinern: Aus 3 wird 2.",
          "In 3 1/4 − 1 3/4 scambiare semplicemente le frazioni perché 3/4 è più grande: «1/2» senza prestito e senza aggiustare gli interi. Chi prende in prestito deve diminuire gli interi di 1: da 3 diventa 2.",
          "In 3 1/4 − 1 3/4 simply swapping the fractions because 3/4 is bigger: '1/2' without borrowing and without adjusting the wholes. If you borrow, the wholes shrink by 1: 3 becomes 2."
        ),
        remember: [
          t("Ganze zu Ganzen, Brüche zu Brüchen — Hauptnenner nicht vergessen.", "Interi con interi, frazioni con frazioni — non dimenticare il Hauptnenner.", "Wholes with wholes, fractions with fractions — do not forget the Hauptnenner."),
          t("Bruchteil über 1: Überlauf wird ein Ganzes.", "Parte frazionaria sopra 1: l'eccesso diventa un intero.", "Fraction part above 1: the overflow becomes a whole."),
          t("Borgen: Ein Ganzes wird zu Bruchteilen, Ganze minus 1.", "Prestito: un intero diventa parti frazionarie, interi meno 1.", "Borrowing: a whole becomes fraction parts, wholes minus 1."),
        ],
        check: {
          question: t("Was ist 4 1/3 − 1 2/3?", "Quanto fa 4 1/3 − 1 2/3?", "What is 4 1/3 − 1 2/3?"),
          options: ["3 1/3", "2 2/3", "3 2/3", "2 1/3"],
          answer: 1,
          explain: t("Borgen: 4 1/3 = 3 4/3. Dann 3 4/3 − 1 2/3 = 2 2/3.", "Prestito: 4 1/3 = 3 4/3. Poi 3 4/3 − 1 2/3 = 2 2/3.", "Borrow: 4 1/3 = 3 4/3. Then 3 4/3 − 1 2/3 = 2 2/3."),
        },
      },
      {
        id: "k6-negative-rational",
        minutes: 14,
        title: t("Negative rationale Zahlen: Schulden in Brüchen", "Numeri razionali negativi: debiti in frazioni", "Negative rational numbers: debts in fractions"),
        hook: t(
          "Dein Konto steht bei −3/4 €, du zahlst 1/2 € ein. Bist du im Plus? Noch nicht ganz. Deine Mission: Rechne mit negativen Brüchen wie mit Schulden und Guthaben.",
          "Il tuo conto è a −3/4 €, versi 1/2 €. Sei in positivo? Non ancora del tutto. La tua missione: calcolare con frazioni negative come con debiti e crediti.",
          "Your account is at −€3/4, you pay in €1/2. Are you in credit? Not quite yet. Your mission: calculate with negative fractions like debts and credit."
        ),
        explain: [
          t(
            "Alle Zahlen, die man als Bruch schreiben kann — positiv, negativ und die Null — heißen rationale Zahlen (ℚ). −3/4 liegt auf der Zahlengeraden links von der 0, drei Viertel-Schritte weit. Das Minus gehört zur ganzen Zahl, nicht nur zum Zähler.",
            "Tutti i numeri che si possono scrivere come frazione — positivi, negativi e lo zero — si chiamano numeri razionali (rationale Zahlen, ℚ). −3/4 sta sulla retta numerica a sinistra dello 0, a tre passi da un quarto. Il meno appartiene a tutto il numero, non solo allo Zähler.",
            "All numbers that can be written as a fraction — positive, negative and zero — are called rational numbers (rationale Zahlen, ℚ). −3/4 lies on the number line left of 0, three quarter-steps away. The minus belongs to the whole number, not just the numerator."
          ),
          t(
            "Addieren heißt auf der Zahlengeraden: nach rechts gehen. −3/4 + 1/2: Hauptnenner 4, also −3/4 + 2/4 = −1/4. Du hast noch 1/4 € Schulden. Die Vorzeichenregeln kennst du von den ganzen Zahlen, die Bruchrechnung bleibt dieselbe.",
            "Sommare sulla retta numerica vuol dire: andare a destra. −3/4 + 1/2: Hauptnenner 4, quindi −3/4 + 2/4 = −1/4. Hai ancora 1/4 € di debiti. Le regole dei segni le conosci dagli interi, il calcolo con le frazioni resta lo stesso.",
            "Adding on the number line means: move right. −3/4 + 1/2: Hauptnenner 4, so −3/4 + 2/4 = −1/4. You still have €1/4 of debt. You know the sign rules from whole numbers; the fraction calculation stays the same."
          ),
          t(
            "Minus eine negative Zahl heißt: Schulden werden gestrichen, also Plus. −1/2 − (−3/4) = −1/2 + 3/4 = −2/4 + 3/4 = +1/4. Zwei Minuszeichen hintereinander werden zu Plus — auch bei Brüchen.",
            "Meno un numero negativo vuol dire: i debiti vengono cancellati, quindi più. −1/2 − (−3/4) = −1/2 + 3/4 = −2/4 + 3/4 = +1/4. Due segni meno di fila diventano più — anche con le frazioni.",
            "Minus a negative number means: debts are cancelled, so plus. −1/2 − (−3/4) = −1/2 + 3/4 = −2/4 + 3/4 = +1/4. Two minus signs in a row become plus — with fractions too."
          ),
        ],
        terms: [
          { de: "rationale Zahl (ℚ)", gloss: t("Jede Zahl, die als Bruch schreibbar ist.", "Ogni numero scrivibile come frazione.", "Every number that can be written as a fraction.") },
          { de: "Vorzeichen", gloss: t("Plus oder Minus vor der Zahl.", "Più o meno davanti al numero.", "Plus or minus in front of the number.") },
          { de: "Gegenzahl", gloss: t("Gleicher Betrag, anderes Vorzeichen: −3/4 und +3/4.", "Stesso valore assoluto, segno opposto: −3/4 e +3/4.", "Same size, opposite sign: −3/4 and +3/4.") },
        ],
        animation: [
          { caption: t("−3/4 auf der Zahlengeraden: drei Viertel links von der 0.", "−3/4 sulla retta numerica: tre quarti a sinistra dello 0.", "−3/4 on the number line: three quarters left of 0."), visual: { kind: "line", min: -1, max: 1, step: 0.25, markers: [{ v: -0.75, label: "−3/4", tone: "a" }] } },
          { caption: t("1/2 einzahlen heißt: zwei Viertel nach rechts.", "Versare 1/2 vuol dire: due quarti a destra.", "Paying in 1/2 means: two quarters to the right."), visual: { kind: "line", min: -1, max: 1, step: 0.25, markers: [{ v: -0.75, label: "−3/4" }, { v: -0.25, label: "−1/4", tone: "b" }], bracket: [-0.75, -0.25] } },
          { caption: t("−3/4 + 2/4 = −1/4: noch ein Viertel Schulden.", "−3/4 + 2/4 = −1/4: ancora un quarto di debiti.", "−3/4 + 2/4 = −1/4: still a quarter of debt."), visual: { kind: "term", expr: "−3/4 + 1/2 = −1/4", highlight: "−1/4" } },
          { caption: t("Schulden streichen: −1/2 − (−3/4) wird zu −1/2 + 3/4.", "Cancellare i debiti: −1/2 − (−3/4) diventa −1/2 + 3/4.", "Cancelling debt: −1/2 − (−3/4) becomes −1/2 + 3/4."), visual: { kind: "term", expr: "−1/2 − (−3/4) = −1/2 + 3/4", highlight: "+ 3/4" } },
          { caption: t("Ergebnis +1/4: Du bist im Plus. Zwei Minus werden zu Plus.", "Risultato +1/4: sei in positivo. Due meno diventano più.", "Result +1/4: you are in credit. Two minuses become plus."), visual: { kind: "line", min: -1, max: 1, step: 0.25, markers: [{ v: -0.5, label: "−1/2" }, { v: 0.25, label: "+1/4", tone: "c" }] } },
        ],
        example: {
          question: t("Rechne −2/3 − 1/6.", "Calcola −2/3 − 1/6.", "Calculate −2/3 − 1/6."),
          steps: [
            t("Hauptnenner 6: −2/3 = −4/6.", "Hauptnenner 6: −2/3 = −4/6.", "Hauptnenner 6: −2/3 = −4/6."),
            t("−4/6 − 1/6 = −5/6: noch mehr Schulden, weiter nach links.", "−4/6 − 1/6 = −5/6: ancora più debiti, più a sinistra.", "−4/6 − 1/6 = −5/6: even more debt, further left."),
          ],
        },
        mistake: t(
          "„−3/4 + 1/2 = −2/2, weil −3 + 1 = −2 und 4 − 2 = 2.“ Nenner werden nie addiert oder subtrahiert — auch nicht mit Vorzeichen. Erst Hauptnenner, dann Zähler mit Vorzeichen rechnen.",
          "«−3/4 + 1/2 = −2/2, perché −3 + 1 = −2 e 4 − 2 = 2.» I Nenner non si sommano né si sottraggono mai — nemmeno con i segni. Prima il Hauptnenner, poi gli Zähler con i segni.",
          "'−3/4 + 1/2 = −2/2, because −3 + 1 = −2 and 4 − 2 = 2.' Denominators are never added or subtracted — not with signs either. Hauptnenner first, then numerators with their signs."
        ),
        remember: [
          t("Rationale Zahlen ℚ: alle Brüche, positiv, negativ, null.", "Numeri razionali ℚ: tutte le frazioni, positive, negative, zero.", "Rational numbers ℚ: all fractions, positive, negative, zero."),
          t("Addieren = nach rechts, Subtrahieren = nach links.", "Sommare = a destra, sottrarre = a sinistra.", "Adding = move right, subtracting = move left."),
          t("Minus mal Minus beim Rechnen: − (−3/4) wird zu + 3/4.", "Meno per meno nel calcolo: − (−3/4) diventa + 3/4.", "Minus a minus in calculation: − (−3/4) becomes + 3/4."),
        ],
        check: {
          question: t("Was ist −5/8 + 3/4?", "Quanto fa −5/8 + 3/4?", "What is −5/8 + 3/4?"),
          options: ["−1/8", "1/8", "−11/8", "1/2"],
          answer: 1,
          explain: t("3/4 = 6/8, also −5/8 + 6/8 = +1/8. Knapp im Plus!", "3/4 = 6/8, quindi −5/8 + 6/8 = +1/8. Appena in positivo!", "3/4 = 6/8, so −5/8 + 6/8 = +1/8. Just in credit!"),
        },
      },
    ],
  },
  {
    code: "6.1.4",
    grade: 6,
    nameDe: "Multiplikation und Division rationaler Zahlen",
    hours: 14,
    available: true,
    short: t(
      "Anteil vom Anteil, Brüche multiplizieren und mit dem Kehrwert dividieren, einfache Doppelbrüche, Potenzen rationaler Zahlen und Vorzeichen.",
      "Parte di una parte, moltiplicare le frazioni e dividere con il Kehrwert, frazioni doppie semplici, potenze di numeri razionali e segni.",
      "Part of a part, multiplying fractions and dividing with the Kehrwert, simple double fractions, powers of rational numbers and signs."
    ),
    labTitle: t("Kehrwert-Arena", "Arena del Kehrwert", "Kehrwert arena"),
    labXp: 70,
    labGoal: t(
      "Runde 1: Anteil vom Anteil — halbiere, drittele und triff die Zielmenge. Runde 2: Multipliziere Brüche und kürze vor dem Rechnen, um die Arena-Zeit zu schlagen. Runde 3: Division mit Kehrwert, Doppelbrüche und Potenzen mit Vorzeichen-Fallen. Alle 3 Runden geschafft = 70 XP.",
      "Round 1: parte di una parte — dimezza, dividi in terzi e colpisci la quantità obiettivo. Round 2: moltiplica le frazioni e semplifica prima di calcolare per battere il tempo dell'arena. Round 3: divisione con il Kehrwert, frazioni doppie e potenze con trappole di segno. Tutti e 3 i round = 70 XP.",
      "Round 1: part of a part — halve, take thirds and hit the target amount. Round 2: multiply fractions and cancel before calculating to beat the arena clock. Round 3: division with the Kehrwert, double fractions and powers with sign traps. Clear all 3 rounds = 70 XP."
    ),
    prerequisites: ["6.1.3"],
    lessons: [
      {
        id: "k6-anteil-von-anteil",
        minutes: 13,
        title: t("Anteil vom Anteil: Die Hälfte vom Drittel", "Parte di una parte: la metà di un terzo", "Part of a part: half of a third"),
        hook: t(
          "Von der Pizza ist noch 1/3 übrig. Du isst die Hälfte davon. Wie viel von der ganzen Pizza war das? Weniger, als du denkst. Deine Mission: Finde den Anteil vom Anteil — mit einem Bild, nicht mit Raten.",
          "Della pizza resta 1/3. Ne mangi la metà. Quanto era dell'intera pizza? Meno di quanto pensi. La tua missione: trovare la parte di una parte — con un'immagine, non indovinando.",
          "1/3 of the pizza is left. You eat half of it. How much of the whole pizza was that? Less than you think. Your mission: find the part of a part — with a picture, not by guessing."
        ),
        explain: [
          t(
            "„Von“ heißt bei Anteilen malnehmen: Die Hälfte von 1/3 ist 1/2 · 1/3. Im Bild: Teile die Pizza in 3 Teile, dann jeden Teil noch einmal in 2 — das Ganze hat jetzt 6 gleich große Stücke, und du hast eines davon: 1/6.",
            "«Di» con le parti vuol dire moltiplicare: la metà di 1/3 è 1/2 · 1/3. Nell'immagine: dividi la pizza in 3 parti, poi ogni parte ancora in 2 — l'intero ha ora 6 pezzi uguali, e tu ne hai uno: 1/6.",
            "'Of' with parts means multiply: half of 1/3 is 1/2 · 1/3. In the picture: divide the pizza into 3 parts, then each part into 2 again — the whole now has 6 equal pieces, and you have one of them: 1/6."
          ),
          t(
            "Größeres Beispiel: 2/3 von 3/4 der Tafel Schokolade. Als Rechnung 2/3 · 3/4. Im Rechteck-Bild entstehen 3 · 4 = 12 kleine Felder, davon sind 2 · 3 = 6 markiert: 6/12 = 1/2. Die Hälfte der Tafel.",
            "Esempio più grande: 2/3 di 3/4 della tavoletta di cioccolato. Come calcolo 2/3 · 3/4. Nell'immagine rettangolare nascono 3 · 4 = 12 caselle piccole, di cui 2 · 3 = 6 sono marcate: 6/12 = 1/2. Metà tavoletta.",
            "Bigger example: 2/3 of 3/4 of the chocolate bar. As a calculation 2/3 · 3/4. In the rectangle picture, 3 · 4 = 12 small fields appear, of which 2 · 3 = 6 are marked: 6/12 = 1/2. Half the bar."
          ),
          t(
            "Das Bild verrät die Regel der nächsten Lektion: Zähler mal Zähler gibt die markierten Felder, Nenner mal Nenner alle Felder. Anteil vom Anteil ist immer kleiner als jeder der beiden Anteile allein.",
            "L'immagine rivela la regola della prossima lezione: Zähler per Zähler dà le caselle marcate, Nenner per Nenner tutte le caselle. La parte di una parte è sempre più piccola di ciascuna delle due parti da sola.",
            "The picture reveals the rule of the next lesson: numerator times numerator gives the marked fields, denominator times denominator all fields. A part of a part is always smaller than either part alone."
          ),
        ],
        terms: [
          { de: "Anteil vom Anteil", gloss: t("Ein Bruchteil eines Bruchteils: 1/2 von 1/3.", "Una frazione di una frazione: 1/2 di 1/3.", "A fraction of a fraction: 1/2 of 1/3.") },
          { de: "„von“ = mal", gloss: t("Bei Anteilen bedeutet „von“ multiplizieren.", "Con le parti, «di» significa moltiplicare.", "With parts, 'of' means multiply.") },
          { de: "Rechteck-Bild", gloss: t("Gitter, das Zähler- und Nenner-Produkte sichtbar macht.", "Griglia che rende visibili i prodotti di Zähler e Nenner.", "Grid that makes numerator and denominator products visible.") },
        ],
        animation: [
          { caption: t("1/3 Pizza ist übrig.", "Resta 1/3 di pizza.", "1/3 of the pizza is left."), visual: { kind: "fraction", num: 1, den: 3, shape: "bar", label: "1/3" } },
          { caption: t("Die Hälfte davon: Jedes Drittel wird halbiert, das Ganze hat 6 Stücke.", "La metà di quello: ogni terzo viene dimezzato, l'intero ha 6 pezzi.", "Half of that: each third is halved, the whole has 6 pieces."), visual: { kind: "fraction", num: 1, den: 6, shape: "bar", label: "1/6" } },
          { caption: t("Also 1/2 von 1/3 = 1/6. „Von“ heißt malnehmen.", "Quindi 1/2 di 1/3 = 1/6. «Di» vuol dire moltiplicare.", "So 1/2 of 1/3 = 1/6. 'Of' means multiply."), visual: { kind: "term", expr: "1/2 · 1/3 = 1/6", highlight: "1/6" } },
          { caption: t("2/3 von 3/4 im Gitter: 6 von 12 Feldern markiert.", "2/3 di 3/4 nella griglia: 6 caselle su 12 marcate.", "2/3 of 3/4 in the grid: 6 of 12 fields marked."), visual: { kind: "grid", w: 4, h: 3, filled: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], label: "6/12" } },
          { caption: t("6/12 gekürzt ist 1/2: die halbe Tafel.", "6/12 semplificato è 1/2: mezza tavoletta.", "6/12 cancelled is 1/2: half the bar."), visual: { kind: "fraction", num: 1, den: 2, shape: "bar", label: "1/2" } },
        ],
        example: {
          question: t("Wie viel ist 1/4 von 2/3?", "Quanto fa 1/4 di 2/3?", "How much is 1/4 of 2/3?"),
          steps: [
            t("„Von“ heißt mal: 1/4 · 2/3.", "«Di» vuol dire per: 1/4 · 2/3.", "'Of' means times: 1/4 · 2/3."),
            t("Zähler mal Zähler: 1 · 2 = 2. Nenner mal Nenner: 4 · 3 = 12.", "Zähler per Zähler: 1 · 2 = 2. Nenner per Nenner: 4 · 3 = 12.", "Numerator times numerator: 1 · 2 = 2. Denominator times denominator: 4 · 3 = 12."),
            t("2/12 gekürzt ist 1/6.", "2/12 semplificato è 1/6.", "2/12 cancelled is 1/6."),
          ],
        },
        mistake: t(
          "„Die Hälfte von 1/3 ist 1/5, weil 2 + 3 = 5.“ Nenner werden beim Malnehmen multipliziert, nicht addiert: Aus Dritteln werden durch Halbieren Sechstel, nicht Fünftel. Das Bild mit den Stücken entscheidet.",
          "«La metà di 1/3 è 1/5, perché 2 + 3 = 5.» I Nenner nella moltiplicazione si moltiplicano, non si sommano: dimezzando i terzi diventano sesti, non quinti. Decide l'immagine con i pezzi.",
          "'Half of 1/3 is 1/5, because 2 + 3 = 5.' Denominators are multiplied when multiplying, not added: halving thirds makes sixths, not fifths. The picture with the pieces decides."
        ),
        remember: [
          t("Anteil vom Anteil: „von“ heißt malnehmen.", "Parte di una parte: «di» vuol dire moltiplicare.", "Part of a part: 'of' means multiply."),
          t("Zähler · Zähler oben, Nenner · Nenner unten.", "Zähler · Zähler sopra, Nenner · Nenner sotto.", "Numerator · numerator on top, denominator · denominator below."),
          t("Das Ergebnis ist kleiner als beide Anteile.", "Il risultato è più piccolo di entrambe le parti.", "The result is smaller than both parts."),
        ],
        check: {
          question: t("Wie viel ist 2/3 von 9/10?", "Quanto fa 2/3 di 9/10?", "How much is 2/3 of 9/10?"),
          options: ["11/13", "3/5", "18/13", "2/5"],
          answer: 1,
          explain: t("2/3 · 9/10 = 18/30, gekürzt 3/5. Die 11/13 käme vom Addieren oben und unten.", "2/3 · 9/10 = 18/30, semplificato 3/5. L'11/13 verrebbe dal sommare sopra e sotto.", "2/3 · 9/10 = 18/30, cancelled 3/5. The 11/13 would come from adding top and bottom."),
        },
      },
      {
        id: "k6-brueche-multiplizieren",
        minutes: 14,
        title: t("Brüche multiplizieren: Kürzen vor dem Rechnen", "Moltiplicare le frazioni: semplifica prima di calcolare", "Multiplying fractions: cancel before calculating"),
        hook: t(
          "4/9 · 3/8 sieht nach großen Zahlen aus — ist aber nur 1/6. Wer vorher kürzt, rechnet mit kleinen Zahlen und macht weniger Fehler. Deine Mission: Multipliziere Brüche clever, auch mit Vorzeichen.",
          "4/9 · 3/8 sembra fatto di numeri grandi — ma è solo 1/6. Chi semplifica prima calcola con numeri piccoli e sbaglia meno. La tua missione: moltiplicare le frazioni con furbizia, anche con i segni.",
          "4/9 · 3/8 looks like big numbers — but it is only 1/6. Cancelling first means calculating with small numbers and making fewer mistakes. Your mission: multiply fractions cleverly, signs included."
        ),
        explain: [
          t(
            "Die Regel: Zähler mal Zähler, Nenner mal Nenner. 2/3 · 4/5 = 8/15. Kein Hauptnenner nötig — das ist der große Unterschied zum Addieren.",
            "La regola: Zähler per Zähler, Nenner per Nenner. 2/3 · 4/5 = 8/15. Niente Hauptnenner — questa è la grande differenza rispetto alla somma.",
            "The rule: numerator times numerator, denominator times denominator. 2/3 · 4/5 = 8/15. No Hauptnenner needed — that is the big difference from adding."
          ),
          t(
            "Vorher kürzen spart Arbeit: Bei 4/9 · 3/8 kannst du die 4 mit der 8 (durch 4) und die 3 mit der 9 (durch 3) kürzen — über Kreuz, Zähler gegen Nenner. Übrig bleibt 1/3 · 1/2 = 1/6.",
            "Semplificare prima risparmia lavoro: in 4/9 · 3/8 puoi semplificare il 4 con l'8 (con 4) e il 3 con il 9 (con 3) — in croce, Zähler contro Nenner. Resta 1/3 · 1/2 = 1/6.",
            "Cancelling first saves work: in 4/9 · 3/8 you can cancel the 4 with the 8 (by 4) and the 3 with the 9 (by 3) — crosswise, numerator against denominator. What remains is 1/3 · 1/2 = 1/6."
          ),
          t(
            "Mit ganzen Zahlen und Vorzeichen: 3 · 2/7 = 6/7, die 3 ist 3/1. Und die Vorzeichenregeln gelten wie immer: −2/3 · 3/5 = −2/5 (ein Minus: Ergebnis negativ), aber −3/4 · (−2/9) = +1/6 (zwei Minus: Ergebnis positiv).",
            "Con interi e segni: 3 · 2/7 = 6/7, il 3 è 3/1. E le regole dei segni valgono come sempre: −2/3 · 3/5 = −2/5 (un meno: risultato negativo), ma −3/4 · (−2/9) = +1/6 (due meno: risultato positivo).",
            "With whole numbers and signs: 3 · 2/7 = 6/7, the 3 is 3/1. And the sign rules hold as always: −2/3 · 3/5 = −2/5 (one minus: negative result), but −3/4 · (−2/9) = +1/6 (two minuses: positive result)."
          ),
        ],
        terms: [
          { de: "Produkt", gloss: t("Ergebnis einer Multiplikation.", "Risultato di una moltiplicazione.", "Result of a multiplication.") },
          { de: "über Kreuz kürzen", gloss: t("Zähler des einen mit Nenner des anderen kürzen.", "Semplificare lo Zähler di una con il Nenner dell'altra.", "Cancel one numerator with the other denominator.") },
          { de: "Vorzeichenregel", gloss: t("Gleiche Vorzeichen: Plus. Verschiedene: Minus.", "Segni uguali: più. Segni diversi: meno.", "Same signs: plus. Different signs: minus.") },
        ],
        animation: [
          { caption: t("2/3 · 4/5 im Gitter: 8 von 15 Feldern.", "2/3 · 4/5 nella griglia: 8 caselle su 15.", "2/3 · 4/5 in the grid: 8 of 15 fields."), visual: { kind: "grid", w: 5, h: 3, filled: [[0, 0], [1, 0], [2, 0], [3, 0], [0, 1], [1, 1], [2, 1], [3, 1]], label: "8/15" } },
          { caption: t("4/9 · 3/8: Erst über Kreuz kürzen — 4 mit 8, 3 mit 9.", "4/9 · 3/8: prima semplifica in croce — 4 con 8, 3 con 9.", "4/9 · 3/8: cancel crosswise first — 4 with 8, 3 with 9."), visual: { kind: "term", expr: "4/9 · 3/8 = 1/3 · 1/2", highlight: "1/3 · 1/2" } },
          { caption: t("Übrig bleibt 1/6. Kleine Zahlen, kein Fehler.", "Resta 1/6. Numeri piccoli, nessun errore.", "What remains is 1/6. Small numbers, no mistake."), visual: { kind: "fraction", num: 1, den: 6, shape: "bar", label: "1/6" } },
          { caption: t("Ganze Zahl mal Bruch: 3 · 2/7 = 6/7. Die 3 ist 3/1.", "Intero per frazione: 3 · 2/7 = 6/7. Il 3 è 3/1.", "Whole number times fraction: 3 · 2/7 = 6/7. The 3 is 3/1."), visual: { kind: "term", expr: "3 · 2/7 = 6/7", highlight: "6/7" } },
          { caption: t("Vorzeichen: ein Minus gibt Minus, zwei Minus geben Plus.", "Segni: un meno dà meno, due meno danno più.", "Signs: one minus gives minus, two minuses give plus."), visual: { kind: "table", rows: [["Rechnung", "Vorzeichen"], ["− · +", "−"], ["− · −", "+"]] } },
        ],
        example: {
          question: t("Rechne 5/6 · 3/10.", "Calcola 5/6 · 3/10.", "Calculate 5/6 · 3/10."),
          steps: [
            t("Über Kreuz kürzen: 5 mit 10 durch 5, 3 mit 6 durch 3.", "Semplifica in croce: 5 con 10 con 5, 3 con 6 con 3.", "Cancel crosswise: 5 with 10 by 5, 3 with 6 by 3."),
            t("Übrig: 1/2 · 1/2.", "Resta: 1/2 · 1/2.", "Remaining: 1/2 · 1/2."),
            t("Ergebnis: 1/4.", "Risultato: 1/4.", "Result: 1/4."),
          ],
        },
        mistake: t(
          "Beim Multiplizieren erst den Hauptnenner suchen — unnötig und fehleranfällig. Und über Kreuz kürzen geht nur beim Malnehmen, nie beim Addieren: 1/2 + 1/3 darfst du nicht zu 1/1 „kürzen“.",
          "Nella moltiplicazione cercare prima il Hauptnenner — inutile e fonte di errori. E semplificare in croce si può solo nella moltiplicazione, mai nella somma: 1/2 + 1/3 non puoi «semplificarlo» a 1/1.",
          "Looking for the Hauptnenner before multiplying — unnecessary and error-prone. And crosswise cancelling works only for multiplying, never for adding: you may not 'cancel' 1/2 + 1/3 into 1/1."
        ),
        remember: [
          t("Zähler · Zähler, Nenner · Nenner. Kein Hauptnenner!", "Zähler · Zähler, Nenner · Nenner. Niente Hauptnenner!", "Numerator · numerator, denominator · denominator. No Hauptnenner!"),
          t("Vorher über Kreuz kürzen macht die Zahlen klein.", "Semplificare in croce prima rende i numeri piccoli.", "Cancelling crosswise first makes the numbers small."),
          t("Gleiche Vorzeichen: Plus. Verschiedene: Minus.", "Segni uguali: più. Segni diversi: meno.", "Same signs: plus. Different signs: minus."),
        ],
        check: {
          question: t("Was ist −3/4 · (−2/9)?", "Quanto fa −3/4 · (−2/9)?", "What is −3/4 · (−2/9)?"),
          options: ["−1/6", "1/6", "−6/13", "5/36"],
          answer: 1,
          explain: t("3/4 · 2/9 = 6/36 = 1/6, und Minus mal Minus gibt Plus. Also +1/6.", "3/4 · 2/9 = 6/36 = 1/6, e meno per meno dà più. Quindi +1/6.", "3/4 · 2/9 = 6/36 = 1/6, and minus times minus gives plus. So +1/6."),
        },
      },
      {
        id: "k6-kehrwert-dividieren",
        minutes: 15,
        title: t("Dividieren mit dem Kehrwert", "Dividere con il Kehrwert", "Dividing with the Kehrwert"),
        hook: t(
          "Wie oft passen 2/5 Liter in 3/4 Liter? Die Antwort ist keine ganze Zahl — und trotzdem exakt rechenbar. Deine Mission: Verwandle jede Division in eine Multiplikation, die du schon kannst.",
          "Quante volte 2/5 di litro stanno in 3/4 di litro? La risposta non è un numero intero — eppure si calcola in modo esatto. La tua missione: trasformare ogni divisione in una moltiplicazione che sai già fare.",
          "How many times does 2/5 of a litre fit into 3/4 of a litre? The answer is not a whole number — yet it can be calculated exactly. Your mission: turn every division into a multiplication you already know."
        ),
        explain: [
          t(
            "Der Kehrwert eines Bruchs vertauscht Zähler und Nenner: Der Kehrwert von 3/4 ist 4/3, der von 5 ist 1/5. Bruch mal Kehrwert gibt immer 1: 3/4 · 4/3 = 12/12 = 1.",
            "Il Kehrwert (reciproco) di una frazione scambia Zähler e Nenner: il Kehrwert di 3/4 è 4/3, quello di 5 è 1/5. Frazione per il suo Kehrwert dà sempre 1: 3/4 · 4/3 = 12/12 = 1.",
            "The Kehrwert (reciprocal) of a fraction swaps numerator and denominator: the Kehrwert of 3/4 is 4/3, of 5 it is 1/5. A fraction times its Kehrwert always gives 1: 3/4 · 4/3 = 12/12 = 1."
          ),
          t(
            "Die Regel: Durch einen Bruch dividieren heißt mit seinem Kehrwert multiplizieren. 3/4 : 2/5 = 3/4 · 5/2 = 15/8 = 1 7/8. Also passen 2/5 Liter genau 1 7/8-mal in 3/4 Liter.",
            "La regola: dividere per una frazione vuol dire moltiplicare per il suo Kehrwert. 3/4 : 2/5 = 3/4 · 5/2 = 15/8 = 1 7/8. Quindi 2/5 di litro stanno esattamente 1 7/8 volte in 3/4 di litro.",
            "The rule: dividing by a fraction means multiplying by its Kehrwert. 3/4 : 2/5 = 3/4 · 5/2 = 15/8 = 1 7/8. So 2/5 of a litre fits exactly 1 7/8 times into 3/4 of a litre."
          ),
          t(
            "Ein Doppelbruch ist eine Division in Bruchschreibweise: (1/2)/(3/4) heißt 1/2 : 3/4 = 1/2 · 4/3 = 2/3. Und durch eine ganze Zahl: 2/3 : 4 = 2/3 · 1/4 = 1/6 — die 4 wird zu ihrem Kehrwert 1/4.",
            "Una frazione doppia (Doppelbruch) è una divisione scritta come frazione: (1/2)/(3/4) vuol dire 1/2 : 3/4 = 1/2 · 4/3 = 2/3. E dividere per un intero: 2/3 : 4 = 2/3 · 1/4 = 1/6 — il 4 diventa il suo Kehrwert 1/4.",
            "A double fraction (Doppelbruch) is a division written as a fraction: (1/2)/(3/4) means 1/2 : 3/4 = 1/2 · 4/3 = 2/3. And dividing by a whole number: 2/3 : 4 = 2/3 · 1/4 = 1/6 — the 4 becomes its Kehrwert 1/4."
          ),
        ],
        terms: [
          { de: "Kehrwert", gloss: t("Zähler und Nenner vertauscht: von 3/4 ist es 4/3.", "Zähler e Nenner scambiati: di 3/4 è 4/3.", "Numerator and denominator swapped: of 3/4 it is 4/3.") },
          { de: "Doppelbruch", gloss: t("Bruch durch Bruch: (1/2)/(3/4).", "Frazione diviso frazione: (1/2)/(3/4).", "Fraction divided by fraction: (1/2)/(3/4).") },
          { de: "Divisor", gloss: t("Die Zahl, durch die geteilt wird — von ihr nimmst du den Kehrwert.", "Il numero per cui si divide — di lui prendi il Kehrwert.", "The number you divide by — take its Kehrwert.") },
        ],
        animation: [
          { caption: t("3/4 Liter und ein Becher mit 2/5 Liter: Wie oft passt der Becher hinein?", "3/4 di litro e un bicchiere da 2/5 di litro: quante volte ci sta il bicchiere?", "3/4 of a litre and a cup of 2/5 of a litre: how often does the cup fit in?"), visual: { kind: "bars", items: [{ label: "3/4", value: 15, tone: "a" }, { label: "2/5", value: 8, tone: "b" }], unit: "/20" } },
          { caption: t("Kehrwert von 2/5 ist 5/2. Aus : 2/5 wird · 5/2.", "Il Kehrwert di 2/5 è 5/2. Da : 2/5 diventa · 5/2.", "The Kehrwert of 2/5 is 5/2. : 2/5 becomes · 5/2."), visual: { kind: "term", expr: "3/4 : 2/5 = 3/4 · 5/2", highlight: "5/2" } },
          { caption: t("3/4 · 5/2 = 15/8 = 1 7/8. Der Becher passt fast zweimal hinein.", "3/4 · 5/2 = 15/8 = 1 7/8. Il bicchiere ci sta quasi due volte.", "3/4 · 5/2 = 15/8 = 1 7/8. The cup fits in almost twice."), visual: { kind: "term", expr: "15/8 = 1 7/8", highlight: "1 7/8" } },
          { caption: t("Doppelbruch (1/2)/(3/4): Das ist 1/2 : 3/4, also 1/2 · 4/3 = 2/3.", "Frazione doppia (1/2)/(3/4): è 1/2 : 3/4, quindi 1/2 · 4/3 = 2/3.", "Double fraction (1/2)/(3/4): that is 1/2 : 3/4, so 1/2 · 4/3 = 2/3."), visual: { kind: "term", expr: "(1/2)/(3/4) = 2/3", highlight: "2/3" } },
          { caption: t("Durch eine ganze Zahl: 2/3 : 4 = 2/3 · 1/4 = 1/6. Vier Freunde teilen 2/3 Pizza.", "Dividere per un intero: 2/3 : 4 = 2/3 · 1/4 = 1/6. Quattro amici si dividono 2/3 di pizza.", "Dividing by a whole number: 2/3 : 4 = 2/3 · 1/4 = 1/6. Four friends share 2/3 of a pizza."), visual: { kind: "fraction", num: 1, den: 6, shape: "circle", label: "1/6" } },
        ],
        example: {
          question: t("Rechne 5/6 : 1/3.", "Calcola 5/6 : 1/3.", "Calculate 5/6 : 1/3."),
          steps: [
            t("Kehrwert von 1/3 ist 3/1 = 3.", "Il Kehrwert di 1/3 è 3/1 = 3.", "The Kehrwert of 1/3 is 3/1 = 3."),
            t("5/6 · 3 = 15/6.", "5/6 · 3 = 15/6.", "5/6 · 3 = 15/6."),
            t("Kürzen: 15/6 = 5/2 = 2 1/2. In 5/6 passen zweieinhalb Drittel.", "Semplifica: 15/6 = 5/2 = 2 1/2. In 5/6 stanno due terzi e mezzo.", "Cancel: 15/6 = 5/2 = 2 1/2. Two and a half thirds fit into 5/6."),
          ],
        },
        mistake: t(
          "Den ersten Bruch umdrehen statt den zweiten — oder gleich beide. Nur der Divisor, die Zahl hinter dem Geteiltzeichen, wird zum Kehrwert. Der erste Bruch bleibt, wie er ist.",
          "Girare la prima frazione invece della seconda — o entrambe. Solo il divisore, il numero dopo il segno di divisione, diventa Kehrwert. La prima frazione resta com'è.",
          "Flipping the first fraction instead of the second — or both. Only the divisor, the number after the division sign, becomes the Kehrwert. The first fraction stays as it is."
        ),
        remember: [
          t("Durch einen Bruch teilen = mit dem Kehrwert malnehmen.", "Dividere per una frazione = moltiplicare per il Kehrwert.", "Dividing by a fraction = multiplying by the Kehrwert."),
          t("Nur der Divisor wird umgedreht.", "Si gira solo il divisore.", "Only the divisor is flipped."),
          t("Bruch · Kehrwert = 1. Doppelbruch = Division.", "Frazione · Kehrwert = 1. Frazione doppia = divisione.", "Fraction · Kehrwert = 1. Double fraction = division."),
        ],
        check: {
          question: t("Was ist 2/3 : 4?", "Quanto fa 2/3 : 4?", "What is 2/3 : 4?"),
          options: ["8/3", "2/12 = 1/6", "3/8", "2/3"],
          answer: 1,
          explain: t("2/3 : 4 = 2/3 · 1/4 = 2/12 = 1/6. Die 8/3 käme vom Malnehmen mit 4 statt Teilen.", "2/3 : 4 = 2/3 · 1/4 = 2/12 = 1/6. L'8/3 verrebbe dal moltiplicare per 4 invece di dividere.", "2/3 : 4 = 2/3 · 1/4 = 2/12 = 1/6. The 8/3 would come from multiplying by 4 instead of dividing."),
        },
      },
      {
        id: "k6-potenzen-rational",
        minutes: 13,
        title: t("Potenzen rationaler Zahlen: Die Klammer entscheidet", "Potenze di numeri razionali: decide la parentesi", "Powers of rational numbers: the bracket decides"),
        hook: t(
          "(−2/3)² und −(2/3)² sehen fast gleich aus — aber eines ist positiv, das andere negativ. Deine Mission: Rechne Potenzen von Brüchen und falle nicht auf die Vorzeichen-Falle herein.",
          "(−2/3)² e −(2/3)² sembrano quasi uguali — ma uno è positivo, l'altro negativo. La tua missione: calcolare le potenze delle frazioni senza cadere nella trappola dei segni.",
          "(−2/3)² and −(2/3)² look almost the same — but one is positive, the other negative. Your mission: calculate powers of fractions and do not fall into the sign trap."
        ),
        explain: [
          t(
            "Eine Potenz ist abgekürztes Malnehmen: (2/3)² = 2/3 · 2/3 = 4/9. Zähler und Nenner werden beide potenziert: 2² = 4 oben, 3² = 9 unten. Genauso (2/3)³ = 8/27.",
            "Una potenza è una moltiplicazione abbreviata: (2/3)² = 2/3 · 2/3 = 4/9. Zähler e Nenner vengono entrambi elevati: 2² = 4 sopra, 3² = 9 sotto. Allo stesso modo (2/3)³ = 8/27.",
            "A power is shortened multiplication: (2/3)² = 2/3 · 2/3 = 4/9. Numerator and denominator are both raised: 2² = 4 on top, 3² = 9 below. Likewise (2/3)³ = 8/27."
          ),
          t(
            "Mit negativer Basis entscheidet der Exponent: (−1/2)² = (−1/2) · (−1/2) = +1/4, weil Minus mal Minus Plus gibt. Aber (−1/2)³ = −1/8: Drei Minuszeichen geben Minus. Gerader Exponent: Plus. Ungerader Exponent: Minus.",
            "Con base negativa decide l'esponente: (−1/2)² = (−1/2) · (−1/2) = +1/4, perché meno per meno dà più. Ma (−1/2)³ = −1/8: tre segni meno danno meno. Esponente pari: più. Esponente dispari: meno.",
            "With a negative base the exponent decides: (−1/2)² = (−1/2) · (−1/2) = +1/4, because minus times minus gives plus. But (−1/2)³ = −1/8: three minus signs give minus. Even exponent: plus. Odd exponent: minus."
          ),
          t(
            "Die Klammer sagt, was die Basis ist: Bei (−2/3)² gehört das Minus zur Basis, Ergebnis +4/9. Bei −(2/3)² steht das Minus vor der Potenz und bleibt: −4/9. Und jede rationale Zahl hoch 0 ist 1: (5/7)⁰ = 1.",
            "La parentesi dice qual è la base: in (−2/3)² il meno appartiene alla base, risultato +4/9. In −(2/3)² il meno sta davanti alla potenza e resta: −4/9. E ogni numero razionale elevato a 0 è 1: (5/7)⁰ = 1.",
            "The bracket says what the base is: in (−2/3)² the minus belongs to the base, result +4/9. In −(2/3)² the minus stands in front of the power and stays: −4/9. And every rational number to the power 0 is 1: (5/7)⁰ = 1."
          ),
        ],
        terms: [
          { de: "Basis", gloss: t("Die Zahl, die mit sich selbst malgenommen wird.", "Il numero che viene moltiplicato per se stesso.", "The number multiplied by itself.") },
          { de: "Exponent", gloss: t("Wie oft die Basis als Faktor steht.", "Quante volte la base sta come fattore.", "How many times the base appears as a factor.") },
          { de: "Potenz", gloss: t("Basis hoch Exponent: (2/3)² = 4/9.", "Base elevata a esponente: (2/3)² = 4/9.", "Base to the exponent: (2/3)² = 4/9.") },
        ],
        animation: [
          { caption: t("(2/3)² heißt 2/3 · 2/3: Zähler und Nenner werden quadriert.", "(2/3)² vuol dire 2/3 · 2/3: Zähler e Nenner vengono elevati al quadrato.", "(2/3)² means 2/3 · 2/3: numerator and denominator are squared."), visual: { kind: "term", expr: "(2/3)² = 4/9", highlight: "4/9" } },
          { caption: t("Im Quadrat-Bild: 4 von 9 Feldern — die Fläche eines Quadrats mit Seite 2/3.", "Nell'immagine quadrata: 4 caselle su 9 — l'area di un quadrato di lato 2/3.", "In the square picture: 4 of 9 fields — the area of a square with side 2/3."), visual: { kind: "grid", w: 3, h: 3, filled: [[0, 0], [1, 0], [0, 1], [1, 1]], label: "4/9" } },
          { caption: t("(−1/2)² = +1/4: Minus mal Minus gibt Plus.", "(−1/2)² = +1/4: meno per meno dà più.", "(−1/2)² = +1/4: minus times minus gives plus."), visual: { kind: "term", expr: "(−1/2)² = +1/4", highlight: "+1/4" } },
          { caption: t("(−1/2)³ = −1/8: Drei Minuszeichen geben Minus.", "(−1/2)³ = −1/8: tre segni meno danno meno.", "(−1/2)³ = −1/8: three minus signs give minus."), visual: { kind: "term", expr: "(−1/2)³ = −1/8", highlight: "−1/8" } },
          { caption: t("Klammer entscheidet: (−2/3)² = +4/9, aber −(2/3)² = −4/9.", "Decide la parentesi: (−2/3)² = +4/9, ma −(2/3)² = −4/9.", "The bracket decides: (−2/3)² = +4/9, but −(2/3)² = −4/9."), visual: { kind: "table", rows: [["Potenz", "Ergebnis"], ["(−2/3)²", "+4/9"], ["−(2/3)²", "−4/9"]], highlightRow: 1 } },
        ],
        example: {
          question: t("Rechne (3/4)² und (−2/5)³.", "Calcola (3/4)² e (−2/5)³.", "Calculate (3/4)² and (−2/5)³."),
          steps: [
            t("(3/4)² = 3²/4² = 9/16.", "(3/4)² = 3²/4² = 9/16.", "(3/4)² = 3²/4² = 9/16."),
            t("(−2/5)³: Exponent 3 ist ungerade, also Minus. 2³ = 8, 5³ = 125.", "(−2/5)³: l'esponente 3 è dispari, quindi meno. 2³ = 8, 5³ = 125.", "(−2/5)³: exponent 3 is odd, so minus. 2³ = 8, 5³ = 125."),
            t("Ergebnis: (−2/5)³ = −8/125.", "Risultato: (−2/5)³ = −8/125.", "Result: (−2/5)³ = −8/125."),
          ],
        },
        mistake: t(
          "„(2/3)² = 4/3, nur der Zähler wird quadriert“ — oder „(−2/3)² = −4/9“. Beides falsch: Die Potenz trifft Zähler und Nenner, und bei geradem Exponenten wird das Ergebnis positiv, wenn das Minus in der Klammer steht.",
          "«(2/3)² = 4/3, si eleva solo lo Zähler» — oppure «(−2/3)² = −4/9». Entrambi falsi: la potenza colpisce Zähler e Nenner, e con esponente pari il risultato diventa positivo se il meno sta nella parentesi.",
          "'(2/3)² = 4/3, only the numerator is squared' — or '(−2/3)² = −4/9'. Both wrong: the power hits numerator and denominator, and with an even exponent the result becomes positive if the minus is inside the bracket."
        ),
        remember: [
          t("Potenz des Bruchs: Zähler und Nenner potenzieren.", "Potenza della frazione: eleva Zähler e Nenner.", "Power of a fraction: raise numerator and denominator."),
          t("Negative Basis: gerader Exponent Plus, ungerader Minus.", "Base negativa: esponente pari più, dispari meno.", "Negative base: even exponent plus, odd exponent minus."),
          t("Klammer lesen: (−2/3)² ist positiv, −(2/3)² negativ.", "Leggi la parentesi: (−2/3)² è positivo, −(2/3)² negativo.", "Read the bracket: (−2/3)² is positive, −(2/3)² negative."),
        ],
        check: {
          question: t("Was ist (−3/5)²?", "Quanto fa (−3/5)²?", "What is (−3/5)²?"),
          options: ["−9/25", "9/25", "−6/10", "6/25"],
          answer: 1,
          explain: t("3² = 9, 5² = 25, und der gerade Exponent macht das Ergebnis positiv: +9/25.", "3² = 9, 5² = 25, e l'esponente pari rende il risultato positivo: +9/25.", "3² = 9, 5² = 25, and the even exponent makes the result positive: +9/25."),
        },
      },
    ],
  },
];
