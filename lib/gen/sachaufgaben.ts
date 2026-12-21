// Sachaufgaben fase 4: problemi testuali contesto reale, uno per blocco,
// livelli 1-3 (+4 più duro, senza flag boss: il Boss resta boss.ts).
// sach:true -> entrano in uebungen e nel pool Schulaufgabe (garantite).
import { formatDE, formatDecimalDE, ri2, roundTo, type Rng } from "../math.ts";
import { t } from "../types.ts";
import type { ExerciseDef, ExerciseLevel, GenExercise } from "../exercise-types.ts";
import { cents, cleanTraps } from "./phase4-shared.ts";

// 5.1.1 Stadion: Plätze frei = Kapazität − Besucher (mit Runden-Falle)
function genSachStadium(level: ExerciseLevel, rng: Rng): GenExercise {
  const capacity = ri2(rng, 18, level === 4 ? 85 : 60) * 1000;
  const visitors = capacity - ri2(rng, 3, level === 4 ? 40 : 25) * 100 - ri2(rng, 1, 99);
  const answer = capacity - visitors;
  return {
    type: "sachStadium", block: "5.1.1", level, sach: true,
    params: { capacity, visitors },
    prompt: t(
      `Ein Stadion hat ${formatDE(capacity)} Plätze. Zum Spiel kommen ${formatDE(visitors)} Zuschauer. Wie viele Plätze bleiben frei?`,
      `Uno stadio ha ${formatDE(capacity)} posti. Alla partita vengono ${formatDE(visitors)} spettatori. Quanti posti restano liberi?`,
      `A stadium has ${formatDE(capacity)} seats. ${formatDE(visitors)} spectators come to the game. How many seats stay empty?`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: capacity - roundTo(visitors, 1000), tag: "rounding-place" },
      { value: visitors - capacity, tag: "generic" },
      { value: capacity + visitors, tag: "generic" },
    ]),
    defaultTag: "place-value",
    hint: t(
      "Freie Plätze = alle Plätze minus Zuschauer. Nicht runden — genau rechnen, Stellen untereinander.",
      "Posti liberi = tutti i posti meno gli spettatori. Non arrotondare: calcola esatto, cifre allineate.",
      "Empty seats = all seats minus spectators. Don't round — calculate exactly, digits aligned."
    ),
    solution: [
      t(`${formatDE(capacity)} − ${formatDE(visitors)} = ${formatDE(answer)} freie Plätze.`,
        `${formatDE(capacity)} − ${formatDE(visitors)} = ${formatDE(answer)} posti liberi.`,
        `${formatDE(capacity)} − ${formatDE(visitors)} = ${formatDE(answer)} empty seats.`),
    ],
  };
}

// 5.1.2 Aufzug: Tiefgarage (negativ) -> hoch -> runter
function genSachElevator(level: ExerciseLevel, rng: Rng): GenExercise {
  const start = -ri2(rng, 1, level === 4 ? 4 : 3); // Untergeschoss
  const up = ri2(rng, 4, level === 4 ? 14 : 9);
  const down = ri2(rng, 1, up - 1);
  const answer = start + up - down;
  const floorName = (f: number) => f < 0 ? `${f}` : `${f}`;
  return {
    type: "sachElevator", block: "5.1.2", level, sach: true,
    params: { start, up, down },
    prompt: t(
      `Du steigst im Untergeschoss ${floorName(start)} in den Aufzug (Erdgeschoss = 0). Der Aufzug fährt ${up} Stockwerke hoch und danach ${down} Stockwerke runter. In welchem Stockwerk bist du? (Untergeschoss als negative Zahl schreiben.)`,
      `Sali in ascensore al piano interrato ${floorName(start)} (piano terra = 0). L'ascensore sale di ${up} piani e poi scende di ${down} piani. A che piano sei? (Piano interrato come numero negativo.)`,
      `You get into the lift in basement ${floorName(start)} (ground floor = 0). The lift goes up ${up} floors and then down ${down} floors. Which floor are you on? (Write a basement as a negative number.)`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: Math.abs(start) + up - down, tag: "betrag-confusion" },
      { value: start + up + down, tag: "sign-bracket" },
      { value: start - up - down, tag: "negative-order" },
    ]),
    defaultTag: "sign-bracket",
    hint: t(
      "Zahlengerade senkrecht: Start unter der Null, hoch heißt plus, runter heißt minus.",
      "Retta numerica verticale: parti sotto lo zero, salire è più, scendere è meno.",
      "Vertical number line: start below zero, up means plus, down means minus."
    ),
    solution: [
      t(`Start ${start}, hoch ${up}: ${start} + ${up} = ${start + up}.`,
        `Inizio ${start}, su ${up}: ${start} + ${up} = ${start + up}.`,
        `Start ${start}, up ${up}: ${start} + ${up} = ${start + up}.`),
      t(`Runter ${down}: ${start + up} − ${down} = ${answer}.`,
        `Giù ${down}: ${start + up} − ${down} = ${answer}.`,
        `Down ${down}: ${start + up} − ${down} = ${answer}.`),
    ],
  };
}

// 5.2 Schatzkarte: Koordinaten, Schritte Ost/Nord
function genSachTreasure(level: ExerciseLevel, rng: Rng): GenExercise {
  const x0 = ri2(rng, 1, 4), y0 = ri2(rng, 1, 4);
  const east = ri2(rng, 2, level === 4 ? 7 : 5);
  const north = ri2(rng, 2, level === 4 ? 7 : 5);
  const x = x0 + east, y = y0 + north;
  const answer = x + y; // Prüfzahl: x + y des Schatzes
  return {
    type: "sachTreasureMap", block: "5.2", level, sach: true,
    params: { x0, y0, east, north },
    prompt: t(
      `Schatzkarte: Du startest bei P(${x0}|${y0}). Gehe ${east} Schritte nach rechts (x wird größer) und ${north} Schritte nach oben (y wird größer). Der Schatz liegt bei Q(x|y). Wie groß ist x + y?`,
      `Mappa del tesoro: parti da P(${x0}|${y0}). Fai ${east} passi a destra (x cresce) e ${north} passi in alto (y cresce). Il tesoro è in Q(x|y). Quanto vale x + y?`,
      `Treasure map: you start at P(${x0}|${y0}). Walk ${east} steps right (x grows) and ${north} steps up (y grows). The treasure is at Q(x|y). What is x + y?`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: east + north, tag: "coordinate-swap" },       // Start vergessen
      { value: x, tag: "coordinate-swap" },
      { value: y, tag: "coordinate-swap" },
    ]),
    defaultTag: "coordinate-swap",
    hint: t(
      "Erst x: Start-x plus Schritte rechts. Dann y: Start-y plus Schritte hoch. Zum Schluss addieren.",
      "Prima x: x iniziale più passi a destra. Poi y: y iniziale più passi in alto. Alla fine somma.",
      "First x: start x plus steps right. Then y: start y plus steps up. Add at the end."
    ),
    solution: [
      t(`x = ${x0} + ${east} = ${x}, y = ${y0} + ${north} = ${y}. Also Q(${x}|${y}).`,
        `x = ${x0} + ${east} = ${x}, y = ${y0} + ${north} = ${y}. Quindi Q(${x}|${y}).`,
        `x = ${x0} + ${east} = ${x}, y = ${y0} + ${north} = ${y}. So Q(${x}|${y}).`),
      t(`x + y = ${x} + ${y} = ${answer}.`, `x + y = ${x} + ${y} = ${answer}.`, `x + y = ${x} + ${y} = ${answer}.`),
    ],
  };
}

// 5.3.1 Klassenfest: Bonbons gerecht verteilen, Rest bleibt
function genSachParty(level: ExerciseLevel, rng: Rng): GenExercise {
  const kids = ri2(rng, 4, level === 4 ? 12 : 9);
  const per = ri2(rng, 3, level === 4 ? 14 : 9);
  const rest = ri2(rng, 1, kids - 1);
  const total = kids * per + rest;
  const answer = rest;
  return {
    type: "sachClassParty", block: "5.3.1", level, sach: true,
    params: { kids, per, total },
    prompt: t(
      `Beim Klassenfest werden ${total} Bonbons gerecht an ${kids} Kinder verteilt. Jedes Kind bekommt gleich viele, der Rest bleibt in der Schüssel. Wie viele Bonbons bleiben übrig?`,
      `Alla festa della classe ${total} caramelle vengono divise in parti uguali tra ${kids} bambini. Ognuno ne riceve lo stesso numero, il resto rimane nella ciotola. Quante caramelle restano?`,
      `At the class party, ${total} sweets are shared equally among ${kids} children. Each child gets the same number, the rest stays in the bowl. How many sweets are left over?`
    ),
    answer,
    traps: cleanTraps(answer, [
      { value: per, tag: "equation-division-inverse" },  // pro Kind statt Rest
      { value: kids - rest, tag: "generic" },
      { value: total - kids, tag: "generic" },
    ]),
    defaultTag: "equation-division-inverse",
    hint: t(
      `Teile mit Rest: ${total} : ${kids}. Der Rest ist das, was nach dem Verteilen übrig bleibt — er ist kleiner als ${kids}.`,
      `Dividi con resto: ${total} : ${kids}. Il resto è ciò che avanza dopo la divisione, ed è più piccolo di ${kids}.`,
      `Divide with remainder: ${total} : ${kids}. The remainder is what is left after sharing — it is smaller than ${kids}.`
    ),
    solution: [
      t(`${total} : ${kids} = ${per} Rest ${rest}, denn ${kids} · ${per} = ${kids * per} und ${total} − ${kids * per} = ${rest}.`,
        `${total} : ${kids} = ${per} resto ${rest}, perché ${kids} · ${per} = ${kids * per} e ${total} − ${kids * per} = ${rest}.`,
        `${total} : ${kids} = ${per} remainder ${rest}, because ${kids} · ${per} = ${kids * per} and ${total} − ${kids * per} = ${rest}.`),
      t(`Es bleiben ${rest} Bonbons übrig.`, `Restano ${rest} caramelle.`, `${rest} sweets are left over.`),
    ],
  };
}

// 5.3.2 Kino: Tickets + Popcorn als Term
function genSachCinema(level: ExerciseLevel, rng: Rng): GenExercise {
  const kids = ri2(rng, 2, level === 4 ? 7 : 5);
  const ticket = [6, 7, 8, 9][ri2(rng, 0, 3)];
  const popcorn = [3, 4, 5][ri2(rng, 0, 2)];
  const discount = level >= 3 ? ri2(rng, 2, 6) : 0;
  const answer = kids * (ticket + popcorn) - discount;
  return {
    type: "sachCinema", block: "5.3.2", level, sach: true,
    params: { kids, ticket, popcorn, discount },
    prompt: t(
      discount > 0
        ? `${kids} Kinder gehen ins Kino. Jedes Ticket kostet ${ticket} €, jedes Popcorn ${popcorn} €. Mit einem Gutschein spart ihr zusammen ${discount} €. Wie viel zahlt ihr insgesamt in €?`
        : `${kids} Kinder gehen ins Kino. Jedes Ticket kostet ${ticket} €, jedes Popcorn ${popcorn} €. Wie viel zahlt ihr insgesamt in €?`,
      discount > 0
        ? `${kids} bambini vanno al cinema. Ogni biglietto costa ${ticket} €, ogni popcorn ${popcorn} €. Con un buono risparmiate insieme ${discount} €. Quanto pagate in totale, in €?`
        : `${kids} bambini vanno al cinema. Ogni biglietto costa ${ticket} €, ogni popcorn ${popcorn} €. Quanto pagate in totale, in €?`,
      discount > 0
        ? `${kids} children go to the cinema. Each ticket costs ${ticket} €, each popcorn ${popcorn} €. A voucher saves you ${discount} € altogether. How much do you pay in total, in €?`
        : `${kids} children go to the cinema. Each ticket costs ${ticket} €, each popcorn ${popcorn} €. How much do you pay in total, in €?`
    ),
    unit: "€",
    answer,
    traps: cleanTraps(answer, [
      { value: kids * ticket + popcorn - discount, tag: "distribute-minus" },
      { value: kids + ticket + popcorn - discount, tag: "precedence-left-right" },
      { value: kids * (ticket + popcorn), tag: "generic" }, // Gutschein vergessen (nur L>=3)
    ]),
    defaultTag: "distribute-minus",
    hint: t(
      "Pro Kind: Ticket + Popcorn. Das mal Anzahl der Kinder. Gutschein erst am Ende abziehen.",
      "Per bambino: biglietto + popcorn. Per il numero di bambini. Il buono si toglie solo alla fine.",
      "Per child: ticket + popcorn. Times the number of children. Subtract the voucher only at the end."
    ),
    solution: [
      t(`Pro Kind: ${ticket} € + ${popcorn} € = ${ticket + popcorn} €. Für ${kids} Kinder: ${kids} · ${ticket + popcorn} € = ${kids * (ticket + popcorn)} €.`,
        `Per bambino: ${ticket} € + ${popcorn} € = ${ticket + popcorn} €. Per ${kids} bambini: ${kids} · ${ticket + popcorn} € = ${kids * (ticket + popcorn)} €.`,
        `Per child: ${ticket} € + ${popcorn} € = ${ticket + popcorn} €. For ${kids} children: ${kids} · ${ticket + popcorn} € = ${kids * (ticket + popcorn)} €.`),
      ...(discount > 0
        ? [t(`Minus Gutschein: ${kids * (ticket + popcorn)} € − ${discount} € = ${answer} €.`,
             `Meno il buono: ${kids * (ticket + popcorn)} € − ${discount} € = ${answer} €.`,
             `Minus voucher: ${kids * (ticket + popcorn)} € − ${discount} € = ${answer} €.`)]
        : []),
    ],
  };
}

// 5.4.1 Zug: Fahrzeit + Verspätung, Ankunft in Minuten nach Abfahrt
function genSachTrain(level: ExerciseLevel, rng: Rng): GenExercise {
  const hours = ri2(rng, 1, level === 4 ? 4 : 3);
  const mins = [10, 15, 20, 25, 30, 35, 40, 45, 50][ri2(rng, 0, 8)];
  const delay = ri2(rng, 5, level === 4 ? 55 : 35);
  const answer = hours * 60 + mins + delay;
  const decTrap = Math.round((hours + mins / 100) * 60) + delay; // 1,30 h falsch gelesen
  return {
    type: "sachTrainTime", block: "5.4.1", level, sach: true,
    params: { hours, mins, delay },
    prompt: t(
      `Ein Zug braucht planmäßig ${hours} h ${mins} min. Heute hat er ${delay} min Verspätung. Wie viele Minuten nach der Abfahrt kommt er an?`,
      `Un treno impiega normalmente ${hours} h ${mins} min. Oggi ha ${delay} min di ritardo. Quanti minuti dopo la partenza arriva?`,
      `A train normally takes ${hours} h ${mins} min. Today it is ${delay} min late. How many minutes after departure does it arrive?`
    ),
    unit: "min",
    answer,
    traps: cleanTraps(answer, [
      { value: decTrap, tag: "time-base100" },
      { value: hours * 60 + mins, tag: "generic" },       // Verspätung vergessen
      { value: hours * 100 + mins + delay, tag: "time-base100" },
    ]),
    defaultTag: "time-base100",
    hint: t(
      "Zeit ist keine Dezimalzahl: 1 h = 60 min, nicht 100. Erst alles in Minuten umrechnen, dann Verspätung dazu.",
      "Il tempo non è un numero decimale: 1 h = 60 min, non 100. Converti tutto in minuti, poi aggiungi il ritardo.",
      "Time is not a decimal number: 1 h = 60 min, not 100. Convert everything to minutes first, then add the delay."
    ),
    solution: [
      t(`${hours} h = ${hours * 60} min. Fahrzeit: ${hours * 60} + ${mins} = ${hours * 60 + mins} min.`,
        `${hours} h = ${hours * 60} min. Tempo di viaggio: ${hours * 60} + ${mins} = ${hours * 60 + mins} min.`,
        `${hours} h = ${hours * 60} min. Journey time: ${hours * 60} + ${mins} = ${hours * 60 + mins} min.`),
      t(`Mit Verspätung: ${hours * 60 + mins} + ${delay} = ${answer} min nach Abfahrt.`,
        `Con il ritardo: ${hours * 60 + mins} + ${delay} = ${answer} min dopo la partenza.`,
        `With the delay: ${hours * 60 + mins} + ${delay} = ${answer} min after departure.`),
    ],
  };
}

// 5.4.2 Fliesen: Fläche + Packungen aufrunden
function genSachTiles(level: ExerciseLevel, rng: Rng): GenExercise {
  const w = ri2(rng, 3, level === 4 ? 9 : 7);
  const h = ri2(rng, 3, level === 4 ? 8 : 6);
  const perPack = [4, 5, 6, 8, 10][ri2(rng, 0, 4)]; // m² pro Packung
  const area = w * h;
  const answer = Math.ceil(area / perPack);
  const price = level >= 3 ? ri2(rng, 9, 24) : 0;
  const askPrice = price > 0 && rng() < 0.5;
  const finalAnswer = askPrice ? answer * price : answer;
  return {
    type: "sachTiles", block: "5.4.2", level, sach: true,
    params: { w, h, perPack, price, askPrice: askPrice ? 1 : 0 },
    prompt: t(
      askPrice
        ? `Ein Bad ist ${w} m lang und ${h} m breit. Eine Packung Fliesen reicht für ${perPack} m² und kostet ${price} €. Du musst ganze Packungen kaufen. Wie viel zahlst du in €?`
        : `Ein Bad ist ${w} m lang und ${h} m breit. Eine Packung Fliesen reicht für ${perPack} m². Du musst ganze Packungen kaufen. Wie viele Packungen brauchst du?`,
      askPrice
        ? `Un bagno è lungo ${w} m e largo ${h} m. Una confezione di piastrelle basta per ${perPack} m² e costa ${price} €. Devi comprare confezioni intere. Quanto paghi in €?`
        : `Un bagno è lungo ${w} m e largo ${h} m. Una confezione di piastrelle basta per ${perPack} m². Devi comprare confezioni intere. Quante confezioni ti servono?`,
      askPrice
        ? `A bathroom is ${w} m long and ${h} m wide. One pack of tiles covers ${perPack} m² and costs ${price} €. You must buy whole packs. How much do you pay in €?`
        : `A bathroom is ${w} m long and ${h} m wide. One pack of tiles covers ${perPack} m². You must buy whole packs. How many packs do you need?`
    ),
    unit: askPrice ? "€" : undefined,
    answer: finalAnswer,
    traps: cleanTraps(finalAnswer, [
      { value: askPrice ? Math.floor(area / perPack) * price : Math.floor(area / perPack), tag: "rounding-direction" },
      { value: askPrice ? 2 * (w + h) * price : 2 * (w + h), tag: "area-perimeter" },
      { value: askPrice ? area * price : area, tag: "area-perimeter" },
    ]),
    defaultTag: "rounding-direction",
    hint: t(
      "Erst Fläche = Länge · Breite. Dann durch m² pro Packung teilen — und aufrunden, halbe Packungen gibt es nicht.",
      "Prima area = lunghezza · larghezza. Poi dividi per i m² a confezione — e arrotonda per eccesso, mezze confezioni non esistono.",
      "First area = length · width. Then divide by m² per pack — and round up, half packs don't exist."
    ),
    solution: [
      t(`Fläche: ${w} m · ${h} m = ${area} m².`,
        `Area: ${w} m · ${h} m = ${area} m².`,
        `Area: ${w} m · ${h} m = ${area} m².`),
      t(`${area} : ${perPack} = ${formatDecimalDE(cents(area / perPack))} → aufrunden: ${answer} Packungen.`,
        `${area} : ${perPack} = ${formatDecimalDE(cents(area / perPack))} → per eccesso: ${answer} confezioni.`,
        `${area} : ${perPack} = ${formatDecimalDE(cents(area / perPack))} → round up: ${answer} packs.`),
      ...(askPrice
        ? [t(`Kosten: ${answer} · ${price} € = ${finalAnswer} €.`,
             `Costo: ${answer} · ${price} € = ${finalAnswer} €.`,
             `Cost: ${answer} · ${price} € = ${finalAnswer} €.`)]
        : []),
    ],
  };
}

export const sachDefs: ExerciseDef<ExerciseLevel>[] = [
  { type: "sachStadium", block: "5.1.1", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Stadion", "Problema: stadio", "Word problem: stadium"), generate: genSachStadium },
  { type: "sachElevator", block: "5.1.2", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Aufzug", "Problema: ascensore", "Word problem: lift"), generate: genSachElevator },
  { type: "sachTreasureMap", block: "5.2", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Schatzkarte", "Problema: mappa del tesoro", "Word problem: treasure map"), generate: genSachTreasure },
  { type: "sachClassParty", block: "5.3.1", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Klassenfest", "Problema: festa della classe", "Word problem: class party"), generate: genSachParty },
  { type: "sachCinema", block: "5.3.2", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Kino", "Problema: cinema", "Word problem: cinema"), generate: genSachCinema },
  { type: "sachTrainTime", block: "5.4.1", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Zug & Verspätung", "Problema: treno e ritardo", "Word problem: train & delay"), generate: genSachTrain },
  { type: "sachTiles", block: "5.4.2", sach: true, maxLevel: 4,
    name: t("Sachaufgabe: Fliesen", "Problema: piastrelle", "Word problem: tiles"), generate: genSachTiles },
];
