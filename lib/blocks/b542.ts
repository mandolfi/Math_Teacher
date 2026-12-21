import { t, type Block } from "../types.ts";

// Blocco 5.4.2 Flächeninhalt (ca. 16 Std., LehrplanPLUS Bayern).
// Idee guida: area = pavimento (cm²), perimetro = recinzione (cm);
// fattore 100 per gradino nelle unità di area; scomposizione/completamento;
// superficie del Quader come 3 coppie di facce uguali.

const row = (y: number, n = 6): [number, number][] =>
  Array.from({ length: n }, (_, x) => [x, y] as [number, number]);
const rows = (count: number): [number, number][] =>
  Array.from({ length: count }, (_, y) => row(y)).flat();

const ladderSteps = ["km²", "ha", "a", "m²", "dm²", "cm²", "mm²"].map((label) => ({
  label,
  factor: "·100",
}));

export const block542: Block = {
  code: "5.4.2",
  nameDe: "Flächeninhalt",
  hours: 16,
  available: true,
  short: t(
    "Flächeninhalt statt Zaun: Rechtecke, Flächeneinheiten mit Faktor 100, L-Figuren und die Oberfläche des Quaders.",
    "Area, non recinzione: rettangoli, unità di area con fattore 100, figure a L e superficie del Quader.",
    "Area, not fence: rectangles, area units with factor 100, L-shapes and the surface of a cuboid."
  ),
  labTitle: t("Fliese das Zimmer", "Pavimenta la stanza", "Tile the room"),
  labXp: 70,
  labGoal: t(
    "Runde 1: Decke ein Zimmer mit Fliesen so ab, dass der Verschnitt am kleinsten ist und du im Fliesen-Budget bleibst. Runde 2: Zerlege ein L-Zimmer und berechne Fläche und Fliesenzahl. Runde 3: Falte das Netz eines Quaders auf und berechne seine Oberfläche aus den 3 Flächenpaaren. Alle 3 Runden geschafft = 70 XP.",
    "Round 1: copri una stanza con le piastrelle in modo che lo spreco sia il minimo possibile e resti entro il budget di piastrelle. Round 2: scomponi una stanza a L e calcola area e numero di piastrelle. Round 3: apri la rete di un Quader e calcola la sua superficie dalle 3 coppie di facce. Tutti e 3 i round = 70 XP.",
    "Round 1: tile a room so the waste is as small as possible and you stay within the tile budget. Round 2: split an L-shaped room and work out its area and tile count. Round 3: unfold a cuboid net and calculate its surface from the 3 face pairs. Clear all 3 rounds = 70 XP."
  ),
  prerequisites: ["5.4.1"],
  lessons: [
    {
      id: "542-rechteck-flaecheninhalt",
      minutes: 15,
      title: t(
        "Flächeninhalt des Rechtecks: Warum A = a · b?",
        "Area del rettangolo: perché A = a · b?",
        "Area of a rectangle: why A = a · b?"
      ),
      hook: t(
        "Du willst ein Zimmer fliesen. Der Verkäufer fragt nicht: „Wie lang ist der Rand?“, sondern: „Wie viele Quadratmeter Boden sind es?“ Diese Zahl ist der Flächeninhalt.",
        "Vuoi pavimentare una stanza. Il venditore non chiede: «Quanto è lungo il bordo?», ma: «Quanti metri quadrati di pavimento sono?» Quel numero è l'area (Flächeninhalt).",
        "You want to tile a room. The shop does not ask 'How long is the edge?' but 'How many square metres of floor is it?' That number is the area (Flächeninhalt)."
      ),
      explain: [
        t(
          "Flächen misst man mit Einheitsquadraten: Ein Quadrat von 1 cm × 1 cm hat den Flächeninhalt 1 cm². Der Flächeninhalt einer Figur sagt, wie viele solcher Quadrate auf sie passen — ohne Lücken und ohne Überlappung.",
          "Le aree si misurano con quadrati unitari: un quadrato di 1 cm × 1 cm ha area 1 cm². L'area di una figura dice quanti di questi quadrati ci stanno sopra — senza buchi e senza sovrapposizioni.",
          "Areas are measured with unit squares: a square 1 cm × 1 cm has area 1 cm². The area of a shape tells you how many such squares fit on it — with no gaps and no overlap."
        ),
        t(
          "Bei einem Rechteck von 6 cm × 4 cm liegen in jeder Reihe 6 Einheitsquadrate, und es gibt 4 Reihen. Also 4 · 6 = 24 Quadrate. Darum gilt für jedes Rechteck: A = a · b. Das Malnehmen ist nur abgekürztes Zählen.",
          "In un rettangolo di 6 cm × 4 cm ogni riga contiene 6 quadrati unitari, e ci sono 4 righe. Quindi 4 · 6 = 24 quadrati. Per questo vale per ogni rettangolo: A = a · b. La moltiplicazione è solo un conteggio abbreviato.",
          "In a rectangle 6 cm × 4 cm each row holds 6 unit squares, and there are 4 rows. So 4 · 6 = 24 squares. That is why every rectangle has A = a · b. Multiplying is just counting, shortened."
        ),
        t(
          "Umfang und Flächeninhalt sind zwei verschiedene Fragen: Der Umfang U = 2 · (a + b) ist der Zaun drumherum und wird in cm gemessen. Der Flächeninhalt A = a · b ist der Boden darin und wird in cm² gemessen. Beim Quadrat ist a = b, also A = a · a = a² und U = 4 · a.",
          "Perimetro (Umfang) e area (Flächeninhalt) sono due domande diverse: il perimetro U = 2 · (a + b) è la recinzione intorno e si misura in cm. L'area A = a · b è il pavimento dentro e si misura in cm². Nel quadrato a = b, quindi A = a · a = a² e U = 4 · a.",
          "Perimeter (Umfang) and area (Flächeninhalt) are two different questions: the perimeter U = 2 · (a + b) is the fence around it, measured in cm. The area A = a · b is the floor inside, measured in cm². For a square a = b, so A = a · a = a² and U = 4 · a."
        ),
      ],
      terms: [
        { de: "Flächeninhalt (A)", gloss: t("Wie viel Boden eine Figur bedeckt, in cm², m² …", "Quanto pavimento copre una figura, in cm², m²…", "How much floor a shape covers, in cm², m² …") },
        { de: "Umfang (U)", gloss: t("Länge des Randes einmal herum, in cm, m …", "Lunghezza del bordo tutto intorno, in cm, m…", "Length of the edge all the way round, in cm, m …") },
        { de: "Einheitsquadrat", gloss: t("Quadrat 1 × 1 zum Messen von Flächen.", "Quadrato 1 × 1 per misurare le aree.", "A 1 × 1 square for measuring areas.") },
        { de: "Quadratzentimeter (cm²)", gloss: t("Fläche eines Quadrats 1 cm × 1 cm.", "Area di un quadrato 1 cm × 1 cm.", "Area of a 1 cm × 1 cm square.") },
      ],
      animation: [
        {
          caption: t(
            "Ein Rechteck 6 cm × 4 cm, gelegt aus Einheitsquadraten. Noch ist keins gezählt.",
            "Un rettangolo 6 cm × 4 cm, fatto di quadrati unitari. Non ne abbiamo ancora contato nessuno.",
            "A rectangle 6 cm × 4 cm, made of unit squares. None counted yet."
          ),
          visual: { kind: "grid", w: 6, h: 4, filled: [], label: "6 × 4" },
        },
        {
          caption: t(
            "Die erste Reihe: 6 Einheitsquadrate nebeneinander — so viele wie die Länge a = 6.",
            "La prima riga: 6 quadrati unitari uno accanto all'altro — tanti quanto la lunghezza a = 6.",
            "The first row: 6 unit squares side by side — as many as the length a = 6."
          ),
          visual: { kind: "grid", w: 6, h: 4, filled: rows(1), label: "1 · 6 = 6" },
        },
        {
          caption: t(
            "Zwei Reihen sind 2 · 6 = 12. Die Breite b = 4 sagt: Es werden 4 Reihen.",
            "Due righe sono 2 · 6 = 12. La larghezza b = 4 dice: le righe saranno 4.",
            "Two rows are 2 · 6 = 12. The width b = 4 says: there will be 4 rows."
          ),
          visual: { kind: "grid", w: 6, h: 4, filled: rows(2), label: "2 · 6 = 12" },
        },
        {
          caption: t(
            "Alle 4 Reihen: 4 · 6 = 24 Einheitsquadrate. Also A = a · b = 24 cm² — gezählt, nicht geraten.",
            "Tutte le 4 righe: 4 · 6 = 24 quadrati unitari. Quindi A = a · b = 24 cm² — contato, non indovinato.",
            "All 4 rows: 4 · 6 = 24 unit squares. So A = a · b = 24 cm² — counted, not guessed."
          ),
          visual: { kind: "grid", w: 6, h: 4, filled: rows(4), label: "4 · 6 = 24" },
        },
        {
          caption: t(
            "Dasselbe Rechteck, zwei Fragen: Boden A = 24 cm², Zaun U = 2 · (6 + 4) = 20 cm. Andere Zahl, andere Einheit!",
            "Lo stesso rettangolo, due domande: pavimento A = 24 cm², recinzione U = 2 · (6 + 4) = 20 cm. Numero diverso, unità diversa!",
            "The same rectangle, two questions: floor A = 24 cm², fence U = 2 · (6 + 4) = 20 cm. Different number, different unit!"
          ),
          visual: { kind: "rect", w: 6, h: 4, unit: "cm", showArea: true, showPerimeter: true },
        },
      ],
      example: {
        question: t(
          "Ein Zimmer ist 5 m lang und 4 m breit. Wie viel Boden muss gefliest werden — und wie lang wäre eine Fußleiste einmal herum?",
          "Una stanza è lunga 5 m e larga 4 m. Quanto pavimento va pavimentato — e quanto sarebbe lungo un battiscopa tutto intorno?",
          "A room is 5 m long and 4 m wide. How much floor needs tiling — and how long would a skirting board all the way round be?"
        ),
        steps: [
          t("Boden = Flächeninhalt: A = a · b = 5 m · 4 m = 20 m².", "Pavimento = area: A = a · b = 5 m · 4 m = 20 m².", "Floor = area: A = a · b = 5 m · 4 m = 20 m²."),
          t("Fußleiste = Umfang: U = 2 · (5 m + 4 m) = 2 · 9 m = 18 m.", "Battiscopa = perimetro: U = 2 · (5 m + 4 m) = 2 · 9 m = 18 m.", "Skirting = perimeter: U = 2 · (5 m + 4 m) = 2 · 9 m = 18 m."),
          t(
            "20 m² Fliesen, aber 18 m Fußleiste: Die Einheit verrät, was gemeint ist — m² ist Fläche, m ist Länge.",
            "20 m² di piastrelle, ma 18 m di battiscopa: l'unità rivela cosa si intende — m² è area, m è lunghezza.",
            "20 m² of tiles, but 18 m of skirting: the unit tells you what is meant — m² is area, m is length."
          ),
        ],
      },
      mistake: t(
        "„A = 2 · (6 + 4) = 20“ für den Flächeninhalt — das ist der Umfang, der Zaun. Wer Fläche will, muss Reihen zählen: A = a · b, und die Einheit heißt cm², nicht cm.",
        "«A = 2 · (6 + 4) = 20» per l'area — quello è il perimetro, la recinzione. Chi vuole l'area deve contare le righe: A = a · b, e l'unità è cm², non cm.",
        "'A = 2 · (6 + 4) = 20' for the area — that is the perimeter, the fence. If you want area, count rows: A = a · b, and the unit is cm², not cm."
      ),
      remember: [
        t("A = a · b zählt die Einheitsquadrate: Reihen mal Quadrate pro Reihe.", "A = a · b conta i quadrati unitari: righe per quadrati in ogni riga.", "A = a · b counts the unit squares: rows times squares per row."),
        t("Umfang = Zaun in cm, Flächeninhalt = Boden in cm².", "Perimetro = recinzione in cm, area = pavimento in cm².", "Perimeter = fence in cm, area = floor in cm²."),
        t("Quadrat: A = a² und U = 4 · a.", "Quadrato: A = a² e U = 4 · a.", "Square: A = a² and U = 4 · a."),
      ],
      check: {
        question: t(
          "Ein Rechteck ist 7 cm × 3 cm groß. Wie groß ist sein Flächeninhalt?",
          "Un rettangolo misura 7 cm × 3 cm. Quanto vale la sua area?",
          "A rectangle is 7 cm × 3 cm. What is its area?"
        ),
        options: ["10 cm²", "20 cm²", "21 cm²", "24 cm²"],
        answer: 2,
        explain: t(
          "A = 7 · 3 = 21 cm². Die 20 wäre der Umfang U = 2 · (7 + 3) = 20 cm.",
          "A = 7 · 3 = 21 cm². Il 20 sarebbe il perimetro U = 2 · (7 + 3) = 20 cm.",
          "A = 7 · 3 = 21 cm². The 20 would be the perimeter U = 2 · (7 + 3) = 20 cm."
        ),
      },
    },
    {
      id: "542-flaecheneinheiten",
      minutes: 15,
      title: t(
        "Flächeneinheiten: Warum der Faktor 100 ist",
        "Unità di area: perché il fattore è 100",
        "Area units: why the factor is 100"
      ),
      hook: t(
        "1 m = 100 cm — also ist 1 m² = 100 cm², oder? Fast jeder sagt zuerst Ja. Zeichne es nach, und du siehst: Es sind 10.000 cm².",
        "1 m = 100 cm — quindi 1 m² = 100 cm², giusto? Quasi tutti dicono di sì all'inizio. Disegnalo e vedrai: sono 10.000 cm².",
        "1 m = 100 cm — so 1 m² = 100 cm², right? Almost everyone says yes at first. Draw it and you will see: it is 10.000 cm²."
      ),
      explain: [
        t(
          "Die Flächeneinheiten heißen km², ha, a, m², dm², cm², mm². Auf dieser Leiter ist jeder Schritt der Faktor 100: 1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm² — und nach oben 1 a = 100 m², 1 ha = 100 a, 1 km² = 100 ha.",
          "Le unità di area si chiamano km², ha, a, m², dm², cm², mm². Su questa scala ogni passo è un fattore 100: 1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm² — e verso l'alto 1 a = 100 m², 1 ha = 100 a, 1 km² = 100 ha.",
          "The area units are km², ha, a, m², dm², cm², mm². On this ladder every step is a factor of 100: 1 m² = 100 dm², 1 dm² = 100 cm², 1 cm² = 100 mm² — and upwards 1 a = 100 m², 1 ha = 100 a, 1 km² = 100 ha."
        ),
        t(
          "Warum 100 und nicht 10? Ein Quadrat von 1 m × 1 m ist auch 100 cm × 100 cm groß. In jeder Reihe liegen 100 cm², und es gibt 100 Reihen: 100 · 100 = 10.000 cm². Beide Seiten werden umgerechnet — darum wird der Längenfaktor quadriert.",
          "Perché 100 e non 10? Un quadrato di 1 m × 1 m è anche 100 cm × 100 cm. In ogni riga ci sono 100 cm², e le righe sono 100: 100 · 100 = 10.000 cm². Si convertono entrambi i lati — per questo il fattore di lunghezza va al quadrato.",
          "Why 100 and not 10? A square 1 m × 1 m is also 100 cm × 100 cm. Each row holds 100 cm², and there are 100 rows: 100 · 100 = 10.000 cm². Both sides get converted — that is why the length factor is squared."
        ),
        t(
          "Die zwei Einheiten ohne ² sind für Grundstücke und Felder: 1 a (Ar) ist ein Quadrat 10 m × 10 m = 100 m², 1 ha (Hektar) ist 100 m × 100 m = 10.000 m². Umrechnen heißt: Schritte auf der Leiter zählen, pro Schritt ·100 oder :100 — und Kommazahlen wie 2,5 m² = 25.000 cm² gehen genauso.",
          "Le due unità senza ² servono per terreni e campi: 1 a (Ar) è un quadrato 10 m × 10 m = 100 m², 1 ha (ettaro) è 100 m × 100 m = 10.000 m². Convertire significa: conta i passi sulla scala, per ogni passo ·100 o :100 — e i decimali come 2,5 m² = 25.000 cm² funzionano allo stesso modo.",
          "The two units without ² are for plots and fields: 1 a (Ar) is a square 10 m × 10 m = 100 m², 1 ha (hectare) is 100 m × 100 m = 10.000 m². Converting means: count the steps on the ladder, ·100 or :100 per step — and decimals like 2,5 m² = 25.000 cm² work the same way."
        ),
      ],
      terms: [
        { de: "Ar (a)", gloss: t("1 a = 100 m², ein Quadrat 10 m × 10 m.", "1 a = 100 m², un quadrato 10 m × 10 m.", "1 a = 100 m², a 10 m × 10 m square.") },
        { de: "Hektar (ha)", gloss: t("1 ha = 100 a = 10.000 m², für Felder und Wälder.", "1 ha = 100 a = 10.000 m², per campi e boschi.", "1 ha = 100 a = 10.000 m², for fields and forests.") },
        { de: "umrechnen", gloss: t("Gleiche Fläche, andere Einheit — Zahl ändert sich, Fläche nicht.", "Stessa area, altra unità — cambia il numero, non l'area.", "Same area, different unit — the number changes, the area does not.") },
      ],
      animation: [
        {
          caption: t(
            "Die Flächen-Leiter: km², ha, a, m², dm², cm², mm². Jeder Schritt ist der Faktor 100.",
            "La scala delle aree: km², ha, a, m², dm², cm², mm². Ogni passo è un fattore 100.",
            "The area ladder: km², ha, a, m², dm², cm², mm². Every step is a factor of 100."
          ),
          visual: { kind: "ladder", steps: ladderSteps, highlight: 3 },
        },
        {
          caption: t(
            "Ein Quadrat 1 m × 1 m hat den Flächeninhalt 1 m².",
            "Un quadrato 1 m × 1 m ha area 1 m².",
            "A square 1 m × 1 m has area 1 m²."
          ),
          visual: { kind: "rect", w: 1, h: 1, unit: "m", showArea: true },
        },
        {
          caption: t(
            "Dasselbe Quadrat in cm: 100 cm × 100 cm. Also 100 Reihen mit je 100 cm² — das sind 10.000 cm², nicht 100!",
            "Lo stesso quadrato in cm: 100 cm × 100 cm. Quindi 100 righe da 100 cm² ciascuna — sono 10.000 cm², non 100!",
            "The same square in cm: 100 cm × 100 cm. So 100 rows of 100 cm² each — that is 10.000 cm², not 100!"
          ),
          visual: { kind: "rect", w: 100, h: 100, unit: "cm", showArea: true },
        },
        {
          caption: t(
            "Von m² zu cm² sind es zwei Schritte auf der Leiter: ·100 und noch einmal ·100, zusammen ·10.000.",
            "Da m² a cm² sono due passi sulla scala: ·100 e ancora ·100, in tutto ·10.000.",
            "From m² to cm² is two steps on the ladder: ·100 and ·100 again, together ·10.000."
          ),
          visual: { kind: "ladder", steps: ladderSteps, highlight: 5 },
        },
        {
          caption: t(
            "Und nach oben: 100 m × 100 m = 10.000 m² — das ist genau 1 ha, ein großes Fußballfeld und noch etwas mehr.",
            "E verso l'alto: 100 m × 100 m = 10.000 m² — è esattamente 1 ha, un grande campo da calcio e qualcosa in più.",
            "And upwards: 100 m × 100 m = 10.000 m² — that is exactly 1 ha, a big football pitch and a bit more."
          ),
          visual: { kind: "rect", w: 100, h: 100, unit: "m", showArea: true },
        },
      ],
      example: {
        question: t(
          "Ein Feld ist 1,5 ha groß. Wie viele Quadratmeter sind das?",
          "Un campo misura 1,5 ha. Quanti metri quadrati sono?",
          "A field is 1,5 ha. How many square metres is that?"
        ),
        steps: [
          t("Auf der Leiter: ha → a → m², zwei Schritte, also ·100 ·100 = ·10.000.", "Sulla scala: ha → a → m², due passi, quindi ·100 ·100 = ·10.000.", "On the ladder: ha → a → m², two steps, so ·100 ·100 = ·10.000."),
          t("1 ha = 10.000 m².", "1 ha = 10.000 m².", "1 ha = 10.000 m²."),
          t("1,5 ha = 1,5 · 10.000 m² = 15.000 m².", "1,5 ha = 1,5 · 10.000 m² = 15.000 m².", "1,5 ha = 1,5 · 10.000 m² = 15.000 m²."),
        ],
      },
      mistake: t(
        "„1 m² = 100 cm², weil 1 m = 100 cm.“ Der Längenfaktor gilt für jede der zwei Seiten: 100 · 100 = 10.000. Bei Flächen ist der Faktor das Quadrat des Längenfaktors — pro Leiter-Schritt immer 100.",
        "«1 m² = 100 cm², perché 1 m = 100 cm.» Il fattore di lunghezza vale per ciascuno dei due lati: 100 · 100 = 10.000. Con le aree il fattore è il quadrato del fattore di lunghezza — per ogni passo della scala sempre 100.",
        "'1 m² = 100 cm², because 1 m = 100 cm.' The length factor applies to each of the two sides: 100 · 100 = 10.000. With areas the factor is the square of the length factor — always 100 per ladder step."
      ),
      remember: [
        t("Leiter: km² – ha – a – m² – dm² – cm² – mm², jeder Schritt ·100.", "Scala: km² – ha – a – m² – dm² – cm² – mm², ogni passo ·100.", "Ladder: km² – ha – a – m² – dm² – cm² – mm², every step ·100."),
        t("1 m² = 10.000 cm², weil beide Seiten umgerechnet werden.", "1 m² = 10.000 cm², perché si convertono entrambi i lati.", "1 m² = 10.000 cm², because both sides get converted."),
        t("1 a = 100 m² und 1 ha = 10.000 m².", "1 a = 100 m² e 1 ha = 10.000 m².", "1 a = 100 m² and 1 ha = 10.000 m²."),
      ],
      check: {
        question: t(
          "Wie viele cm² sind 4 m²?",
          "Quanti cm² sono 4 m²?",
          "How many cm² is 4 m²?"
        ),
        options: ["40 cm²", "400 cm²", "4.000 cm²", "40.000 cm²"],
        answer: 3,
        explain: t(
          "1 m² = 10.000 cm², also 4 m² = 4 · 10.000 cm² = 40.000 cm². Die 400 käme vom falschen Faktor 100.",
          "1 m² = 10.000 cm², quindi 4 m² = 4 · 10.000 cm² = 40.000 cm². Il 400 verrebbe dal fattore sbagliato 100.",
          "1 m² = 10.000 cm², so 4 m² = 4 · 10.000 cm² = 40.000 cm². The 400 would come from the wrong factor 100."
        ),
      },
    },
    {
      id: "542-zerlegen-ergaenzen",
      minutes: 15,
      title: t(
        "L-Figuren: Zerlegen oder Ergänzen",
        "Figure a L: scomporre o completare",
        "L-shapes: split or complete"
      ),
      hook: t(
        "Kaum ein Zimmer ist ein perfektes Rechteck. Aber fast jedes krumme Zimmer ist aus Rechtecken gebaut — oder ein Rechteck mit einem fehlenden Stück.",
        "Quasi nessuna stanza è un rettangolo perfetto. Ma quasi ogni stanza storta è fatta di rettangoli — oppure è un rettangolo con un pezzo mancante.",
        "Hardly any room is a perfect rectangle. But almost every crooked room is built from rectangles — or is a rectangle with a piece missing."
      ),
      explain: [
        t(
          "Erster Weg, Zerlegen: Schneide die L-Figur mit einer geraden Linie in zwei Rechtecke. Rechne beide Flächen mit A = a · b und addiere sie. Die Schnittlinie darfst du selbst wählen — das Ergebnis ist immer dasselbe.",
          "Prima strada, scomporre (Zerlegen): taglia la figura a L con una linea dritta in due rettangoli. Calcola entrambe le aree con A = a · b e sommale. La linea di taglio la scegli tu — il risultato è sempre lo stesso.",
          "First way, splitting (Zerlegen): cut the L-shape with one straight line into two rectangles. Work out both areas with A = a · b and add them. You may choose the cut yourself — the result is always the same."
        ),
        t(
          "Zweiter Weg, Ergänzen: Tu so, als wäre die Figur ein volles Rechteck, und ziehe das fehlende Stück wieder ab. Das ist oft schneller, wenn das fehlende Stück klein ist.",
          "Seconda strada, completare (Ergänzen): fai finta che la figura sia un rettangolo intero e sottrai di nuovo il pezzo mancante. Spesso è più veloce quando il pezzo mancante è piccolo.",
          "Second way, completing (Ergänzen): pretend the shape is a full rectangle, then subtract the missing piece again. This is often faster when the missing piece is small."
        ),
        t(
          "Achtung bei den Seitenlängen der Teilstücke: Eine Seite steht oft nicht in der Aufgabe, du musst sie ausrechnen. Ist die Figur 10 cm breit und das fehlende Stück 4 cm, dann ist das linke Rechteck 10 − 4 = 6 cm breit. Schreibe jede Teilseite an die Skizze, bevor du rechnest.",
          "Attenzione ai lati dei pezzi: spesso un lato non è dato, devi calcolarlo. Se la figura è larga 10 cm e il pezzo mancante 4 cm, il rettangolo di sinistra è largo 10 − 4 = 6 cm. Scrivi ogni lato parziale sul disegno prima di calcolare.",
          "Watch the side lengths of the pieces: one side is often not given, you have to work it out. If the shape is 10 cm wide and the missing piece 4 cm, the left rectangle is 10 − 4 = 6 cm wide. Write every part-side on your sketch before calculating."
        ),
      ],
      terms: [
        { de: "zerlegen", gloss: t("Figur in Rechtecke schneiden und Flächen addieren.", "Tagliare la figura in rettangoli e sommare le aree.", "Cut the shape into rectangles and add the areas.") },
        { de: "ergänzen", gloss: t("Zum Rechteck auffüllen und das Fehlende abziehen.", "Completare al rettangolo e sottrarre ciò che manca.", "Fill up to a rectangle and subtract what is missing.") },
        { de: "zusammengesetzte Fläche", gloss: t("Fläche aus mehreren Rechtecken.", "Area composta da più rettangoli.", "An area made of several rectangles.") },
      ],
      animation: [
        {
          caption: t(
            "Eine L-Figur: Sie passt in 10 cm × 8 cm, aber oben rechts fehlt ein Stück 4 cm × 3 cm.",
            "Una figura a L: sta in 10 cm × 8 cm, ma in alto a destra manca un pezzo 4 cm × 3 cm.",
            "An L-shape: it fits in 10 cm × 8 cm, but a piece 4 cm × 3 cm is missing at the top right."
          ),
          visual: { kind: "rect", w: 10, h: 8, unit: "cm", cutW: 4, cutH: 3 },
        },
        {
          caption: t(
            "Zerlegen mit einem senkrechten Schnitt: Links entsteht ein Rechteck 6 cm × 8 cm, denn 10 − 4 = 6. Seine Fläche ist 48 cm².",
            "Scomponi con un taglio verticale: a sinistra nasce un rettangolo 6 cm × 8 cm, perché 10 − 4 = 6. La sua area è 48 cm².",
            "Split with a vertical cut: on the left a rectangle 6 cm × 8 cm appears, because 10 − 4 = 6. Its area is 48 cm²."
          ),
          visual: { kind: "rect", w: 10, h: 8, unit: "cm", cutW: 4, cutH: 3, splitX: 6 },
        },
        {
          caption: t(
            "Unten rechts bleibt 4 cm × 5 cm = 20 cm², denn 8 − 3 = 5. Zusammen: 48 + 20 = 68 cm².",
            "In basso a destra resta 4 cm × 5 cm = 20 cm², perché 8 − 3 = 5. In tutto: 48 + 20 = 68 cm².",
            "Bottom right remains 4 cm × 5 cm = 20 cm², because 8 − 3 = 5. Together: 48 + 20 = 68 cm²."
          ),
          visual: { kind: "rect", w: 10, h: 8, unit: "cm", cutW: 4, cutH: 3, splitX: 6, showArea: true },
        },
        {
          caption: t(
            "Anderer Schnitt, gleiches Ergebnis: unten 10 cm × 5 cm = 50 cm², oben links 6 cm × 3 cm = 18 cm², zusammen wieder 68 cm².",
            "Taglio diverso, stesso risultato: sotto 10 cm × 5 cm = 50 cm², in alto a sinistra 6 cm × 3 cm = 18 cm², in tutto di nuovo 68 cm².",
            "Different cut, same result: bottom 10 cm × 5 cm = 50 cm², top left 6 cm × 3 cm = 18 cm², together 68 cm² again."
          ),
          visual: { kind: "rect", w: 10, h: 8, unit: "cm", cutW: 4, cutH: 3, splitY: 5 },
        },
        {
          caption: t(
            "Oder ergänzen: volles Rechteck 10 · 8 = 80 cm² minus fehlendes Stück 4 · 3 = 12 cm² ergibt 80 − 12 = 68 cm².",
            "Oppure completa: rettangolo intero 10 · 8 = 80 cm² meno il pezzo mancante 4 · 3 = 12 cm² fa 80 − 12 = 68 cm².",
            "Or complete: full rectangle 10 · 8 = 80 cm² minus missing piece 4 · 3 = 12 cm² gives 80 − 12 = 68 cm²."
          ),
          visual: { kind: "rect", w: 10, h: 8, unit: "cm", cutW: 4, cutH: 3, showArea: true },
        },
      ],
      example: {
        question: t(
          "Eine L-Figur passt in 9 cm × 7 cm. Oben rechts fehlt ein Stück 3 cm × 4 cm. Wie groß ist ihr Flächeninhalt?",
          "Una figura a L sta in 9 cm × 7 cm. In alto a destra manca un pezzo 3 cm × 4 cm. Quanto vale la sua area?",
          "An L-shape fits in 9 cm × 7 cm. A piece 3 cm × 4 cm is missing at the top right. What is its area?"
        ),
        steps: [
          t("Ergänzen: volles Rechteck 9 · 7 = 63 cm².", "Completa: rettangolo intero 9 · 7 = 63 cm².", "Complete: full rectangle 9 · 7 = 63 cm²."),
          t("Fehlendes Stück: 3 · 4 = 12 cm².", "Pezzo mancante: 3 · 4 = 12 cm².", "Missing piece: 3 · 4 = 12 cm²."),
          t("A = 63 cm² − 12 cm² = 51 cm².", "A = 63 cm² − 12 cm² = 51 cm².", "A = 63 cm² − 12 cm² = 51 cm²."),
          t(
            "Probe durch Zerlegen: links (9 − 3) · 7 = 42 cm², unten rechts 3 · (7 − 4) = 9 cm², zusammen 51 cm². Stimmt!",
            "Prova scomponendo: a sinistra (9 − 3) · 7 = 42 cm², in basso a destra 3 · (7 − 4) = 9 cm², in tutto 51 cm². Torna!",
            "Check by splitting: left (9 − 3) · 7 = 42 cm², bottom right 3 · (7 − 4) = 9 cm², together 51 cm². It matches!"
          ),
        ],
      },
      mistake: t(
        "Einfach 10 · 8 = 80 cm² rechnen und das fehlende Stück vergessen — oder die Teilseiten falsch ablesen, zum Beispiel links 10 cm statt 6 cm breit. Erst die Skizze mit allen Teilseiten, dann rechnen.",
        "Calcolare semplicemente 10 · 8 = 80 cm² dimenticando il pezzo mancante — oppure leggere male i lati parziali, per esempio a sinistra 10 cm invece di 6 cm di larghezza. Prima il disegno con tutti i lati parziali, poi i calcoli.",
        "Just calculating 10 · 8 = 80 cm² and forgetting the missing piece — or reading the part-sides wrongly, for example 10 cm wide on the left instead of 6 cm. Sketch with all part-sides first, then calculate."
      ),
      remember: [
        t("Zerlegen: Teilrechtecke addieren. Ergänzen: Fehlendes abziehen.", "Scomporre: somma i rettangoli parziali. Completare: sottrai ciò che manca.", "Split: add the part-rectangles. Complete: subtract what is missing."),
        t("Fehlende Teilseiten erst ausrechnen, zum Beispiel 10 − 4 = 6.", "Prima calcola i lati parziali mancanti, per esempio 10 − 4 = 6.", "Work out missing part-sides first, for example 10 − 4 = 6."),
        t("Beide Wege müssen dasselbe ergeben — gute Probe!", "Entrambe le strade devono dare lo stesso risultato — ottima prova!", "Both ways must give the same result — a great check!"),
      ],
      check: {
        question: t(
          "Eine L-Figur passt in 8 cm × 6 cm, oben rechts fehlt 2 cm × 3 cm. Ihr Flächeninhalt ist …",
          "Una figura a L sta in 8 cm × 6 cm, in alto a destra manca 2 cm × 3 cm. La sua area è…",
          "An L-shape fits in 8 cm × 6 cm, with 2 cm × 3 cm missing at the top right. Its area is …"
        ),
        options: ["48 cm²", "42 cm²", "36 cm²", "28 cm²"],
        answer: 1,
        explain: t(
          "Ergänzen: 8 · 6 − 2 · 3 = 48 − 6 = 42 cm². Die 48 wäre das volle Rechteck ohne Abzug.",
          "Completa: 8 · 6 − 2 · 3 = 48 − 6 = 42 cm². Il 48 sarebbe il rettangolo intero senza sottrarre.",
          "Complete: 8 · 6 − 2 · 3 = 48 − 6 = 42 cm². The 48 would be the full rectangle with nothing subtracted."
        ),
      },
    },
    {
      id: "542-quader-oberflaeche",
      minutes: 15,
      title: t(
        "Oberfläche des Quaders: Das Netz verrät alles",
        "Superficie del Quader: la rete rivela tutto",
        "Surface of a cuboid: the net tells all"
      ),
      hook: t(
        "Du willst eine Schachtel mit Geschenkpapier bekleben. Wie viel Papier brauchst du? Klappe die Schachtel flach auf — dann ist es nur noch eine Flächenaufgabe.",
        "Vuoi rivestire una scatola con la carta da regalo. Quanta carta ti serve? Apri la scatola in piano — poi è solo un problema di aree.",
        "You want to wrap a box in gift paper. How much paper do you need? Flatten the box out — then it is just an area problem."
      ),
      explain: [
        t(
          "Ein Quader hat 6 Flächen, und gegenüberliegende Flächen sind gleich groß: vorne und hinten, oben und unten, links und rechts. Es gibt also 3 Paare. Im Schrägbild siehst du nur 3 Flächen — die anderen 3 sind versteckt, aber sie zählen mit!",
          "Un Quader (parallelepipedo) ha 6 facce, e le facce opposte sono uguali: davanti e dietro, sopra e sotto, sinistra e destra. Quindi ci sono 3 coppie. Nel disegno obliquo (Schrägbild) vedi solo 3 facce — le altre 3 sono nascoste, ma contano lo stesso!",
          "A cuboid (Quader) has 6 faces, and opposite faces are the same size: front and back, top and bottom, left and right. So there are 3 pairs. In the oblique drawing (Schrägbild) you see only 3 faces — the other 3 are hidden, but they still count!"
        ),
        t(
          "Das Netz ist der aufgeklappte Quader: alle 6 Flächen flach nebeneinander. Mit den Kanten a, b und c heißen die Flächen a · b, a · c und b · c — jede zweimal. Darum ist die Oberfläche O = 2 · (a·b + a·c + b·c).",
          "La rete (Netz) è il Quader aperto in piano: tutte le 6 facce una accanto all'altra. Con gli spigoli a, b e c le facce si chiamano a · b, a · c e b · c — ognuna due volte. Per questo la superficie è O = 2 · (a·b + a·c + b·c).",
          "The net (Netz) is the cuboid unfolded flat: all 6 faces side by side. With edges a, b and c the faces are a · b, a · c and b · c — each twice. That is why the surface is O = 2 · (a·b + a·c + b·c)."
        ),
        t(
          "Oberfläche ist nicht Volumen: Die Oberfläche ist die Haut außen, in cm² — wie viel Papier du brauchst. Das Volumen ist der Platz innen, in cm³ — wie viel hineinpasst. Wer a · b · c rechnet, beantwortet die falsche Frage.",
          "Superficie non è volume: la superficie è la pelle fuori, in cm² — quanta carta ti serve. Il volume è lo spazio dentro, in cm³ — quanto ci sta. Chi calcola a · b · c risponde alla domanda sbagliata.",
          "Surface is not volume: the surface is the skin outside, in cm² — how much paper you need. The volume is the space inside, in cm³ — how much fits in. If you calculate a · b · c, you answer the wrong question."
        ),
      ],
      terms: [
        { de: "Quader", gloss: t("Körper mit 6 Rechteck-Flächen, wie eine Schachtel.", "Solido con 6 facce rettangolari, come una scatola.", "A solid with 6 rectangle faces, like a box.") },
        { de: "Oberfläche (O)", gloss: t("Alle Flächen außen zusammen, in cm².", "Tutte le facce esterne insieme, in cm².", "All the outside faces together, in cm².") },
        { de: "Netz", gloss: t("Der Quader flach aufgeklappt, alle 6 Flächen sichtbar.", "Il Quader aperto in piano, tutte le 6 facce visibili.", "The cuboid unfolded flat, all 6 faces visible.") },
        { de: "Schrägbild", gloss: t("Zeichnung, in der man 3 Flächen des Quaders sieht.", "Disegno in cui si vedono 3 facce del Quader.", "A drawing showing 3 faces of the cuboid.") },
      ],
      animation: [
        {
          caption: t(
            "Ein Quader mit a = 5 cm, b = 3 cm, c = 2 cm im Schrägbild. Du siehst 3 Flächen — 3 sind versteckt.",
            "Un Quader con a = 5 cm, b = 3 cm, c = 2 cm nel Schrägbild. Vedi 3 facce — 3 sono nascoste.",
            "A cuboid with a = 5 cm, b = 3 cm, c = 2 cm in the Schrägbild. You see 3 faces — 3 are hidden."
          ),
          visual: { kind: "cuboid", a: 5, b: 3, c: 2, mode: "solid" },
        },
        {
          caption: t(
            "Aufgeklappt als Netz: Vorne und hinten sind je a · b = 5 · 3 = 15 cm² groß.",
            "Aperto come rete (Netz): davanti e dietro sono ciascuno a · b = 5 · 3 = 15 cm².",
            "Unfolded as a net (Netz): front and back are each a · b = 5 · 3 = 15 cm²."
          ),
          visual: { kind: "cuboid", a: 5, b: 3, c: 2, mode: "net", highlightFace: 3 },
        },
        {
          caption: t(
            "Oben und unten: je a · c = 5 · 2 = 10 cm². Wieder ein Paar gleicher Flächen.",
            "Sopra e sotto: ciascuno a · c = 5 · 2 = 10 cm². Di nuovo una coppia di facce uguali.",
            "Top and bottom: each a · c = 5 · 2 = 10 cm². Another pair of equal faces."
          ),
          visual: { kind: "cuboid", a: 5, b: 3, c: 2, mode: "net", highlightFace: 1 },
        },
        {
          caption: t(
            "Links und rechts: je b · c = 3 · 2 = 6 cm². Das dritte Paar.",
            "Sinistra e destra: ciascuno b · c = 3 · 2 = 6 cm². La terza coppia.",
            "Left and right: each b · c = 3 · 2 = 6 cm². The third pair."
          ),
          visual: { kind: "cuboid", a: 5, b: 3, c: 2, mode: "net", highlightFace: 2 },
        },
        {
          caption: t(
            "Alles zusammen: O = 2 · (15 + 10 + 6) cm² = 2 · 31 cm² = 62 cm². Die 2 steht für die Paare!",
            "Tutto insieme: O = 2 · (15 + 10 + 6) cm² = 2 · 31 cm² = 62 cm². Il 2 sta per le coppie!",
            "All together: O = 2 · (15 + 10 + 6) cm² = 2 · 31 cm² = 62 cm². The 2 stands for the pairs!"
          ),
          visual: { kind: "cuboid", a: 5, b: 3, c: 2, mode: "net" },
        },
      ],
      example: {
        question: t(
          "Eine Schachtel ist a = 4 cm lang, b = 3 cm hoch und c = 2 cm tief. Wie groß ist ihre Oberfläche?",
          "Una scatola è lunga a = 4 cm, alta b = 3 cm e profonda c = 2 cm. Quanto vale la sua superficie?",
          "A box is a = 4 cm long, b = 3 cm high and c = 2 cm deep. What is its surface area?"
        ),
        steps: [
          t("Die 3 Flächen: a·b = 4 · 3 = 12 cm², a·c = 4 · 2 = 8 cm², b·c = 3 · 2 = 6 cm².", "Le 3 facce: a·b = 4 · 3 = 12 cm², a·c = 4 · 2 = 8 cm², b·c = 3 · 2 = 6 cm².", "The 3 faces: a·b = 4 · 3 = 12 cm², a·c = 4 · 2 = 8 cm², b·c = 3 · 2 = 6 cm²."),
          t("Jede gibt es zweimal: O = 2 · (12 + 8 + 6) cm².", "Ognuna c'è due volte: O = 2 · (12 + 8 + 6) cm².", "Each appears twice: O = 2 · (12 + 8 + 6) cm²."),
          t("O = 2 · 26 cm² = 52 cm².", "O = 2 · 26 cm² = 52 cm².", "O = 2 · 26 cm² = 52 cm²."),
        ],
      },
      mistake: t(
        "Nur die 3 sichtbaren Flächen addieren: 15 + 10 + 6 = 31 cm² — die Hälfte fehlt! Oder ein Paar zweimal zählen und ein anderes vergessen. Im Netz siehst du alle 6 Flächen: 3 Paare, darum mal 2.",
        "Sommare solo le 3 facce visibili: 15 + 10 + 6 = 31 cm² — manca la metà! Oppure contare una coppia due volte e dimenticarne un'altra. Nella rete vedi tutte le 6 facce: 3 coppie, per questo per 2.",
        "Adding only the 3 visible faces: 15 + 10 + 6 = 31 cm² — half is missing! Or counting one pair twice and forgetting another. In the net you see all 6 faces: 3 pairs, hence times 2."
      ),
      remember: [
        t("Quader = 3 Paare gleicher Flächen: a·b, a·c, b·c.", "Quader = 3 coppie di facce uguali: a·b, a·c, b·c.", "Cuboid = 3 pairs of equal faces: a·b, a·c, b·c."),
        t("O = 2 · (a·b + a·c + b·c), in cm².", "O = 2 · (a·b + a·c + b·c), in cm².", "O = 2 · (a·b + a·c + b·c), in cm²."),
        t("Oberfläche = Haut außen (cm²), Volumen = Platz innen (cm³).", "Superficie = pelle fuori (cm²), volume = spazio dentro (cm³).", "Surface = skin outside (cm²), volume = space inside (cm³)."),
      ],
      check: {
        question: t(
          "Ein Quader hat a = 3 cm, b = 2 cm, c = 2 cm. Seine Oberfläche O ist …",
          "Un Quader ha a = 3 cm, b = 2 cm, c = 2 cm. La sua superficie O è…",
          "A cuboid has a = 3 cm, b = 2 cm, c = 2 cm. Its surface O is …"
        ),
        options: ["16 cm²", "32 cm²", "12 cm²", "24 cm²"],
        answer: 1,
        explain: t(
          "O = 2 · (3·2 + 3·2 + 2·2) = 2 · (6 + 6 + 4) = 32 cm². Die 16 wäre ohne die Paare, die 12 das Volumen 3 · 2 · 2.",
          "O = 2 · (3·2 + 3·2 + 2·2) = 2 · (6 + 6 + 4) = 32 cm². Il 16 sarebbe senza le coppie, il 12 il volume 3 · 2 · 2.",
          "O = 2 · (3·2 + 3·2 + 2·2) = 2 · (6 + 6 + 4) = 32 cm². The 16 would be without the pairs, the 12 the volume 3 · 2 · 2."
        ),
      },
    },
  ],
};
