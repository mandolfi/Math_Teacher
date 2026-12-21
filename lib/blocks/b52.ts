// Blocco 5.2 — Geometrische Figuren und Lagebeziehungen (ca. 14 Std.)
// Contenuti originali, allineati al LehrplanPLUS. Termini scolastici in tedesco.
import { t, type Block } from "../types.ts";

export const block52: Block = {
  code: "5.2",
  nameDe: "Geometrische Figuren und Lagebeziehungen",
  hours: 14,
  short: t(
    "Koordinatensystem, parallele und senkrechte Geraden, Winkel bis 360° und die besonderen Vierecke — Geometrie, die man anfassen kann.",
    "Piano cartesiano, rette parallele e perpendicolari, angoli fino a 360° e i quadrilateri speciali — geometria da toccare con mano.",
    "Coordinate system, parallel and perpendicular lines, angles up to 360° and the special quadrilaterals — geometry you can touch."
  ),
  available: true,
  labTitle: t("Dynamische Geometrie", "Geometria dinamica", "Dynamic geometry"),
  labXp: 70,
  labGoal: t(
    "Drei Runden: Bring einen Punkt genau auf seine Ziel-Koordinaten, ziehe ein Parallelogramm so, dass ein Winkel 70° beträgt (Toleranz ±3°), und drehe eine Gerade, bis sie Tangente an einen Kreis ist (Abstand = Radius). Schaffst du alle 3 Runden, gibt es 70 XP.",
    "Tre round: porta un punto esattamente sulle sue coordinate obiettivo, trascina un parallelogramma finché un angolo è 70° (tolleranza ±3°) e ruota una retta finché è tangente a un cerchio (distanza = raggio). Se superi tutti e 3 i round, guadagni 70 XP.",
    "Three rounds: move a point exactly onto its target coordinates, drag a parallelogram until one angle is 70° (tolerance ±3°), and rotate a line until it is tangent to a circle (distance = radius). Clear all 3 rounds to earn 70 XP."
  ),
  prerequisites: [],
  lessons: [
    {
      id: "52-koordinatensystem",
      minutes: 14,
      title: t(
        "Punkte im Koordinatensystem",
        "Punti nel piano cartesiano (Koordinatensystem)",
        "Points in the coordinate system (Koordinatensystem)"
      ),
      hook: t(
        "„Treffpunkt: 3 Straßen nach rechts, 2 nach oben.“ Mit zwei Zahlen findest du jeden Ort auf einer Karte — genau so funktioniert das Koordinatensystem. Aber Vorsicht: Die Reihenfolge der zwei Zahlen entscheidet alles.",
        "«Appuntamento: 3 strade a destra, 2 in alto.» Con due numeri trovi ogni posto su una mappa — il piano cartesiano (Koordinatensystem) funziona così. Ma attenzione: l'ordine dei due numeri decide tutto.",
        "'Meeting point: 3 streets right, 2 up.' Two numbers find any place on a map — that is exactly how the coordinate system (Koordinatensystem) works. But careful: the order of the two numbers decides everything."
      ),
      explain: [
        t(
          "Das Koordinatensystem hat zwei Achsen: Die x-Achse läuft waagerecht nach rechts, die y-Achse senkrecht nach oben. Wo sie sich schneiden, ist der Ursprung O(0|0).",
          "Il piano cartesiano ha due assi: l'asse x (x-Achse) va in orizzontale verso destra, l'asse y (y-Achse) in verticale verso l'alto. Dove si incrociano c'è l'origine (Ursprung) O(0|0).",
          "The coordinate system has two axes: the x-axis (x-Achse) runs horizontally to the right, the y-axis (y-Achse) vertically upwards. Where they cross is the origin (Ursprung) O(0|0)."
        ),
        t(
          "Jeder Punkt hat Koordinaten (x|y): Die erste Zahl sagt, wie weit du nach rechts gehst, die zweite, wie weit nach oben. P(3|2) heißt: 3 rechts, 2 hoch. Erst der Flur, dann die Treppe!",
          "Ogni punto ha coordinate (Koordinaten) (x|y): il primo numero dice quanto vai a destra, il secondo quanto in alto. P(3|2) significa: 3 a destra, 2 in alto. Prima il corridoio, poi le scale!",
          "Every point has coordinates (Koordinaten) (x|y): the first number says how far right you go, the second how far up. P(3|2) means: 3 right, 2 up. Corridor first, then the stairs!"
        ),
        t(
          "Zwei Punkte kannst du verbinden: Die Strecke zwischen ihnen hat Anfang und Ende. Verlängerst du sie über beide Enden hinaus, entsteht eine Gerade — sie ist unendlich lang. Nur in eine Richtung verlängert heißt sie Halbgerade (Strahl).",
          "Due punti si possono collegare: il segmento (Strecke) tra loro ha un inizio e una fine. Se lo prolunghi oltre entrambe le estremità ottieni una retta (Gerade), lunga all'infinito. Prolungato in una sola direzione si chiama semiretta (Halbgerade).",
          "You can join two points: the segment (Strecke) between them has a start and an end. Extend it beyond both ends and you get a straight line (Gerade) — infinitely long. Extended in only one direction it is a ray (Halbgerade)."
        ),
      ],
      terms: [
        { de: "Koordinatensystem", gloss: t("Gitter aus x-Achse und y-Achse zum Festlegen von Punkten.", "Griglia con asse x e asse y per individuare i punti.", "Grid of x-axis and y-axis for locating points.") },
        { de: "Ursprung", gloss: t("Der Punkt O(0|0), wo sich die Achsen schneiden.", "Il punto O(0|0) dove gli assi si incrociano.", "The point O(0|0) where the axes cross.") },
        { de: "Strecke / Gerade", gloss: t("Strecke: begrenzt. Gerade: unendlich verlängert.", "Strecke: segmento limitato. Gerade: retta infinita.", "Strecke: bounded segment. Gerade: infinite line.") },
      ],
      animation: [
        {
          caption: t(
            "Der Ursprung O(0|0): Hier starten wir. Rechts ist die x-Achse, oben die y-Achse.",
            "L'origine O(0|0): partiamo da qui. A destra c'è l'asse x, in alto l'asse y.",
            "The origin O(0|0): we start here. The x-axis points right, the y-axis up."
          ),
          visual: { kind: "coord", points: [{ x: 0, y: 0, label: "O" }], max: 6 },
        },
        {
          caption: t(
            "Zuerst 3 Schritte nach rechts: Wir sind bei (3|0) — x = 3, y ist noch 0.",
            "Prima 3 passi a destra: siamo in (3|0) — x = 3, y è ancora 0.",
            "First 3 steps to the right: we are at (3|0) — x = 3, y is still 0."
          ),
          visual: { kind: "coord", points: [{ x: 3, y: 0, label: "P", tone: "b" }], max: 6 },
        },
        {
          caption: t(
            "Dann 2 Schritte nach oben: Punkt P(3|2). Erst rechts (x), dann hoch (y)!",
            "Poi 2 passi in alto: punto P(3|2). Prima a destra (x), poi in alto (y)!",
            "Then 2 steps up: point P(3|2). Right first (x), then up (y)!"
          ),
          visual: { kind: "coord", points: [{ x: 3, y: 2, label: "P", tone: "b" }], max: 6 },
        },
        {
          caption: t(
            "Ein zweiter Punkt Q(5|4): 5 rechts, 4 hoch. Die Strecke PQ verbindet die beiden.",
            "Un secondo punto Q(5|4): 5 a destra, 4 in alto. Il segmento PQ li collega.",
            "A second point Q(5|4): 5 right, 4 up. The segment PQ joins them."
          ),
          visual: {
            kind: "coord",
            points: [{ x: 3, y: 2, label: "P", tone: "b" }, { x: 5, y: 4, label: "Q" }],
            segments: [[0, 1]],
            max: 6,
          },
        },
        {
          caption: t(
            "Mit R(1|5) wird daraus ein Dreieck. Achtung: (5|1) wäre ein ganz anderer Punkt — weit rechts und tief unten!",
            "Con R(1|5) diventa un triangolo. Attenzione: (5|1) sarebbe un punto completamente diverso — molto a destra e in basso!",
            "With R(1|5) it becomes a triangle. Careful: (5|1) would be a completely different point — far right and low down!"
          ),
          visual: {
            kind: "coord",
            points: [
              { x: 3, y: 2, label: "P", tone: "b" },
              { x: 5, y: 4, label: "Q" },
              { x: 1, y: 5, label: "R", tone: "c" },
            ],
            segments: [[0, 1], [1, 2], [2, 0]],
            max: 6,
          },
        },
      ],
      example: {
        question: t(
          "Trage die Punkte A(4|1) und B(2|5) ein. Welcher liegt weiter oben, welcher weiter rechts?",
          "Segna i punti A(4|1) e B(2|5). Quale sta più in alto, quale più a destra?",
          "Plot the points A(4|1) and B(2|5). Which is higher, which is further right?"
        ),
        steps: [
          t(
            "A(4|1): 4 Schritte nach rechts, 1 nach oben. A liegt tief, aber weit rechts.",
            "A(4|1): 4 passi a destra, 1 in alto. A sta in basso, ma molto a destra.",
            "A(4|1): 4 steps right, 1 up. A is low, but far to the right."
          ),
          t(
            "B(2|5): 2 Schritte nach rechts, 5 nach oben. B liegt hoch, aber weiter links.",
            "B(2|5): 2 passi a destra, 5 in alto. B sta in alto, ma più a sinistra.",
            "B(2|5): 2 steps right, 5 up. B is high, but further left."
          ),
          t(
            "Vergleich: Die y-Koordinate entscheidet über die Höhe — B ist weiter oben (5 > 1). Die x-Koordinate entscheidet über rechts — A ist weiter rechts (4 > 2).",
            "Confronto: la coordinata y decide l'altezza — B è più in alto (5 > 1). La coordinata x decide destra/sinistra — A è più a destra (4 > 2).",
            "Comparison: the y-coordinate decides height — B is higher (5 > 1). The x-coordinate decides left/right — A is further right (4 > 2)."
          ),
        ],
      },
      mistake: t(
        "„P(2|5) ist 2 hoch und 5 rechts.“ Nein — vertauscht! Die erste Zahl ist immer x (rechts), die zweite y (hoch). (2|5) und (5|2) sind zwei verschiedene Punkte.",
        "«P(2|5) è 2 in alto e 5 a destra.» No — scambiato! Il primo numero è sempre x (destra), il secondo y (alto). (2|5) e (5|2) sono due punti diversi.",
        "'P(2|5) is 2 up and 5 right.' No — swapped! The first number is always x (right), the second y (up). (2|5) and (5|2) are two different points."
      ),
      remember: [
        t("Koordinaten heißen (x|y): erst rechts, dann hoch.", "Le coordinate sono (x|y): prima a destra, poi in alto.", "Coordinates are (x|y): right first, then up."),
        t("Der Ursprung ist O(0|0) — der Schnittpunkt der Achsen.", "L'origine è O(0|0) — l'incrocio degli assi.", "The origin is O(0|0) — where the axes cross."),
        t("Strecke = begrenzt, Gerade = unendlich, Halbgerade = einseitig unendlich.", "Strecke = segmento, Gerade = retta infinita, Halbgerade = semiretta.", "Strecke = segment, Gerade = infinite line, Halbgerade = ray."),
      ],
      check: {
        question: t(
          "Ein Punkt liegt 1 Schritt rechts und 4 Schritte über dem Ursprung. Welche Koordinaten hat er?",
          "Un punto sta 1 passo a destra e 4 passi sopra l'origine. Che coordinate ha?",
          "A point is 1 step right and 4 steps above the origin. What are its coordinates?"
        ),
        options: ["(4|1)", "(1|4)", "(1|1)", "(4|4)"],
        answer: 1,
        explain: t(
          "Erst rechts (x = 1), dann hoch (y = 4): Der Punkt ist (1|4). (4|1) wäre der vertauschte Punkt.",
          "Prima a destra (x = 1), poi in alto (y = 4): il punto è (1|4). (4|1) sarebbe il punto scambiato.",
          "Right first (x = 1), then up (y = 4): the point is (1|4). (4|1) would be the swapped point."
        ),
      },
    },
    {
      id: "52-parallel-senkrecht",
      minutes: 15,
      title: t(
        "Parallel, senkrecht und der Abstand",
        "Parallelo (parallel), perpendicolare (senkrecht) e la distanza (Abstand)",
        "Parallel, perpendicular (senkrecht) and distance (Abstand)"
      ),
      hook: t(
        "Eisenbahnschienen treffen sich nie, egal wie weit du schaust. Eine Leiter an der Wand steht im rechten Winkel zum Boden. Zwei einfache Ideen — aber sie stecken in jeder Figur, die du noch zeichnen wirst.",
        "I binari del treno non si incontrano mai, per quanto guardi lontano. Una scala appoggiata al muro forma un angolo retto con il pavimento. Due idee semplici — ma sono in ogni figura che disegnerai.",
        "Railway tracks never meet, however far you look. A ladder against a wall stands at a right angle to the ground. Two simple ideas — but they are inside every shape you will ever draw."
      ),
      explain: [
        t(
          "Zwei Geraden sind parallel (Zeichen: ∥), wenn sie überall denselben Abstand haben und sich nie schneiden — auch nicht, wenn du sie unendlich verlängerst. Wie Schienen: Der Abstand bleibt immer gleich.",
          "Due rette sono parallele (parallel, simbolo ∥) se ovunque hanno la stessa distanza e non si incrociano mai — neanche prolungandole all'infinito. Come i binari: la distanza resta sempre uguale.",
          "Two lines are parallel (symbol ∥) if they keep the same distance everywhere and never intersect — not even if you extend them forever. Like tracks: the distance always stays the same."
        ),
        t(
          "Zwei Geraden sind senkrecht zueinander (Zeichen: ⊥), wenn sie sich im rechten Winkel schneiden, also mit 90°. Am Schnittpunkt markiert man den rechten Winkel mit einem kleinen Quadrat mit Punkt.",
          "Due rette sono perpendicolari (senkrecht, simbolo ⊥) se si incrociano ad angolo retto, cioè a 90°. Nel punto di incrocio l'angolo retto si segna con un piccolo quadratino con un punto.",
          "Two lines are perpendicular (senkrecht, symbol ⊥) if they meet at a right angle, that is 90°. At the crossing point you mark the right angle with a small square with a dot."
        ),
        t(
          "Der Abstand eines Punktes P von einer Geraden ist die kürzeste Verbindung — und die ist immer senkrecht zur Geraden. Diese Strecke heißt Lot, ihr Endpunkt auf der Geraden Lotfußpunkt. Schräg gemessen ist jede Verbindung länger.",
          "La distanza (Abstand) di un punto P da una retta è il collegamento più corto — ed è sempre perpendicolare alla retta. Questo segmento si chiama Lot e il suo piede sulla retta Lotfußpunkt. Misurato in diagonale, ogni collegamento è più lungo.",
          "The distance (Abstand) from a point P to a line is the shortest connection — and it is always perpendicular to the line. This segment is called the Lot, its foot on the line the Lotfußpunkt. Measured diagonally, every connection is longer."
        ),
      ],
      terms: [
        { de: "parallel (∥)", gloss: t("Gleicher Abstand, nie schneiden.", "Stessa distanza, mai incrociarsi.", "Same distance, never meeting.") },
        { de: "senkrecht (⊥)", gloss: t("Im rechten Winkel (90°) schneiden.", "Incrociarsi ad angolo retto (90°).", "Meeting at a right angle (90°).") },
        { de: "Abstand / Lot", gloss: t("Kürzeste (senkrechte) Verbindung von Punkt zu Gerade.", "Collegamento più corto (perpendicolare) da un punto a una retta.", "Shortest (perpendicular) connection from a point to a line.") },
      ],
      animation: [
        {
          caption: t(
            "Die Geraden durch A(1|1)–B(5|1) und C(1|3)–D(5|3) sind parallel: Ihr Abstand ist überall 2 Kästchen.",
            "Le rette per A(1|1)–B(5|1) e C(1|3)–D(5|3) sono parallele: la loro distanza è ovunque 2 quadretti.",
            "The lines through A(1|1)–B(5|1) and C(1|3)–D(5|3) are parallel: their distance is 2 squares everywhere."
          ),
          visual: {
            kind: "coord",
            points: [
              { x: 1, y: 1, label: "A" }, { x: 5, y: 1, label: "B" },
              { x: 1, y: 3, label: "C", tone: "b" }, { x: 5, y: 3, label: "D", tone: "b" },
            ],
            segments: [[0, 1], [2, 3]],
            max: 6,
          },
        },
        {
          caption: t(
            "Die senkrechte Gerade durch (3|1)–(3|5) schneidet die waagerechte im rechten Winkel: 90°, also ⊥.",
            "La retta verticale per (3|1)–(3|5) incrocia quella orizzontale ad angolo retto: 90°, quindi ⊥.",
            "The vertical line through (3|1)–(3|5) meets the horizontal one at a right angle: 90°, so ⊥."
          ),
          visual: {
            kind: "coord",
            points: [
              { x: 1, y: 1, label: "A" }, { x: 5, y: 1, label: "B" },
              { x: 3, y: 1, label: "F", tone: "b" }, { x: 3, y: 5, label: "C", tone: "b" },
            ],
            segments: [[0, 1], [2, 3]],
            max: 6,
          },
        },
        {
          caption: t(
            "Abstand von P(4|5) zur Geraden durch A(1|2)–B(6|2): Das Lot geht senkrecht nach unten zum Lotfußpunkt F(4|2). Abstand = 3.",
            "Distanza di P(4|5) dalla retta per A(1|2)–B(6|2): il Lot scende perpendicolare al piede F(4|2). Distanza = 3.",
            "Distance from P(4|5) to the line through A(1|2)–B(6|2): the Lot drops perpendicularly to the foot F(4|2). Distance = 3."
          ),
          visual: {
            kind: "coord",
            points: [
              { x: 1, y: 2, label: "A" }, { x: 6, y: 2, label: "B" },
              { x: 4, y: 5, label: "P", tone: "b" }, { x: 4, y: 2, label: "F", tone: "c" },
            ],
            segments: [[0, 1], [2, 3]],
            max: 6,
          },
        },
        {
          caption: t(
            "Schräg von P(4|5) nach A(1|2) sind es etwa 4,2 — deutlich länger als das Lot mit 3. Darum misst man den Abstand immer senkrecht!",
            "In diagonale da P(4|5) ad A(1|2) sono circa 4,2 — molto più del Lot, che è 3. Per questo la distanza si misura sempre in perpendicolare!",
            "Diagonally from P(4|5) to A(1|2) it is about 4,2 — clearly longer than the Lot with 3. That is why distance is always measured perpendicularly!"
          ),
          visual: {
            kind: "coord",
            points: [
              { x: 1, y: 2, label: "A" }, { x: 6, y: 2, label: "B" },
              { x: 4, y: 5, label: "P", tone: "b" }, { x: 4, y: 2, label: "F", tone: "c" },
            ],
            segments: [[0, 1], [2, 3], [2, 0]],
            max: 6,
          },
        },
        {
          caption: t(
            "Parallel geht auch schräg: Von (1|1) nach (4|2) und von (1|3) nach (4|4) steigt es jeweils um 1 auf 3 nach rechts — gleiche Richtung, nie ein Treffen.",
            "Parallelo funziona anche in diagonale: da (1|1) a (4|2) e da (1|3) a (4|4) si sale di 1 ogni 3 a destra — stessa direzione, mai un incontro.",
            "Parallel works diagonally too: from (1|1) to (4|2) and from (1|3) to (4|4) both rise 1 for every 3 right — same direction, never meeting."
          ),
          visual: {
            kind: "coord",
            points: [
              { x: 1, y: 1, label: "A" }, { x: 4, y: 2, label: "B" },
              { x: 1, y: 3, label: "C", tone: "b" }, { x: 4, y: 4, label: "D", tone: "b" },
            ],
            segments: [[0, 1], [2, 3]],
            max: 6,
          },
        },
      ],
      example: {
        question: t(
          "Wie groß ist der Abstand von P(2|6) zur Geraden, die waagerecht durch (0|2) und (6|2) läuft? Wo ist der Lotfußpunkt?",
          "Quanto vale la distanza di P(2|6) dalla retta orizzontale che passa per (0|2) e (6|2)? Dove sta il piede del Lot?",
          "What is the distance from P(2|6) to the horizontal line through (0|2) and (6|2)? Where is the foot of the Lot?"
        ),
        steps: [
          t(
            "Die Gerade ist waagerecht auf Höhe y = 2. Das Lot von P muss senkrecht dazu sein, also senkrecht nach unten.",
            "La retta è orizzontale all'altezza y = 2. Il Lot da P deve essere perpendicolare, quindi scende in verticale.",
            "The line is horizontal at height y = 2. The Lot from P must be perpendicular to it, so it goes straight down."
          ),
          t(
            "Senkrecht nach unten heißt: x bleibt 2, y sinkt bis 2. Lotfußpunkt F(2|2).",
            "Scendere in verticale significa: x resta 2, y scende fino a 2. Piede F(2|2).",
            "Straight down means: x stays 2, y drops to 2. Foot F(2|2)."
          ),
          t(
            "Abstand = Länge des Lots = 6 − 2 = 4 Kästchen.",
            "Distanza = lunghezza del Lot = 6 − 2 = 4 quadretti.",
            "Distance = length of the Lot = 6 − 2 = 4 squares."
          ),
        ],
      },
      mistake: t(
        "„Ich messe einfach schräg von P zur Geraden, das ist der Abstand.“ Nein — schräg ist immer länger. Der Abstand ist die kürzeste Verbindung, also das Lot im rechten Winkel.",
        "«Misuro semplicemente in diagonale da P alla retta, quella è la distanza.» No — in diagonale è sempre più lungo. La distanza è il collegamento più corto, cioè il Lot ad angolo retto.",
        "'I just measure diagonally from P to the line, that's the distance.' No — diagonal is always longer. The distance is the shortest connection, the Lot at a right angle."
      ),
      remember: [
        t("Parallel (∥): gleicher Abstand, sie schneiden sich nie.", "Parallel (∥): stessa distanza, non si incrociano mai.", "Parallel (∥): same distance, they never meet."),
        t("Senkrecht (⊥): Sie schneiden sich mit 90°.", "Senkrecht (⊥): si incrociano a 90°.", "Senkrecht (⊥): they meet at 90°."),
        t("Abstand = Lot = kürzeste, senkrechte Verbindung.", "Abstand = Lot = collegamento più corto e perpendicolare.", "Abstand = Lot = shortest, perpendicular connection."),
      ],
      check: {
        question: t(
          "P(5|7) und eine waagerechte Gerade auf Höhe y = 3: Wie groß ist der Abstand von P zur Geraden?",
          "P(5|7) e una retta orizzontale all'altezza y = 3: quanto vale la distanza di P dalla retta?",
          "P(5|7) and a horizontal line at height y = 3: what is the distance from P to the line?"
        ),
        options: ["2", "4", "5", "10"],
        answer: 1,
        explain: t(
          "Das Lot geht senkrecht nach unten von (5|7) nach (5|3): 7 − 3 = 4. Die 5 wäre die x-Koordinate — die hat mit dem Abstand nichts zu tun.",
          "Il Lot scende in verticale da (5|7) a (5|3): 7 − 3 = 4. Il 5 sarebbe la coordinata x — non c'entra con la distanza.",
          "The Lot goes straight down from (5|7) to (5|3): 7 − 3 = 4. The 5 would be the x-coordinate — it has nothing to do with the distance."
        ),
      },
    },
    {
      id: "52-winkel",
      minutes: 16,
      title: t(
        "Winkel messen mit dem Geodreieck",
        "Misurare gli angoli (Winkel) con il Geodreieck",
        "Measuring angles (Winkel) with the set square (Geodreieck)"
      ),
      hook: t(
        "Eine Tür, die halb offen steht, ein Uhrzeiger, eine Kuchenscheibe: Überall stecken Winkel. Mit dem Geodreieck kannst du sie auf den Grad genau messen — wenn du weißt, welche der zwei Skalen die richtige ist.",
        "Una porta socchiusa, la lancetta di un orologio, una fetta di torta: gli angoli sono ovunque. Con il Geodreieck puoi misurarli al grado — se sai quale delle due scale è quella giusta.",
        "A half-open door, a clock hand, a slice of cake: angles are everywhere. With the set square (Geodreieck) you can measure them to the degree — if you know which of the two scales is the right one."
      ),
      explain: [
        t(
          "Ein Winkel entsteht an einem Scheitelpunkt S zwischen zwei Schenkeln. Gemessen wird die Drehung von einem Schenkel zum anderen in Grad (°). Ein voller Kreis hat 360°.",
          "Un angolo (Winkel) nasce in un vertice (Scheitel) S tra due lati (Schenkel). Si misura la rotazione da un lato all'altro in gradi (°). Un giro completo è 360°.",
          "An angle (Winkel) forms at a vertex (Scheitel) S between two arms (Schenkel). You measure the turn from one arm to the other in degrees (°). A full circle is 360°."
        ),
        t(
          "Die Winkelarten: spitzer Winkel (unter 90°), rechter Winkel (genau 90°), stumpfer Winkel (über 90°, unter 180°), gestreckter Winkel (genau 180°, eine gerade Linie), überstumpfer Winkel (über 180°, unter 360°) und Vollwinkel (genau 360°).",
          "I tipi di angolo: spitzer Winkel (acuto, sotto 90°), rechter Winkel (retto, esattamente 90°), stumpfer Winkel (ottuso, sopra 90° e sotto 180°), gestreckter Winkel (piatto, esattamente 180°), überstumpfer Winkel (concavo, sopra 180° e sotto 360°) e Vollwinkel (giro completo, esattamente 360°).",
          "The angle types: spitzer Winkel (acute, under 90°), rechter Winkel (right, exactly 90°), stumpfer Winkel (obtuse, over 90° and under 180°), gestreckter Winkel (straight, exactly 180°), überstumpfer Winkel (reflex, over 180° and under 360°) and Vollwinkel (full turn, exactly 360°)."
        ),
        t(
          "Das Geodreieck hat zwei Skalen, die gegenläufig zählen: An jeder Stelle ergänzen sich die zwei Zahlen zu 180°. Lege die Null auf den Scheitel und die Kante an einen Schenkel — und entscheide VOR dem Ablesen: Ist der Winkel spitz oder stumpf? Dann kann dich die falsche Skala nicht hereinlegen.",
          "Il Geodreieck ha due scale che contano in direzioni opposte: in ogni punto le due cifre sommano a 180°. Metti lo zero sul vertice e il bordo su un lato — e decidi PRIMA di leggere: l'angolo è acuto o ottuso? Così la scala sbagliata non può ingannarti.",
          "The set square has two scales running in opposite directions: at every point the two numbers add to 180°. Put the zero on the vertex and the edge along one arm — and decide BEFORE reading: is the angle acute or obtuse? Then the wrong scale cannot trick you."
        ),
      ],
      terms: [
        { de: "Scheitel / Schenkel", gloss: t("Scheitel: Ecke des Winkels. Schenkel: seine zwei Seiten.", "Scheitel: vertice dell'angolo. Schenkel: i suoi due lati.", "Scheitel: corner of the angle. Schenkel: its two arms.") },
        { de: "Geodreieck", gloss: t("Dreieckiges Lineal mit Winkelmesser, zwei Skalen.", "Righello triangolare con goniometro, due scale.", "Triangular ruler with protractor, two scales.") },
        { de: "spitz / stumpf / überstumpf", gloss: t("Unter 90° / 90°–180° / über 180°.", "Sotto 90° / 90°–180° / sopra 180°.", "Under 90° / 90°–180° / over 180°.") },
      ],
      animation: [
        {
          caption: t(
            "40°: ein spitzer Winkel — kleiner als ein rechter Winkel. Die andere Skala würde 140° zeigen.",
            "40°: un angolo acuto (spitzer Winkel) — più piccolo di un angolo retto. L'altra scala mostrerebbe 140°.",
            "40°: an acute angle (spitzer Winkel) — smaller than a right angle. The other scale would show 140°."
          ),
          visual: { kind: "angle", deg: 40, label: "α = 40°" },
        },
        {
          caption: t(
            "90°: ein rechter Winkel. Beide Skalen zeigen hier 90 — vertauschen unmöglich!",
            "90°: un angolo retto (rechter Winkel). Qui entrambe le scale mostrano 90 — impossibile scambiarle!",
            "90°: a right angle (rechter Winkel). Both scales show 90 here — impossible to mix up!"
          ),
          visual: { kind: "angle", deg: 90, label: "α = 90°" },
        },
        {
          caption: t(
            "130°: ein stumpfer Winkel. Auf der falschen Skala läse man 50° — aber 50° wäre spitz, und dieser Winkel ist es nicht. 130 + 50 = 180.",
            "130°: un angolo ottuso (stumpfer Winkel). Sulla scala sbagliata si leggerebbe 50° — ma 50° sarebbe acuto, e questo angolo non lo è. 130 + 50 = 180.",
            "130°: an obtuse angle (stumpfer Winkel). On the wrong scale you would read 50° — but 50° would be acute, and this angle is not. 130 + 50 = 180."
          ),
          visual: { kind: "angle", deg: 130, label: "α = 130°" },
        },
        {
          caption: t(
            "180°: ein gestreckter Winkel — die Schenkel bilden eine gerade Linie. Die Hälfte eines Vollkreises.",
            "180°: un angolo piatto (gestreckter Winkel) — i lati formano una linea dritta. Metà di un giro completo.",
            "180°: a straight angle (gestreckter Winkel) — the arms form a straight line. Half of a full circle."
          ),
          visual: { kind: "angle", deg: 180, label: "α = 180°" },
        },
        {
          caption: t(
            "270°: ein überstumpfer Winkel — mehr als eine halbe Drehung. Bis zum Vollwinkel (360°) fehlen noch 90°.",
            "270°: un angolo concavo (überstumpfer Winkel) — più di mezzo giro. Per il giro completo (Vollwinkel, 360°) mancano ancora 90°.",
            "270°: a reflex angle (überstumpfer Winkel) — more than half a turn. 90° are still missing to the full turn (Vollwinkel, 360°)."
          ),
          visual: { kind: "angle", deg: 270, label: "α = 270°" },
        },
      ],
      example: {
        question: t(
          "Du legst das Geodreieck an einen Winkel. Der zweite Schenkel zeigt auf der einen Skala 55°, auf der anderen 125°. Der Winkel ist deutlich größer als ein rechter Winkel. Wie groß ist er?",
          "Appoggi il Geodreieck a un angolo. Il secondo lato indica 55° su una scala e 125° sull'altra. L'angolo è chiaramente più grande di un angolo retto. Quanto vale?",
          "You place the set square on an angle. The second arm points to 55° on one scale and 125° on the other. The angle is clearly bigger than a right angle. How big is it?"
        ),
        steps: [
          t(
            "Zuerst schätzen: Der Winkel ist größer als 90°, also stumpf. Die Antwort muss über 90° liegen.",
            "Prima stima: l'angolo è più grande di 90°, quindi ottuso. La risposta deve stare sopra 90°.",
            "Estimate first: the angle is bigger than 90°, so obtuse. The answer must lie above 90°."
          ),
          t(
            "Von 55° und 125° passt nur 125° zu einem stumpfen Winkel. Probe: 55 + 125 = 180 — genau die zwei Skalen.",
            "Tra 55° e 125° solo 125° va bene per un angolo ottuso. Prova: 55 + 125 = 180 — proprio le due scale.",
            "Of 55° and 125°, only 125° fits an obtuse angle. Check: 55 + 125 = 180 — exactly the two scales."
          ),
          t(
            "Der Winkel misst 125°. Wer 55° abliest, hat die falsche Skala erwischt.",
            "L'angolo misura 125°. Chi legge 55° ha preso la scala sbagliata.",
            "The angle measures 125°. Reading 55° means you caught the wrong scale."
          ),
        ],
      },
      mistake: t(
        "„Das Geodreieck zeigt 50°, also ist der Winkel 50°.“ Vorsicht: Es zeigt immer zwei Zahlen, die sich zu 180° ergänzen. Erst spitz oder stumpf entscheiden, dann ablesen — sonst misst du den Ergänzungswinkel.",
        "«Il Geodreieck mostra 50°, quindi l'angolo è 50°.» Attenzione: mostra sempre due numeri che sommano a 180°. Prima decidi acuto o ottuso, poi leggi — altrimenti misuri l'angolo supplementare.",
        "'The set square shows 50°, so the angle is 50°.' Careful: it always shows two numbers adding to 180°. Decide acute or obtuse first, then read — otherwise you measure the supplementary angle."
      ),
      remember: [
        t("Spitz < 90°, recht = 90°, stumpf 90°–180°, gestreckt = 180°, überstumpf 180°–360°, Vollwinkel = 360°.", "Acuto < 90°, retto = 90°, ottuso 90°–180°, piatto = 180°, concavo 180°–360°, giro completo = 360°.", "Acute < 90°, right = 90°, obtuse 90°–180°, straight = 180°, reflex 180°–360°, full turn = 360°."),
        t("Die zwei Skalen ergänzen sich zu 180° — erst schätzen, dann ablesen.", "Le due scale sommano a 180° — prima stima, poi leggi.", "The two scales add to 180° — estimate first, then read."),
        t("Null auf den Scheitel, Kante an einen Schenkel.", "Zero sul vertice, bordo su un lato.", "Zero on the vertex, edge along one arm."),
      ],
      check: {
        question: t(
          "Am Geodreieck liest du 65° und 115°. Der Winkel ist spitz. Wie groß ist er?",
          "Sul Geodreieck leggi 65° e 115°. L'angolo è acuto. Quanto vale?",
          "On the set square you read 65° and 115°. The angle is acute. How big is it?"
        ),
        options: ["65°", "115°", "180°", "25°"],
        answer: 0,
        explain: t(
          "Spitz heißt unter 90° — also 65°. 115° wäre stumpf; das ist die falsche Skala (65 + 115 = 180).",
          "Acuto significa sotto 90° — quindi 65°. 115° sarebbe ottuso; è la scala sbagliata (65 + 115 = 180).",
          "Acute means under 90° — so 65°. 115° would be obtuse; that is the wrong scale (65 + 115 = 180)."
        ),
      },
    },
    {
      id: "52-vierecke-kreis",
      minutes: 18,
      title: t(
        "Besondere Vierecke und der Kreis",
        "Quadrilateri speciali (Vierecke) e il cerchio (Kreis)",
        "Special quadrilaterals (Vierecke) and the circle (Kreis)"
      ),
      hook: t(
        "Ist ein Quadrat ein Rechteck? Die meisten sagen nein — und liegen falsch. Bei den Vierecken gilt: Wer alle Regeln einer Figur erfüllt, gehört zu ihr. Das Quadrat ist der Streber, der alle Regeln gleichzeitig schafft.",
        "Un quadrato è un rettangolo? Quasi tutti dicono no — e sbagliano. Con i quadrilateri vale: chi rispetta tutte le regole di una figura ne fa parte. Il quadrato è il secchione che rispetta tutte le regole insieme.",
        "Is a square a rectangle? Most people say no — and they are wrong. With quadrilaterals: whoever follows all the rules of a shape belongs to it. The square is the swot that follows all rules at once."
      ),
      explain: [
        t(
          "Die besonderen Vierecke: Beim Parallelogramm sind beide Paare gegenüberliegender Seiten parallel und gleich lang. Das Rechteck ist ein Parallelogramm mit vier rechten Winkeln, die Raute ein Parallelogramm mit vier gleich langen Seiten. Das Quadrat schafft beides: vier rechte Winkel UND vier gleich lange Seiten.",
          "I quadrilateri speciali: nel parallelogramma (Parallelogramm) entrambe le coppie di lati opposti sono parallele e uguali. Il rettangolo (Rechteck) è un parallelogramma con quattro angoli retti, il rombo (Raute) un parallelogramma con quattro lati uguali. Il quadrato (Quadrat) fa entrambe le cose: quattro angoli retti E quattro lati uguali.",
          "The special quadrilaterals: in a parallelogram (Parallelogramm) both pairs of opposite sides are parallel and equal. A rectangle (Rechteck) is a parallelogram with four right angles, a rhombus (Raute) a parallelogram with four equal sides. A square (Quadrat) does both: four right angles AND four equal sides."
        ),
        t(
          "Darum gilt die Inklusion: Jedes Quadrat ist ein Rechteck und eine Raute, jedes Rechteck und jede Raute ist ein Parallelogramm. Umgekehrt nicht: Ein Rechteck mit Seiten 4 cm und 2 cm ist kein Quadrat. Beim Drachenviereck sind je zwei Nachbarseiten gleich lang; beim Trapez ist mindestens ein Paar gegenüberliegender Seiten parallel — also ist auch jedes Parallelogramm ein Trapez.",
          "Per questo vale l'inclusione: ogni quadrato è un rettangolo e un rombo, ogni rettangolo e ogni rombo è un parallelogramma. Il contrario no: un rettangolo con lati 4 cm e 2 cm non è un quadrato. Nel deltoide (Drachenviereck) due coppie di lati vicini sono uguali; nel trapezio (Trapez) almeno una coppia di lati opposti è parallela — quindi anche ogni parallelogramma è un trapezio.",
          "That gives the inclusion: every square is a rectangle and a rhombus, every rectangle and every rhombus is a parallelogram. Not the other way: a rectangle with sides 4 cm and 2 cm is not a square. In a kite (Drachenviereck) two pairs of neighbouring sides are equal; in a trapezium (Trapez) at least one pair of opposite sides is parallel — so every parallelogram is also a trapezium."
        ),
        t(
          "Beim Kreis haben alle Punkte der Kreislinie denselben Abstand vom Mittelpunkt M: den Radius r. Der Durchmesser geht durch M und ist doppelt so lang: d = 2 · r. Eine Tangente berührt den Kreis in genau einem Punkt — und der Radius zu diesem Berührpunkt steht senkrecht auf der Tangente.",
          "Nel cerchio (Kreis) tutti i punti della circonferenza hanno la stessa distanza dal centro (Mittelpunkt) M: il raggio (Radius) r. Il diametro (Durchmesser) passa per M ed è il doppio: d = 2 · r. Una tangente (Tangente) tocca il cerchio in un solo punto — e il raggio verso quel punto è perpendicolare alla tangente.",
          "In a circle (Kreis) all points on the circumference have the same distance from the centre (Mittelpunkt) M: the radius (Radius) r. The diameter (Durchmesser) passes through M and is twice as long: d = 2 · r. A tangent (Tangente) touches the circle at exactly one point — and the radius to that point is perpendicular to the tangent."
        ),
      ],
      terms: [
        { de: "Raute / Drachenviereck", gloss: t("Raute: 4 gleich lange Seiten. Drachen: 2 Paare gleicher Nachbarseiten.", "Raute (rombo): 4 lati uguali. Drachenviereck (deltoide): 2 coppie di lati vicini uguali.", "Raute (rhombus): 4 equal sides. Drachenviereck (kite): 2 pairs of equal neighbouring sides.") },
        { de: "Trapez", gloss: t("Mindestens ein Paar paralleler Gegenseiten.", "Almeno una coppia di lati opposti paralleli.", "At least one pair of parallel opposite sides.") },
        { de: "Tangente", gloss: t("Gerade, die den Kreis in genau einem Punkt berührt.", "Retta che tocca il cerchio in un solo punto.", "Line that touches the circle at exactly one point.") },
      ],
      animation: [
        {
          caption: t(
            "Ein Quadrat mit Seite 3 cm: vier gleich lange Seiten, vier rechte Winkel (90°), die Diagonalen sind gleich lang.",
            "Un quadrato con lato 3 cm: quattro lati uguali, quattro angoli retti (90°), le diagonali sono uguali.",
            "A square with side 3 cm: four equal sides, four right angles (90°), the diagonals are equal."
          ),
          visual: {
            kind: "shape",
            points: [[0, 0], [3, 0], [3, 3], [0, 3]],
            labels: ["A", "B", "C", "D"],
            angleLabels: ["90°", "90°", "90°", "90°"],
            diagonals: true,
            sideLabels: ["3 cm", "3 cm", "3 cm", "3 cm"],
          },
        },
        {
          caption: t(
            "Ein Parallelogramm: Gegenüberliegende Seiten sind parallel und gleich lang, gegenüberliegende Winkel gleich groß (45° und 135°). Rechteck und Raute sind Spezialfälle davon.",
            "Un parallelogramma: i lati opposti sono paralleli e uguali, gli angoli opposti uguali (45° e 135°). Rettangolo e rombo ne sono casi speciali.",
            "A parallelogram: opposite sides are parallel and equal, opposite angles are equal (45° and 135°). Rectangle and rhombus are special cases of it."
          ),
          visual: {
            kind: "shape",
            points: [[0, 0], [4, 0], [6, 2], [2, 2]],
            labels: ["A", "B", "C", "D"],
            angleLabels: ["45°", "135°", "45°", "135°"],
            diagonals: true,
          },
        },
        {
          caption: t(
            "Ein Drachenviereck: Die Nachbarseiten a und a sowie b und b sind gleich lang. Eine Diagonale ist eine Symmetrieachse.",
            "Un deltoide (Drachenviereck): i lati vicini a e a, così come b e b, sono uguali. Una diagonale è un asse di simmetria.",
            "A kite (Drachenviereck): the neighbouring sides a and a, and b and b, are equal. One diagonal is an axis of symmetry."
          ),
          visual: {
            kind: "shape",
            points: [[0, 0], [2, 1], [0, 5], [-2, 1]],
            labels: ["A", "B", "C", "D"],
            diagonals: true,
            sideLabels: ["a", "b", "b", "a"],
          },
        },
        {
          caption: t(
            "Ein Trapez: Mindestens ein Paar Gegenseiten ist parallel — hier die untere und die obere Seite. Ein Parallelogramm erfüllt das auch, also ist es ein spezielles Trapez.",
            "Un trapezio (Trapez): almeno una coppia di lati opposti è parallela — qui il lato sotto e quello sopra. Anche un parallelogramma lo rispetta, quindi è un trapezio speciale.",
            "A trapezium (Trapez): at least one pair of opposite sides is parallel — here the bottom and top sides. A parallelogram satisfies this too, so it is a special trapezium."
          ),
          visual: {
            kind: "shape",
            points: [[0, 0], [5, 0], [4, 2], [1, 2]],
            labels: ["A", "B", "C", "D"],
            diagonals: true,
          },
        },
        {
          caption: t(
            "Ein Kreis mit Mittelpunkt M(3|3) und Radius r = 2. Die Tangente berührt ihn oben in T(3|5) — der Radius MT steht senkrecht auf ihr. Durchmesser d = 2 · 2 = 4.",
            "Un cerchio con centro M(3|3) e raggio r = 2. La tangente lo tocca in alto in T(3|5) — il raggio MT è perpendicolare a lei. Diametro d = 2 · 2 = 4.",
            "A circle with centre M(3|3) and radius r = 2. The tangent touches it at the top in T(3|5) — the radius MT is perpendicular to it. Diameter d = 2 · 2 = 4."
          ),
          visual: {
            kind: "coord",
            points: [{ x: 3, y: 3, label: "M" }, { x: 3, y: 5, label: "T", tone: "b" }],
            segments: [[0, 1]],
            circle: { x: 3, y: 3, r: 2 },
            tangent: { x: 3, y: 5 },
            max: 6,
          },
        },
      ],
      example: {
        question: t(
          "Stimmt es: Jedes Quadrat ist ein Rechteck. Und stimmt auch: Jedes Rechteck ist ein Quadrat?",
          "È vero: ogni quadrato è un rettangolo. Ed è vero anche: ogni rettangolo è un quadrato?",
          "Is it true: every square is a rectangle. And is it also true: every rectangle is a square?"
        ),
        steps: [
          t(
            "Ein Rechteck verlangt: vier rechte Winkel und gegenüberliegende Seiten gleich lang. Ein Quadrat hat vier rechte Winkel — und sogar alle Seiten gleich lang. Es erfüllt also alle Rechteck-Regeln: Jedes Quadrat ist ein Rechteck. ✓",
            "Un rettangolo richiede: quattro angoli retti e lati opposti uguali. Un quadrato ha quattro angoli retti — e addirittura tutti i lati uguali. Rispetta quindi tutte le regole del rettangolo: ogni quadrato è un rettangolo. ✓",
            "A rectangle requires: four right angles and opposite sides equal. A square has four right angles — and even all sides equal. So it follows all rectangle rules: every square is a rectangle. ✓"
          ),
          t(
            "Umgekehrt verlangt ein Quadrat vier gleich lange Seiten. Ein Rechteck mit 4 cm mal 2 cm hat das nicht — es ist kein Quadrat. Also: Nicht jedes Rechteck ist ein Quadrat. ✗",
            "Al contrario un quadrato richiede quattro lati uguali. Un rettangolo 4 cm per 2 cm non ce li ha — non è un quadrato. Quindi: non ogni rettangolo è un quadrato. ✗",
            "The other way, a square requires four equal sides. A 4 cm by 2 cm rectangle does not have that — it is not a square. So: not every rectangle is a square. ✗"
          ),
          t(
            "Merke: Die speziellere Figur erfüllt alle Regeln der allgemeineren — nie umgekehrt.",
            "Ricorda: la figura più speciale rispetta tutte le regole di quella generale — mai il contrario.",
            "Remember: the more special shape follows all rules of the more general one — never the other way round."
          ),
        ],
      },
      mistake: t(
        "„Jedes Rechteck ist ein Quadrat, die sehen doch fast gleich aus.“ Nein — die Inklusion läuft andersherum: Jedes Quadrat ist ein Rechteck. Ein 4×2-Rechteck ist der Gegenbeweis.",
        "«Ogni rettangolo è un quadrato, si assomigliano quasi.» No — l'inclusione va al contrario: ogni quadrato è un rettangolo. Un rettangolo 4×2 è il controesempio.",
        "'Every rectangle is a square, they look almost the same.' No — the inclusion runs the other way: every square is a rectangle. A 4×2 rectangle is the counterexample."
      ),
      remember: [
        t("Quadrat = Rechteck + Raute in einem: 4 rechte Winkel, 4 gleiche Seiten.", "Quadrato = rettangolo + rombo insieme: 4 angoli retti, 4 lati uguali.", "Square = rectangle + rhombus in one: 4 right angles, 4 equal sides."),
        t("Speziell erfüllt alle Regeln von allgemein — umgekehrt nicht.", "Lo speciale rispetta tutte le regole del generale — non il contrario.", "Special follows all rules of general — not the other way round."),
        t("Tangente: ein Berührpunkt, Radius dorthin steht senkrecht. d = 2 · r.", "Tangente: un punto di contatto, il raggio lì è perpendicolare. d = 2 · r.", "Tangent: one touching point, the radius there is perpendicular. d = 2 · r."),
      ],
      check: {
        question: t(
          "Welche Aussage stimmt?",
          "Quale affermazione è giusta?",
          "Which statement is correct?"
        ),
        options: [
          "Jedes Rechteck ist ein Quadrat.",
          "Jede Raute ist ein Parallelogramm.",
          "Jedes Parallelogramm ist eine Raute.",
          "Jedes Trapez ist ein Parallelogramm.",
        ],
        answer: 1,
        explain: t(
          "Eine Raute hat beide Paare paralleler Gegenseiten — sie erfüllt alle Parallelogramm-Regeln. Die anderen Aussagen drehen die Inklusion um.",
          "Un rombo ha entrambe le coppie di lati opposti paralleli — rispetta tutte le regole del parallelogramma. Le altre affermazioni ribaltano l'inclusione.",
          "A rhombus has both pairs of opposite sides parallel — it follows all parallelogram rules. The other statements reverse the inclusion."
        ),
      },
    },
  ],
};
