"use client";
// Natur und Technik Challenge: Stromkreis-Labor (Klasse 6, nut-6-2).
// Modello reale semplificato: ogni lampadina R = 10 Ω, nominale 3 V
// (P_nenn = 0,9 W). Serie: tensione divisa, I = V/(n·R).
// Parallelo: ogni lampadina riceve V piena, I_tot = n·V/R.
// Luminosità % = P_lampadina / P_nenn · 100.
import { useMemo, useRef, useState } from "react";
import type { L, Lang } from "@/lib/i18n";

const R_BULB = 10; // Ω per lampadina
const V_RATED = 3; // V nominali
const P_RATED = (V_RATED * V_RATED) / R_BULB; // 0,9 W
const CELL_V = 1.5;

type Topology = "series" | "parallel";

interface CircuitResult {
  vPerBulb: number;
  iTotal: number;
  pPerBulb: number;
  brightness: number; // % della luminosità nominale
}

function computeCircuit(cells: number, bulbs: number, topology: Topology, closed: boolean): CircuitResult {
  const v = cells * CELL_V;
  if (!closed) return { vPerBulb: 0, iTotal: 0, pPerBulb: 0, brightness: 0 };
  const vPerBulb = topology === "series" ? v / bulbs : v;
  const iPerBulb = vPerBulb / R_BULB;
  const iTotal = topology === "series" ? iPerBulb : iPerBulb * bulbs;
  const pPerBulb = vPerBulb * iPerBulb;
  return { vPerBulb, iTotal, pPerBulb, brightness: (pPerBulb / P_RATED) * 100 };
}

interface Mission {
  bulbs: number; // lampadine richieste (esatte)
  minBrightness: number;
  maxBrightness: number;
  maxCurrent?: number; // A, se presente
  title: L;
  goal: L;
}

const MISSIONS: Mission[] = [
  {
    bulbs: 2, minBrightness: 90, maxBrightness: 110,
    title: { de: "Mission 1: Volle Helligkeit", it: "Missione 1: Piena luminosità", en: "Mission 1: Full brightness" },
    goal: {
      de: "Baue 2 Lampen ein und bringe jede auf 90–110 % Helligkeit.",
      it: "Monta 2 lampadine e porta ciascuna al 90–110 % di luminosità.",
      en: "Fit 2 bulbs and bring each to 90–110 % brightness.",
    },
  },
  {
    bulbs: 3, minBrightness: 40, maxBrightness: 60,
    title: { de: "Mission 2: Sanftes Licht", it: "Missione 2: Luce soffusa", en: "Mission 2: Gentle light" },
    goal: {
      de: "Baue 3 Lampen ein und bringe jede auf 40–60 % Helligkeit — nicht zu hell, nicht zu dunkel.",
      it: "Monta 3 lampadine e porta ciascuna al 40–60 % di luminosità: né troppo forte né troppo debole.",
      en: "Fit 3 bulbs and bring each to 40–60 % brightness — not too bright, not too dim.",
    },
  },
  {
    bulbs: 2, minBrightness: 90, maxBrightness: 110, maxCurrent: 0.35,
    title: { de: "Mission 3: Hell, aber sparsam", it: "Missione 3: Luminoso ma risparmioso", en: "Mission 3: Bright but thrifty" },
    goal: {
      de: "2 Lampen mit 90–110 % Helligkeit, aber der Gesamtstrom darf höchstens 0,35 A sein. Parallel wäre zu verschwenderisch …",
      it: "2 lampadine al 90–110 % di luminosità, ma la corrente totale deve essere al massimo 0,35 A. In parallelo sprecheresti troppo…",
      en: "2 bulbs at 90–110 % brightness, but total current must be at most 0.35 A. Parallel would be too wasteful…",
    },
  },
];

const txt = {
  title: { de: "Stromkreis-Labor", it: "Laboratorio del circuito elettrico", en: "Electric circuit lab" } as L,
  intro: {
    de: "Stelle Batterie, Schalter, Lampen und Schaltungsart ein. Das Labor rechnet Spannung, Strom und Helligkeit live aus (jede Lampe: 10 Ω, Nennspannung 3 V).",
    it: "Regola batteria, interruttore, lampadine e tipo di collegamento. Il laboratorio calcola in diretta tensione, corrente e luminosità (ogni lampadina: 10 Ω, tensione nominale 3 V).",
    en: "Adjust battery, switch, bulbs and circuit type. The lab calculates voltage, current and brightness live (each bulb: 10 Ω, rated 3 V).",
  } as L,
  cells: { de: "Batteriezellen (je 1,5 V)", it: "Pile (1,5 V ciascuna)", en: "Battery cells (1.5 V each)" } as L,
  bulbs: { de: "Lampen", it: "Lampadine", en: "Bulbs" } as L,
  topology: { de: "Schaltung", it: "Collegamento", en: "Circuit type" } as L,
  series: { de: "Reihenschaltung", it: "In serie", en: "Series" } as L,
  parallel: { de: "Parallelschaltung", it: "In parallelo", en: "Parallel" } as L,
  switchLabel: { de: "Schalter", it: "Interruttore", en: "Switch" } as L,
  on: { de: "geschlossen (an)", it: "chiuso (acceso)", en: "closed (on)" } as L,
  off: { de: "offen (aus)", it: "aperto (spento)", en: "open (off)" } as L,
  check: { de: "Prüfen", it: "Controlla", en: "Check" } as L,
  brightness: { de: "Helligkeit je Lampe", it: "Luminosità per lampadina", en: "Brightness per bulb" } as L,
  vPerBulb: { de: "Spannung je Lampe", it: "Tensione per lampadina", en: "Voltage per bulb" } as L,
  iTotal: { de: "Gesamtstrom", it: "Corrente totale", en: "Total current" } as L,
  pPerBulb: { de: "Leistung je Lampe", it: "Potenza per lampadina", en: "Power per bulb" } as L,
  missionOf: { de: "Mission {a} von {b}", it: "Missione {a} di {b}", en: "Mission {a} of {b}" } as L,
  attempts: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  retry: { de: "Von vorne (neue Runde)", it: "Ricomincia (nuovo giro)", en: "Start over (new round)" } as L,
  won: { de: "Challenge geschafft!", it: "Challenge superata!", en: "Challenge cleared!" } as L,
  wonSub: {
    de: "Du hast Reihe und Parallel gezielt eingesetzt: In Reihe teilt sich die Spannung, parallel bekommt jede Lampe die volle Spannung — kostet aber mehr Gesamtstrom.",
    it: "Hai usato serie e parallelo in modo mirato: in serie la tensione si divide, in parallelo ogni lampadina riceve la piena tensione, ma costa più corrente totale.",
    en: "You used series and parallel deliberately: in series the voltage is shared, in parallel each bulb gets full voltage — but at a higher total current.",
  } as L,
  okMission: {
    de: "Genau richtig! Weiter zur nächsten Mission.",
    it: "Esatto! Avanti alla prossima missione.",
    en: "Exactly right! On to the next mission.",
  } as L,
  fbSwitch: {
    de: "Der Schalter ist offen: Der Stromkreis ist unterbrochen, es fließt kein Strom. Schließe den Schalter!",
    it: "L'interruttore è aperto: il circuito è interrotto, non scorre corrente. Chiudi l'interruttore!",
    en: "The switch is open: the circuit is broken, no current flows. Close the switch!",
  } as L,
  fbBulbs: {
    de: "Falsche Lampenzahl: Diese Mission verlangt genau {n} Lampen.",
    it: "Numero di lampadine sbagliato: questa missione richiede esattamente {n} lampadine.",
    en: "Wrong number of bulbs: this mission requires exactly {n} bulbs.",
  } as L,
  fbDim: {
    de: "Zu dunkel ({p} %). Jede Lampe bekommt zu wenig Spannung. Mehr Zellen — oder parallel schalten, dann bekommt jede Lampe die volle Batteriespannung.",
    it: "Troppo debole ({p} %). Ogni lampadina riceve troppo poca tensione. Più pile, oppure collegamento in parallelo: così ogni lampadina riceve la piena tensione della batteria.",
    en: "Too dim ({p} %). Each bulb gets too little voltage. More cells — or switch to parallel, then each bulb gets the full battery voltage.",
  } as L,
  fbBright: {
    de: "Zu hell ({p} %): Die Lampe bekommt mehr als ihre Nennspannung von 3 V und würde durchbrennen. Weniger Zellen — oder in Reihe schalten, dann teilt sich die Spannung.",
    it: "Troppo forte ({p} %): la lampadina riceve più della sua tensione nominale di 3 V e si brucerebbe. Meno pile, oppure collegamento in serie: così la tensione si divide.",
    en: "Too bright ({p} %): the bulb gets more than its rated 3 V and would burn out. Fewer cells — or switch to series, then the voltage is shared.",
  } as L,
  fbCurrent: {
    de: "Helligkeit stimmt, aber der Gesamtstrom ist {i} A — zu viel (max. 0,35 A). In Parallelschaltung addieren sich die Ströme. In Reihe mit mehr Spannung bleibt die Helligkeit, der Strom sinkt.",
    it: "La luminosità va bene, ma la corrente totale è {i} A: troppo (max 0,35 A). In parallelo le correnti si sommano. In serie con più tensione la luminosità resta e la corrente cala.",
    en: "Brightness is right, but total current is {i} A — too much (max 0.35 A). In parallel the currents add up. In series with more voltage, brightness stays and current drops.",
  } as L,
};

const fmt = (n: number, digits = 2) => n.toFixed(digits).replace(".", ",");

export default function NaturTechnikChallenge({
  lang, onComplete,
}: {
  lang: Lang;
  onComplete: () => void;
}) {
  const [cells, setCells] = useState(2); // 3 V
  const [bulbs, setBulbs] = useState(2);
  const [topology, setTopology] = useState<Topology>("series");
  const [closed, setClosed] = useState(false);
  const [missionIdx, setMissionIdx] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [done, setDone] = useState(false);
  const completedRef = useRef(false);

  const result = useMemo(
    () => computeCircuit(cells, bulbs, topology, closed),
    [cells, bulbs, topology, closed],
  );
  const mission = MISSIONS[missionIdx];
  const glow = Math.min(result.brightness, 160) / 100; // 0..1,6

  const reset = () => {
    setCells(2); setBulbs(2); setTopology("series"); setClosed(false);
    setMissionIdx(0); setAttempts(0); setFeedback(null); setDone(false);
  };

  const check = () => {
    if (done) return;
    const fail = (text: string) => {
      setAttempts((a) => a + 1);
      setFeedback({ ok: false, text });
    };
    if (!closed) return fail(txt.fbSwitch[lang]);
    if (bulbs !== mission.bulbs)
      return fail(txt.fbBulbs[lang].replace("{n}", String(mission.bulbs)));
    if (result.brightness < mission.minBrightness)
      return fail(txt.fbDim[lang].replace("{p}", fmt(result.brightness, 0)));
    if (result.brightness > mission.maxBrightness)
      return fail(txt.fbBright[lang].replace("{p}", fmt(result.brightness, 0)));
    if (mission.maxCurrent !== undefined && result.iTotal > mission.maxCurrent)
      return fail(txt.fbCurrent[lang].replace("{i}", fmt(result.iTotal)));
    if (missionIdx + 1 >= MISSIONS.length) {
      setDone(true);
      setFeedback({ ok: true, text: txt.won[lang] });
      if (!completedRef.current) {
        completedRef.current = true;
        onComplete();
      }
    } else {
      setMissionIdx(missionIdx + 1);
      setFeedback({ ok: true, text: txt.okMission[lang] });
    }
  };

  const btn = (active: boolean): React.CSSProperties => ({
    minHeight: 44, minWidth: 44, padding: "10px 14px", borderRadius: 12,
    border: "2px solid var(--border, #cbd5e1)", cursor: "pointer",
    background: active ? "var(--accent, #2563eb)" : "var(--surface, #fff)",
    color: active ? "#fff" : "inherit", fontWeight: active ? 700 : 500,
    fontSize: 15, touchAction: "manipulation",
  });
  const label: React.CSSProperties = { fontWeight: 700, margin: "14px 0 6px", fontSize: 15 };
  const row: React.CSSProperties = { display: "flex", flexWrap: "wrap", gap: 8 };

  // SVG-Schema: Batterie links, Lampen rechts (Reihe: hintereinander,
  // Parallel: übereinander in eigenen Zweigen), Schalter oben.
  const bulbPos = topology === "series"
    ? Array.from({ length: bulbs }, (_, i) => ({ x: 150 + i * 70, y: 60 }))
    : Array.from({ length: bulbs }, (_, i) => ({ x: 220, y: 35 + i * 50 }));

  return (
    <section style={{ maxWidth: 640, margin: "0 auto", padding: 16, boxSizing: "border-box", width: "100%" }}>
      <h2 style={{ margin: "0 0 6px", fontSize: 22 }}>{txt.title[lang]}</h2>
      <p style={{ margin: "0 0 12px", lineHeight: 1.5 }}>{txt.intro[lang]}</p>

      <div style={{ border: "2px solid var(--border, #cbd5e1)", borderRadius: 14, padding: 12, boxSizing: "border-box" }}>
        <div style={{ fontSize: 13, opacity: 0.75 }}>
          {txt.missionOf[lang].replace("{a}", String(Math.min(missionIdx + 1, MISSIONS.length))).replace("{b}", String(MISSIONS.length))}
          {" · "}{txt.attempts[lang].replace("{n}", String(attempts))}
        </div>
        <div style={{ fontWeight: 700, marginTop: 4 }}>{done ? txt.won[lang] : mission.title[lang]}</div>
        <p style={{ margin: "4px 0 0", lineHeight: 1.5 }}>{done ? txt.wonSub[lang] : mission.goal[lang]}</p>
      </div>

      <svg viewBox="0 0 340 180" role="img" aria-label={txt.title[lang]}
        style={{ width: "100%", height: "auto", display: "block", marginTop: 12 }}>
        {/* Leitungen */}
        <path d="M60 150 V60 H120" fill="none" stroke="#64748b" strokeWidth="3" />
        <path d="M60 150 H300 V60" fill="none" stroke="#64748b" strokeWidth="3" />
        {topology === "parallel" && bulbs > 1 && (
          <path d={`M220 35 V${35 + (bulbs - 1) * 50}`} stroke="#64748b" strokeWidth="3" />
        )}
        {/* Batterie */}
        <rect x="38" y="132" width="44" height="34" rx="6" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
        <text x="60" y="147" textAnchor="middle" fontSize="13" fontWeight="700">🔋</text>
        <text x="60" y="162" textAnchor="middle" fontSize="11">{fmt(cells * CELL_V, 1)} V</text>
        {/* Schalter */}
        <circle cx="120" cy="60" r="4" fill="#334155" />
        <circle cx="148" cy="60" r="4" fill="#334155" />
        <line x1="120" y1="60" x2="148" y2={closed ? 60 : 42} stroke="#334155" strokeWidth="4" strokeLinecap="round" />
        {/* Lampen */}
        {bulbPos.map((p, i) => (
          <g key={i}>
            {glow > 0 && (
              <circle cx={p.x} cy={p.y} r={16 + glow * 14} fill="#fde047"
                opacity={Math.min(0.15 + glow * 0.45, 0.85)} />
            )}
            <circle cx={p.x} cy={p.y} r="15"
              fill={glow > 0 ? `rgba(253,224,71,${Math.min(0.25 + glow * 0.6, 1)})` : "#e2e8f0"}
              stroke="#854d0e" strokeWidth="2" />
            <path d={`M${p.x - 7} ${p.y + 6} L${p.x} ${p.y - 7} L${p.x + 7} ${p.y + 6}`}
              fill="none" stroke="#854d0e" strokeWidth="2" />
          </g>
        ))}
        <text x="300" y="172" textAnchor="end" fontSize="11" fill="#475569">
          {topology === "series" ? txt.series[lang] : txt.parallel[lang]}
        </text>
      </svg>

      <div aria-live="polite" style={{
        display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))",
        gap: 8, marginTop: 4,
      }}>
        {[
          [txt.brightness[lang], `${fmt(result.brightness, 0)} %`],
          [txt.vPerBulb[lang], `${fmt(result.vPerBulb)} V`],
          [txt.iTotal[lang], `${fmt(result.iTotal)} A`],
          [txt.pPerBulb[lang], `${fmt(result.pPerBulb)} W`],
        ].map(([k, v]) => (
          <div key={k} style={{ border: "1px solid var(--border, #cbd5e1)", borderRadius: 10, padding: "8px 10px", boxSizing: "border-box", minWidth: 0 }}>
            <div style={{ fontSize: 12, opacity: 0.75 }}>{k}</div>
            <div style={{ fontSize: 19, fontWeight: 700 }}>{v}</div>
          </div>
        ))}
      </div>

      <div style={label}>{txt.cells[lang]}</div>
      <div style={row}>
        {[1, 2, 3, 4].map((n) => (
          <button key={n} type="button" style={btn(cells === n)} aria-pressed={cells === n}
            onClick={() => { setCells(n); setFeedback(null); }}>
            {n} · {fmt(n * CELL_V, 1)} V
          </button>
        ))}
      </div>

      <div style={label}>{txt.bulbs[lang]}</div>
      <div style={row}>
        {[1, 2, 3].map((n) => (
          <button key={n} type="button" style={btn(bulbs === n)} aria-pressed={bulbs === n}
            onClick={() => { setBulbs(n); setFeedback(null); }}>
            {n} 💡
          </button>
        ))}
      </div>

      <div style={label}>{txt.topology[lang]}</div>
      <div style={row}>
        <button type="button" style={btn(topology === "series")} aria-pressed={topology === "series"}
          onClick={() => { setTopology("series"); setFeedback(null); }}>
          {txt.series[lang]}
        </button>
        <button type="button" style={btn(topology === "parallel")} aria-pressed={topology === "parallel"}
          onClick={() => { setTopology("parallel"); setFeedback(null); }}>
          {txt.parallel[lang]}
        </button>
      </div>

      <div style={label}>{txt.switchLabel[lang]}</div>
      <div style={row}>
        <button type="button" style={btn(closed)} aria-pressed={closed}
          onClick={() => { setClosed(!closed); setFeedback(null); }}>
          {closed ? `● ${txt.on[lang]}` : `○ ${txt.off[lang]}`}
        </button>
      </div>

      {feedback && (
        <p aria-live="polite" style={{
          marginTop: 16, padding: "10px 12px", borderRadius: 10, lineHeight: 1.5,
          background: feedback.ok ? "rgba(22,163,74,0.12)" : "rgba(220,38,38,0.10)",
          border: `1px solid ${feedback.ok ? "#16a34a" : "#dc2626"}`,
        }}>
          {feedback.text}
        </p>
      )}

      <div style={{ ...row, marginTop: 16 }}>
        {!done && (
          <button type="button" onClick={check}
            style={{ ...btn(true), padding: "12px 22px", fontSize: 16 }}>
            {txt.check[lang]}
          </button>
        )}
        <button type="button" onClick={reset} style={{ ...btn(false), padding: "12px 18px" }}>
          {txt.retry[lang]}
        </button>
      </div>
    </section>
  );
}
