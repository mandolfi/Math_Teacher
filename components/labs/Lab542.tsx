"use client";
import { useMemo, useRef, useState } from "react";
import Link from "next/link";
import { formatDecimalDE, parseGermanNumber } from "@/lib/math";
import { ui, type L, type Lang } from "@/lib/i18n";

const txt = {
  round: { de: "Runde", it: "Round", en: "Round" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  // Runde 1
  r1: {
    de: "Fliese das Zimmer! Wähle die Fliesengröße. Ziel: möglichst wenig Verschnitt (rote Stücke am Rand) — und höchstens {budget} Fliesen.",
    it: "Pavimenta la stanza! Scegli la dimensione delle piastrelle. Obiettivo: il minimo spreco possibile (pezzi rossi sul bordo) — e al massimo {budget} piastrelle.",
    en: "Tile the room! Choose the tile size. Goal: as little waste as possible (red pieces at the edge) — and at most {budget} tiles.",
  } as L,
  room: { de: "Zimmer", it: "Stanza", en: "Room" } as L,
  tileSize: { de: "Fliesengröße", it: "Dimensione piastrella", en: "Tile size" } as L,
  tilesNeeded: { de: "Fliesen nötig", it: "Piastrelle necessarie", en: "Tiles needed" } as L,
  budget: { de: "Budget", it: "Budget", en: "Budget" } as L,
  waste: { de: "Verschnitt", it: "Spreco", en: "Waste" } as L,
  r1Waste: {
    de: "Noch zu viel Verschnitt: {w} m². Es geht mit weniger! Prüfe, welche Fliesengröße an beiden Seiten möglichst glatt aufgeht.",
    it: "Ancora troppo spreco: {w} m². Si può fare con meno! Controlla quale dimensione entra quasi esattamente in entrambi i lati.",
    en: "Still too much waste: {w} m². Less is possible! Check which tile size fits both sides as evenly as possible.",
  } as L,
  r1Budget: {
    de: "Der Verschnitt ist schon minimal — aber {n} Fliesen sprengen das Budget von {budget}. Größere Fliesen, gleiche Fläche!",
    it: "Lo spreco è già minimo — ma {n} piastrelle superano il budget di {budget}. Piastrelle più grandi, stessa area!",
    en: "The waste is already minimal — but {n} tiles break the budget of {budget}. Bigger tiles, same area!",
  } as L,
  r1Ok: {
    de: "Perfekt gefliest: {n} Fliesen, nur {w} m² Verschnitt. Weiter zu Runde 2!",
    it: "Pavimento perfetto: {n} piastrelle, solo {w} m² di spreco. Avanti al round 2!",
    en: "Perfectly tiled: {n} tiles, only {w} m² waste. On to round 2!",
  } as L,
  // Runde 2
  r2: {
    de: "Jetzt ein L-Zimmer: oben rechts fehlt ein Stück. Wähle mit dem Regler, wo du schneidest, und berechne dann die Gesamtfläche und die Fliesenzahl. Eine Fliese ist 50 cm × 50 cm.",
    it: "Ora una stanza a L: in alto a destra manca un pezzo. Scegli con il cursore dove tagliare, poi calcola l'area totale e il numero di piastrelle. Una piastrella è 50 cm × 50 cm.",
    en: "Now an L-shaped room: a piece is missing at the top right. Use the slider to choose where to cut, then work out the total area and the tile count. One tile is 50 cm × 50 cm.",
  } as L,
  cutAt: { de: "Schnitt bei", it: "Taglio a", en: "Cut at" } as L,
  missing: { de: "fehlt", it: "manca", en: "missing" } as L,
  totalArea: { de: "Gesamtfläche", it: "Area totale", en: "Total area" } as L,
  tileCount: { de: "Fliesen (50 cm × 50 cm)", it: "Piastrelle (50 cm × 50 cm)", en: "Tiles (50 cm × 50 cm)" } as L,
  r2ForgotCut: {
    de: "Das ist das volle Rechteck — du hast das fehlende Stück nicht abgezogen. Ergänzen heißt: großes Rechteck minus fehlendes Stück.",
    it: "Questo è il rettangolo intero — non hai sottratto il pezzo mancante. Completare significa: rettangolo grande meno pezzo mancante.",
    en: "That is the full rectangle — you did not subtract the missing piece. Completing means: big rectangle minus missing piece.",
  } as L,
  r2Perimeter: {
    de: "Das ist der Umfang (der Zaun in m), nicht die Fläche (der Boden in m²). Zerlege die L-Form in Rechtecke und addiere ihre Flächen.",
    it: "Questo è il perimetro (la recinzione in m), non l'area (il pavimento in m²). Scomponi la forma a L in rettangoli e somma le loro aree.",
    en: "That is the perimeter (the fence in m), not the area (the floor in m²). Split the L-shape into rectangles and add their areas.",
  } as L,
  r2AreaWrong: {
    de: "Die Fläche stimmt noch nicht. Rechne jedes Teilrechteck einzeln: Länge · Breite, dann alles addieren. Die Maße stehen in der Zeichnung.",
    it: "L'area non è ancora giusta. Calcola ogni rettangolo parziale da solo: lunghezza · larghezza, poi somma tutto. Le misure sono nel disegno.",
    en: "The area is not right yet. Work out each part-rectangle on its own: length · width, then add everything. The measurements are in the drawing.",
  } as L,
  r2TileUnit: {
    de: "Die Fläche stimmt, aber die Fliesen nicht: Eine Fliese 50 cm × 50 cm ist nur 0,25 m² groß — auf 1 m² passen also 4 Fliesen.",
    it: "L'area è giusta, ma le piastrelle no: una piastrella 50 cm × 50 cm è solo 0,25 m² — in 1 m² ne stanno quindi 4.",
    en: "The area is right, but the tiles are not: one 50 cm × 50 cm tile is only 0,25 m² — so 4 tiles fit into 1 m².",
  } as L,
  r2TilesWrong: {
    de: "Die Fläche stimmt. Für die Fliesen: Fläche · 4, denn 4 Fliesen à 0,25 m² ergeben 1 m².",
    it: "L'area è giusta. Per le piastrelle: area · 4, perché 4 piastrelle da 0,25 m² fanno 1 m².",
    en: "The area is right. For the tiles: area · 4, because 4 tiles of 0,25 m² make 1 m².",
  } as L,
  r2Ok: {
    de: "Stimmt: {a} m² Boden und {n} Fliesen. Weiter zum Quader!",
    it: "Esatto: {a} m² di pavimento e {n} piastrelle. Avanti con il Quader!",
    en: "Correct: {a} m² of floor and {n} tiles. On to the cuboid!",
  } as L,
  // Runde 3
  r3: {
    de: "Ein Quader mit a = {a} cm, b = {b} cm, c = {c} cm. Öffne mit dem Regler sein Netz und berechne die Oberfläche: erst die 3 Flächenpaare, dann die Summe.",
    it: "Un Quader con a = {a} cm, b = {b} cm, c = {c} cm. Apri la sua rete con il cursore e calcola la superficie: prima le 3 coppie di facce, poi la somma.",
    en: "A cuboid with a = {a} cm, b = {b} cm, c = {c} cm. Open its net with the slider and calculate the surface: first the 3 face pairs, then the total.",
  } as L,
  unfold: { de: "Netz öffnen", it: "Apri la rete", en: "Open the net" } as L,
  solid: { de: "Quader", it: "Quader", en: "Cuboid" } as L,
  net: { de: "Netz", it: "Rete (Netz)", en: "Net (Netz)" } as L,
  pairAB: { de: "vorne + hinten: 2 · a·b", it: "davanti + dietro: 2 · a·b", en: "front + back: 2 · a·b" } as L,
  pairAC: { de: "oben + unten: 2 · a·c", it: "sopra + sotto: 2 · a·c", en: "top + bottom: 2 · a·c" } as L,
  pairBC: { de: "links + rechts: 2 · b·c", it: "sinistra + destra: 2 · b·c", en: "left + right: 2 · b·c" } as L,
  surface: { de: "Oberfläche O", it: "Superficie O", en: "Surface O" } as L,
  r3SingleFace: {
    de: "Du hast nur eine Fläche statt des Paares eingetragen: Jede Fläche gibt es zweimal — vorne UND hinten. Also 2 · a·b, nicht nur a·b.",
    it: "Hai inserito una sola faccia invece della coppia: ogni faccia c'è due volte — davanti E dietro. Quindi 2 · a·b, non solo a·b.",
    en: "You entered only one face instead of the pair: every face appears twice — front AND back. So 2 · a·b, not just a·b.",
  } as L,
  r3PairWrong: {
    de: "Ein Flächenpaar stimmt nicht. Schau ins Netz: a·b, a·c und b·c — und jedes Paar zählt doppelt.",
    it: "Una coppia di facce non è giusta. Guarda la rete: a·b, a·c e b·c — e ogni coppia conta il doppio.",
    en: "One face pair is not right. Look at the net: a·b, a·c and b·c — and each pair counts twice.",
  } as L,
  r3Volume: {
    de: "Das ist das Volumen a·b·c (Platz innen, cm³) — gefragt ist die Oberfläche, die Haut außen in cm².",
    it: "Questo è il volume a·b·c (spazio dentro, cm³) — è richiesta la superficie, la pelle fuori in cm².",
    en: "That is the volume a·b·c (space inside, cm³) — the surface is asked for, the skin outside in cm².",
  } as L,
  r3Half: {
    de: "Das ist nur die Hälfte: Du hast die 3 Flächen einmal gezählt statt als Paare. O = 2 · (a·b + a·c + b·c).",
    it: "Questa è solo la metà: hai contato le 3 facce una volta invece che come coppie. O = 2 · (a·b + a·c + b·c).",
    en: "That is only half: you counted the 3 faces once instead of as pairs. O = 2 · (a·b + a·c + b·c).",
  } as L,
  r3SumWrong: {
    de: "Die Paare stimmen — jetzt nur noch addieren: O ist die Summe der drei Paare.",
    it: "Le coppie sono giuste — ora basta sommare: O è la somma delle tre coppie.",
    en: "The pairs are right — now just add them: O is the sum of the three pairs.",
  } as L,
  r3Ok: {
    de: "Genau: O = {o} cm². Du hast alle 6 Flächen gezählt — als 3 Paare.",
    it: "Esatto: O = {o} cm². Hai contato tutte le 6 facce — come 3 coppie.",
    en: "Exactly: O = {o} cm². You counted all 6 faces — as 3 pairs.",
  } as L,
  // Sieg
  won: { de: "Challenge geschafft! +70 XP", it: "Challenge superata! +70 XP", en: "Challenge cleared! +70 XP" } as L,
  wonSub: {
    de: "Du kannst ein Zimmer mit wenig Verschnitt fliesen, eine L-Fläche zerlegen und die Oberfläche eines Quaders aus seinen 3 Flächenpaaren berechnen. Das ist der ganze Block 5.4.2 in einer Challenge.",
    it: "Sai pavimentare una stanza con poco spreco, scomporre un'area a L e calcolare la superficie di un Quader dalle sue 3 coppie di facce. È tutto il blocco 5.4.2 in una challenge.",
    en: "You can tile a room with little waste, split an L-shaped area and calculate a cuboid's surface from its 3 face pairs. That is the whole block 5.4.2 in one challenge.",
  } as L,
  retry: { de: "Nochmal spielen (neue Zahlen)", it: "Gioca ancora (numeri nuovi)", en: "Play again (new numbers)" } as L,
};

const fill = (s: string, vars: Record<string, string | number>) =>
  s.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
const ri = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));
const f = formatDecimalDE;

function Stepper({ label, display, onDec, onInc, decDisabled, incDisabled }: {
  label: string; display: string;
  onDec: () => void; onInc: () => void; decDisabled?: boolean; incDisabled?: boolean;
}) {
  return (
    <span className="stepper" role="group" aria-label={label}>
      <button type="button" onClick={onDec} disabled={decDisabled} aria-label={`${label} −`}>−</button>
      <span className="val" aria-live="polite">{display}</span>
      <button type="button" onClick={onInc} disabled={incDisabled} aria-label={`${label} +`}>+</button>
    </span>
  );
}

// ---------------- Runde 1: Zimmer fliesen ----------------
// preset in dm: la misura vincente varia (30/40/50/60 cm), mai la prima scelta
const ROOMS: [number, number][] = [[50, 40], [45, 36], [48, 32], [50, 35], [42, 35], [45, 30]];
const TILE_SIZES = [2, 3, 4, 5, 6]; // dm

function tileStats(W: number, H: number, t: number) {
  const cols = Math.ceil(W / t), rows = Math.ceil(H / t);
  const tiles = cols * rows;
  const wasteDm2 = tiles * t * t - W * H;
  return { cols, rows, tiles, wasteDm2 };
}

function Round1({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const [W, H] = useMemo(() => ROOMS[ri(0, ROOMS.length - 1)], []);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const best = useMemo(() => {
    const all = TILE_SIZES.map((t) => tileStats(W, H, t));
    const minWaste = Math.min(...all.map((s) => s.wasteDm2));
    const budget = Math.min(...all.filter((s) => s.wasteDm2 === minWaste).map((s) => s.tiles));
    return { minWaste, budget };
  }, [W, H]);

  const t = TILE_SIZES[sizeIdx];
  const stats = tileStats(W, H, t);
  const wasteM2 = stats.wasteDm2 / 100;

  // SVG: Fliesen in voller Größe, Zimmer-Umriss darüber; Randstücke rot = Verschnitt
  const extW = stats.cols * t, extH = stats.rows * t;
  const s = Math.min(470 / extW, 300 / extH);
  const x0 = (560 - extW * s) / 2, y0 = 26;
  const svgH = y0 + extH * s + 44;

  const choose = (idx: number) => {
    setSizeIdx(Math.min(TILE_SIZES.length - 1, Math.max(0, idx)));
    setMsg(null);
  };
  const check = () => {
    if (done) return;
    if (stats.wasteDm2 === best.minWaste && stats.tiles <= best.budget) {
      setDone(true);
      setMsg({ ok: true, text: fill(txt.r1Ok[lang], { n: stats.tiles, w: f(wasteM2, 2) }) });
      setTimeout(() => onDone(mistakes), 1100);
    } else {
      setMistakes((m) => m + 1);
      setMsg({
        ok: false,
        text: stats.wasteDm2 === best.minWaste
          ? fill(txt.r1Budget[lang], { n: stats.tiles, budget: best.budget })
          : fill(txt.r1Waste[lang], { w: f(wasteM2, 2) }),
      });
    }
  };

  return (
    <div>
      <p>{fill(txt.r1[lang], { budget: best.budget })}</p>
      <p className="small">
        {txt.room[lang]}: {f(W / 10, 1)} m × {f(H / 10, 1)} m = {f((W * H) / 100, 2)} m²
      </p>
      <svg viewBox={`0 0 560 ${svgH}`} className="numberline" role="img"
        aria-label={`${txt.room[lang]} ${f(W / 10, 1)} × ${f(H / 10, 1)} m`}>
        {Array.from({ length: stats.rows }, (_, r) =>
          Array.from({ length: stats.cols }, (_, c) => {
            const partial = (c + 1) * t > W || (r + 1) * t > H;
            return (
              <rect key={`${r}-${c}`} x={x0 + c * t * s} y={y0 + r * t * s}
                width={t * s} height={t * s}
                fill={partial ? "#f6c9c7" : "#bfe3d6"}
                stroke={partial ? "#d9534f" : "#0e7c66"} strokeWidth={1.6} />
            );
          })
        )}
        <rect x={x0} y={y0} width={W * s} height={H * s} fill="none" stroke="#22304a" strokeWidth={3.5} />
        <text x={x0 + (W * s) / 2} y={y0 + H * s + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          {f(W / 10, 1)} m
        </text>
        <text x={x0 - 12} y={y0 + (H * s) / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a"
          transform={`rotate(-90 ${x0 - 12} ${y0 + (H * s) / 2})`}>
          {f(H / 10, 1)} m
        </text>
      </svg>

      <div className="slider-row">
        <b>{txt.tileSize[lang]}</b>
        <Stepper label={txt.tileSize[lang]} display={`${t * 10} cm`}
          onDec={() => choose(sizeIdx - 1)} onInc={() => choose(sizeIdx + 1)}
          decDisabled={sizeIdx === 0} incDisabled={sizeIdx === TILE_SIZES.length - 1} />
        <input type="range" min={0} max={TILE_SIZES.length - 1} step={1} value={sizeIdx}
          onChange={(e) => choose(Number(e.target.value))} aria-label={txt.tileSize[lang]} />
      </div>
      <p aria-live="polite" style={{ fontWeight: 700 }}>
        {stats.cols} × {stats.rows} = {stats.tiles} {txt.tilesNeeded[lang].toLowerCase()}
        {" · "}{txt.budget[lang]}: {best.budget}
        {" · "}{txt.waste[lang]}: {f(wasteM2, 2)} m²
      </p>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------------- Runde 2: L-Zimmer ----------------
function Round2({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => {
    const W = ri(8, 10), H = ri(6, 8);
    const cutW = ri(3, Math.min(4, W - 4)), cutH = ri(2, Math.min(3, H - 3));
    return { W, H, cutW, cutH };
  }, []);
  const { W, H, cutW, cutH } = dims;
  const maxSplit = W - cutW;
  const [split, setSplit] = useState(2);
  const [areaIn, setAreaIn] = useState("");
  const [tilesIn, setTilesIn] = useState("");
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const area = W * H - cutW * cutH;
  const tiles = area * 4;

  const s = Math.min(470 / W, 300 / H);
  const x0 = (560 - W * s) / 2, y0 = 16;
  const svgH = y0 + H * s + 42;
  const midW = maxSplit - split, bottomH = H - cutH;
  const regions = [
    { x: 0, y: 0, w: split, h: H, fill: "#bfe3d6", label: `${split}×${H}` },
    ...(midW > 0 ? [{ x: split, y: 0, w: midW, h: H, fill: "#fdeecb", label: `${midW}×${H}` }] : []),
    { x: maxSplit, y: cutH, w: cutW, h: bottomH, fill: "#f6d9b8", label: `${cutW}×${bottomH}` },
  ];

  const check = () => {
    if (done) return;
    const givenArea = parseGermanNumber(areaIn);
    const givenTiles = parseGermanNumber(tilesIn);
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    if (givenArea !== area) {
      if (givenArea === W * H) return fail(txt.r2ForgotCut[lang]);
      if (givenArea === 2 * (W + H)) return fail(txt.r2Perimeter[lang]);
      return fail(txt.r2AreaWrong[lang]);
    }
    if (givenTiles !== tiles) {
      if (givenTiles === area) return fail(txt.r2TileUnit[lang]);
      return fail(txt.r2TilesWrong[lang]);
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r2Ok[lang], { a: area, n: tiles }) });
    setTimeout(() => onDone(mistakes), 1100);
  };

  return (
    <div>
      <p>{txt.r2[lang]}</p>
      <svg viewBox={`0 0 560 ${svgH}`} className="numberline" role="img"
        aria-label={`L ${W} × ${H} m`}>
        {regions.map((r, i) => (
          <g key={i}>
            <rect x={x0 + r.x * s} y={y0 + r.y * s} width={r.w * s} height={r.h * s}
              fill={r.fill} stroke="#0e7c66" strokeWidth={2} />
            <text x={x0 + (r.x + r.w / 2) * s} y={y0 + (r.y + r.h / 2) * s + 6}
              textAnchor="middle" fontSize={16} fontWeight={800} fill="#22304a">{r.label}</text>
          </g>
        ))}
        <rect x={x0 + maxSplit * s} y={y0} width={cutW * s} height={cutH * s}
          fill="#fdf0ef" stroke="#d9534f" strokeWidth={2.5} strokeDasharray="7 5" />
        <text x={x0 + (maxSplit + cutW / 2) * s} y={y0 + (cutH / 2) * s + 6}
          textAnchor="middle" fontSize={15} fontWeight={700} fill="#d9534f">
          {cutW}×{cutH} {txt.missing[lang]}
        </text>
        <line x1={x0 + split * s} y1={y0 - 6} x2={x0 + split * s} y2={y0 + H * s + 6}
          stroke="#e8a13a" strokeWidth={4} strokeDasharray="8 5" />
        <text x={x0 + (W * s) / 2} y={y0 + H * s + 32} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a">
          {W} m
        </text>
        <text x={x0 - 12} y={y0 + (H * s) / 2} textAnchor="middle" fontSize={17} fontWeight={700} fill="#22304a"
          transform={`rotate(-90 ${x0 - 12} ${y0 + (H * s) / 2})`}>
          {H} m
        </text>
      </svg>

      <div className="slider-row">
        <b>{txt.cutAt[lang]}</b>
        <Stepper label={txt.cutAt[lang]} display={`${split} m`}
          onDec={() => setSplit(Math.max(2, split - 1))}
          onInc={() => setSplit(Math.min(maxSplit, split + 1))}
          decDisabled={split <= 2} incDisabled={split >= maxSplit} />
        <input type="range" min={2} max={maxSplit} step={1} value={split}
          onChange={(e) => { setSplit(Number(e.target.value)); setMsg(null); }}
          aria-label={txt.cutAt[lang]} />
      </div>

      <div className="answer-row" style={{ alignItems: "center" }}>
        <label>
          <b>{txt.totalArea[lang]}: </b>
          <input className="answer-input" style={{ width: 130 }} inputMode="decimal"
            value={areaIn} onChange={(e) => setAreaIn(e.target.value)} aria-label={txt.totalArea[lang]} /> m²
        </label>
        <label>
          <b>{txt.tileCount[lang]}: </b>
          <input className="answer-input" style={{ width: 130 }} inputMode="numeric"
            value={tilesIn} onChange={(e) => setTilesIn(e.target.value)} aria-label={txt.tileCount[lang]} />
        </label>
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

// ---------------- Runde 3: Quader-Netz ----------------
type Pt = [number, number];
function fitTransform(pts: Pt[], boxW: number, boxH: number) {
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const scale = Math.min(boxW / (maxX - minX), boxH / (maxY - minY));
  const ox = (560 - (maxX - minX) * scale) / 2 - minX * scale;
  const oy = (400 - (maxY - minY) * scale) / 2 - minY * scale;
  return (p: Pt): Pt => [p[0] * scale + ox, p[1] * scale + oy];
}

function Round3({ lang, onDone }: { lang: Lang; onDone: (mistakes: number) => void }) {
  const dims = useMemo(() => {
    let a = ri(4, 7), b = ri(3, 5), c = ri(2, 4);
    if (a * b * c === 2 * (a * b + a * c + b * c)) c += 1;
    return { a, b, c };
  }, []);
  const { a, b, c } = dims;
  const [unfold, setUnfold] = useState(0);
  const [inputs, setInputs] = useState(["", "", "", ""]);
  const [mistakes, setMistakes] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);

  const pairs = [2 * a * b, 2 * a * c, 2 * b * c];
  const singles = [a * b, a * c, b * c];
  const surface = pairs[0] + pairs[1] + pairs[2];
  const volume = a * b * c;

  // 6 Flächen: Netz-Rechtecke und Schrägbild-Polygone, Morph per Regler
  const dx = 0.55 * c, dy = 0.42 * c;
  const netRect = (x: number, y: number, w: number, h: number): Pt[] =>
    [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  const faces: { net: Pt[]; solid: Pt[]; fill: string; label: string; hidden: boolean }[] = [
    { // hinten a·b
      net: netRect(c, 0, a, b),
      solid: [[dx, -dy], [a + dx, -dy], [a + dx, b - dy], [dx, b - dy]],
      fill: "#9fd4c0", label: `${a}·${b}`, hidden: true,
    },
    { // oben a·c
      net: netRect(c, b, a, c),
      solid: [[0, 0], [a, 0], [a + dx, -dy], [dx, -dy]],
      fill: "#fdeecb", label: `${a}·${c}`, hidden: false,
    },
    { // links b·c
      net: netRect(0, b + c, c, b),
      solid: [[0, 0], [dx, -dy], [dx, b - dy], [0, b]],
      fill: "#f3b8b5", label: `${b}·${c}`, hidden: true,
    },
    { // vorne a·b
      net: netRect(c, b + c, a, b),
      solid: netRect(0, 0, a, b),
      fill: "#bfe3d6", label: `${a}·${b}`, hidden: false,
    },
    { // rechts b·c
      net: netRect(c + a, b + c, c, b),
      solid: [[a, 0], [a + dx, -dy], [a + dx, b - dy], [a, b]],
      fill: "#f6c9c7", label: `${b}·${c}`, hidden: false,
    },
    { // unten a·c
      net: netRect(c, 2 * b + c, a, c),
      solid: [[0, b], [a, b], [a + dx, b - dy], [dx, b - dy]],
      fill: "#f7ddab", label: `${a}·${c}`, hidden: true,
    },
  ];
  const netT = fitTransform(faces.flatMap((fc) => fc.net), 460, 360);
  const solidT = fitTransform(faces.flatMap((fc) => fc.solid), 400, 320);
  const u = unfold / 100;
  const lerpPt = (p: Pt, q: Pt): Pt => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u];

  const setInput = (i: number, v: string) =>
    setInputs((prev) => prev.map((old, j) => (j === i ? v : old)));

  const check = () => {
    if (done) return;
    const given = inputs.map(parseGermanNumber);
    const fail = (text: string) => { setMistakes((m) => m + 1); setMsg({ ok: false, text }); };
    for (let i = 0; i < 3; i++) {
      if (given[i] !== pairs[i]) {
        if (given[i] === singles[i]) return fail(txt.r3SingleFace[lang]);
        return fail(txt.r3PairWrong[lang]);
      }
    }
    if (given[3] !== surface) {
      if (given[3] === volume) return fail(txt.r3Volume[lang]);
      if (given[3] === singles[0] + singles[1] + singles[2]) return fail(txt.r3Half[lang]);
      return fail(txt.r3SumWrong[lang]);
    }
    setDone(true);
    setMsg({ ok: true, text: fill(txt.r3Ok[lang], { o: surface }) });
    setTimeout(() => onDone(mistakes), 1100);
  };

  const pairLabels = [txt.pairAB[lang], txt.pairAC[lang], txt.pairBC[lang]];
  return (
    <div>
      <p>{fill(txt.r3[lang], { a, b, c })}</p>
      <svg viewBox="0 0 560 400" className="numberline" role="img"
        aria-label={`Quader a=${a} b=${b} c=${c}`}>
        {faces.map((fc, i) => {
          const pts = fc.solid.map((p, j) => lerpPt(solidT(p), netT(fc.net[j])));
          const cx = pts.reduce((sum, p) => sum + p[0], 0) / 4;
          const cy = pts.reduce((sum, p) => sum + p[1], 0) / 4;
          const opacity = fc.hidden ? 0.15 + 0.85 * u : 1;
          return (
            <g key={i} opacity={opacity}>
              <polygon points={pts.map((p) => p.join(",")).join(" ")}
                fill={fc.fill} stroke="#0e7c66" strokeWidth={2.5} strokeLinejoin="round" />
              <text x={cx} y={cy + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="#22304a">
                {fc.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="slider-row">
        <b>{txt.unfold[lang]}</b>
        <button type="button" className="btn ghost small-btn" onClick={() => setUnfold(0)}>{txt.solid[lang]}</button>
        <input type="range" min={0} max={100} step={1} value={unfold}
          onChange={(e) => setUnfold(Number(e.target.value))} aria-label={txt.unfold[lang]} />
        <button type="button" className="btn ghost small-btn" onClick={() => setUnfold(100)}>{txt.net[lang]}</button>
        <span className="slider-val">{unfold} %</span>
      </div>

      <div style={{ display: "grid", gap: 10, marginTop: 8 }}>
        {pairLabels.map((label, i) => (
          <label key={i} style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
            <b style={{ minWidth: 230 }}>{label} =</b>
            <input className="answer-input" style={{ width: 130 }} inputMode="numeric"
              value={inputs[i]} onChange={(e) => setInput(i, e.target.value)} aria-label={label} /> cm²
          </label>
        ))}
        <label style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <b style={{ minWidth: 230 }}>{txt.surface[lang]} =</b>
          <input className="answer-input" style={{ width: 130 }} inputMode="numeric"
            value={inputs[3]} onChange={(e) => setInput(3, e.target.value)} aria-label={txt.surface[lang]} /> cm²
        </label>
      </div>
      {msg && <div className={`feedback ${msg.ok ? "ok" : "no"}`} aria-live="polite"><p>{msg.text}</p></div>}
      <div className="cta-row">
        <button className="btn primary" onClick={check} disabled={done}>{txt.check[lang]}</button>
        <span className="small">{fill(txt.mistakes[lang], { n: mistakes })}</span>
      </div>
    </div>
  );
}

export default function Lab542({ lang, onComplete }: { lang: Lang; onComplete: () => void }) {
  const [round, setRound] = useState(1); // 1..3, 4 = gewonnen (Intro/Ziel: Shell)
  const [gameKey, setGameKey] = useState(0);
  const [totalMistakes, setTotalMistakes] = useState(0);
  const completedRef = useRef(false);

  const restart = () => {
    setGameKey((k) => k + 1);
    setRound(1);
    setTotalMistakes(0);
  };
  const advance = (mistakes: number, next: number) => {
    setTotalMistakes((t) => t + mistakes);
    if (next === 4 && !completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
    setRound(next);
  };

  return (
    <>
      <div className="progress-dots" aria-hidden>
        {[1, 2, 3].map((r) => <span key={r} className={round >= r ? "on" : ""} />)}
      </div>

      {round === 1 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 1/3</h2>
          <Round1 key={`r1-${gameKey}`} lang={lang} onDone={(m) => advance(m, 2)} />
        </div>
      )}
      {round === 2 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 2/3</h2>
          <Round2 key={`r2-${gameKey}`} lang={lang} onDone={(m) => advance(m, 3)} />
        </div>
      )}
      {round === 3 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>{txt.round[lang]} 3/3</h2>
          <Round3 key={`r3-${gameKey}`} lang={lang} onDone={(m) => advance(m, 4)} />
        </div>
      )}
      {round === 4 && (
        <div className="lab-stage">
          <h2 style={{ marginTop: 0 }}>★ {txt.won[lang]}</h2>
          <p>{txt.wonSub[lang]}</p>
          <p className="small">{fill(txt.mistakes[lang], { n: totalMistakes })}</p>
          <div className="cta-row">
            <Link className="btn primary" href="/uebungen?block=5.4.2">{ui.exercises[lang]} →</Link>
            <button className="btn ghost" onClick={restart}>{txt.retry[lang]}</button>
            <Link className="btn ghost" href="/kurs">{ui.backToMap[lang]}</Link>
          </div>
        </div>
      )}
    </>
  );
}
