"use client";
// Challenge Geographie: stilisierte, selbst gezeichnete Deutschlandkarte
// (einfache Koordinaten, KEINE externe Karte/CDN). 8 Orte antippen,
// Rückmeldung mit ungefährer Entfernung (Übungskarte) und Himmelsrichtung.
import { useMemo, useRef, useState } from "react";
import type { Lang, L } from "@/lib/i18n";

const txt = {
  title: { de: "Karten-Challenge: Finde 8 Orte", it: "Challenge carte: trova 8 luoghi", en: "Map challenge: find 8 places" } as L,
  goal: {
    de: "Tippe den gesuchten Ort auf der stilisierten Deutschlandkarte an. Falsch getippt? Du erfährst ungefähr, wie weit weg du bist und in welcher Himmelsrichtung der Ort liegt.",
    it: "Tocca il luogo cercato sulla carta stilizzata della Germania. Sbagliato? Scopri circa quanto sei lontano e in quale direzione si trova il luogo.",
    en: "Tap the place you are looking for on the stylised map of Germany. Wrong tap? You learn roughly how far away you are and in which compass direction the place lies.",
  } as L,
  find: { de: "Finde:", it: "Trova:", en: "Find:" } as L,
  progress: { de: "{n} von 8 Orten gefunden", it: "{n} luoghi su 8 trovati", en: "{n} of 8 places found" } as L,
  mistakes: { de: "Fehlversuche: {n}", it: "Tentativi sbagliati: {n}", en: "Wrong attempts: {n}" } as L,
  right: { de: "Richtig! Das ist {name}.", it: "Giusto! È {name}.", en: "Correct! That is {name}." } as L,
  wrong: {
    de: "Das war {tapped}. {name} liegt ungefähr {km} km weiter {dir} von dort.",
    it: "Quello era {tapped}. {name} si trova circa {km} km più a {dir} da lì.",
    en: "That was {tapped}. {name} lies about {km} km further {dir} from there.",
  } as L,
  won: { de: "Challenge geschafft! Alle 8 Orte gefunden.", it: "Challenge superata! Tutti gli 8 luoghi trovati.", en: "Challenge cleared! All 8 places found." } as L,
  wonSub: {
    de: "Du kannst dich mit Himmelsrichtungen auf einer Karte orientieren. Die Karte ist stilisiert: Lagen sind ungefähr, nicht vermessen.",
    it: "Sai orientarti su una carta con i punti cardinali. La carta è stilizzata: le posizioni sono approssimative, non misurate.",
    en: "You can orient yourself on a map with compass points. The map is stylised: positions are approximate, not surveyed.",
  } as L,
  retry: { de: "Nochmal spielen (neue Reihenfolge)", it: "Gioca ancora (nuovo ordine)", en: "Play again (new order)" } as L,
  note: {
    de: "Stilisierte Übungskarte, Norden ist oben. Entfernungen sind Schätzwerte der Übungskarte.",
    it: "Carta di esercitazione stilizzata, il nord è in alto. Le distanze sono stime della carta di esercitazione.",
    en: "Stylised practice map, north is up. Distances are estimates from the practice map.",
  } as L,
  place: { de: "Ort", it: "Luogo", en: "Place" } as L,
  north: { de: "N", it: "N", en: "N" } as L,
} as const;

// Himmelsrichtungen (DE-Abkürzungen NO/SO/SW/NW wie im Unterricht)
const dirs: Record<string, L> = {
  N: { de: "Norden (N)", it: "nord (N)", en: "north (N)" },
  NO: { de: "Nordosten (NO)", it: "nord-est (NO)", en: "north-east (NO)" },
  O: { de: "Osten (O)", it: "est (O)", en: "east (O)" },
  SO: { de: "Südosten (SO)", it: "sud-est (SO)", en: "south-east (SO)" },
  S: { de: "Süden (S)", it: "sud (S)", en: "south (S)" },
  SW: { de: "Südwesten (SW)", it: "sud-ovest (SW)", en: "south-west (SW)" },
  W: { de: "Westen (W)", it: "ovest (W)", en: "west (W)" },
  NW: { de: "Nordwesten (NW)", it: "nord-ovest (NW)", en: "north-west (NW)" },
};

interface Place { id: string; name: string; x: number; y: number }
// Ungefähre Lagen auf einer 320×400-Übungskarte (selbst gesetzt, stilisiert).
const PLACES: Place[] = [
  { id: "hamburg", name: "Hamburg", x: 128, y: 78 },
  { id: "berlin", name: "Berlin", x: 228, y: 108 },
  { id: "hannover", name: "Hannover", x: 118, y: 128 },
  { id: "koeln", name: "Köln", x: 62, y: 188 },
  { id: "frankfurt", name: "Frankfurt am Main", x: 96, y: 224 },
  { id: "dresden", name: "Dresden", x: 238, y: 188 },
  { id: "stuttgart", name: "Stuttgart", x: 104, y: 282 },
  { id: "muenchen", name: "München", x: 188, y: 318 },
];

// Stilisierte Umrisslinie Deutschlands (grobe Polygonpunkte, Originalzeichnung).
const OUTLINE =
  "118,34 150,26 176,40 206,34 238,52 268,66 282,92 262,112 276,140 252,168 " +
  "262,198 240,222 248,252 224,278 230,312 206,344 168,356 140,340 108,346 " +
  "84,322 66,296 78,268 52,244 66,214 44,196 58,166 40,140 66,118 84,92 96,58";

// Maßstab der Übungskarte: 1 Einheit ≈ 2,6 km (Nord–Süd ≈ 876 km echt).
const KM_PER_UNIT = 2.6;

function directionKey(dx: number, dy: number): string {
  // y wächst nach unten (Süden). Winkel in 8 Sektoren.
  const angle = Math.atan2(-dy, dx) * (180 / Math.PI); // 0=O, 90=N
  const keys = ["O", "NO", "N", "NW", "W", "SW", "S", "SO"];
  const idx = Math.round(((angle % 360) + 360) % 360 / 45) % 8;
  return keys[idx];
}

function shuffled<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export default function GeographieChallenge({
  lang, onComplete,
}: { lang: Lang; onComplete: () => void }) {
  const [order, setOrder] = useState<Place[]>(() => shuffled(PLACES));
  const [step, setStep] = useState(0);
  const [found, setFound] = useState<string[]>([]);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<string>("");
  const [lastWrong, setLastWrong] = useState<string | null>(null);
  const doneRef = useRef(false);

  const target = order[step] as Place | undefined;
  const won = step >= order.length;

  const compass = useMemo(() => (
    <g transform="translate(288 44)" aria-hidden="true">
      <circle r="20" fill="rgba(255,255,255,0.85)" stroke="#64748b" />
      <polygon points="0,-17 5,0 0,4 -5,0" fill="#dc2626" />
      <polygon points="0,17 5,0 0,-4 -5,0" fill="#94a3b8" />
      <text y="-23" textAnchor="middle" fontSize="12" fontWeight="700" fill="#334155">{txt.north[lang]}</text>
      <text x="24" y="4" textAnchor="middle" fontSize="10" fill="#334155">O</text>
      <text y="32" textAnchor="middle" fontSize="10" fill="#334155">S</text>
      <text x="-24" y="4" textAnchor="middle" fontSize="10" fill="#334155">W</text>
    </g>
  ), [lang]);

  function tap(place: Place) {
    if (won || !target || found.includes(place.id)) return;
    if (place.id === target.id) {
      const nextFound = [...found, place.id];
      setFound(nextFound);
      setLastWrong(null);
      setFeedback(txt.right[lang].replace("{name}", place.name));
      const nextStep = step + 1;
      setStep(nextStep);
      if (nextStep >= order.length && !doneRef.current) {
        doneRef.current = true;
        onComplete();
      }
    } else {
      setMistakes((m) => m + 1);
      setLastWrong(place.id);
      const dx = target.x - place.x;
      const dy = target.y - place.y;
      const km = Math.max(10, Math.round(Math.hypot(dx, dy) * KM_PER_UNIT / 10) * 10);
      setFeedback(
        txt.wrong[lang]
          .replace("{tapped}", place.name)
          .replace("{name}", target.name)
          .replace("{km}", String(km))
          .replace("{dir}", dirs[directionKey(dx, dy)][lang]),
      );
    }
  }

  function retry() {
    setOrder(shuffled(PLACES));
    setStep(0);
    setFound([]);
    setMistakes(0);
    setFeedback("");
    setLastWrong(null);
    doneRef.current = false;
  }

  return (
    <section style={{ maxWidth: 480, margin: "0 auto", padding: 12, boxSizing: "border-box" }}>
      <h2 style={{ fontSize: 20, margin: "4px 0" }}>{txt.title[lang]}</h2>
      <p style={{ margin: "4px 0 10px" }}>{txt.goal[lang]}</p>
      {!won && target ? (
        <p style={{ fontSize: 18, fontWeight: 700, margin: "6px 0" }}>
          {txt.find[lang]} {target.name}
        </p>
      ) : (
        <div>
          <p style={{ fontSize: 18, fontWeight: 700, margin: "6px 0" }}>{txt.won[lang]}</p>
          <p style={{ margin: "4px 0" }}>{txt.wonSub[lang]}</p>
        </div>
      )}
      <p style={{ margin: "4px 0" }} aria-live="polite">
        {txt.progress[lang].replace("{n}", String(found.length))} ·{" "}
        {txt.mistakes[lang].replace("{n}", String(mistakes))}
      </p>

      <svg
        viewBox="0 0 320 400"
        role="group"
        aria-label={txt.title[lang]}
        style={{ width: "100%", maxWidth: 360, height: "auto", display: "block", margin: "8px auto", touchAction: "manipulation" }}
      >
        <rect x="0" y="0" width="320" height="400" rx="12" fill="#dbeafe" />
        <polygon points={OUTLINE} fill="#fef3c7" stroke="#92400e" strokeWidth="2" strokeLinejoin="round" />
        {/* stilisierte Flüsse: Rhein (West), Elbe (Nordost), Donau (Süd) */}
        <polyline points="70,300 62,240 62,188 70,140 84,96" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <polyline points="240,196 200,150 150,104 118,78 96,52" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <polyline points="104,318 160,326 210,318 248,300" fill="none" stroke="#38bdf8" strokeWidth="3" strokeLinecap="round" />
        <text x="34" y="30" fontSize="11" fill="#0369a1">Nordsee</text>
        <text x="238" y="24" fontSize="11" fill="#0369a1">Ostsee</text>
        {compass}
        {PLACES.map((p, i) => {
          const isFound = found.includes(p.id);
          const isWrong = lastWrong === p.id;
          return (
            <g
              key={p.id}
              role="button"
              tabIndex={0}
              aria-label={isFound ? p.name : `${txt.place[lang]} ${i + 1}`}
              onClick={() => tap(p)}
              onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tap(p); } }}
              style={{ cursor: isFound ? "default" : "pointer", outline: "none" }}
            >
              {/* Trefferfläche: r=24 Einheiten ≈ 48px bei 360px Breite (>=44px) */}
              <circle cx={p.x} cy={p.y} r="24" fill="transparent" />
              <circle
                cx={p.x} cy={p.y} r={isFound ? 9 : 8}
                fill={isFound ? "#16a34a" : isWrong ? "#dc2626" : "#1d4ed8"}
                stroke="#ffffff" strokeWidth="2"
              />
              {isFound && (
                <text x={p.x} y={p.y - 14} textAnchor="middle" fontSize="12" fontWeight="700" fill="#14532d">
                  {p.name}
                </text>
              )}
            </g>
          );
        })}
      </svg>

      <p aria-live="polite" style={{ minHeight: 24, margin: "6px 0", fontWeight: feedback ? 600 : 400 }}>
        {feedback}
      </p>
      <p style={{ fontSize: 13, color: "#475569", margin: "4px 0" }}>{txt.note[lang]}</p>
      <button
        type="button"
        onClick={retry}
        style={{
          minHeight: 48, minWidth: 44, padding: "10px 18px", marginTop: 8,
          borderRadius: 10, border: "1px solid #1d4ed8", background: "#eff6ff",
          color: "#1e3a8a", fontSize: 16, cursor: "pointer",
        }}
      >
        {txt.retry[lang]}
      </button>
    </section>
  );
}
