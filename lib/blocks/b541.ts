// Blocco 5.4.1 "Geld, Länge, Masse und Zeit" (ca. 18 Std., LehrplanPLUS).
// 4 lezioni: Geld/Länge, Masse/Zeit, Dreisatz, Maßstab/Schätzen.
// Virgola decimale tedesca in tutti i testi (anche IT/EN), termini tedeschi.
import { t, type Block } from "../types.ts";

export const block541: Block = {
  code: "5.4.1",
  nameDe: "Geld, Länge, Masse und Zeit",
  hours: 18,
  short: t(
    "Mit Geld, Längen, Massen und Zeiten rechnen: Einheiten umrechnen, Dreisatz, Maßstab — und sinnvoll schätzen.",
    "Calcolare con soldi, lunghezze, masse e tempi: convertire le unità, Dreisatz, scala (Maßstab) — e stimare con buon senso.",
    "Calculating with money, lengths, masses and times: converting units, rule of three, scale — and estimating sensibly.",
  ),
  available: true,
  labTitle: t("Markt und Maße", "Mercato e misure", "Market and measures"),
  labXp: 70,
  labGoal: t(
    "Kaufe am Marktstand alle 5 Artikel deiner Einkaufsliste und bleibe dabei unter 20,00 €. Rechne danach 3 gekaufte Mengen in andere Einheiten um und das Wechselgeld aus. Zum Schluss löst du einen Dreisatz, eine Maßstab-Aufgabe und eine Zeit-Aufgabe. Schaffst du alle 3 Runden, gibt es 70 XP.",
    "Compra al banco del mercato tutti e 5 gli articoli della tua lista restando sotto i 20,00 €. Poi converti 3 quantità comprate in altre unità e calcola il resto. Alla fine risolvi un Dreisatz, un esercizio di scala (Maßstab) e uno sul tempo. Se superi tutti e 3 i round, guadagni 70 XP.",
    "Buy all 5 items on your shopping list at the market stall and stay under 20,00 €. Then convert 3 bought amounts into other units and work out the change. Finally solve a rule-of-three, a scale (Maßstab) and a time problem. Clear all 3 rounds to earn 70 XP.",
  ),
  prerequisites: ["5.1.1"],
  lessons: [
    {
      id: "541-geld-laenge",
      minutes: 15,
      title: t(
        "Geld und Länge: Einheiten und Kommaschreibweise",
        "Soldi e lunghezza: unità e scrittura con la virgola",
        "Money and length: units and comma notation",
      ),
      hook: t(
        "Am Marktstand steht 3,45 € auf dem Schild, und du bist 1,75 m groß. Warum steht da ein Komma — und wie viele Cent sind 3,45 € eigentlich?",
        "Al banco del mercato il cartello dice 3,45 €, e tu sei alto 1,75 m. Perché c'è una virgola — e quanti centesimi sono davvero 3,45 €?",
        "The market sign says 3,45 €, and you are 1,75 m tall. Why is there a comma — and how many cents is 3,45 € really?",
      ),
      explain: [
        t(
          "Eine Größe besteht aus Maßzahl und Einheit: Bei 1,75 m ist 1,75 die Maßzahl und m die Einheit. Ohne Einheit ist die Zahl wertlos — 175 kann Zentimeter, Meter oder Euro bedeuten.",
          "Una grandezza (Größe) è fatta di numero (Maßzahl) e unità (Einheit): in 1,75 m, 1,75 è la Maßzahl e m è l'unità. Senza unità il numero non vale niente — 175 può essere centimetri, metri o euro.",
          "A quantity (Größe) is a number (Maßzahl) plus a unit (Einheit): in 1,75 m, 1,75 is the Maßzahl and m is the unit. Without a unit the number is worthless — 175 could be centimetres, metres or euros.",
        ),
        t(
          "Beim Geld gilt 1 € = 100 ct. Darum hat der Preis zwei Stellen nach dem Komma: 3,45 € sind 3 Euro und 45 Cent, also 345 ct. Auch 3,40 € schreibt man mit der Null, damit man die 40 Cent sieht.",
          "Con i soldi vale 1 € = 100 ct. Perciò il prezzo ha due cifre dopo la virgola: 3,45 € sono 3 euro e 45 centesimi, cioè 345 ct. Anche 3,40 € si scrive con lo zero, così si vedono i 40 centesimi.",
          "With money, 1 € = 100 ct. That is why prices have two digits after the comma: 3,45 € is 3 euros and 45 cents, that is 345 ct. You also write 3,40 € with the zero so the 40 cents stay visible.",
        ),
        t(
          "Bei Längen hilft die Einheiten-Leiter: km, m, dm, cm, mm. Von einer Stufe zur nächsten ist der Faktor fast immer 10 — nur von km zu m ist er 1.000. Von der größeren zur kleineren Einheit nimmst du mal, umgekehrt teilst du: 1,75 m = 175 cm, aber 250 cm = 2,50 m.",
          "Per le lunghezze aiuta la scala delle unità: km, m, dm, cm, mm. Da un gradino all'altro il fattore è quasi sempre 10 — solo da km a m è 1.000. Dall'unità più grande alla più piccola moltiplichi, al contrario dividi: 1,75 m = 175 cm, ma 250 cm = 2,50 m.",
          "For lengths, the unit ladder helps: km, m, dm, cm, mm. From one step to the next the factor is almost always 10 — only from km to m it is 1.000. Bigger unit to smaller: multiply; the other way: divide. So 1,75 m = 175 cm, but 250 cm = 2,50 m.",
        ),
      ],
      terms: [
        { de: "Größe", gloss: t("Maßzahl plus Einheit, zum Beispiel 1,75 m.", "Numero più unità, per esempio 1,75 m.", "Number plus unit, for example 1,75 m.") },
        { de: "Einheit", gloss: t("Womit gemessen wird: m, cm, €, ct.", "Con cosa si misura: m, cm, €, ct.", "What you measure with: m, cm, €, ct.") },
        { de: "Maßzahl", gloss: t("Die Zahl vor der Einheit.", "Il numero davanti all'unità.", "The number in front of the unit.") },
        { de: "umrechnen", gloss: t("Dieselbe Größe in einer anderen Einheit schreiben.", "Scrivere la stessa grandezza in un'altra unità.", "Writing the same quantity in a different unit.") },
      ],
      animation: [
        {
          caption: t(
            "Die Leiter der Längeneinheiten: km, m, dm, cm, mm. Zwischen den Stufen steht der Faktor.",
            "La scala delle unità di lunghezza: km, m, dm, cm, mm. Tra i gradini c'è il fattore.",
            "The length ladder: km, m, dm, cm, mm. The factor sits between the steps.",
          ),
          visual: {
            kind: "ladder", highlight: 1,
            steps: [
              { label: "km", factor: "× 1.000" }, { label: "m", factor: "× 10" },
              { label: "dm", factor: "× 10" }, { label: "cm", factor: "× 10" }, { label: "mm" },
            ],
          },
        },
        {
          caption: t(
            "Du bist 1,75 m groß. Von m zu cm sind es zwei Stufen: mal 10 und nochmal mal 10, also mal 100. Das sind 175 cm.",
            "Sei alto 1,75 m. Da m a cm sono due gradini: per 10 e ancora per 10, cioè per 100. Sono 175 cm.",
            "You are 1,75 m tall. From m to cm is two steps: times 10 and times 10 again, so times 100. That is 175 cm.",
          ),
          visual: {
            kind: "ladder", highlight: 1,
            steps: [{ label: "1,75 m", factor: "× 100" }, { label: "175 cm" }],
          },
        },
        {
          caption: t(
            "Beim Geld ist es genauso: 1 € = 100 ct, also sind 3,45 € genau 345 ct. Das Komma wandert zwei Stellen nach rechts.",
            "Con i soldi è uguale: 1 € = 100 ct, quindi 3,45 € sono esattamente 345 ct. La virgola si sposta di due posti a destra.",
            "Money works the same way: 1 € = 100 ct, so 3,45 € is exactly 345 ct. The comma moves two places to the right.",
          ),
          visual: {
            kind: "ladder", highlight: 1,
            steps: [{ label: "3,45 €", factor: "× 100" }, { label: "345 ct" }],
          },
        },
        {
          caption: t(
            "Umgekehrt teilst du: Ein Band ist 250 cm lang. 250 : 100 = 2,50, also 2,50 m. Die Maßzahl wird kleiner, die Einheit größer.",
            "Al contrario dividi: un nastro è lungo 250 cm. 250 : 100 = 2,50, cioè 2,50 m. Il numero diventa più piccolo, l'unità più grande.",
            "The other way you divide: a ribbon is 250 cm long. 250 : 100 = 2,50, so 2,50 m. The number gets smaller, the unit gets bigger.",
          ),
          visual: {
            kind: "ladder", highlight: 1,
            steps: [{ label: "250 cm", factor: ": 100" }, { label: "2,50 m" }],
          },
        },
        {
          caption: t(
            "Zum Vergleich: Ein Kind ist etwa 1,40 m groß, eine Tür etwa 2 m. Dieselbe Einheit macht den Vergleich leicht.",
            "Per confrontare: un bambino è alto circa 1,40 m, una porta circa 2 m. La stessa unità rende il confronto facile.",
            "For comparison: a child is about 1,40 m tall, a door about 2 m. The same unit makes comparing easy.",
          ),
          visual: {
            kind: "bars", unit: "m",
            items: [
              { label: "Kind", value: 1.4, tone: "a" },
              { label: "Tür", value: 2, tone: "b" },
              { label: "Auto (Länge)", value: 4.5, tone: "c" },
            ],
          },
        },
      ],
      example: {
        question: t(
          "Ein Geschenkband ist 2,35 m lang. Wie viele Zentimeter sind das?",
          "Un nastro da regalo è lungo 2,35 m. Quanti centimetri sono?",
          "A gift ribbon is 2,35 m long. How many centimetres is that?",
        ),
        steps: [
          t("Umrechnungszahl: 1 m = 100 cm.", "Fattore di conversione: 1 m = 100 cm.", "Conversion: 1 m = 100 cm."),
          t(
            "Von der größeren zur kleineren Einheit: malnehmen. 2,35 · 100 = 235.",
            "Dall'unità più grande alla più piccola: moltiplica. 2,35 · 100 = 235.",
            "Bigger unit to smaller: multiply. 2,35 · 100 = 235.",
          ),
          t(
            "Antwort mit Einheit: Das Band ist 235 cm lang.",
            "Risposta con l'unità: il nastro è lungo 235 cm.",
            "Answer with the unit: the ribbon is 235 cm long.",
          ),
        ],
      },
      mistake: t(
        "„1,75 m sind 17,5 cm, weil man mal 10 rechnet.“ Nein: Von m zu cm sind es zwei Stufen auf der Leiter, also mal 100. 17,5 cm wäre kürzer als ein Bleistift — die Probe mit dem gesunden Menschenverstand verrät den Fehler.",
        "«1,75 m sono 17,5 cm, perché si moltiplica per 10.» No: da m a cm sono due gradini sulla scala, quindi per 100. 17,5 cm sarebbe più corto di una matita — il controllo con il buon senso rivela l'errore.",
        "'1,75 m is 17,5 cm, because you multiply by 10.' No: from m to cm is two steps on the ladder, so times 100. 17,5 cm would be shorter than a pencil — a sanity check exposes the mistake.",
      ),
      remember: [
        t("Größe = Maßzahl + Einheit. Die Einheit gehört immer dazu.", "Grandezza = numero + unità. L'unità ci va sempre.", "Quantity = number + unit. The unit always belongs there."),
        t("1 € = 100 ct und 1 m = 100 cm: Das Komma wandert zwei Stellen.", "1 € = 100 ct e 1 m = 100 cm: la virgola si sposta di due posti.", "1 € = 100 ct and 1 m = 100 cm: the comma moves two places."),
        t("Größere Einheit zu kleinerer: malnehmen. Umgekehrt: teilen.", "Unità grande a piccola: moltiplica. Al contrario: dividi.", "Bigger unit to smaller: multiply. The other way: divide."),
      ],
      check: {
        question: t("Wie viele Cent sind 3,45 €?", "Quanti centesimi sono 3,45 €?", "How many cents is 3,45 €?"),
        options: ["34,5 ct", "345 ct", "3.450 ct", "45 ct"],
        answer: 1,
        explain: t(
          "1 € = 100 ct, also 3,45 · 100 = 345 ct.",
          "1 € = 100 ct, quindi 3,45 · 100 = 345 ct.",
          "1 € = 100 ct, so 3,45 · 100 = 345 ct.",
        ),
      },
    },
    {
      id: "541-masse-zeit",
      minutes: 15,
      title: t(
        "Masse und Zeit: Die 60 statt der 100",
        "Massa e tempo: il 60 invece del 100",
        "Mass and time: 60 instead of 100",
      ),
      hook: t(
        "Ein Film dauert 1,5 h. Sind das 1 Stunde und 50 Minuten? Klingt logisch — ist aber falsch. Warum?",
        "Un film dura 1,5 h. Sono 1 ora e 50 minuti? Sembra logico — ma è sbagliato. Perché?",
        "A film lasts 1,5 h. Is that 1 hour and 50 minutes? It sounds logical — but it is wrong. Why?",
      ),
      explain: [
        t(
          "Bei der Masse ist der Faktor 1.000: 1 t = 1.000 kg und 1 kg = 1.000 g. Also sind 2,5 kg genau 2.500 g, und 750 g sind 0,75 kg. Ein Apfel wiegt etwa 150 g, ein Schulranzen etwa 5 kg, ein Auto etwa 1,2 t.",
          "Con la massa il fattore è 1.000: 1 t = 1.000 kg e 1 kg = 1.000 g. Quindi 2,5 kg sono esattamente 2.500 g, e 750 g sono 0,75 kg. Una mela pesa circa 150 g, uno zaino circa 5 kg, un'auto circa 1,2 t.",
          "With mass the factor is 1.000: 1 t = 1.000 kg and 1 kg = 1.000 g. So 2,5 kg is exactly 2.500 g, and 750 g is 0,75 kg. An apple weighs about 150 g, a school bag about 5 kg, a car about 1,2 t.",
        ),
        t(
          "Bei der Zeit ist alles anders: 1 h = 60 min und 1 min = 60 s. Die Zeit ist kein Hundertersystem! Darum sind 1,5 h nicht 1 h 50 min, sondern 1 h 30 min: Die Hälfte von 60 Minuten ist 30.",
          "Con il tempo è tutto diverso: 1 h = 60 min e 1 min = 60 s. Il tempo non è in base 100! Perciò 1,5 h non sono 1 h 50 min, ma 1 h 30 min: la metà di 60 minuti è 30.",
          "Time is different: 1 h = 60 min and 1 min = 60 s. Time is not a base-100 system! That is why 1,5 h is not 1 h 50 min, but 1 h 30 min: half of 60 minutes is 30.",
        ),
        t(
          "Merk dir die Brüche der Stunde: 0,5 h = 30 min, 0,25 h = 15 min, 0,75 h = 45 min — und sogar 0,1 h = 6 min. Umgekehrt teilst du durch 60: 90 min : 60 = 1,5 h.",
          "Ricorda le frazioni dell'ora: 0,5 h = 30 min, 0,25 h = 15 min, 0,75 h = 45 min — e persino 0,1 h = 6 min. Al contrario dividi per 60: 90 min : 60 = 1,5 h.",
          "Remember the fractions of an hour: 0,5 h = 30 min, 0,25 h = 15 min, 0,75 h = 45 min — and even 0,1 h = 6 min. The other way you divide by 60: 90 min : 60 = 1,5 h.",
        ),
      ],
      terms: [
        { de: "Masse", gloss: t("Wie schwer etwas ist: g, kg, t.", "Quanto pesa qualcosa: g, kg, t.", "How heavy something is: g, kg, t.") },
        { de: "Zeitspanne / Dauer", gloss: t("Wie lange etwas dauert, zum Beispiel 45 min.", "Quanto dura qualcosa, per esempio 45 min.", "How long something lasts, for example 45 min.") },
        { de: "Zeitpunkt", gloss: t("Wann etwas ist, zum Beispiel 9:40 Uhr.", "Quando succede qualcosa, per esempio le 9:40.", "When something is, for example 9:40.") },
      ],
      animation: [
        {
          caption: t(
            "Die Leiter der Masse: t, kg, g. Jede Stufe ist mal 1.000 — nicht mal 10 und nicht mal 100.",
            "La scala della massa: t, kg, g. Ogni gradino è per 1.000 — non per 10 e non per 100.",
            "The mass ladder: t, kg, g. Every step is times 1.000 — not times 10 and not times 100.",
          ),
          visual: {
            kind: "ladder", highlight: 1,
            steps: [
              { label: "t", factor: "× 1.000" }, { label: "kg", factor: "× 1.000" }, { label: "g" },
            ],
          },
        },
        {
          caption: t(
            "2,5 kg Käse sind 2,5 · 1.000 = 2.500 g. Das Komma wandert drei Stellen nach rechts.",
            "2,5 kg di formaggio sono 2,5 · 1.000 = 2.500 g. La virgola si sposta di tre posti a destra.",
            "2,5 kg of cheese is 2,5 · 1.000 = 2.500 g. The comma moves three places to the right.",
          ),
          visual: {
            kind: "ladder", highlight: 1,
            steps: [{ label: "2,5 kg", factor: "× 1.000" }, { label: "2.500 g" }],
          },
        },
        {
          caption: t(
            "Jetzt die Zeit: 1,5 h auf der Uhr. Der Minutenzeiger steht auf der 6 — das sind 30 Minuten, nicht 50.",
            "Ora il tempo: 1,5 h sull'orologio. La lancetta dei minuti è sul 6 — sono 30 minuti, non 50.",
            "Now time: 1,5 h on the clock. The minute hand points at the 6 — that is 30 minutes, not 50.",
          ),
          visual: { kind: "clock", minutes: 90, label: "1,5 h = 1 h 30 min = 90 min" },
        },
        {
          caption: t(
            "Auch 1,25 h kannst du ablesen: ein Viertel von 60 Minuten ist 15, also 1 h 15 min.",
            "Anche 1,25 h si legge sull'orologio: un quarto di 60 minuti è 15, quindi 1 h 15 min.",
            "You can read 1,25 h on the clock too: a quarter of 60 minutes is 15, so 1 h 15 min.",
          ),
          visual: { kind: "clock", minutes: 75, label: "1,25 h = 1 h 15 min = 75 min" },
        },
        {
          caption: t(
            "Die wichtigsten Zeit-Brüche auf einen Blick. Alle entstehen aus der 60, nie aus der 100.",
            "Le frazioni di tempo più importanti in un colpo d'occhio. Nascono tutte dal 60, mai dal 100.",
            "The most important time fractions at a glance. They all come from 60, never from 100.",
          ),
          visual: {
            kind: "table", highlightRow: 2,
            rows: [
              ["Stunden", "Minuten"],
              ["0,5 h", "30 min"],
              ["0,25 h", "15 min"],
              ["0,75 h", "45 min"],
              ["0,1 h", "6 min"],
            ],
          },
        },
      ],
      example: {
        question: t(
          "Ein Film dauert 135 min. Wie viele Stunden und Minuten sind das?",
          "Un film dura 135 min. Quante ore e minuti sono?",
          "A film lasts 135 min. How many hours and minutes is that?",
        ),
        steps: [
          t(
            "Volle Stunden herausnehmen: 2 · 60 min = 120 min stecken in 135 min.",
            "Togli le ore intere: 2 · 60 min = 120 min stanno in 135 min.",
            "Take out full hours: 2 · 60 min = 120 min fit into 135 min.",
          ),
          t(
            "Rest: 135 min − 120 min = 15 min.",
            "Resto: 135 min − 120 min = 15 min.",
            "Remainder: 135 min − 120 min = 15 min.",
          ),
          t(
            "Also dauert der Film 2 h 15 min — als Dezimalzahl 2,25 h.",
            "Quindi il film dura 2 h 15 min — come numero decimale 2,25 h.",
            "So the film lasts 2 h 15 min — as a decimal 2,25 h.",
          ),
        ],
      },
      mistake: t(
        "„1,5 h = 1 h 50 min, weil 0,5 von 100 gleich 50 ist.“ Die Stunde hat aber 60 Minuten, nicht 100. Die Hälfte von 60 ist 30: 1,5 h = 1 h 30 min. Wer mit 100 rechnet, kommt 20 Minuten zu spät.",
        "«1,5 h = 1 h 50 min, perché 0,5 di 100 fa 50.» Ma l'ora ha 60 minuti, non 100. La metà di 60 è 30: 1,5 h = 1 h 30 min. Chi calcola con 100 arriva 20 minuti in ritardo.",
        "'1,5 h = 1 h 50 min, because 0,5 of 100 is 50.' But an hour has 60 minutes, not 100. Half of 60 is 30: 1,5 h = 1 h 30 min. Using 100 makes you 20 minutes late.",
      ),
      remember: [
        t("Masse: 1 kg = 1.000 g und 1 t = 1.000 kg.", "Massa: 1 kg = 1.000 g e 1 t = 1.000 kg.", "Mass: 1 kg = 1.000 g and 1 t = 1.000 kg."),
        t("Zeit: 1 h = 60 min und 1 min = 60 s — nie 100.", "Tempo: 1 h = 60 min e 1 min = 60 s — mai 100.", "Time: 1 h = 60 min and 1 min = 60 s — never 100."),
        t("0,5 h = 30 min, 0,25 h = 15 min, 0,75 h = 45 min.", "0,5 h = 30 min, 0,25 h = 15 min, 0,75 h = 45 min.", "0,5 h = 30 min, 0,25 h = 15 min, 0,75 h = 45 min."),
      ],
      check: {
        question: t("Wie viele Gramm sind 2,5 kg?", "Quanti grammi sono 2,5 kg?", "How many grams is 2,5 kg?"),
        options: ["25 g", "250 g", "2.500 g", "25.000 g"],
        answer: 2,
        explain: t(
          "1 kg = 1.000 g, also 2,5 · 1.000 = 2.500 g.",
          "1 kg = 1.000 g, quindi 2,5 · 1.000 = 2.500 g.",
          "1 kg = 1.000 g, so 2,5 · 1.000 = 2.500 g.",
        ),
      },
    },
    {
      id: "541-dreisatz",
      minutes: 16,
      title: t(
        "Dreisatz: Über die 1 rechnen",
        "Dreisatz: passare dall'1",
        "Rule of three: going via 1",
      ),
      hook: t(
        "4 Hefte kosten 6,00 €. Du brauchst aber 7 Hefte. Raten hilft nicht — aber ein Trick mit der Zahl 1 löst fast jede solche Aufgabe.",
        "4 quaderni costano 6,00 €. Ma a te ne servono 7. Indovinare non aiuta — ma un trucco con il numero 1 risolve quasi ogni esercizio così.",
        "4 notebooks cost 6,00 €. But you need 7 notebooks. Guessing won't help — but a trick with the number 1 solves almost every problem like this.",
      ),
      explain: [
        t(
          "Beim Dreisatz (Schlussrechnung) gehören zwei Größen zusammen: Anzahl und Preis, Menge und Preis, Zeit und Strecke. Verdoppelt sich die eine Größe, verdoppelt sich auch die andere. Das heißt proportional: mehr Stück, mehr Preis — im gleichen Verhältnis.",
          "Nel Dreisatz (Schlussrechnung) due grandezze vanno insieme: quantità e prezzo, peso e prezzo, tempo e strada. Se una raddoppia, raddoppia anche l'altra. Si chiama proporzionale: più pezzi, più prezzo — nella stessa proporzione.",
          "In the rule of three (Dreisatz, Schlussrechnung), two quantities belong together: amount and price, weight and price, time and distance. If one doubles, the other doubles too. That is proportional: more items, more price — in the same ratio.",
        ),
        t(
          "Der Trick heißt: Rechne über die 1. Erst teilst du, um den Wert von einem Stück zu bekommen: 6,00 € : 4 = 1,50 € pro Heft. Dann nimmst du mal die neue Anzahl: 7 · 1,50 € = 10,50 €. Eine Tabelle hält die drei Zeilen ordentlich fest.",
          "Il trucco si chiama: passa dall'1. Prima dividi per trovare il valore di un pezzo: 6,00 € : 4 = 1,50 € a quaderno. Poi moltiplichi per la nuova quantità: 7 · 1,50 € = 10,50 €. Una tabella tiene in ordine le tre righe.",
          "The trick is: go via 1. First divide to get the value of one item: 6,00 € : 4 = 1,50 € per notebook. Then multiply by the new amount: 7 · 1,50 € = 10,50 €. A table keeps the three rows tidy.",
        ),
        t(
          "Am Ende kommt die Probe mit dem gesunden Menschenverstand: 7 Hefte müssen mehr kosten als 4 Hefte, aber nicht doppelt so viel wie 4. 10,50 € liegt zwischen 6,00 € und 12,00 € — das passt. Die Einheiten stehen auf beiden Seiten der Tabelle und dürfen nie vertauscht werden.",
          "Alla fine fai la prova con il buon senso: 7 quaderni devono costare più di 4, ma non il doppio di 4. 10,50 € sta tra 6,00 € e 12,00 € — torna. Le unità stanno ai due lati della tabella e non vanno mai scambiate.",
          "At the end, sanity-check: 7 notebooks must cost more than 4, but not twice as much as 4. 10,50 € lies between 6,00 € and 12,00 € — that fits. The units sit on both sides of the table and must never be swapped.",
        ),
      ],
      terms: [
        { de: "Dreisatz / Schlussrechnung", gloss: t("Von einer Menge über die 1 auf eine andere Menge schließen.", "Da una quantità, passando dall'1, arrivare a un'altra quantità.", "Going from one amount via 1 to another amount.") },
        { de: "proportional", gloss: t("Doppelt so viel auf der einen Seite, doppelt so viel auf der anderen.", "Il doppio da una parte, il doppio dall'altra.", "Twice as much on one side, twice as much on the other.") },
        { de: "Stückpreis", gloss: t("Was ein einziges Stück kostet.", "Quanto costa un singolo pezzo.", "What a single item costs.") },
      ],
      animation: [
        {
          caption: t(
            "Ausgangslage: 4 Hefte kosten 6,00 €. Gesucht ist der Preis für 7 Hefte.",
            "Situazione iniziale: 4 quaderni costano 6,00 €. Cerchiamo il prezzo di 7 quaderni.",
            "Starting point: 4 notebooks cost 6,00 €. We want the price of 7 notebooks.",
          ),
          visual: {
            kind: "table", highlightRow: 1,
            rows: [["Hefte", "Preis"], ["4", "6,00 €"], ["7", "?"]],
          },
        },
        {
          caption: t(
            "Jetzt kommt die entscheidende Zwischenzeile: 1 Heft. Sein Preis ist noch unbekannt.",
            "Ora arriva la riga decisiva in mezzo: 1 quaderno. Il suo prezzo è ancora sconosciuto.",
            "Now the key middle row: 1 notebook. Its price is still unknown.",
          ),
          visual: {
            kind: "table", highlightRow: 2,
            rows: [["Hefte", "Preis"], ["4", "6,00 €"], ["1", "?"], ["7", "?"]],
          },
        },
        {
          caption: t(
            "Teilen: 6,00 € : 4 = 1,50 €. Ein Heft kostet 1,50 €. Das ist der Stückpreis.",
            "Dividi: 6,00 € : 4 = 1,50 €. Un quaderno costa 1,50 €. Questo è il prezzo unitario (Stückpreis).",
            "Divide: 6,00 € : 4 = 1,50 €. One notebook costs 1,50 €. That is the unit price (Stückpreis).",
          ),
          visual: {
            kind: "table", highlightRow: 2,
            rows: [["Hefte", "Preis"], ["4", "6,00 €"], ["1", "1,50 €"], ["7", "?"]],
          },
        },
        {
          caption: t(
            "Malnehmen: 7 · 1,50 € = 10,50 €. Von der 1 geht es zu jeder beliebigen Anzahl.",
            "Moltiplica: 7 · 1,50 € = 10,50 €. Dall'1 si arriva a qualsiasi quantità.",
            "Multiply: 7 · 1,50 € = 10,50 €. From 1 you can reach any amount.",
          ),
          visual: {
            kind: "table", highlightRow: 3,
            rows: [["Hefte", "Preis"], ["4", "6,00 €"], ["1", "1,50 €"], ["7", "10,50 €"]],
          },
        },
        {
          caption: t(
            "Probe: 7 Hefte kosten mehr als 4 Hefte (6,00 €), aber weniger als 8 Hefte (12,00 €). 10,50 € passt genau dazwischen.",
            "Prova: 7 quaderni costano più di 4 (6,00 €), ma meno di 8 (12,00 €). 10,50 € sta esattamente in mezzo.",
            "Check: 7 notebooks cost more than 4 (6,00 €) but less than 8 (12,00 €). 10,50 € fits exactly in between.",
          ),
          visual: {
            kind: "bars", unit: "€",
            items: [
              { label: "4 Hefte", value: 6, tone: "a" },
              { label: "7 Hefte", value: 10.5, tone: "b" },
              { label: "8 Hefte", value: 12, tone: "c" },
            ],
          },
        },
      ],
      example: {
        question: t(
          "3 kg Äpfel kosten 7,50 €. Wie viel kosten 5 kg Äpfel?",
          "3 kg di mele costano 7,50 €. Quanto costano 5 kg di mele?",
          "3 kg of apples cost 7,50 €. How much do 5 kg of apples cost?",
        ),
        steps: [
          t(
            "Über die 1: 1 kg kostet 7,50 € : 3 = 2,50 €.",
            "Passando dall'1: 1 kg costa 7,50 € : 3 = 2,50 €.",
            "Via 1: 1 kg costs 7,50 € : 3 = 2,50 €.",
          ),
          t(
            "5 kg kosten 5 · 2,50 € = 12,50 €.",
            "5 kg costano 5 · 2,50 € = 12,50 €.",
            "5 kg cost 5 · 2,50 € = 12,50 €.",
          ),
          t(
            "Probe: 5 kg kosten mehr als 3 kg (7,50 €) und weniger als 6 kg (15,00 €). 12,50 € passt.",
            "Prova: 5 kg costano più di 3 kg (7,50 €) e meno di 6 kg (15,00 €). 12,50 € torna.",
            "Check: 5 kg cost more than 3 kg (7,50 €) and less than 6 kg (15,00 €). 12,50 € fits.",
          ),
        ],
      },
      mistake: t(
        "Der Dreisatz verkehrt herum: „4 Hefte kosten 6,00 €, also kosten 2 Hefte 6,00 € : 2 · 4 = 12,00 €.“ Weniger Hefte können nicht mehr kosten! Geteilt wird immer durch die gegebene Anzahl, malgenommen mit der gesuchten — und die Probe „mehr oder weniger?“ fängt den Fehler ab.",
        "Il Dreisatz al contrario: «4 quaderni costano 6,00 €, quindi 2 quaderni costano 6,00 € : 2 · 4 = 12,00 €.» Meno quaderni non possono costare di più! Si divide sempre per la quantità data e si moltiplica per quella cercata — e la prova «di più o di meno?» scopre l'errore.",
        "The rule of three upside down: '4 notebooks cost 6,00 €, so 2 notebooks cost 6,00 € : 2 · 4 = 12,00 €.' Fewer notebooks cannot cost more! You always divide by the given amount and multiply by the wanted amount — and the 'more or less?' check catches the mistake.",
      ),
      remember: [
        t("Dreisatz heißt: über die 1 rechnen — erst teilen, dann malnehmen.", "Dreisatz significa: passare dall'1 — prima dividere, poi moltiplicare.", "Rule of three means: go via 1 — first divide, then multiply."),
        t("Mehr Stück heißt mehr Preis. Die Probe prüft: mehr oder weniger?", "Più pezzi significa più prezzo. La prova controlla: di più o di meno?", "More items means more price. The check asks: more or less?"),
        t("Einheiten in der Tabelle nie vertauschen: links Anzahl, rechts Preis.", "Non scambiare mai le unità nella tabella: a sinistra la quantità, a destra il prezzo.", "Never swap the units in the table: amount on the left, price on the right."),
      ],
      check: {
        question: t(
          "5 Brötchen kosten 2,50 €. Wie viel kosten 8 Brötchen?",
          "5 panini costano 2,50 €. Quanto costano 8 panini?",
          "5 bread rolls cost 2,50 €. How much do 8 bread rolls cost?",
        ),
        options: ["3,00 €", "4,00 €", "5,50 €", "20,00 €"],
        answer: 1,
        explain: t(
          "1 Brötchen kostet 2,50 € : 5 = 0,50 €. Also kosten 8 Brötchen 8 · 0,50 € = 4,00 €.",
          "1 panino costa 2,50 € : 5 = 0,50 €. Quindi 8 panini costano 8 · 0,50 € = 4,00 €.",
          "1 roll costs 2,50 € : 5 = 0,50 €. So 8 rolls cost 8 · 0,50 € = 4,00 €.",
        ),
      },
    },
    {
      id: "541-massstab-schaetzen",
      minutes: 15,
      title: t(
        "Maßstab und Schätzen: Von der Karte in die Wirklichkeit",
        "Scala e stime: dalla carta alla realtà",
        "Scale and estimating: from the map to reality",
      ),
      hook: t(
        "Auf der Karte ist der Weg zum Park nur 3 cm lang. In Wirklichkeit läufst du dafür eine Viertelstunde. Wie passt das zusammen?",
        "Sulla carta la strada per il parco è lunga solo 3 cm. Nella realtà ci cammini un quarto d'ora. Come si spiega?",
        "On the map, the way to the park is only 3 cm long. In reality you walk a quarter of an hour. How does that fit together?",
      ),
      explain: [
        t(
          "Der Maßstab 1 : 10.000 bedeutet: 1 cm auf der Karte sind 10.000 cm in Wirklichkeit. Von der Karte zur Wirklichkeit nimmst du mal, von der Wirklichkeit zur Karte teilst du. Danach rechnest du noch in eine passende Einheit um: 10.000 cm sind 100 m.",
          "La scala (Maßstab) 1 : 10.000 significa: 1 cm sulla carta sono 10.000 cm nella realtà. Dalla carta alla realtà moltiplichi, dalla realtà alla carta dividi. Poi converti in un'unità adatta: 10.000 cm sono 100 m.",
          "The scale (Maßstab) 1 : 10.000 means: 1 cm on the map is 10.000 cm in reality. Map to reality: multiply; reality to map: divide. Then convert to a fitting unit: 10.000 cm is 100 m.",
        ),
        t(
          "Beispiel: 3 cm auf der Karte mit Maßstab 1 : 10.000 sind 3 · 10.000 cm = 30.000 cm in Wirklichkeit, also 300 m. Wer die Umrechnung in Meter vergisst, behauptet 30.000 m — das wären 30 km und ein sehr langer Spaziergang.",
          "Esempio: 3 cm sulla carta con scala 1 : 10.000 sono 3 · 10.000 cm = 30.000 cm nella realtà, cioè 300 m. Chi dimentica la conversione in metri dice 30.000 m — sarebbero 30 km e una passeggiata lunghissima.",
          "Example: 3 cm on a map with scale 1 : 10.000 is 3 · 10.000 cm = 30.000 cm in reality, that is 300 m. Forgetting to convert to metres gives 30.000 m — that would be 30 km and a very long walk.",
        ),
        t(
          "Schätzen heißt: mit bekannten Größen vergleichen. Dein Daumen ist etwa 2 cm breit, eine Tür etwa 2 m hoch, ein Apfel wiegt etwa 150 g, ein Schulranzen etwa 5 kg, ein Auto etwa 1,2 t. Mit solchen Vergleichsgrößen erkennst du sofort, ob eine Antwort sinnvoll ist — und ob die Einheit stimmt.",
          "Stimare significa: confrontare con grandezze conosciute. Il tuo pollice è largo circa 2 cm, una porta è alta circa 2 m, una mela pesa circa 150 g, uno zaino circa 5 kg, un'auto circa 1,2 t. Con questi riferimenti capisci subito se una risposta è sensata — e se l'unità è giusta.",
          "Estimating means comparing with sizes you know. Your thumb is about 2 cm wide, a door about 2 m tall, an apple weighs about 150 g, a school bag about 5 kg, a car about 1,2 t. With such reference sizes you see at once whether an answer is sensible — and whether the unit is right.",
        ),
      ],
      terms: [
        { de: "Maßstab", gloss: t("1 : k heißt: 1 cm auf der Karte sind k cm in Wirklichkeit.", "1 : k significa: 1 cm sulla carta sono k cm nella realtà.", "1 : k means: 1 cm on the map is k cm in reality.") },
        { de: "Wirklichkeit", gloss: t("Die echte Größe, nicht die auf der Karte.", "La grandezza vera, non quella sulla carta.", "The real size, not the one on the map.") },
        { de: "schätzen", gloss: t("Ungefähr angeben, mit Vergleichsgrößen als Hilfe.", "Indicare circa, aiutandosi con grandezze di riferimento.", "Giving an approximate value, using reference sizes.") },
      ],
      animation: [
        {
          caption: t(
            "Maßstab 1 : 10.000: 1 cm auf der Karte sind 10.000 cm in Wirklichkeit.",
            "Scala 1 : 10.000: 1 cm sulla carta sono 10.000 cm nella realtà.",
            "Scale 1 : 10.000: 1 cm on the map is 10.000 cm in reality.",
          ),
          visual: {
            kind: "table", highlightRow: 1,
            rows: [["Karte", "Wirklichkeit"], ["1 cm", "10.000 cm"]],
          },
        },
        {
          caption: t(
            "10.000 cm sind 100 m. Jeder Zentimeter auf der Karte steht also für 100 m draußen.",
            "10.000 cm sono 100 m. Ogni centimetro sulla carta vale quindi 100 m fuori.",
            "10.000 cm is 100 m. So every centimetre on the map stands for 100 m outside.",
          ),
          visual: {
            kind: "table", highlightRow: 1,
            rows: [["Karte", "Wirklichkeit"], ["1 cm", "100 m"]],
          },
        },
        {
          caption: t(
            "Der Weg zum Park misst 3 cm auf der Karte: 3 · 100 m = 300 m in Wirklichkeit.",
            "La strada per il parco misura 3 cm sulla carta: 3 · 100 m = 300 m nella realtà.",
            "The way to the park measures 3 cm on the map: 3 · 100 m = 300 m in reality.",
          ),
          visual: {
            kind: "table", highlightRow: 2,
            rows: [["Karte", "Wirklichkeit"], ["1 cm", "100 m"], ["3 cm", "300 m"]],
          },
        },
        {
          caption: t(
            "Vergleichsgrößen für Längen: Bleistift 17 cm, Tür 200 cm, Klassenraum 800 cm. Damit kannst du fast alles schätzen.",
            "Riferimenti per le lunghezze: matita 17 cm, porta 200 cm, aula 800 cm. Con questi puoi stimare quasi tutto.",
            "Reference lengths: pencil 17 cm, door 200 cm, classroom 800 cm. With these you can estimate almost anything.",
          ),
          visual: {
            kind: "bars", unit: "cm",
            items: [
              { label: "Bleistift", value: 17, tone: "a" },
              { label: "Tür", value: 200, tone: "b" },
              { label: "Klassenraum", value: 800, tone: "c" },
            ],
          },
        },
        {
          caption: t(
            "Vergleichsgrößen für Massen: Apfel 150 g, Schulranzen 5 kg, Auto 1,2 t. Die Einheit verrät, wie groß etwas ist.",
            "Riferimenti per le masse: mela 150 g, zaino 5 kg, auto 1,2 t. L'unità rivela quanto è grande una cosa.",
            "Reference masses: apple 150 g, school bag 5 kg, car 1,2 t. The unit tells you how big something is.",
          ),
          visual: {
            kind: "table", highlightRow: 2,
            rows: [
              ["Ding", "Masse"],
              ["Apfel", "150 g"],
              ["Schulranzen", "5 kg"],
              ["Auto", "1,2 t"],
            ],
          },
        },
      ],
      example: {
        question: t(
          "Auf einer Karte mit dem Maßstab 1 : 5.000 ist ein Weg 4 cm lang. Wie lang ist er in Wirklichkeit?",
          "Su una carta con scala 1 : 5.000 una strada è lunga 4 cm. Quanto è lunga nella realtà?",
          "On a map with scale 1 : 5.000, a path is 4 cm long. How long is it in reality?",
        ),
        steps: [
          t(
            "Karte zu Wirklichkeit heißt malnehmen: 4 cm · 5.000 = 20.000 cm.",
            "Dalla carta alla realtà si moltiplica: 4 cm · 5.000 = 20.000 cm.",
            "Map to reality means multiply: 4 cm · 5.000 = 20.000 cm.",
          ),
          t(
            "In Meter umrechnen: 20.000 cm : 100 = 200 m.",
            "Converti in metri: 20.000 cm : 100 = 200 m.",
            "Convert to metres: 20.000 cm : 100 = 200 m.",
          ),
          t(
            "Probe: 1 cm auf der Karte sind 50 m, also sind 4 cm genau 200 m. Das passt.",
            "Prova: 1 cm sulla carta sono 50 m, quindi 4 cm sono esattamente 200 m. Torna.",
            "Check: 1 cm on the map is 50 m, so 4 cm is exactly 200 m. That fits.",
          ),
        ],
      },
      mistake: t(
        "Maßstab verkehrt herum: „3 cm auf der Karte, Maßstab 1 : 10.000, also 3 : 10.000 in Wirklichkeit.“ Das wäre winzig. In Wirklichkeit ist alles größer als auf der Karte, also musst du malnehmen: 3 · 10.000 cm = 300 m. Und danach die Einheit nicht vergessen: cm in m umrechnen!",
        "Scala al contrario: «3 cm sulla carta, scala 1 : 10.000, quindi 3 : 10.000 nella realtà.» Sarebbe minuscolo. Nella realtà tutto è più grande che sulla carta, quindi devi moltiplicare: 3 · 10.000 cm = 300 m. E poi non dimenticare l'unità: converti cm in m!",
        "Scale the wrong way round: '3 cm on the map, scale 1 : 10.000, so 3 : 10.000 in reality.' That would be tiny. In reality everything is bigger than on the map, so you multiply: 3 · 10.000 cm = 300 m. And don't forget the unit afterwards: convert cm to m!",
      ),
      remember: [
        t("Maßstab 1 : k: Karte zu Wirklichkeit malnehmen, zurück teilen.", "Scala 1 : k: dalla carta alla realtà moltiplica, al ritorno dividi.", "Scale 1 : k: map to reality multiply, back divide."),
        t("Nach dem Maßstab immer in eine passende Einheit umrechnen: cm zu m oder km.", "Dopo la scala converti sempre in un'unità adatta: cm in m o km.", "After using the scale, always convert to a fitting unit: cm to m or km."),
        t("Schätzen mit Vergleichen: Tür 2 m, Apfel 150 g, Schulranzen 5 kg, Auto 1,2 t.", "Stima con i riferimenti: porta 2 m, mela 150 g, zaino 5 kg, auto 1,2 t.", "Estimate with references: door 2 m, apple 150 g, school bag 5 kg, car 1,2 t."),
      ],
      check: {
        question: t(
          "Wie schwer ist eine Katze ungefähr? Wähle die sinnvolle Schätzung.",
          "Quanto pesa circa un gatto? Scegli la stima sensata.",
          "About how heavy is a cat? Choose the sensible estimate.",
        ),
        options: ["400 g", "4 kg", "40 kg", "400 kg"],
        answer: 1,
        explain: t(
          "Eine Katze wiegt etwa so viel wie ein Schulranzen, also ungefähr 4 kg. 40 kg wäre ein großes Kind, 400 g nur ein kleiner Apfel mal drei.",
          "Un gatto pesa circa come uno zaino di scuola, quindi circa 4 kg. 40 kg sarebbe un bambino grande, 400 g solo tre mele piccole.",
          "A cat weighs about as much as a school bag, so roughly 4 kg. 40 kg would be a big child, 400 g just three small apples.",
        ),
      },
    },
  ],
};
