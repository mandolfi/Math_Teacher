"use client";

// Pannello genitori: regole premio (crea, preset, attiva/pausa) e
// riscatti (pending da approvare/rifiutare + storico). Solo vista
// genitore: lo store rifiuta comunque queste azioni da ruolo bambino.
import { useState } from "react";
import type { L, Lang } from "@/lib/i18n";
import type { RewardKind } from "@/lib/family";
import { useFamily } from "@/lib/family-store";

const T = {
  title: { de: "Belohnungen & Regeln", it: "Premi e regole", en: "Rewards & rules" } as L,
  sub: {
    de: "Du legst die Regeln fest. Dein Kind fragt eine Belohnung an, du entscheidest — XP werden erst bei deiner Zustimmung abgezogen. Der Level bleibt immer.",
    it: "Le regole le decidi tu. Tuo figlio chiede un premio, tu decidi — gli XP vengono scalati solo con la tua approvazione. Il livello resta sempre.",
    en: "You set the rules. Your child asks for a reward, you decide — XP are only deducted when you approve. The level always stays.",
  } as L,
  presets: { de: "Beispiele (antippen, anpassen, speichern):", it: "Esempi (tocca, adatta, salva):", en: "Examples (tap, adjust, save):" } as L,
  presetSwitch: { de: "15 XP heute = 45 Min Switch", it: "15 XP oggi = 45 min Switch", en: "15 XP today = 45 min Switch" } as L,
  presetSwitchTitle: { de: "45 Min Switch", it: "45 min Switch", en: "45 min Switch" } as L,
  presetHour: { de: "100 XP diese Woche = 1 Std extra", it: "100 XP questa settimana = 1 ora extra", en: "100 XP this week = 1 extra hour" } as L,
  presetHourTitle: { de: "1 Std extra Spielzeit", it: "1 ora extra di gioco", en: "1 extra hour of play" } as L,
  presetToy: { de: "1.000 XP sparen = Spielzeug", it: "Risparmia 1.000 XP = giocattolo", en: "Save 1,000 XP = a toy" } as L,
  presetToyTitle: { de: "Spielzeug aussuchen", it: "Scegli un giocattolo", en: "Choose a toy" } as L,
  presetAllowance: { de: "300 XP = 5 € Taschengeld", it: "300 XP = 5 € di paghetta", en: "300 XP = €5 pocket money" } as L,
  presetAllowanceTitle: { de: "5 € Taschengeld", it: "5 € di paghetta", en: "€5 pocket money" } as L,
  forChild: { de: "Für welches Kind?", it: "Per quale bambino?", en: "For which child?" } as L,
  kind: { de: "Art der Regel", it: "Tipo di regola", en: "Rule type" } as L,
  kindDaily: { de: "Täglich: XP heute verdienen", it: "Giornaliera: XP guadagnati oggi", en: "Daily: XP earned today" } as L,
  kindWeekly: { de: "Wöchentlich: XP in 7 Tagen", it: "Settimanale: XP in 7 giorni", en: "Weekly: XP in 7 days" } as L,
  kindGoal: { de: "Sparziel: XP-Guthaben", it: "Obiettivo: saldo XP risparmiato", en: "Savings goal: XP balance" } as L,
  kindAllowance: { de: "Taschengeld: XP-Guthaben", it: "Paghetta: saldo XP", en: "Pocket money: XP balance" } as L,
  kindShortDaily: { de: "täglich", it: "giornaliera", en: "daily" } as L,
  kindShortWeekly: { de: "wöchentlich", it: "settimanale", en: "weekly" } as L,
  kindShortGoal: { de: "Sparziel", it: "obiettivo", en: "goal" } as L,
  kindShortAllowance: { de: "Taschengeld", it: "paghetta", en: "pocket money" } as L,
  ruleTitle: { de: "Belohnung", it: "Premio", en: "Reward" } as L,
  ruleTitlePh: { de: "z. B. 45 Min Switch", it: "es. 45 min Switch", en: "e.g. 45 min Switch" } as L,
  xpCost: { de: "XP", it: "XP", en: "XP" } as L,
  xpCostHint: {
    de: "Täglich/wöchentlich: so viele XP im Zeitraum verdienen; bei Zustimmung werden sie vom Guthaben abgezogen (Umwandlung, kein Doppelgebrauch).",
    it: "Giornaliera/settimanale: XP da guadagnare nel periodo; all'approvazione vengono scalati dal saldo (conversione, nessun doppio uso).",
    en: "Daily/weekly: XP to earn in the period; on approval they are deducted from the balance (a conversion, no double use).",
  } as L,
  addRule: { de: "Regel speichern", it: "Salva regola", en: "Save rule" } as L,
  ruleSaved: { de: "Regel gespeichert ✓", it: "Regola salvata ✓", en: "Rule saved ✓" } as L,
  ruleInvalid: {
    de: "Bitte Kind, Belohnung und XP (mind. 1) ausfüllen.",
    it: "Compila bambino, premio e XP (almeno 1).",
    en: "Please fill in child, reward and XP (at least 1).",
  } as L,
  noChildren: {
    de: "Füge zuerst oben ein Kind hinzu, dann kannst du Regeln anlegen.",
    it: "Aggiungi prima un bambino qui sopra, poi potrai creare regole.",
    en: "Add a child above first, then you can create rules.",
  } as L,
  rulesList: { de: "Aktive Regeln", it: "Regole attive", en: "Active rules" } as L,
  noRules: { de: "Noch keine Regeln.", it: "Ancora nessuna regola.", en: "No rules yet." } as L,
  pause: { de: "Pausieren", it: "Metti in pausa", en: "Pause" } as L,
  resume: { de: "Aktivieren", it: "Riattiva", en: "Activate" } as L,
  paused: { de: "pausiert", it: "in pausa", en: "paused" } as L,
  pendingTitle: { de: "Anfragen warten auf dich", it: "Richieste in attesa", en: "Requests waiting for you" } as L,
  noPending: { de: "Keine offenen Anfragen.", it: "Nessuna richiesta in attesa.", en: "No open requests." } as L,
  approve: { de: "✓ Ja, verdient!", it: "✓ Sì, meritato!", en: "✓ Yes, earned!" } as L,
  reject: { de: "Nicht jetzt", it: "Non ora", en: "Not now" } as L,
  historyTitle: { de: "Verlauf", it: "Storico", en: "History" } as L,
  statusPending: { de: "wartet", it: "in attesa", en: "waiting" } as L,
  statusApproved: { de: "✓ genehmigt", it: "✓ approvato", en: "✓ approved" } as L,
  statusRejected: { de: "abgelehnt", it: "rifiutato", en: "rejected" } as L,
  asksFor: { de: "fragt an:", it: "chiede:", en: "asks for:" } as L,
} satisfies Record<string, L>;

const KIND_LABEL: Record<RewardKind, L> = {
  daily: T.kindShortDaily, weekly: T.kindShortWeekly,
  goal: T.kindShortGoal, allowance: T.kindShortAllowance,
};

const inputStyle: React.CSSProperties = {
  font: "inherit", padding: "13px 16px", minHeight: 54, width: "100%",
  border: "2px solid var(--ink)", borderRadius: 14, background: "#fff",
  boxSizing: "border-box",
};

export default function RewardsPanel({ lang }: { lang: Lang }) {
  const { family, addRule, setRuleActive, decide } = useFamily();
  const [childId, setChildId] = useState("");
  const [kind, setKind] = useState<RewardKind>("daily");
  const [title, setTitle] = useState("");
  const [xpCost, setXpCost] = useState("15");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  if (!family) return null;
  const children = family.children;
  const effectiveChildId = children.some((c) => c.id === childId)
    ? childId : (children[0]?.id ?? "");
  const childName = (id: string) =>
    children.find((c) => c.id === id)?.nickname ?? "—";
  const pending = family.redemptions.filter((r) => r.status === "pending");
  const history = [...family.redemptions].reverse().slice(0, 20);
  const dateFmt = new Intl.DateTimeFormat(
    lang === "de" ? "de-DE" : lang === "it" ? "it-IT" : "en-GB",
    { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" },
  );

  const presets: { label: L; kind: RewardKind; title: L; xp: number }[] = [
    { label: T.presetSwitch, kind: "daily", title: T.presetSwitchTitle, xp: 15 },
    { label: T.presetHour, kind: "weekly", title: T.presetHourTitle, xp: 100 },
    { label: T.presetToy, kind: "goal", title: T.presetToyTitle, xp: 1000 },
    { label: T.presetAllowance, kind: "allowance", title: T.presetAllowanceTitle, xp: 300 },
  ];

  function save() {
    const ok = addRule({
      childId: effectiveChildId, kind, title,
      xpCost: Number.parseInt(xpCost, 10),
    });
    setMsg(ok
      ? { ok: true, text: T.ruleSaved[lang] }
      : { ok: false, text: T.ruleInvalid[lang] });
    if (ok) setTitle("");
  }

  return (
    <section className="section" aria-label={T.title[lang]}>
      <h2>{T.title[lang]}</h2>
      <p className="lead">{T.sub[lang]}</p>

      {pending.length > 0 && (
        <div className="card" style={{ borderColor: "var(--amber)", background: "#fffaf0", marginTop: 16 }}>
          <h3>{T.pendingTitle[lang]} ({pending.length})</h3>
          <div style={{ display: "grid", gap: 12, marginTop: 10 }}>
            {pending.map((r) => (
              <div key={r.id} style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
                <p style={{ flex: "1 1 200px", minWidth: 0, margin: 0 }}>
                  <b>{childName(r.childId)}</b> {T.asksFor[lang]}{" "}
                  <b>{r.title}</b> · {r.xpCost} XP
                  <br />
                  <span className="small">{dateFmt.format(new Date(r.ts))}</span>
                </p>
                <button type="button" className="btn primary small-btn"
                  onClick={() => decide(r.id, true)}>{T.approve[lang]}</button>
                <button type="button" className="btn ghost small-btn"
                  onClick={() => decide(r.id, false)}>{T.reject[lang]}</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <h3>{T.addRule[lang]}</h3>
        {children.length === 0 ? (
          <p>{T.noChildren[lang]}</p>
        ) : (
          <>
            <p className="small" style={{ marginBottom: 8 }}>{T.presets[lang]}</p>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 16 }}>
              {presets.map((preset) => (
                <button key={preset.label.de} type="button" className="btn ghost small-btn"
                  onClick={() => {
                    setKind(preset.kind);
                    setTitle(preset.title[lang]);
                    setXpCost(String(preset.xp));
                    setMsg(null);
                  }}>
                  {preset.label[lang]}
                </button>
              ))}
            </div>
            <div style={{ display: "grid", gap: 14 }}>
              <div className="login-field">
                <label htmlFor="rule-child">{T.forChild[lang]}</label>
                <select id="rule-child" style={inputStyle} value={effectiveChildId}
                  onChange={(e) => setChildId(e.target.value)}>
                  {children.map((c) => (
                    <option key={c.id} value={c.id}>{c.avatar} {c.nickname}</option>
                  ))}
                </select>
              </div>
              <div className="login-field">
                <label htmlFor="rule-kind">{T.kind[lang]}</label>
                <select id="rule-kind" style={inputStyle} value={kind}
                  onChange={(e) => setKind(e.target.value as RewardKind)}>
                  <option value="daily">{T.kindDaily[lang]}</option>
                  <option value="weekly">{T.kindWeekly[lang]}</option>
                  <option value="goal">{T.kindGoal[lang]}</option>
                  <option value="allowance">{T.kindAllowance[lang]}</option>
                </select>
              </div>
              <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                <div className="login-field" style={{ flex: "1 1 200px", minWidth: 0 }}>
                  <label htmlFor="rule-title">{T.ruleTitle[lang]}</label>
                  <input id="rule-title" style={inputStyle} type="text" value={title}
                    maxLength={120} placeholder={T.ruleTitlePh[lang]}
                    onChange={(e) => setTitle(e.target.value)} />
                </div>
                <div className="login-field" style={{ flex: "0 1 130px", minWidth: 110 }}>
                  <label htmlFor="rule-xp">{T.xpCost[lang]}</label>
                  <input id="rule-xp" style={inputStyle} type="number" inputMode="numeric"
                    min={1} max={1000000} value={xpCost}
                    onChange={(e) => setXpCost(e.target.value)} />
                </div>
              </div>
              <p className="small" style={{ margin: 0 }}>{T.xpCostHint[lang]}</p>
              {msg && (
                <p className={`feedback ${msg.ok ? "ok" : "no"}`} role="status" style={{ margin: 0 }}>
                  {msg.text}
                </p>
              )}
              <div>
                <button type="button" className="btn primary" onClick={save}>
                  {T.addRule[lang]}
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      <h3 style={{ marginTop: 26 }}>{T.rulesList[lang]}</h3>
      {family.rules.length === 0 ? (
        <p className="small">{T.noRules[lang]}</p>
      ) : (
        <div className="block-list">
          {family.rules.map((rule) => (
            <div key={rule.id} className="block-row" style={rule.active ? undefined : { opacity: 0.65 }}>
              <span aria-hidden="true" style={{ fontSize: "1.6rem", lineHeight: 1.2 }}>
                {children.find((c) => c.id === rule.childId)?.avatar ?? "🙂"}
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3>{rule.title}</h3>
                <p>
                  {childName(rule.childId)} · {KIND_LABEL[rule.kind][lang]} ·{" "}
                  <b>{rule.xpCost} XP</b>
                  {!rule.active && <> · {T.paused[lang]}</>}
                </p>
              </div>
              <button type="button" className="btn ghost small-btn"
                onClick={() => setRuleActive(rule.id, !rule.active)}>
                {rule.active ? T.pause[lang] : T.resume[lang]}
              </button>
            </div>
          ))}
        </div>
      )}

      <h3 style={{ marginTop: 26 }}>{T.historyTitle[lang]}</h3>
      {history.length === 0 ? (
        <p className="small">{T.noPending[lang]}</p>
      ) : (
        <div style={{ display: "grid", gap: 8 }}>
          {history.map((r) => (
            <div key={r.id} className="term" style={{ alignItems: "center" }}>
              <span style={{ flex: "1 1 200px", minWidth: 0 }}>
                <b>{childName(r.childId)}</b> · {r.title} · {r.xpCost} XP
                <br />
                <span className="small">{dateFmt.format(new Date(r.ts))}</span>
              </span>
              <span className={`badge${r.status === "approved" ? " done" : r.status === "rejected" ? " soon" : ""}`}>
                {r.status === "approved" ? T.statusApproved[lang]
                  : r.status === "rejected" ? T.statusRejected[lang]
                  : T.statusPending[lang]}
              </span>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
