"use client";

// Vista genitore: per bambino tempo di studio, XP, saldo spendibile vs
// totale, cosa ha studiato di recente, argomenti deboli + suggerimento
// ripasso; gestione figli; sotto, regole/premi (RewardsPanel).
//
// Attribuzione progressi: oggi esiste un solo Progress per dispositivo
// (vedi earnedTotalForChild in lib/family-store). Le statistiche di
// studio si mostrano solo per il bambino a cui i progressi appartengono;
// gli altri vedono un avviso onesto invece di numeri copiati.
import { useState } from "react";
import Link from "next/link";
import { errorNames, type L, type Lang } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { earnedTotalForChild, useFamily } from "@/lib/family-store";
import { shiftDay, spendableBalance, spentXp } from "@/lib/family";
import { localDay, studySecondsOnDay, xpInRange, xpOnDay } from "@/lib/xp-ledger";
import { SUBJECTS } from "@/lib/subjects";
import RewardsPanel from "./RewardsPanel";

const T = {
  title: { de: "Deine Kinder", it: "I tuoi figli", en: "Your children" } as L,
  noChildren: {
    de: "Noch kein Kind angelegt. Füge unten das erste hinzu — nur Spitzname, kein echter Name nötig.",
    it: "Ancora nessun bambino. Aggiungi il primo qui sotto — basta un soprannome, niente nome vero.",
    en: "No child yet. Add the first one below — a nickname is enough, no real name needed.",
  } as L,
  grade: { de: "Klasse", it: "Classe", en: "Year" } as L,
  studyToday: { de: "Lernzeit heute", it: "Studio oggi", en: "Study time today" } as L,
  studyWeek: { de: "Lernzeit diese Woche", it: "Studio questa settimana", en: "Study time this week" } as L,
  xpToday: { de: "XP heute", it: "XP oggi", en: "XP today" } as L,
  xpWeek: { de: "XP diese Woche", it: "XP questa settimana", en: "XP this week" } as L,
  minutes: { de: "Min.", it: "min", en: "min" } as L,
  balance: { de: "Ausgebbares Guthaben", it: "Saldo spendibile", en: "Spendable balance" } as L,
  totalXp: { de: "XP gesamt (Level)", it: "XP totali (livello)", en: "Total XP (level)" } as L,
  spent: { de: "davon für Belohnungen ausgegeben", it: "di cui spesi in premi", en: "of which spent on rewards" } as L,
  recent: { de: "Zuletzt gelernt", it: "Studiato di recente", en: "Recently studied" } as L,
  recentEmpty: {
    de: "Noch keine Aktivität aufgezeichnet.",
    it: "Ancora nessuna attività registrata.",
    en: "No activity recorded yet.",
  } as L,
  weak: { de: "Wackelt noch", it: "Ancora fragile", en: "Still wobbly" } as L,
  weakEmpty: {
    de: "Keine auffälligen Fehlerschwerpunkte.",
    it: "Nessun errore ricorrente evidente.",
    en: "No obvious recurring errors.",
  } as L,
  reviewTip: {
    de: "Tipp: kurze Wiederholung zu den wackeligen Themen — 5 Minuten reichen.",
    it: "Consiglio: un breve ripasso sugli argomenti fragili — bastano 5 minuti.",
    en: "Tip: a short review of the wobbly topics — 5 minutes is enough.",
  } as L,
  reviewCta: { de: "Wiederholen öffnen", it: "Apri il ripasso", en: "Open review" } as L,
  noDataHere: {
    de: "Auf diesem Gerät liegen noch keine Lernfortschritte für dieses Kind. Sobald es hier lernt (eigenes Profil), erscheinen Zeit, XP und Themen hier.",
    it: "Su questo dispositivo non ci sono ancora progressi per questo bambino. Appena studia qui (profilo proprio), tempo, XP e argomenti appariranno qui.",
    en: "No learning progress for this child on this device yet. Once they learn here (their own profile), time, XP and topics will appear here.",
  } as L,
  attributionNote: {
    de: "Hinweis: Die Lernfortschritte dieses Geräts gehören aktuell zu einem Kind (das erste angelegte). Eigene Fortschritte pro Kind kommen mit den Familienkonten.",
    it: "Nota: i progressi su questo dispositivo appartengono per ora a un solo bambino (il primo creato). I progressi separati per bambino arrivano con gli account famiglia.",
    en: "Note: this device's learning progress currently belongs to one child (the first one created). Separate progress per child comes with family accounts.",
  } as L,
  addChildTitle: { de: "Kind hinzufügen", it: "Aggiungi un bambino", en: "Add a child" } as L,
  nickname: { de: "Spitzname", it: "Soprannome", en: "Nickname" } as L,
  nicknamePh: { de: "z. B. Leon", it: "es. Leon", en: "e.g. Leon" } as L,
  avatar: { de: "Avatar", it: "Avatar", en: "Avatar" } as L,
  pin: { de: "PIN (optional, 4 Ziffern)", it: "PIN (opzionale, 4 cifre)", en: "PIN (optional, 4 digits)" } as L,
  pinHint: {
    de: "Schützt das Kinderprofil vor Geschwistern. Kein Passwort — bitte keine PIN von Bank o. Ä. verwenden.",
    it: "Protegge il profilo dai fratelli. Non è una password — non usare PIN bancari o simili.",
    en: "Protects the child profile from siblings. Not a password — don't reuse a bank PIN or similar.",
  } as L,
  addChild: { de: "Kind hinzufügen", it: "Aggiungi bambino", en: "Add child" } as L,
  childInvalid: {
    de: "Bitte einen Spitznamen eingeben (PIN, falls gesetzt: 4 Ziffern).",
    it: "Inserisci un soprannome (PIN, se impostato: 4 cifre).",
    en: "Please enter a nickname (PIN, if set: 4 digits).",
  } as L,
  childAdded: { de: "Kind hinzugefügt ✓", it: "Bambino aggiunto ✓", en: "Child added ✓" } as L,
  sourceLesson: { de: "Lektion", it: "Lezione", en: "Lesson" } as L,
  sourceLab: { de: "Labor", it: "Laboratorio", en: "Lab" } as L,
  sourceExercise: { de: "Übung", it: "Esercizio", en: "Exercise" } as L,
  sourceBoss: { de: "Boss-Challenge", it: "Sfida Boss", en: "Boss challenge" } as L,
  sourceExam: { de: "Schulaufgabe", it: "Verifica", en: "Class test" } as L,
  sourceReview: { de: "Wiederholung", it: "Ripasso", en: "Review" } as L,
  sourceOpening: { de: "Bisherige XP", it: "XP precedenti", en: "Earlier XP" } as L,
} satisfies Record<string, L>;

const AVATARS = ["🦊", "🐼", "🦁", "🐸", "🦉", "🐙", "🚀", "⭐", "🦄", "🐢"];
const SOURCE_LABEL: Record<string, L> = {
  lesson: T.sourceLesson, lab: T.sourceLab, exercise: T.sourceExercise,
  boss: T.sourceBoss, schulaufgabe: T.sourceExam, review: T.sourceReview,
  opening: T.sourceOpening,
};

const inputStyle: React.CSSProperties = {
  font: "inherit", padding: "13px 16px", minHeight: 54, width: "100%",
  border: "2px solid var(--ink)", borderRadius: 14, background: "#fff",
  boxSizing: "border-box",
};

function mondayOf(today: string): string {
  const [y, m, d] = today.split("-").map(Number);
  const dow = new Date(Date.UTC(y, m - 1, d)).getUTCDay(); // 0=So .. 6=Sa
  return shiftDay(today, -((dow + 6) % 7));
}

export default function FamilyDashboard({ lang }: { lang: Lang }) {
  const { family, addChild } = useFamily();
  const { p, xp } = useProgress();
  const [nickname, setNickname] = useState("");
  const [avatar, setAvatar] = useState(AVATARS[0]);
  const [grade, setGrade] = useState("5");
  const [pin, setPin] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!family) return null;

  const today = localDay(new Date().toISOString());
  const monday = mondayOf(today);
  const weekDays = Array.from({ length: 7 }, (_, i) => shiftDay(monday, i))
    .filter((d) => d <= today);
  const studyTodayMin = Math.round(studySecondsOnDay(p.studySessions, today) / 60);
  const studyWeekMin = Math.round(
    weekDays.reduce((s, d) => s + studySecondsOnDay(p.studySessions, d), 0) / 60,
  );
  const xpToday = xpOnDay(p.xpEvents, today);
  const xpWeek = xpInRange(p.xpEvents, monday, today);
  const recent = [...p.xpEvents].slice(-6).reverse();
  const weak = Object.entries(p.errors)
    .map(([tag, count]) => ({ tag, count: count ?? 0 }))
    .filter((w) => w.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);
  const subjectName = (id: string) =>
    SUBJECTS.find((s) => s.id === id)?.name[lang] ?? id;
  const dateFmt = new Intl.DateTimeFormat(
    lang === "de" ? "de-DE" : lang === "it" ? "it-IT" : "en-GB",
    { day: "numeric", month: "short" },
  );

  function submitChild() {
    if (pin && !/^\d{4}$/.test(pin)) {
      setMsg({ ok: false, text: T.childInvalid[lang] });
      return;
    }
    const id = addChild(nickname, avatar, Number.parseInt(grade, 10), pin);
    if (!id) {
      setMsg({ ok: false, text: T.childInvalid[lang] });
      return;
    }
    setNickname("");
    setPin("");
    setMsg({ ok: true, text: T.childAdded[lang] });
  }

  const stats: { label: L; value: string }[] = [
    { label: T.studyToday, value: `${studyTodayMin} ${T.minutes[lang]}` },
    { label: T.studyWeek, value: `${studyWeekMin} ${T.minutes[lang]}` },
    { label: T.xpToday, value: `${xpToday} XP` },
    { label: T.xpWeek, value: `${xpWeek} XP` },
  ];

  return (
    <>
      <section className="section" aria-label={T.title[lang]}>
        <h2>{T.title[lang]}</h2>
        {family.children.length === 0 && <p className="lead">{T.noChildren[lang]}</p>}
        {family.children.length > 1 && (
          <p className="callout" style={{ marginTop: 12 }}>{T.attributionNote[lang]}</p>
        )}

        <div style={{ display: "grid", gap: 16, marginTop: 16 }}>
          {family.children.map((child) => {
            const earned = earnedTotalForChild(child.id, family.children, p.profileId, xp);
            const hasData = earned > 0 || (family.children[0]?.id === child.id && !p.profileId)
              || p.profileId === child.id;
            const balance = spendableBalance(earned, family, child.id);
            const spent = spentXp(family, child.id);
            return (
              <article key={child.id} className="card">
                <div style={{ display: "flex", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
                  <span aria-hidden="true" style={{ fontSize: "2.2rem", lineHeight: 1 }}>
                    {child.avatar}
                  </span>
                  <h3 style={{ margin: 0, flex: "1 1 auto", minWidth: 0 }}>{child.nickname}</h3>
                  <span className="badge">{T.grade[lang]} {child.grade}</span>
                </div>

                <div className="grid3" style={{ marginTop: 14 }}>
                  <div className="card" style={{ background: "#fffaf0", borderColor: "var(--amber)" }}>
                    <p className="small">{T.balance[lang]}</p>
                    <p style={{ fontSize: "1.9rem", fontWeight: 800, margin: "2px 0" }}>
                      {balance} XP
                    </p>
                    <p className="small">
                      {T.totalXp[lang]}: {earned} XP · {T.spent[lang]}: {spent} XP
                    </p>
                  </div>
                  {hasData && stats.map((s) => (
                    <div key={s.label.de} className="card">
                      <p className="small">{s.label[lang]}</p>
                      <p style={{ fontSize: "1.5rem", fontWeight: 800, margin: "2px 0" }}>
                        {s.value}
                      </p>
                    </div>
                  ))}
                </div>

                {!hasData ? (
                  <p className="small" style={{ marginTop: 14 }}>{T.noDataHere[lang]}</p>
                ) : (
                  <div className="grid3">
                    <div>
                      <h3>{T.recent[lang]}</h3>
                      {recent.length === 0 ? (
                        <p className="small">{T.recentEmpty[lang]}</p>
                      ) : (
                        <ul style={{ margin: 0, paddingLeft: 20 }}>
                          {recent.map((e) => (
                            <li key={e.id} style={{ marginBottom: 4 }}>
                              {subjectName(e.subject)} · {T.grade[lang]} {e.grade}
                              {e.block ? ` · ${e.block}` : ""} ·{" "}
                              {(SOURCE_LABEL[e.source] ?? T.sourceExercise)[lang]}
                              {e.points > 0 ? ` · +${e.points} XP` : ""}{" "}
                              <span className="small">({dateFmt.format(new Date(e.ts))})</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div>
                      <h3>{T.weak[lang]}</h3>
                      {weak.length === 0 ? (
                        <p className="small">{T.weakEmpty[lang]}</p>
                      ) : (
                        <>
                          <ul style={{ margin: 0, paddingLeft: 20 }}>
                            {weak.map((w) => (
                              <li key={w.tag} style={{ marginBottom: 4 }}>
                                {errorNames[w.tag]?.[lang] ?? w.tag} ({w.count}×)
                              </li>
                            ))}
                          </ul>
                          <p className="small" style={{ marginTop: 8 }}>{T.reviewTip[lang]}</p>
                          <p style={{ marginTop: 10 }}>
                            <Link className="btn ghost small-btn" href="/wiederholen">
                              {T.reviewCta[lang]} →
                            </Link>
                          </p>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>

        <div className="card" style={{ marginTop: 16 }}>
          <h3>{T.addChildTitle[lang]}</h3>
          <div style={{ display: "grid", gap: 14, marginTop: 10 }}>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <div className="login-field" style={{ flex: "1 1 200px", minWidth: 0 }}>
                <label htmlFor="child-nickname">{T.nickname[lang]}</label>
                <input id="child-nickname" style={inputStyle} type="text" value={nickname}
                  maxLength={40} placeholder={T.nicknamePh[lang]} autoComplete="off"
                  onChange={(e) => setNickname(e.target.value)} />
              </div>
              <div className="login-field" style={{ flex: "0 1 150px", minWidth: 120 }}>
                <label htmlFor="child-grade">{T.grade[lang]}</label>
                <select id="child-grade" style={inputStyle} value={grade}
                  onChange={(e) => setGrade(e.target.value)}>
                  {Array.from({ length: 13 }, (_, i) => i + 1).map((g) => (
                    <option key={g} value={g}>{g}</option>
                  ))}
                </select>
              </div>
              <div className="login-field" style={{ flex: "0 1 190px", minWidth: 150 }}>
                <label htmlFor="child-pin">{T.pin[lang]}</label>
                <input id="child-pin" style={inputStyle} type="password" value={pin}
                  inputMode="numeric" autoComplete="off" maxLength={4} placeholder="••••"
                  onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))} />
              </div>
            </div>
            <div>
              <p className="small" style={{ margin: "0 0 8px", fontWeight: 800 }}>
                {T.avatar[lang]}
              </p>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }} role="group" aria-label={T.avatar[lang]}>
                {AVATARS.map((a) => (
                  <button key={a} type="button" aria-pressed={avatar === a}
                    onClick={() => setAvatar(a)}
                    style={{
                      minWidth: 52, minHeight: 52, fontSize: "1.6rem", borderRadius: 14,
                      border: avatar === a ? "3px solid var(--teal)" : "2px solid var(--line)",
                      background: avatar === a ? "#e7f3ee" : "#fff", cursor: "pointer",
                    }}>
                    {a}
                  </button>
                ))}
              </div>
              <p className="small" style={{ marginTop: 8 }}>{T.pinHint[lang]}</p>
            </div>
            {msg && (
              <p className={`feedback ${msg.ok ? "ok" : "no"}`} role="status" style={{ margin: 0 }}>
                {msg.text}
              </p>
            )}
            <div>
              <button type="button" className="btn primary" onClick={submitChild}>
                {T.addChild[lang]}
              </button>
            </div>
          </div>
        </div>
      </section>

      <RewardsPanel lang={lang} />
    </>
  );
}
