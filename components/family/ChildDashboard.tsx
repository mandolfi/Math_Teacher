"use client";

// Vista bambino: saldo grande, obiettivi vicini con barre, missioni del
// giorno, "chiedi premio", progressi per materia. Solo dati propri:
// niente fratelli, niente classifiche. Le regole le creano i genitori;
// qui si può solo chiedere (lo store rifiuta il resto da ruolo bambino).
import { useState } from "react";
import Link from "next/link";
import { errorNames, type L, type Lang } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { earnedTotalForChild, useFamily } from "@/lib/family-store";
import { pendingXp, ruleProgress, spendableBalance, type RewardKind } from "@/lib/family";
import { localDay, xpOnDay } from "@/lib/xp-ledger";
import { SUBJECTS } from "@/lib/subjects";
import { dailyMissionPlan } from "@/lib/spaced";

const T = {
  hi: { de: "Hallo", it: "Ciao", en: "Hi" } as L,
  balance: { de: "Dein XP-Guthaben", it: "Il tuo saldo XP", en: "Your XP balance" } as L,
  balanceHint: {
    de: "Damit kannst du Belohnungen anfragen. Dein Level bleibt immer — Ausgeben macht dich nie kleiner.",
    it: "Con questi puoi chiedere premi. Il tuo livello resta sempre — spendere non ti fa mai retrocedere.",
    en: "You can ask for rewards with these. Your level always stays — spending never makes you smaller.",
  } as L,
  todayXp: { de: "Heute schon verdient", it: "Già guadagnati oggi", en: "Already earned today" } as L,
  missions: { de: "Deine Missionen heute", it: "Le tue missioni di oggi", en: "Your missions today" } as L,
  missionsHint: {
    de: "Zusammen sind sie 15 XP wert. Kein Stress: Was heute nicht klappt, wartet morgen — ohne Strafe.",
    it: "Insieme valgono 15 XP. Niente stress: ciò che oggi non riesce aspetta domani — senza penalità.",
    en: "Together they're worth 15 XP. No stress: whatever doesn't happen today waits until tomorrow — no penalty.",
  } as L,
  missionDone: { de: "Tagesziel erreicht 🎉", it: "Obiettivo del giorno raggiunto 🎉", en: "Daily goal reached 🎉" } as L,
  go: { de: "Los geht's", it: "Si parte", en: "Let's go" } as L,
  goals: { de: "Deine Belohnungen", it: "I tuoi premi", en: "Your rewards" } as L,
  noGoals: {
    de: "Noch keine Belohnungen. Frag Mama oder Papa, ob sie dir eine Regel anlegen!",
    it: "Ancora nessun premio. Chiedi a mamma o papà di crearti una regola!",
    en: "No rewards yet. Ask Mum or Dad to create a rule for you!",
  } as L,
  kindDaily: { de: "heute verdienen", it: "da guadagnare oggi", en: "earn today" } as L,
  kindWeekly: { de: "diese Woche verdienen", it: "da guadagnare questa settimana", en: "earn this week" } as L,
  kindGoal: { de: "sparen", it: "da risparmiare", en: "save up" } as L,
  kindAllowance: { de: "Taschengeld", it: "paghetta", en: "pocket money" } as L,
  ask: { de: "Belohnung anfragen", it: "Chiedi il premio", en: "Ask for reward" } as L,
  waiting: { de: "Anfrage wartet auf Mama/Papa ⏳", it: "Richiesta in attesa di mamma/papà ⏳", en: "Request waiting for Mum/Dad ⏳" } as L,
  missing: { de: "Noch {n} XP", it: "Ancora {n} XP", en: "{n} XP to go" } as L,
  balanceTooLow: {
    de: "Geschafft — aber dein Guthaben ist gerade zu klein (schon ausgegeben?). Verdiene noch ein paar XP.",
    it: "Fatto — ma il tuo saldo ora è troppo basso (già speso?). Guadagna ancora qualche XP.",
    en: "Done — but your balance is too low right now (already spent?). Earn a few more XP.",
  } as L,
  askedOk: {
    de: "Anfrage geschickt! Mama oder Papa entscheidet. 🎉",
    it: "Richiesta inviata! Decide mamma o papà. 🎉",
    en: "Request sent! Mum or Dad will decide. 🎉",
  } as L,
  errPending: { de: "Diese Belohnung hast du schon angefragt.", it: "Questo premio l'hai già chiesto.", en: "You've already asked for this reward." } as L,
  errBalance: { de: "Dafür reicht dein Guthaben noch nicht.", it: "Il tuo saldo non basta ancora.", en: "Your balance isn't enough for that yet." } as L,
  errGeneric: { de: "Das hat nicht geklappt. Versuch es später noch einmal.", it: "Non ha funzionato. Riprova più tardi.", en: "That didn't work. Try again later." } as L,
  subjects: { de: "Deine Fächer", it: "Le tue materie", en: "Your subjects" } as L,
  subjectsEmpty: {
    de: "Noch keine XP gesammelt — deine erste Mission wartet oben!",
    it: "Ancora nessun XP — la tua prima missione ti aspetta qui sopra!",
    en: "No XP yet — your first mission is waiting above!",
  } as L,
  activities: { de: "Aktivitäten", it: "attività", en: "activities" } as L,
  myRequests: { de: "Deine Anfragen", it: "Le tue richieste", en: "Your requests" } as L,
  statusPending: { de: "wartet ⏳", it: "in attesa ⏳", en: "waiting ⏳" } as L,
  statusApproved: { de: "✓ ja!", it: "✓ sì!", en: "✓ yes!" } as L,
  statusRejected: { de: "nicht jetzt", it: "non ora", en: "not now" } as L,
} satisfies Record<string, L>;

const KIND_LABEL: Record<RewardKind, L> = {
  daily: T.kindDaily, weekly: T.kindWeekly,
  goal: T.kindGoal, allowance: T.kindAllowance,
};
const MISSION_HREF: Record<string, string> = {
  weak: "/wiederholen", review: "/wiederholen", new: "/kurs", boss: "/uebungen",
};

export default function ChildDashboard({ lang }: { lang: Lang }) {
  const { family, activeChild, requestReward } = useFamily();
  const { p, xp } = useProgress();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!family || !activeChild) return null;
  const child = activeChild;
  const today = localDay(new Date().toISOString());
  const earned = earnedTotalForChild(child.id, family.children, p.profileId, xp);
  const balance = spendableBalance(earned, family, child.id);
  const available = balance - pendingXp(family, child.id);
  const xpToday = xpOnDay(p.xpEvents, today);

  const myRules = family.rules
    .filter((r) => r.childId === child.id && r.active)
    .map((rule) => ({ rule, progress: ruleProgress(rule, p.xpEvents, balance, today) }))
    .sort((a, b) => b.progress.pct - a.progress.pct);
  const pendingRuleIds = new Set(
    family.redemptions
      .filter((r) => r.childId === child.id && r.status === "pending")
      .map((r) => r.ruleId),
  );
  const myRequests = family.redemptions
    .filter((r) => r.childId === child.id)
    .slice(-8).reverse();

  // Missioni del giorno (lib/spaced). `due` è vuoto finché i ReviewItem
  // non vivono nel Progress: il piano usa tag deboli + new + boss.
  const weakTags = Object.entries(p.errors)
    .map(([tag, count]) => ({ tag, count: count ?? 0 }))
    .filter((w) => w.count > 0)
    .sort((a, b) => b.count - a.count)
    .map((w) => w.tag);
  const missions = dailyMissionPlan({
    weakTags, due: [], grade: child.grade, day: today,
  });
  const missionTarget = missions.reduce((s, m) => s + m.targetXp, 0);
  const missionPct = missionTarget > 0
    ? Math.min(100, Math.round((xpToday / missionTarget) * 100)) : 100;

  const bySubject = SUBJECTS.map((subject) => {
    const events = p.xpEvents.filter(
      (e) => e.subject === subject.id && e.source !== "opening",
    );
    return {
      subject,
      points: events.reduce((s, e) => s + e.points, 0),
      count: events.length,
    };
  }).filter((s) => s.count > 0);

  function ask(ruleId: string) {
    const result = requestReward(ruleId, earned);
    if (result.ok) {
      setMsg({ ok: true, text: T.askedOk[lang] });
      return;
    }
    const text = result.error === "already-pending" ? T.errPending[lang]
      : result.error === "insufficient-balance" ? T.errBalance[lang]
      : T.errGeneric[lang];
    setMsg({ ok: false, text });
  }

  return (
    <>
      <section className="section" aria-label={T.balance[lang]}>
        <h2>{child.avatar} {T.hi[lang]}, {child.nickname}!</h2>
        <div className="card" style={{
          borderColor: "var(--amber)", background: "#fffaf0", textAlign: "center",
          padding: "28px 20px",
        }}>
          <p className="small" style={{ margin: 0 }}>{T.balance[lang]}</p>
          <p style={{ fontSize: "clamp(2.6rem, 10vw, 4rem)", fontWeight: 800, margin: "4px 0", lineHeight: 1.1 }}>
            ★ {balance} XP
          </p>
          <p style={{ margin: 0 }}>{T.todayXp[lang]}: <b>+{xpToday} XP</b></p>
          <p className="small" style={{ marginTop: 8 }}>{T.balanceHint[lang]}</p>
        </div>
        {msg && (
          <p className={`feedback ${msg.ok ? "ok" : "no"}`} role="status">{msg.text}</p>
        )}
      </section>

      <section className="section" aria-label={T.missions[lang]}>
        <h2>{T.missions[lang]}</h2>
        <p className="lead">{T.missionsHint[lang]}</p>
        <div className="parent-bar" role="progressbar" aria-valuenow={missionPct}
          aria-valuemin={0} aria-valuemax={100}
          aria-label={`${xpToday} / ${missionTarget} XP`}>
          <div className="parent-bar-fill" style={{ width: `${missionPct}%` }} />
        </div>
        <p className="small" style={{ marginTop: 8 }}>
          {xpToday} / {missionTarget} XP
          {xpToday >= missionTarget ? ` · ${T.missionDone[lang]}` : ""}
        </p>
        <div className="block-list">
          {missions.map((mission) => (
            <div key={mission.id} className="block-row">
              <span className="block-code">+{mission.targetXp} XP</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3>{mission.title[lang]}</h3>
                {mission.tag && errorNames[mission.tag] && (
                  <p>{errorNames[mission.tag][lang]}</p>
                )}
              </div>
              <Link className="btn primary small-btn" href={MISSION_HREF[mission.kind] ?? "/kurs"}>
                {T.go[lang]} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section className="section" aria-label={T.goals[lang]}>
        <h2>{T.goals[lang]}</h2>
        {myRules.length === 0 ? (
          <p className="lead">{T.noGoals[lang]}</p>
        ) : (
          <div style={{ display: "grid", gap: 14, marginTop: 14 }}>
            {myRules.map(({ rule, progress }) => {
              const isPending = pendingRuleIds.has(rule.id);
              const claimable = progress.done && available >= rule.xpCost && !isPending;
              return (
                <article key={rule.id} className="card">
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "baseline" }}>
                    <h3 style={{ flex: "1 1 180px", minWidth: 0, margin: 0 }}>{rule.title}</h3>
                    <span className="badge">
                      {rule.xpCost} XP · {KIND_LABEL[rule.kind][lang]}
                    </span>
                  </div>
                  <div className="parent-bar" role="progressbar"
                    aria-valuenow={progress.pct} aria-valuemin={0} aria-valuemax={100}
                    aria-label={`${rule.title}: ${progress.earned} / ${progress.needed} XP`}>
                    <div className="parent-bar-fill" style={{ width: `${progress.pct}%` }} />
                  </div>
                  <p className="small" style={{ marginTop: 8 }}>
                    {progress.earned} / {progress.needed} XP ({progress.pct}%)
                    {!progress.done && (
                      <> · {T.missing[lang].replace("{n}", String(progress.needed - progress.earned))}</>
                    )}
                  </p>
                  {isPending ? (
                    <p style={{ marginTop: 12 }}><span className="badge">{T.waiting[lang]}</span></p>
                  ) : claimable ? (
                    <p style={{ marginTop: 12 }}>
                      <button type="button" className="btn primary" onClick={() => ask(rule.id)}>
                        🎁 {T.ask[lang]}
                      </button>
                    </p>
                  ) : progress.done ? (
                    <p className="small" style={{ marginTop: 10 }}>{T.balanceTooLow[lang]}</p>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="section" aria-label={T.subjects[lang]}>
        <h2>{T.subjects[lang]}</h2>
        {bySubject.length === 0 ? (
          <p className="small">{T.subjectsEmpty[lang]}</p>
        ) : (
          <div className="grid3">
            {bySubject.map(({ subject, points, count }) => (
              <div key={subject.id} className="card">
                <h3>{subject.name[lang]}</h3>
                <p style={{ fontSize: "1.5rem", fontWeight: 800, margin: "2px 0" }}>
                  {points} XP
                </p>
                <p className="small">{count} {T.activities[lang]}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {myRequests.length > 0 && (
        <section className="section" aria-label={T.myRequests[lang]}>
          <h2>{T.myRequests[lang]}</h2>
          <div style={{ display: "grid", gap: 8 }}>
            {myRequests.map((r) => (
              <div key={r.id} className="term" style={{ alignItems: "center" }}>
                <span style={{ flex: "1 1 180px", minWidth: 0 }}>
                  {r.title} · {r.xpCost} XP
                </span>
                <span className={`badge${r.status === "approved" ? " done" : r.status === "rejected" ? " soon" : ""}`}>
                  {r.status === "approved" ? T.statusApproved[lang]
                    : r.status === "rejected" ? T.statusRejected[lang]
                    : T.statusPending[lang]}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
