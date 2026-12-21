// Blocco 5.3.2 — Verbindung der Grundrechenarten bei ganzen Zahlen (ca. 14 Std.)
// Testi originali, allineati al LehrplanPLUS. DE default + IT + EN.
import { t, type Block } from "../types.ts";

export const block532: Block = {
  code: "5.3.2",
  nameDe: "Verbindung der Grundrechenarten bei ganzen Zahlen",
  hours: 14,
  short: t(
    "Punkt vor Strich, Klammern, Distributivgesetz — und mit Überschlag und Rückwärtsarbeiten jede Aufgabe knacken.",
    "Punkt vor Strich, parentesi, distributività — e con stima e lavoro al contrario risolvi ogni problema.",
    "Punkt vor Strich, brackets, the distributive law — and with estimating and working backwards you can crack any problem.",
  ),
  available: true,
  labTitle: t("Die Term-Maschine", "La macchina dei termini", "The term machine"),
  labXp: 60,
  labGoal: t(
    "Reduziere 3 Terme Schritt für Schritt: Wähle in jedem Schritt selbst den Teil, der zuerst dran ist — Klammern, dann Punkt, dann Strich. Schaffst du alle 3 Terme, gibt es 60 XP. Fehler werden gezählt, aber du darfst weitermachen.",
    "Riduci 3 termini passo dopo passo: in ogni passo scegli tu il pezzo che va calcolato per primo — parentesi, poi Punkt (· e :), poi Strich (+ e −). Se completi tutti e 3 i termini, guadagni 60 XP. Gli errori vengono contati, ma puoi continuare.",
    "Reduce 3 terms step by step: in each step you choose the piece that comes first — brackets, then Punkt (· and :), then Strich (+ and −). Clear all 3 terms to earn 60 XP. Mistakes are counted, but you may keep going.",
  ),
  prerequisites: ["5.1.2", "5.3.1"],
  lessons: [
    {
      id: "532-punkt-vor-strich",
      minutes: 14,
      title: t(
        "Terme und Punkt vor Strich",
        "Termini e Punkt vor Strich",
        "Terms and Punkt vor Strich",
      ),
      hook: t(
        "5 + 4 · 3 — ist das 27 oder 17? Beides kann man „ausrechnen“, aber nur eines ist richtig. Die Mathematik hat dafür eine feste Verkehrsregel: Punkt vor Strich.",
        "5 + 4 · 3 — fa 27 o 17? Entrambi si possono «calcolare», ma solo uno è giusto. La matematica ha una regola fissa, come nel traffico: Punkt vor Strich.",
        "5 + 4 · 3 — is it 27 or 17? Both can be 'calculated', but only one is right. Maths has a fixed traffic rule for this: Punkt vor Strich.",
      ),
      explain: [
        t(
          "Ein Term ist ein Rechenausdruck aus Zahlen und Rechenzeichen, zum Beispiel 5 + 4 · 3 − 2. Die Teile mit Plus und Minus heißen Glieder: Hier sind es 5, 4 · 3 und 2. Ein Glied kann selbst ein Produkt oder ein Quotient sein.",
          "Un Term (termine) è un'espressione con numeri e segni di operazione, per esempio 5 + 4 · 3 − 2. Le parti separate da + e − si chiamano Glieder (termini della somma): qui sono 5, 4 · 3 e 2. Un Glied può essere a sua volta un prodotto o un quoziente.",
          "A Term is an expression made of numbers and operation signs, for example 5 + 4 · 3 − 2. The parts separated by + and − are called Glieder: here they are 5, 4 · 3 and 2. A Glied can itself be a product or a quotient.",
        ),
        t(
          "Die Regel heißt Punkt vor Strich: Mal (·) und Geteilt (:) — die Punktrechnungen — werden vor Plus (+) und Minus (−) — den Strichrechnungen — ausgeführt. In 5 + 4 · 3 − 2 rechnest du also zuerst 4 · 3 = 12, dann 5 + 12 − 2 = 15.",
          "La regola si chiama Punkt vor Strich: moltiplicazione (·) e divisione (:) — le Punktrechnungen — si fanno prima di addizione (+) e sottrazione (−) — le Strichrechnungen. In 5 + 4 · 3 − 2 calcoli prima 4 · 3 = 12, poi 5 + 12 − 2 = 15.",
          "The rule is called Punkt vor Strich: multiplication (·) and division (:) — the Punktrechnungen — are done before addition (+) and subtraction (−) — the Strichrechnungen. In 5 + 4 · 3 − 2 you first calculate 4 · 3 = 12, then 5 + 12 − 2 = 15.",
        ),
        t(
          "Nur innerhalb derselben Stufe gilt „von links nach rechts“: 24 : 4 · 2 = 6 · 2 = 12, nicht 24 : 8 = 3. Und 20 − 5 + 3 = 15 + 3 = 18. Wer einfach alles von links nach rechts rechnet, bekommt bei gemischten Termen fast immer ein falsches Ergebnis.",
          "Solo dentro lo stesso livello vale «da sinistra a destra»: 24 : 4 · 2 = 6 · 2 = 12, non 24 : 8 = 3. E 20 − 5 + 3 = 15 + 3 = 18. Chi calcola semplicemente tutto da sinistra a destra, con termini misti sbaglia quasi sempre.",
          "Only within the same level does 'left to right' apply: 24 : 4 · 2 = 6 · 2 = 12, not 24 : 8 = 3. And 20 − 5 + 3 = 15 + 3 = 18. If you simply calculate everything left to right, mixed terms almost always go wrong.",
        ),
      ],
      terms: [
        { de: "Term", gloss: t("Rechenausdruck aus Zahlen und Zeichen.", "Espressione con numeri e segni.", "Expression made of numbers and signs.") },
        { de: "Punkt vor Strich", gloss: t("· und : vor + und −.", "· e : prima di + e −.", "· and : before + and −.") },
        { de: "Glied", gloss: t("Ein Teil des Terms zwischen + oder −.", "Una parte del termine tra + o −.", "One part of the term between + or −.") },
      ],
      animation: [
        {
          caption: t(
            "Der Term 5 + 4 · 3 − 2. Zuerst suchen wir die Punktrechnung: 4 · 3.",
            "Il termine 5 + 4 · 3 − 2. Prima cerchiamo la Punktrechnung: 4 · 3.",
            "The term 5 + 4 · 3 − 2. First we look for the Punktrechnung: 4 · 3.",
          ),
          visual: { kind: "term", expr: "5 + 4 · 3 − 2", highlight: "4 · 3" },
        },
        {
          caption: t(
            "Punkt vor Strich: 4 · 3 = 12. Der Term wird kürzer: 5 + 12 − 2.",
            "Punkt vor Strich: 4 · 3 = 12. Il termine si accorcia: 5 + 12 − 2.",
            "Punkt vor Strich: 4 · 3 = 12. The term gets shorter: 5 + 12 − 2.",
          ),
          visual: { kind: "term", expr: "5 + 12 − 2", highlight: "12" },
        },
        {
          caption: t(
            "Jetzt nur noch Strichrechnungen, von links nach rechts: 5 + 12 = 17.",
            "Ora restano solo Strichrechnungen, da sinistra a destra: 5 + 12 = 17.",
            "Now only Strichrechnungen remain, left to right: 5 + 12 = 17.",
          ),
          visual: { kind: "term", expr: "5 + 12 − 2", highlight: "5 + 12" },
        },
        {
          caption: t(
            "17 − 2 = 15. Fertig: Der Wert des Terms ist 15.",
            "17 − 2 = 15. Fatto: il valore del termine è 15.",
            "17 − 2 = 15. Done: the value of the term is 15.",
          ),
          visual: { kind: "term", expr: "17 − 2 = 15", highlight: "15" },
        },
        {
          caption: t(
            "Von links nach rechts wäre (5 + 4) · 3 − 2 = 25 herausgekommen. Falsch — Punkt geht immer vor Strich.",
            "Da sinistra a destra sarebbe venuto (5 + 4) · 3 − 2 = 25. Sbagliato: Punkt viene sempre prima di Strich.",
            "Left to right would have given (5 + 4) · 3 − 2 = 25. Wrong — Punkt always comes before Strich.",
          ),
          visual: { kind: "term", expr: "5 + 4 · 3 − 2 = 15", highlight: "4 · 3", note: "≠ 25" },
        },
      ],
      example: {
        question: t(
          "Berechne 20 − 12 : 4 + 3.",
          "Calcola 20 − 12 : 4 + 3.",
          "Calculate 20 − 12 : 4 + 3.",
        ),
        steps: [
          t("Punktrechnung suchen: 12 : 4 ist die einzige. 12 : 4 = 3.",
            "Cerca la Punktrechnung: 12 : 4 è l'unica. 12 : 4 = 3.",
            "Find the Punktrechnung: 12 : 4 is the only one. 12 : 4 = 3."),
          t("Der Term heißt jetzt 20 − 3 + 3.",
            "Ora il termine è 20 − 3 + 3.",
            "The term is now 20 − 3 + 3."),
          t("Strichrechnungen von links nach rechts: 20 − 3 = 17, dann 17 + 3 = 20.",
            "Strichrechnungen da sinistra a destra: 20 − 3 = 17, poi 17 + 3 = 20.",
            "Strichrechnungen left to right: 20 − 3 = 17, then 17 + 3 = 20."),
        ],
      },
      mistake: t(
        "„Ich rechne einfach von links nach rechts: 5 + 4 = 9, 9 · 3 = 27.“ Das ist der Klassiker — und falsch. Mal und Geteilt sind stärker als Plus und Minus, egal wo sie stehen.",
        "«Calcolo semplicemente da sinistra a destra: 5 + 4 = 9, 9 · 3 = 27.» È l'errore classico — ed è sbagliato. Moltiplicazione e divisione sono più forti di addizione e sottrazione, ovunque stiano.",
        "'I'll just calculate left to right: 5 + 4 = 9, 9 · 3 = 27.' That is the classic mistake — and wrong. Multiplication and division are stronger than addition and subtraction, wherever they stand.",
      ),
      remember: [
        t("Punkt vor Strich: · und : immer vor + und −.",
          "Punkt vor Strich: · e : sempre prima di + e −.",
          "Punkt vor Strich: · and : always before + and −."),
        t("Gleiche Stufe? Dann von links nach rechts: 24 : 4 · 2 = 12.",
          "Stesso livello? Allora da sinistra a destra: 24 : 4 · 2 = 12.",
          "Same level? Then left to right: 24 : 4 · 2 = 12."),
        t("Schreibe jeden Schritt neu hin — der Term wird immer kürzer.",
          "Riscrivi ogni passo: il termine diventa sempre più corto.",
          "Write out each step — the term keeps getting shorter."),
      ],
      check: {
        question: t("Was ist 3 + 6 · 2 − 4?", "Quanto fa 3 + 6 · 2 − 4?", "What is 3 + 6 · 2 − 4?"),
        options: ["14", "11", "20", "5"],
        answer: 1,
        explain: t(
          "Punkt vor Strich: 6 · 2 = 12, dann 3 + 12 − 4 = 11. Von links nach rechts käme 14 heraus — falsch.",
          "Punkt vor Strich: 6 · 2 = 12, poi 3 + 12 − 4 = 11. Da sinistra a destra verrebbe 14: sbagliato.",
          "Punkt vor Strich: 6 · 2 = 12, then 3 + 12 − 4 = 11. Left to right would give 14 — wrong.",
        ),
      },
    },
    {
      id: "532-klammern",
      minutes: 14,
      title: t(
        "Klammern und das Minus davor",
        "Parentesi e il meno davanti",
        "Brackets and the minus in front",
      ),
      hook: t(
        "Klammern sind wie ein Zaun: Was darin steht, wird zuerst berechnet — noch vor Punkt vor Strich. Und ein Minus vor dem Zaun verändert alles, was dahinter steht.",
        "Le parentesi sono come una recinzione: ciò che sta dentro si calcola per primo — ancora prima di Punkt vor Strich. E un meno davanti alla recinzione cambia tutto ciò che sta dietro.",
        "Brackets are like a fence: whatever is inside is calculated first — even before Punkt vor Strich. And a minus in front of the fence changes everything behind it.",
      ),
      explain: [
        t(
          "Die Reihenfolge lautet jetzt: erst Klammern, dann Punkt, dann Strich. In 40 − (18 − 6) − 3 rechnest du zuerst 18 − 6 = 12, danach 40 − 12 − 3 = 25. Ohne Klammer wäre es ein ganz anderer Term.",
          "L'ordine ora è: prima le parentesi (Klammern), poi Punkt, poi Strich. In 40 − (18 − 6) − 3 calcoli prima 18 − 6 = 12, poi 40 − 12 − 3 = 25. Senza parentesi sarebbe un termine completamente diverso.",
          "The order is now: brackets (Klammern) first, then Punkt, then Strich. In 40 − (18 − 6) − 3 you first calculate 18 − 6 = 12, then 40 − 12 − 3 = 25. Without brackets it would be a completely different term.",
        ),
        t(
          "Ein Minus vor einer Klammer dreht jedes Vorzeichen in der Klammer um: 40 − (18 − 6) − 3 = 40 − 18 + 6 − 3 = 25. Das Minus gehört zu jedem Glied, nicht nur zum ersten. Wer nur das erste Glied verändert, rechnet 40 − 18 − 6 − 3 = 13 — falsch.",
          "Un meno davanti a una parentesi ribalta ogni segno dentro: 40 − (18 − 6) − 3 = 40 − 18 + 6 − 3 = 25. Il meno appartiene a ogni Glied, non solo al primo. Chi cambia solo il primo calcola 40 − 18 − 6 − 3 = 13: sbagliato.",
          "A minus in front of a bracket flips every sign inside: 40 − (18 − 6) − 3 = 40 − 18 + 6 − 3 = 25. The minus belongs to every Glied, not just the first. Changing only the first gives 40 − 18 − 6 − 3 = 13 — wrong.",
        ),
        t(
          "Klammern können auch ineinander stecken: 50 − (20 − (8 − 3)). Dann arbeitest du von innen nach außen: 8 − 3 = 5, dann 20 − 5 = 15, dann 50 − 15 = 35. Die innerste Klammer ist immer zuerst dran.",
          "Le parentesi possono anche stare una dentro l'altra: 50 − (20 − (8 − 3)). Allora lavori dall'interno verso l'esterno: 8 − 3 = 5, poi 20 − 5 = 15, poi 50 − 15 = 35. La parentesi più interna va sempre per prima.",
          "Brackets can also be nested: 50 − (20 − (8 − 3)). Then you work from the inside out: 8 − 3 = 5, then 20 − 5 = 15, then 50 − 15 = 35. The innermost bracket always comes first.",
        ),
      ],
      terms: [
        { de: "Klammern zuerst", gloss: t("Erst die Klammer, dann Punkt, dann Strich.", "Prima la parentesi, poi Punkt, poi Strich.", "Brackets first, then Punkt, then Strich.") },
        { de: "Vorzeichen", gloss: t("Das + oder − vor einer Zahl.", "Il + o − davanti a un numero.", "The + or − in front of a number.") },
        { de: "Klammer auflösen", gloss: t("Klammer weglassen und Vorzeichen anpassen.", "Togliere la parentesi e adattare i segni.", "Remove the bracket and adjust the signs.") },
      ],
      animation: [
        {
          caption: t(
            "Der Term 40 − (18 − 6) − 3. Zuerst die Klammer: 18 − 6.",
            "Il termine 40 − (18 − 6) − 3. Prima la parentesi: 18 − 6.",
            "The term 40 − (18 − 6) − 3. The bracket first: 18 − 6.",
          ),
          visual: { kind: "term", expr: "40 − (18 − 6) − 3", highlight: "(18 − 6)" },
        },
        {
          caption: t(
            "18 − 6 = 12. Jetzt steht da 40 − 12 − 3.",
            "18 − 6 = 12. Ora c'è scritto 40 − 12 − 3.",
            "18 − 6 = 12. Now it reads 40 − 12 − 3.",
          ),
          visual: { kind: "term", expr: "40 − 12 − 3", highlight: "12" },
        },
        {
          caption: t(
            "Oder die Klammer auflösen: Das Minus dreht beide Vorzeichen um — aus − (18 − 6) wird − 18 + 6.",
            "Oppure sciogli la parentesi: il meno ribalta entrambi i segni — da − (18 − 6) diventa − 18 + 6.",
            "Or dissolve the bracket: the minus flips both signs — − (18 − 6) becomes − 18 + 6.",
          ),
          visual: { kind: "term", expr: "40 − 18 + 6 − 3", highlight: "− 18 + 6" },
        },
        {
          caption: t(
            "Von links nach rechts: 40 − 18 = 22, dann 22 + 6 − 3.",
            "Da sinistra a destra: 40 − 18 = 22, poi 22 + 6 − 3.",
            "Left to right: 40 − 18 = 22, then 22 + 6 − 3.",
          ),
          visual: { kind: "term", expr: "22 + 6 − 3", highlight: "22 + 6" },
        },
        {
          caption: t(
            "28 − 3 = 25. Beide Wege geben 25 — aber 40 − 18 − 6 − 3 = 13 wäre falsch, weil das Minus nur auf das erste Glied angewendet wurde.",
            "28 − 3 = 25. Entrambe le strade danno 25 — ma 40 − 18 − 6 − 3 = 13 sarebbe sbagliato, perché il meno è stato applicato solo al primo Glied.",
            "28 − 3 = 25. Both ways give 25 — but 40 − 18 − 6 − 3 = 13 would be wrong, because the minus was applied to the first Glied only.",
          ),
          visual: { kind: "term", expr: "28 − 3 = 25", highlight: "25", note: "≠ 13" },
        },
      ],
      example: {
        question: t(
          "Berechne 50 − (20 − (8 − 3)).",
          "Calcola 50 − (20 − (8 − 3)).",
          "Calculate 50 − (20 − (8 − 3)).",
        ),
        steps: [
          t("Innerste Klammer zuerst: 8 − 3 = 5. Jetzt: 50 − (20 − 5).",
            "Prima la parentesi più interna: 8 − 3 = 5. Ora: 50 − (20 − 5).",
            "Innermost bracket first: 8 − 3 = 5. Now: 50 − (20 − 5)."),
          t("Dann die äußere Klammer: 20 − 5 = 15. Jetzt: 50 − 15.",
            "Poi la parentesi esterna: 20 − 5 = 15. Ora: 50 − 15.",
            "Then the outer bracket: 20 − 5 = 15. Now: 50 − 15."),
          t("50 − 15 = 35.",
            "50 − 15 = 35.",
            "50 − 15 = 35."),
        ],
      },
      mistake: t(
        "„25 − (9 − 4) = 25 − 9 − 4 = 12.“ Nein! Das Minus vor der Klammer gehört zu beiden Gliedern: 25 − 9 + 4 = 20. Oder rechne erst die Klammer aus: 9 − 4 = 5, 25 − 5 = 20.",
        "«25 − (9 − 4) = 25 − 9 − 4 = 12.» No! Il meno davanti alla parentesi appartiene a entrambi i Glieder: 25 − 9 + 4 = 20. Oppure calcola prima la parentesi: 9 − 4 = 5, 25 − 5 = 20.",
        "'25 − (9 − 4) = 25 − 9 − 4 = 12.' No! The minus in front of the bracket belongs to both Glieder: 25 − 9 + 4 = 20. Or calculate the bracket first: 9 − 4 = 5, 25 − 5 = 20.",
      ),
      remember: [
        t("Reihenfolge: Klammern, dann Punkt, dann Strich.",
          "Ordine: parentesi, poi Punkt, poi Strich.",
          "Order: brackets, then Punkt, then Strich."),
        t("Minus vor der Klammer dreht jedes Vorzeichen darin um.",
          "Il meno davanti alla parentesi ribalta ogni segno dentro.",
          "A minus in front of a bracket flips every sign inside."),
        t("Verschachtelte Klammern: von innen nach außen.",
          "Parentesi annidate: dall'interno verso l'esterno.",
          "Nested brackets: from the inside out."),
      ],
      check: {
        question: t("Was ist 30 − (12 − 5)?", "Quanto fa 30 − (12 − 5)?", "What is 30 − (12 − 5)?"),
        options: ["13", "23", "17", "7"],
        answer: 1,
        explain: t(
          "Klammer zuerst: 12 − 5 = 7, dann 30 − 7 = 23. Oder auflösen: 30 − 12 + 5 = 23. 30 − 12 − 5 = 13 wäre der Fehler mit dem halben Minus.",
          "Prima la parentesi: 12 − 5 = 7, poi 30 − 7 = 23. Oppure sciogli: 30 − 12 + 5 = 23. 30 − 12 − 5 = 13 sarebbe l'errore del meno a metà.",
          "Bracket first: 12 − 5 = 7, then 30 − 7 = 23. Or dissolve: 30 − 12 + 5 = 23. 30 − 12 − 5 = 13 would be the half-minus mistake.",
        ),
      },
    },
    {
      id: "532-distributivgesetz",
      minutes: 14,
      title: t(
        "Distributivgesetz: clever im Kopf rechnen",
        "Distributività: calcolare a mente in modo furbo",
        "The distributive law: smart mental maths",
      ),
      hook: t(
        "7 · 98 im Kopf? Schriftlich geht es, aber clever geht es schneller: 98 ist fast 100. Wer den Trick kennt, rechnet 7 · 100 − 7 · 2 = 686 in wenigen Sekunden.",
        "7 · 98 a mente? In colonna si può, ma in modo furbo è più veloce: 98 è quasi 100. Chi conosce il trucco calcola 7 · 100 − 7 · 2 = 686 in pochi secondi.",
        "7 · 98 in your head? Column method works, but smart is faster: 98 is almost 100. If you know the trick, you calculate 7 · 100 − 7 · 2 = 686 in a few seconds.",
      ),
      explain: [
        t(
          "Das Distributivgesetz sagt: a · (b + c) = a · b + a · c und a · (b − c) = a · b − a · c. Der Faktor a wird auf beide Glieder in der Klammer verteilt — wie ein Briefträger, der an jeder Tür klingelt, nicht nur an der ersten.",
          "Il Distributivgesetz (proprietà distributiva) dice: a · (b + c) = a · b + a · c e a · (b − c) = a · b − a · c. Il fattore a viene distribuito su entrambi i Glieder nella parentesi — come un postino che suona a ogni porta, non solo alla prima.",
          "The Distributivgesetz (distributive law) says: a · (b + c) = a · b + a · c and a · (b − c) = a · b − a · c. The factor a is distributed over both Glieder in the bracket — like a postman who rings at every door, not just the first.",
        ),
        t(
          "Für Kopfrechnen zerlegst du eine Zahl in glatte Teile: 7 · 98 = 7 · (100 − 2) = 7 · 100 − 7 · 2 = 700 − 14 = 686. Genauso: 6 · 102 = 6 · 100 + 6 · 2 = 612 und 9 · 49 = 9 · 50 − 9 = 441.",
          "Per calcolare a mente scomponi un numero in parti tonde: 7 · 98 = 7 · (100 − 2) = 7 · 100 − 7 · 2 = 700 − 14 = 686. Allo stesso modo: 6 · 102 = 6 · 100 + 6 · 2 = 612 e 9 · 49 = 9 · 50 − 9 = 441.",
          "For mental maths you split a number into smooth parts: 7 · 98 = 7 · (100 − 2) = 7 · 100 − 7 · 2 = 700 − 14 = 686. Likewise: 6 · 102 = 6 · 100 + 6 · 2 = 612 and 9 · 49 = 9 · 50 − 9 = 441.",
        ),
        t(
          "Rückwärts heißt das Ausklammern: Steht derselbe Faktor in beiden Gliedern, ziehst du ihn heraus. 13 · 7 + 13 · 3 = 13 · (7 + 3) = 13 · 10 = 130. Aus einer schweren Rechnung wird eine leichte — wenn du den gemeinsamen Faktor siehst.",
          "Al contrario si chiama Ausklammern (raccogliere): se lo stesso fattore sta in entrambi i Glieder, lo tiri fuori. 13 · 7 + 13 · 3 = 13 · (7 + 3) = 13 · 10 = 130. Un calcolo difficile diventa facile — se vedi il fattore comune.",
          "Backwards it is called Ausklammern (factoring out): if the same factor stands in both Glieder, you pull it out. 13 · 7 + 13 · 3 = 13 · (7 + 3) = 13 · 10 = 130. A hard calculation becomes an easy one — if you spot the common factor.",
        ),
      ],
      terms: [
        { de: "Distributivgesetz", gloss: t("a · (b + c) = a · b + a · c.", "a · (b + c) = a · b + a · c.", "a · (b + c) = a · b + a · c.") },
        { de: "ausmultiplizieren", gloss: t("Faktor auf alle Glieder verteilen.", "Distribuire il fattore su tutti i Glieder.", "Distribute the factor over all Glieder.") },
        { de: "Ausklammern", gloss: t("Gemeinsamen Faktor herausziehen.", "Raccogliere il fattore comune.", "Factor out the common factor.") },
      ],
      animation: [
        {
          caption: t(
            "Aufgabe: 7 · 98. Die 98 liegt nahe bei einer glatten Zahl.",
            "Esercizio: 7 · 98. Il 98 è vicino a un numero tondo.",
            "Task: 7 · 98. 98 is close to a smooth number.",
          ),
          visual: { kind: "term", expr: "7 · 98", highlight: "98" },
        },
        {
          caption: t(
            "Zerlege 98 = 100 − 2. Jetzt steht da 7 · (100 − 2).",
            "Scomponi 98 = 100 − 2. Ora c'è scritto 7 · (100 − 2).",
            "Split 98 = 100 − 2. Now it reads 7 · (100 − 2).",
          ),
          visual: { kind: "term", expr: "7 · (100 − 2)", highlight: "(100 − 2)" },
        },
        {
          caption: t(
            "Distributivgesetz: Die 7 gehört zu beiden Gliedern: 7 · 100 − 7 · 2.",
            "Distributività: il 7 appartiene a entrambi i Glieder: 7 · 100 − 7 · 2.",
            "Distributive law: the 7 belongs to both Glieder: 7 · 100 − 7 · 2.",
          ),
          visual: { kind: "term", expr: "7 · 100 − 7 · 2", highlight: "7 · 100" },
        },
        {
          caption: t(
            "700 − 14. Beide Teile sind leicht im Kopf zu rechnen.",
            "700 − 14. Entrambe le parti sono facili da calcolare a mente.",
            "700 − 14. Both parts are easy to calculate in your head.",
          ),
          visual: { kind: "term", expr: "700 − 14", highlight: "700 − 14" },
        },
        {
          caption: t(
            "700 − 14 = 686. Fertig — ganz ohne schriftliches Malnehmen.",
            "700 − 14 = 686. Fatto — senza nessuna moltiplicazione in colonna.",
            "700 − 14 = 686. Done — without any column multiplication.",
          ),
          visual: { kind: "term", expr: "7 · 98 = 686", highlight: "686" },
        },
      ],
      example: {
        question: t(
          "Berechne clever: 13 · 7 + 13 · 3.",
          "Calcola in modo furbo: 13 · 7 + 13 · 3.",
          "Calculate smartly: 13 · 7 + 13 · 3.",
        ),
        steps: [
          t("In beiden Gliedern steht der Faktor 13. Ausklammern: 13 · (7 + 3).",
            "In entrambi i Glieder c'è il fattore 13. Raccogli (Ausklammern): 13 · (7 + 3).",
            "Both Glieder contain the factor 13. Factor out (Ausklammern): 13 · (7 + 3)."),
          t("7 + 3 = 10, also 13 · 10.",
            "7 + 3 = 10, quindi 13 · 10.",
            "7 + 3 = 10, so 13 · 10."),
          t("13 · 10 = 130. Probe: 91 + 39 = 130. Stimmt.",
            "13 · 10 = 130. Prova: 91 + 39 = 130. Torna.",
            "13 · 10 = 130. Check: 91 + 39 = 130. Correct."),
        ],
      },
      mistake: t(
        "„7 · 98 = 7 · 100 − 2 = 698.“ Fast — aber die 7 gehört auch zum zweiten Glied: 7 · 100 − 7 · 2 = 686. Wer den Faktor nur auf das erste Glied verteilt, verliert einen Teil der Rechnung.",
        "«7 · 98 = 7 · 100 − 2 = 698.» Quasi — ma il 7 appartiene anche al secondo Glied: 7 · 100 − 7 · 2 = 686. Chi distribuisce il fattore solo sul primo Glied perde un pezzo del calcolo.",
        "'7 · 98 = 7 · 100 − 2 = 698.' Almost — but the 7 also belongs to the second Glied: 7 · 100 − 7 · 2 = 686. Distributing the factor over the first Glied only loses part of the calculation.",
      ),
      remember: [
        t("a · (b − c) = a · b − a · c: Der Faktor trifft jedes Glied.",
          "a · (b − c) = a · b − a · c: il fattore colpisce ogni Glied.",
          "a · (b − c) = a · b − a · c: the factor hits every Glied."),
        t("Zerlege in glatte Zahlen: 98 = 100 − 2, 49 = 50 − 1.",
          "Scomponi in numeri tondi: 98 = 100 − 2, 49 = 50 − 1.",
          "Split into smooth numbers: 98 = 100 − 2, 49 = 50 − 1."),
        t("Gemeinsamer Faktor? Ausklammern macht es leicht: 13 · 7 + 13 · 3 = 13 · 10.",
          "Fattore comune? Raccoglierlo rende tutto facile: 13 · 7 + 13 · 3 = 13 · 10.",
          "Common factor? Factoring out makes it easy: 13 · 7 + 13 · 3 = 13 · 10."),
      ],
      check: {
        question: t(
          "Welche Zerlegung hilft bei 8 · 99?",
          "Quale scomposizione aiuta con 8 · 99?",
          "Which decomposition helps with 8 · 99?",
        ),
        options: ["8 · 100 − 1", "8 · 100 − 8 · 1", "8 · 90 − 8 · 9", "8 · 100 + 8 · 1"],
        answer: 1,
        explain: t(
          "99 = 100 − 1, also 8 · 99 = 8 · 100 − 8 · 1 = 800 − 8 = 792. Die 8 gehört zu beiden Gliedern.",
          "99 = 100 − 1, quindi 8 · 99 = 8 · 100 − 8 · 1 = 800 − 8 = 792. L'8 appartiene a entrambi i Glieder.",
          "99 = 100 − 1, so 8 · 99 = 8 · 100 − 8 · 1 = 800 − 8 = 792. The 8 belongs to both Glieder.",
        ),
      },
    },
    {
      id: "532-ueberschlag-rueckwaerts",
      minutes: 15,
      title: t(
        "Überschlag und Rückwärtsarbeiten",
        "Stima e lavoro al contrario",
        "Estimating and working backwards",
      ),
      hook: t(
        "Zwei Werkzeuge, die dich vor fast jedem Fehler retten: erst schätzen, dann rechnen — und bei „Ich denke mir eine Zahl“ einfach rückwärts laufen.",
        "Due strumenti che ti salvano da quasi ogni errore: prima stimare, poi calcolare — e con «penso un numero» basta camminare al contrario.",
        "Two tools that save you from almost every mistake: estimate first, then calculate — and with 'I'm thinking of a number', simply walk backwards.",
      ),
      explain: [
        t(
          "Bei einer Überschlagsrechnung rundest du alle Zahlen auf glatte Werte und rechnest damit: 48 · 21 ≈ 50 · 20 = 1.000. Das genaue Ergebnis ist 1.008 — es muss in der Nähe deiner Schätzung liegen. Kommt beim genauen Rechnen 208 oder 10.080 heraus, weißt du sofort: Da ist etwas falsch, ohne neu zu rechnen.",
          "In una Überschlagsrechnung (stima) arrotondi tutti i numeri a valori tondi e calcoli con quelli: 48 · 21 ≈ 50 · 20 = 1.000. Il risultato esatto è 1.008 — deve stare vicino alla tua stima. Se nel calcolo esatto viene 208 o 10.080, sai subito che qualcosa è sbagliato, senza ricalcolare.",
          "In an Überschlagsrechnung (estimate) you round all numbers to smooth values and calculate with those: 48 · 21 ≈ 50 · 20 = 1.000. The exact result is 1.008 — it must lie close to your estimate. If the exact calculation gives 208 or 10.080, you know at once something is wrong, without recalculating.",
        ),
        t(
          "Beim Rückwärtsarbeiten startest du beim Ergebnis und machst jede Rechnung rückgängig — in umgekehrter Reihenfolge und mit der Gegenrechnung: Aus + wird −, aus − wird +, aus · wird :, aus : wird ·. „Zahl · 3 + 5 = 26“ rückwärts: 26 − 5 = 21, 21 : 3 = 7. Die gedachte Zahl ist 7.",
          "Nel Rückwärtsarbeiten (lavoro al contrario) parti dal risultato e annulli ogni operazione — in ordine inverso e con l'operazione opposta: + diventa −, − diventa +, · diventa :, : diventa ·. «Numero · 3 + 5 = 26» al contrario: 26 − 5 = 21, 21 : 3 = 7. Il numero pensato è 7.",
          "In Rückwärtsarbeiten (working backwards) you start at the result and undo each step — in reverse order and with the inverse operation: + becomes −, − becomes +, · becomes :, : becomes ·. 'Number · 3 + 5 = 26' backwards: 26 − 5 = 21, 21 : 3 = 7. The number is 7.",
        ),
        t(
          "Beide Werkzeuge gehören zusammen: Vorwärtsarbeiten heißt, von den gegebenen Zahlen zum Ergebnis zu rechnen. Bei Sachaufgaben fragst du dich zuerst: Was ist gegeben, was ist gesucht — und rechne ich vorwärts oder rückwärts? Am Ende steht immer die Probe: Setze dein Ergebnis ein und prüfe, ob die Aufgabe aufgeht. Und der Überschlag sagt dir, ob die Größe überhaupt stimmen kann.",
          "I due strumenti vanno insieme: Vorwärtsarbeiten significa calcolare dai numeri dati verso il risultato. Nei problemi (Sachaufgaben) prima chiediti: cosa è dato, cosa è cercato — e calcolo in avanti o al contrario? Alla fine c'è sempre la Probe (prova): inserisci il tuo risultato e controlla se il problema torna. E la stima ti dice se la grandezza può essere giusta.",
          "Both tools belong together: Vorwärtsarbeiten means calculating from the given numbers towards the result. In word problems (Sachaufgaben) first ask yourself: what is given, what is wanted — and do I calculate forwards or backwards? At the end there is always the Probe (check): put your result back in and see whether the problem works out. And the estimate tells you whether the size can be right at all.",
        ),
      ],
      terms: [
        { de: "Überschlagsrechnung", gloss: t("Mit gerundeten Zahlen schätzen.", "Stimare con numeri arrotondati.", "Estimate with rounded numbers.") },
        { de: "Rückwärtsarbeiten", gloss: t("Vom Ergebnis zurück zum Anfang.", "Dal risultato indietro all'inizio.", "From the result back to the start.") },
        { de: "Probe", gloss: t("Ergebnis einsetzen und prüfen.", "Inserire il risultato e controllare.", "Put the result back in and check.") },
      ],
      animation: [
        {
          caption: t(
            "Überschlag zu 48 · 21: Runde auf glatte Zahlen — 50 · 20.",
            "Stima di 48 · 21: arrotonda a numeri tondi — 50 · 20.",
            "Estimate for 48 · 21: round to smooth numbers — 50 · 20.",
          ),
          visual: { kind: "term", expr: "50 · 20 = 1.000", highlight: "50 · 20" },
        },
        {
          caption: t(
            "Genau gerechnet: 48 · 21 = 1.008. Das liegt nahe bei 1.000 — die Kontrolle passt.",
            "Calcolato esattamente: 48 · 21 = 1.008. È vicino a 1.000: il controllo torna.",
            "Calculated exactly: 48 · 21 = 1.008. That is close to 1.000 — the check works.",
          ),
          visual: { kind: "term", expr: "48 · 21 = 1.008", highlight: "1.008" },
        },
        {
          caption: t(
            "Jetzt rückwärts: Eine Zahl · 3 + 5 ergibt 26. Letzte Rechnung war + 5, also zuerst − 5.",
            "Ora al contrario: un numero · 3 + 5 dà 26. L'ultima operazione era + 5, quindi prima − 5.",
            "Now backwards: a number · 3 + 5 gives 26. The last step was + 5, so first − 5.",
          ),
          visual: { kind: "term", expr: "(26 − 5) : 3", highlight: "(26 − 5)" },
        },
        {
          caption: t(
            "26 − 5 = 21. Davor war · 3, also jetzt : 3 — 21 : 3 = 7.",
            "26 − 5 = 21. Prima c'era · 3, quindi ora : 3 — 21 : 3 = 7.",
            "26 − 5 = 21. Before that was · 3, so now : 3 — 21 : 3 = 7.",
          ),
          visual: { kind: "term", expr: "21 : 3 = 7", highlight: "21 : 3" },
        },
        {
          caption: t(
            "Probe vorwärts: 7 · 3 + 5 = 26. Stimmt — die gedachte Zahl ist 7.",
            "Prova in avanti: 7 · 3 + 5 = 26. Torna — il numero pensato è 7.",
            "Check forwards: 7 · 3 + 5 = 26. Correct — the number is 7.",
          ),
          visual: { kind: "term", expr: "7 · 3 + 5 = 26", highlight: "26" },
        },
      ],
      example: {
        question: t(
          "3 gleich schwere Kisten stehen mit 5 kg Verpackung auf der Waage: zusammen 47 kg. Wie schwer ist eine Kiste?",
          "3 casse dello stesso peso stanno sulla bilancia con 5 kg di imballaggio: in totale 47 kg. Quanto pesa una cassa?",
          "3 crates of equal weight stand on the scales with 5 kg of packaging: 47 kg in total. How heavy is one crate?",
        ),
        steps: [
          t("Überschlag zuerst: 47 : 3 ≈ 45 : 3 = 15. Eine Kiste wiegt also etwas weniger als 15 kg.",
            "Prima la stima: 47 : 3 ≈ 45 : 3 = 15. Una cassa pesa quindi un po' meno di 15 kg.",
            "Estimate first: 47 : 3 ≈ 45 : 3 = 15. So one crate weighs a bit less than 15 kg."),
          t("Rückwärts: Verpackung weg: 47 − 5 = 42 kg für alle drei Kisten.",
            "Al contrario: via l'imballaggio: 47 − 5 = 42 kg per tutte e tre le casse.",
            "Backwards: remove the packaging: 47 − 5 = 42 kg for all three crates."),
          t("42 : 3 = 14 kg pro Kiste. Probe: 3 · 14 + 5 = 47. Stimmt — und 14 liegt nahe bei der Schätzung 15.",
            "42 : 3 = 14 kg per cassa. Prova: 3 · 14 + 5 = 47. Torna — e 14 è vicino alla stima 15.",
            "42 : 3 = 14 kg per crate. Check: 3 · 14 + 5 = 47. Correct — and 14 is close to the estimate 15."),
        ],
      },
      mistake: t(
        "„Überschlag? Brauche ich nicht, ich rechne gleich genau.“ Und dann steht da 48 · 21 = 208 — ein vergessener Übertrag, den niemand bemerkt. Mit dem Überschlag 50 · 20 = 1.000 hättest du sofort gesehen: 208 kann nicht stimmen.",
        "«La stima? Non mi serve, calcolo subito esattamente.» E poi viene 48 · 21 = 208 — un riporto dimenticato che nessuno nota. Con la stima 50 · 20 = 1.000 avresti visto subito: 208 non può essere giusto.",
        "'An estimate? I don't need one, I'll calculate exactly straight away.' And then it says 48 · 21 = 208 — a forgotten carry that nobody notices. With the estimate 50 · 20 = 1.000 you would have seen at once: 208 cannot be right.",
      ),
      remember: [
        t("Erst schätzen, dann rechnen, dann vergleichen: Liegt das Ergebnis nahe beim Überschlag?",
          "Prima stima, poi calcola, poi confronta: il risultato è vicino alla stima?",
          "Estimate first, then calculate, then compare: is the result close to the estimate?"),
        t("Rückwärts: umgekehrte Reihenfolge, Gegenrechnung (+ ↔ −, · ↔ :).",
          "Al contrario: ordine inverso, operazione opposta (+ ↔ −, · ↔ :).",
          "Backwards: reverse order, inverse operation (+ ↔ −, · ↔ :)."),
        t("Am Ende immer die Probe: Ergebnis einsetzen — geht die Aufgabe auf?",
          "Alla fine sempre la Probe: inserisci il risultato — il problema torna?",
          "Always the Probe at the end: put the result back in — does the problem work out?"),
      ],
      check: {
        question: t(
          "Welcher Überschlag passt zu 61 · 19?",
          "Quale stima si adatta a 61 · 19?",
          "Which estimate fits 61 · 19?",
        ),
        options: ["≈ 120", "≈ 600", "≈ 1.200", "≈ 12.000"],
        answer: 2,
        explain: t(
          "61 ≈ 60 und 19 ≈ 20, also 60 · 20 = 1.200. Genau sind es 1.159 — nahe bei der Schätzung.",
          "61 ≈ 60 e 19 ≈ 20, quindi 60 · 20 = 1.200. Esattamente fa 1.159 — vicino alla stima.",
          "61 ≈ 60 and 19 ≈ 20, so 60 · 20 = 1.200. Exactly it is 1.159 — close to the estimate.",
        ),
      },
    },
  ],
};
