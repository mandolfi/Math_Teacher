// Livello 4 «Boss» fase 4: un problema composto multi-passo per blocco.
// Le def generano anche ai livelli 1-3 (versione ridotta dello stesso
// problema, così restano valide in ripasso/Schulaufgabe/test esistenti);
// il vero Boss è level 4 con boss:true -> badge (lib/game.ts).
// params contengono tutto per il ricalcolo indipendente nei test.
import { formatDE, formatDecimalDE, ri2, roundTo, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../exercise-types.ts";
import { cents, cleanTraps } from "./phase4-shared.ts";

const bossFlag = (level: ExerciseLevel) => (level === 4 ? { boss: true as const } : {});

// 5.1.1 — Tresor: runden + Betrag + Stellenwert in einem Code
function genBoss511(level: ExerciseLevel, rng: Rng): GenExercise {
  const place = level <= 2 ? 100 : 1000;
  const n = level === 1 ? ri2(rng, 1234, 9876)
    : level === 2 ? ri2(rng, 12345, 98765)
    : ri2(rng, 123456, 987654);
  const k = ri2(rng, 12, level === 4 ? 480 : 90);
  const rounded = roundTo(n, place);
  const answer = rounded + k; // + Betrag von -k
  const placeName = place === 100
    ? t("Hunderter", "centinaia", "hundreds")
    : t("Tausender", "migliaia", "thousands");
  return {
    type: "bossRoundingVault", block: "5.1.1", level, ...bossFlag(level),
    params: { n, place, k },
    prompt: t(
      `Boss-Tresor: Der Code entsteht in zwei Schritten. Runde ${formatDE(n)} auf ${placeName.de}. Addiere dann den Betrag von −${k}. Wie lautet der Code?`,
      `Cassaforte Boss: il codice nasce in due passi. Arrotonda ${formatDE(n)} alle ${placeName.it}. Poi aggiungi il Betrag di −${k}. Qual è il codice?`,
      `Boss vault: the code takes two steps. Round ${formatDE(n)} to the nearest ${placeName.en}. Then add the Betrag of −${k}. What is the code?`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: n + k, tag: "rounding-place" },               // nicht gerundet
      { value: rounded - k, tag: "betrag-confusion" },       // Betrag mit Minus
      { value: roundTo(n, place * 10) + k, tag: "rounding-place" },
      { value: roundTo(n, place / 10) + k, tag: "rounding-place" },
    ]),
    defaultTag: "rounding-place",
    hint: t(
      "Erst runden, dann Betrag: |−k| ist positiv. Die Reihenfolge zählt.",
      "Prima arrotonda, poi il Betrag: |−k| è positivo. L'ordine conta.",
      "Round first, then Betrag: |−k| is positive. Order matters."
    ),
    solution: [
      t(`Schritt 1: ${formatDE(n)} ≈ ${formatDE(rounded)} (auf ${placeName.de} gerundet).`,
        `Passo 1: ${formatDE(n)} ≈ ${formatDE(rounded)} (arrotondato alle ${placeName.it}).`,
        `Step 1: ${formatDE(n)} ≈ ${formatDE(rounded)} (rounded to ${placeName.en}).`),
      t(`Schritt 2: Betrag von −${k} ist ${k}. Code: ${formatDE(rounded)} + ${k} = ${formatDE(answer)}.`,
        `Passo 2: il Betrag di −${k} è ${k}. Codice: ${formatDE(rounded)} + ${k} = ${formatDE(answer)}.`,
        `Step 2: the Betrag of −${k} is ${k}. Code: ${formatDE(rounded)} + ${k} = ${formatDE(answer)}.`),
    ],
  };
}

// 5.1.2 — Konto-Reise: drei Bewegungen, eine davon Schulden erlassen
function genBoss512(level: ExerciseLevel, rng: Rng): GenExercise {
  const scale = level === 1 ? 1 : level === 2 ? 2 : level === 3 ? 4 : 7;
  const start = -ri2(rng, 8, 30) * scale;
  const ein = ri2(rng, 15, 60) * scale;          // Einzahlung +
  const aus = ri2(rng, 6, 40) * scale;           // Abbuchung −
  const erlassen = ri2(rng, 4, 25) * scale;      // Schulden erlassen: −(−x)
  const answer = start + ein - aus + erlassen;
  return {
    type: "bossAccountJourney", block: "5.1.2", level, sach: true, ...bossFlag(level),
    params: { start, ein, aus, erlassen },
    prompt: t(
      `Boss-Konto: Dein Konto steht bei ${formatDE(start)} €. Dann passiert nacheinander: ${ein} € kommen dazu, ${aus} € werden abgebucht, und die Bank erlässt dir ${erlassen} € Schulden. Wie ist der neue Kontostand in €?`,
      `Conto Boss: il tuo conto è a ${formatDE(start)} €. Poi succede in ordine: arrivano ${ein} €, vengono addebitati ${aus} € e la banca ti condona ${erlassen} € di debiti. Qual è il nuovo saldo in €?`,
      `Boss account: your account is at ${formatDE(start)} €. Then, in order: ${ein} € arrive, ${aus} € are taken off, and the bank cancels ${erlassen} € of your debt. What is the new balance in €?`
    ),
    unit: "€",
    answer,
    traps: cleanTraps(answer, [
      { value: start + ein - aus - erlassen, tag: "sign-subtract-negative" },
      { value: start - ein - aus + erlassen, tag: "sign-bracket" },
      { value: Math.abs(start) + ein - aus + erlassen, tag: "betrag-confusion" },
    ]),
    defaultTag: "sign-subtract-negative",
    hint: t(
      "Schulden erlassen heißt: ein Minus verschwindet — das ist wie plus. Rechne Bewegung für Bewegung.",
      "Condonare un debito significa: un meno sparisce, è come un più. Calcola movimento per movimento.",
      "Cancelling debt means a minus disappears — that is like plus. Work movement by movement."
    ),
    solution: [
      t(`Start ${formatDE(start)} €, plus ${ein} €: ${formatDE(start + ein)} €.`,
        `Inizio ${formatDE(start)} €, più ${ein} €: ${formatDE(start + ein)} €.`,
        `Start ${formatDE(start)} €, plus ${ein} €: ${formatDE(start + ein)} €.`),
      t(`Minus ${aus} € Abbuchung: ${formatDE(start + ein - aus)} €.`,
        `Meno ${aus} € di addebito: ${formatDE(start + ein - aus)} €.`,
        `Minus ${aus} € taken off: ${formatDE(start + ein - aus)} €.`),
      t(`${erlassen} € Schulden erlassen = +${erlassen} €. Neuer Stand: ${formatDE(answer)} €.`,
        `${erlassen} € di debiti condonati = +${erlassen} €. Nuovo saldo: ${formatDE(answer)} €.`,
        `${erlassen} € of debt cancelled = +${erlassen} €. New balance: ${formatDE(answer)} €.`),
    ],
  };
}

// 5.2 — Winkel-Route: Dreieck-Innenwinkel + Außenwinkel (gestreckter Winkel)
function genBoss52(level: ExerciseLevel, rng: Rng): GenExercise {
  const alpha = ri2(rng, 25, level === 4 ? 75 : 60);
  const beta = ri2(rng, 25, 110 - alpha > 30 ? 110 - alpha : 30);
  const gamma = 180 - alpha - beta;
  const answer = 180 - gamma; // Außenwinkel = alpha + beta
  return {
    type: "bossAngleRoute", block: "5.2", level, ...bossFlag(level),
    params: { alpha, beta },
    prompt: t(
      `Boss-Winkel: In einem Dreieck ist α = ${alpha}° und β = ${beta}°. Die Seite bei γ wird über den Eckpunkt hinaus verlängert. Wie groß ist der Außenwinkel bei γ in Grad? (Erst γ finden, dann den gestreckten Winkel benutzen.)`,
      `Angolo Boss: in un triangolo α = ${alpha}° e β = ${beta}°. Il lato vicino a γ viene prolungato oltre il vertice. Quanto vale l'angolo esterno in γ, in gradi? (Prima trova γ, poi usa l'angolo piatto.)`,
      `Boss angle: in a triangle α = ${alpha}° and β = ${beta}°. The side at γ is extended beyond the corner. How large is the exterior angle at γ in degrees? (First find γ, then use the straight angle.)`
    ),
    unit: "°",
    answer,
    traps: cleanTraps(answer, [
      { value: gamma, tag: "angle-scale" },            // Innen- statt Außenwinkel
      { value: 180 - alpha, tag: "angle-scale" },
      { value: Math.abs(alpha - beta), tag: "generic" },
    ]),
    defaultTag: "angle-scale",
    hint: t(
      "Innenwinkelsumme im Dreieck: 180°. Innenwinkel + Außenwinkel = gestreckter Winkel = 180°.",
      "Somma degli angoli interni del triangolo: 180°. Angolo interno + esterno = angolo piatto = 180°.",
      "Triangle angles sum to 180°. Interior + exterior = straight angle = 180°."
    ),
    solution: [
      t(`γ = 180° − ${alpha}° − ${beta}° = ${gamma}°.`,
        `γ = 180° − ${alpha}° − ${beta}° = ${gamma}°.`,
        `γ = 180° − ${alpha}° − ${beta}° = ${gamma}°.`),
      t(`Außenwinkel = 180° − γ = 180° − ${gamma}° = ${answer}° (Probe: α + β = ${alpha + beta}°).`,
        `Angolo esterno = 180° − γ = 180° − ${gamma}° = ${answer}° (controllo: α + β = ${alpha + beta}°).`,
        `Exterior angle = 180° − γ = 180° − ${gamma}° = ${answer}° (check: α + β = ${alpha + beta}°).`),
    ],
  };
}

// 5.3.1 — Potenz + Vorzeichen + Zählprinzip in einem Term
function genBoss531(level: ExerciseLevel, rng: Rng): GenExercise {
  const base = ri2(rng, 2, level === 4 ? 6 : 5);
  const exp = level === 1 ? 2 : ri2(rng, 2, 4);
  const a = ri2(rng, 3, level === 4 ? 18 : 12);
  const b = -ri2(rng, 2, 9); // negativer Faktor
  const c = ri2(rng, 2, 8);
  const d = ri2(rng, 2, 9);
  const answer = base ** exp + a * b + c * d;
  return {
    type: "bossPowerSignCount", block: "5.3.1", level, ...bossFlag(level),
    params: { base, exp, a, b, c, d },
    prompt: t(
      `Boss-Term: Berechne ${base}^${exp} + ${a} · (${b}) + ${c} · ${d}. Achtung: Potenz zuerst, dann Punktrechnung, Vorzeichen nicht verlieren!`,
      `Termine Boss: calcola ${base}^${exp} + ${a} · (${b}) + ${c} · ${d}. Attenzione: prima la potenza, poi moltiplicazioni, non perdere il segno!`,
      `Boss term: calculate ${base}^${exp} + ${a} · (${b}) + ${c} · ${d}. Careful: power first, then multiplication, don't lose the sign!`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: base * exp + a * b + c * d, tag: "power-as-multiply" },
      { value: base ** exp + a * Math.abs(b) + c * d, tag: "sign-product" },
      { value: base ** exp + a * b + c + d, tag: "counting-principle" },
      { value: (base ** exp + a) * b + c * d, tag: "precedence-left-right" },
      { value: base ** exp - a * b + c * d, tag: "sign-product" },
    ]),
    defaultTag: "sign-product",
    hint: t(
      "Drei Bausteine getrennt ausrechnen: Potenz, Produkt mit Minus, Produkt ohne Minus. Dann addieren.",
      "Calcola tre blocchi separati: potenza, prodotto con il meno, prodotto senza meno. Poi somma.",
      "Work out three blocks separately: the power, the product with the minus, the product without. Then add."
    ),
    solution: [
      t(`Potenz: ${base}^${exp} = ${base ** exp}.`,
        `Potenza: ${base}^${exp} = ${base ** exp}.`,
        `Power: ${base}^${exp} = ${base ** exp}.`),
      t(`Produkte: ${a} · (${b}) = ${a * b} und ${c} · ${d} = ${c * d}.`,
        `Prodotti: ${a} · (${b}) = ${a * b} e ${c} · ${d} = ${c * d}.`,
        `Products: ${a} · (${b}) = ${a * b} and ${c} · ${d} = ${c * d}.`),
      t(`Summe: ${base ** exp} + (${a * b}) + ${c * d} = ${answer}.`,
        `Somma: ${base ** exp} + (${a * b}) + ${c * d} = ${answer}.`,
        `Sum: ${base ** exp} + (${a * b}) + ${c * d} = ${answer}.`),
    ],
  };
}

// 5.3.2 — Term-Maschine: Klammer, Minus verteilen, Punkt vor Strich
function genBoss532(level: ExerciseLevel, rng: Rng): GenExercise {
  const a = ri2(rng, 3, level === 4 ? 14 : 9);
  const b = ri2(rng, 15, level === 4 ? 60 : 40);
  const c = ri2(rng, 4, 14);
  const d = ri2(rng, 2, 9);
  const e = ri2(rng, 3, 12);
  const answer = a * (b - c) - d * e;
  return {
    type: "bossTermMachine", block: "5.3.2", level, ...bossFlag(level),
    params: { a, b, c, d, e },
    prompt: t(
      `Boss-Maschine: Berechne ${a} · (${b} − ${c}) − ${d} · ${e}. Klammer zuerst, Punkt vor Strich — und das Minus vor ${d} · ${e} gehört zum ganzen Produkt.`,
      `Macchina Boss: calcola ${a} · (${b} − ${c}) − ${d} · ${e}. Prima la parentesi, moltiplicazioni prima di addizioni/sottrazioni — e il meno davanti a ${d} · ${e} vale per tutto il prodotto.`,
      `Boss machine: calculate ${a} · (${b} − ${c}) − ${d} · ${e}. Brackets first, multiplication before addition/subtraction — and the minus before ${d} · ${e} belongs to the whole product.`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: a * b - c - d * e, tag: "distribute-minus" },        // Klammer ignoriert
      { value: a * (b - c) - d + e, tag: "precedence-left-right" }, // Punkt vor Strich ignoriert
      { value: (a * (b - c) - d) * e, tag: "precedence-left-right" },
    ]),
    defaultTag: "precedence-left-right",
    hint: t(
      "Reihenfolge: Klammer, dann beide Produkte, dann subtrahieren.",
      "Ordine: parentesi, poi entrambi i prodotti, poi sottrai.",
      "Order: brackets, then both products, then subtract."
    ),
    solution: [
      t(`Klammer: ${b} − ${c} = ${b - c}. Also ${a} · ${b - c} = ${a * (b - c)}.`,
        `Parentesi: ${b} − ${c} = ${b - c}. Quindi ${a} · ${b - c} = ${a * (b - c)}.`,
        `Brackets: ${b} − ${c} = ${b - c}. So ${a} · ${b - c} = ${a * (b - c)}.`),
      t(`Zweites Produkt: ${d} · ${e} = ${d * e}. Ergebnis: ${a * (b - c)} − ${d * e} = ${answer}.`,
        `Secondo prodotto: ${d} · ${e} = ${d * e}. Risultato: ${a * (b - c)} − ${d * e} = ${answer}.`,
        `Second product: ${d} · ${e} = ${d * e}. Result: ${a * (b - c)} − ${d * e} = ${answer}.`),
    ],
  };
}

// 5.4.1 — Ausflug-Budget: Dreisatz + Wechselgeld (Sachaufgabe)
function genBoss541(level: ExerciseLevel, rng: Rng): GenExercise {
  const per = [1.5, 2, 2.5, 3, 3.5, 4][ri2(rng, 0, 5)];       // € pro Heft
  const startN = ri2(rng, 2, 5);                               // bekannte Anzahl
  const known = cents(per * startN);
  const buyN = startN + ri2(rng, 2, level === 4 ? 14 : 8);    // gekaufte Anzahl
  const total = cents(per * buyN);
  const bill = [20, 50, 50, 100][ri2(rng, 0, 3)] > total
    ? [20, 50, 100].find((x) => x > total) ?? 100
    : 100;
  const answer = cents(bill - total);
  return {
    type: "bossTripBudget", block: "5.4.1", level, sach: true, ...bossFlag(level),
    params: { per, startN, known, buyN, bill },
    prompt: t(
      `Boss-Budget: ${startN} Hefte kosten zusammen ${formatDecimalDE(known)} €. Du kaufst ${buyN} Hefte und zahlst mit einem ${bill}-€-Schein. Wie viel Wechselgeld bekommst du in €?`,
      `Budget Boss: ${startN} quaderni costano insieme ${formatDecimalDE(known)} €. Ne compri ${buyN} e paghi con una banconota da ${bill} €. Quanto resto ricevi, in €?`,
      `Boss budget: ${startN} notebooks cost ${formatDecimalDE(known)} € together. You buy ${buyN} notebooks and pay with a ${bill} € note. How much change do you get, in €?`
    ),
    unit: "€", tolerance: 0.001,
    answer,
    traps: cleanTraps(answer, [
      { value: cents(bill - known), tag: "dreisatz-inverse" },            // alte Anzahl
      { value: cents(total), tag: "generic" },                            // Preis statt Wechselgeld
      { value: cents(bill - cents(known / buyN)), tag: "dreisatz-inverse" },
    ], 0.001),
    defaultTag: "dreisatz-inverse",
    hint: t(
      "Dreisatz: erst Preis für 1 Heft, dann für alle, dann Wechselgeld = Schein − Preis.",
      "Dreisatz: prima il prezzo di 1 quaderno, poi di tutti, poi resto = banconota − prezzo.",
      "Dreisatz: first the price of 1 notebook, then of all of them, then change = note − price."
    ),
    solution: [
      t(`1 Heft: ${formatDecimalDE(known)} € : ${startN} = ${formatDecimalDE(per)} €.`,
        `1 quaderno: ${formatDecimalDE(known)} € : ${startN} = ${formatDecimalDE(per)} €.`,
        `1 notebook: ${formatDecimalDE(known)} € : ${startN} = ${formatDecimalDE(per)} €.`),
      t(`${buyN} Hefte: ${buyN} · ${formatDecimalDE(per)} € = ${formatDecimalDE(total)} €.`,
        `${buyN} quaderni: ${buyN} · ${formatDecimalDE(per)} € = ${formatDecimalDE(total)} €.`,
        `${buyN} notebooks: ${buyN} · ${formatDecimalDE(per)} € = ${formatDecimalDE(total)} €.`),
      t(`Wechselgeld: ${bill} € − ${formatDecimalDE(total)} € = ${formatDecimalDE(answer)} €.`,
        `Resto: ${bill} € − ${formatDecimalDE(total)} € = ${formatDecimalDE(answer)} €.`,
        `Change: ${bill} € − ${formatDecimalDE(total)} € = ${formatDecimalDE(answer)} €.`),
    ],
  };
}

// 5.4.2 — Garten-Zaun: Umfang minus Tor, mal Preis pro Meter (Sachaufgabe)
function genBoss542(level: ExerciseLevel, rng: Rng): GenExercise {
  const w = ri2(rng, 6, level === 4 ? 28 : 18);
  const h = ri2(rng, 5, level === 4 ? 22 : 15);
  const gate = ri2(rng, 1, 3);
  const price = ri2(rng, 3, level === 4 ? 12 : 8); // € pro Meter
  const perimeter = 2 * (w + h);
  const fence = perimeter - gate;
  const answer = fence * price;
  return {
    type: "bossGardenFence", block: "5.4.2", level, sach: true, ...bossFlag(level),
    params: { w, h, gate, price },
    prompt: t(
      `Boss-Garten: Ein rechteckiger Garten ist ${w} m lang und ${h} m breit. Rundherum kommt ein Zaun, nur ein Tor von ${gate} m bleibt frei. Der Zaun kostet ${price} € pro Meter. Wie viel kostet der Zaun in €?`,
      `Giardino Boss: un giardino rettangolare è lungo ${w} m e largo ${h} m. Intorno va una recinzione, resta libero solo un cancello di ${gate} m. La recinzione costa ${price} € al metro. Quanto costa in €?`,
      `Boss garden: a rectangular garden is ${w} m long and ${h} m wide. A fence goes all around, only a ${gate} m gate stays open. The fence costs ${price} € per metre. How much does the fence cost in €?`
    ),
    unit: "€",
    answer,
    traps: cleanTraps(answer, [
      { value: w * h * price, tag: "area-perimeter" },       // Fläche statt Umfang
      { value: perimeter * price, tag: "generic" },          // Tor vergessen
      { value: (w + h - gate) * price, tag: "area-perimeter" }, // nur zwei Seiten
    ]),
    defaultTag: "area-perimeter",
    hint: t(
      "Zaun = Umfang, nicht Fläche. Umfang = 2 · (Länge + Breite), dann Tor abziehen, dann mal Preis.",
      "Recinzione = perimetro, non area. Perimetro = 2 · (lunghezza + larghezza), poi togli il cancello, poi per il prezzo.",
      "Fence = perimeter, not area. Perimeter = 2 · (length + width), then subtract the gate, then times the price."
    ),
    solution: [
      t(`Umfang: 2 · (${w} m + ${h} m) = ${perimeter} m.`,
        `Perimetro: 2 · (${w} m + ${h} m) = ${perimeter} m.`,
        `Perimeter: 2 · (${w} m + ${h} m) = ${perimeter} m.`),
      t(`Zaun ohne Tor: ${perimeter} m − ${gate} m = ${fence} m.`,
        `Recinzione senza cancello: ${perimeter} m − ${gate} m = ${fence} m.`,
        `Fence without gate: ${perimeter} m − ${gate} m = ${fence} m.`),
      t(`Kosten: ${fence} · ${price} € = ${formatDE(answer)} €.`,
        `Costo: ${fence} · ${price} € = ${formatDE(answer)} €.`,
        `Cost: ${fence} · ${price} € = ${formatDE(answer)} €.`),
    ],
  };
}

export const bossDefs: ExerciseDef<ExerciseLevel>[] = [
  { type: "bossRoundingVault", block: "5.1.1", boss: true, maxLevel: 4,
    name: t("Boss: Tresor-Code", "Boss: codice cassaforte", "Boss: vault code"), generate: genBoss511 },
  { type: "bossAccountJourney", block: "5.1.2", boss: true, sach: true, maxLevel: 4,
    name: t("Boss: Konto-Reise", "Boss: viaggio del conto", "Boss: account journey"), generate: genBoss512 },
  { type: "bossAngleRoute", block: "5.2", boss: true, maxLevel: 4,
    name: t("Boss: Außenwinkel", "Boss: angolo esterno", "Boss: exterior angle"), generate: genBoss52 },
  { type: "bossPowerSignCount", block: "5.3.1", boss: true, maxLevel: 4,
    name: t("Boss: Potenz & Vorzeichen", "Boss: potenza e segno", "Boss: power & sign"), generate: genBoss531 },
  { type: "bossTermMachine", block: "5.3.2", boss: true, maxLevel: 4,
    name: t("Boss: Term-Maschine", "Boss: macchina dei termini", "Boss: term machine"), generate: genBoss532 },
  { type: "bossTripBudget", block: "5.4.1", boss: true, sach: true, maxLevel: 4,
    name: t("Boss: Budget & Wechselgeld", "Boss: budget e resto", "Boss: budget & change"), generate: genBoss541 },
  { type: "bossGardenFence", block: "5.4.2", boss: true, sach: true, maxLevel: 4,
    name: t("Boss: Garten-Zaun", "Boss: recinzione del giardino", "Boss: garden fence"), generate: genBoss542 },
];
