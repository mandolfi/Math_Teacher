"use client";

// Pagina famiglia: crea/unisciti, selettore profilo (genitore/bambini
// con PIN), vista genitore o bambino, privacy/export/cancellazione.
//
// FamilyProvider è montato qui, non nel layout: così /familie funziona
// da sola. Se il provider verrà montato nel layout (header con
// selettore profilo globale), rimuovere questo wrapper per non avere
// due istanze (stessa chiave localStorage, ma stato React separato).
import { useRef, useState } from "react";
import type { L, Lang } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { FamilyProvider, useFamily } from "@/lib/family-store";
import FamilyDashboard from "@/components/family/FamilyDashboard";
import ChildDashboard from "@/components/family/ChildDashboard";

const T = {
  title: { de: "Familie", it: "Famiglia", en: "Family" } as L,
  sub: {
    de: "XP verdienen, Belohnungen vereinbaren, Fortschritte sehen — als Familie. Eltern setzen die Regeln, Kinder fragen Belohnungen an.",
    it: "Guadagnare XP, concordare premi, vedere i progressi — come famiglia. I genitori fissano le regole, i bambini chiedono i premi.",
    en: "Earn XP, agree on rewards, see progress — as a family. Parents set the rules, children ask for rewards.",
  } as L,
  loading: { de: "Lädt …", it: "Caricamento …", en: "Loading …" } as L,
  createTitle: { de: "Familie gründen", it: "Crea la famiglia", en: "Create your family" } as L,
  familyName: { de: "Familienname", it: "Nome della famiglia", en: "Family name" } as L,
  familyNamePh: { de: "z. B. Familie Müller", it: "es. Famiglia Rossi", en: "e.g. The Smith family" } as L,
  create: { de: "Familie gründen", it: "Crea famiglia", en: "Create family" } as L,
  joinTitle: { de: "Mit Einladungscode beitreten", it: "Unisciti con codice invito", en: "Join with an invite code" } as L,
  joinHint: {
    de: "Der zweite Elternteil gibt hier den Code ein, den die Familie beim Gründen bekommen hat.",
    it: "Il secondo genitore inserisce qui il codice ricevuto alla creazione della famiglia.",
    en: "The second parent enters the code the family received when it was created.",
  } as L,
  inviteCodeLabel: { de: "Einladungscode", it: "Codice invito", en: "Invite code" } as L,
  join: { de: "Beitreten", it: "Unisciti", en: "Join" } as L,
  joinInvalid: {
    de: "Dieser Code sieht nicht richtig aus (6 Zeichen, z. B. K7PX2A).",
    it: "Questo codice non sembra corretto (6 caratteri, es. K7PX2A).",
    en: "That code doesn't look right (6 characters, e.g. K7PX2A).",
  } as L,
  localNote: {
    de: "Ehrlich gesagt: Im Moment lebt die Familie nur auf diesem Gerät. Der Code verbindet noch keine Geräte — die Synchronisation zwischen beiden Eltern kommt mit dem Familienkonto. Bis dahin: Export/Import unten überträgt alles per Datei.",
    it: "In tutta onestà: per ora la famiglia vive solo su questo dispositivo. Il codice non collega ancora i dispositivi — la sincronizzazione tra i due genitori arriva con l'account famiglia. Nel frattempo: export/import qui sotto trasferisce tutto via file.",
    en: "Honestly: right now the family lives only on this device. The code doesn't connect devices yet — sync between both parents comes with the family account. Until then, export/import below transfers everything by file.",
  } as L,
  yourCode: {
    de: "Euer Einladungscode — teile ihn mit dem zweiten Elternteil:",
    it: "Il vostro codice invito — condividilo con il secondo genitore:",
    en: "Your invite code — share it with the second parent:",
  } as L,
  copy: { de: "Code kopieren", it: "Copia codice", en: "Copy code" } as L,
  copied: { de: "Kopiert ✓", it: "Copiato ✓", en: "Copied ✓" } as L,
  who: { de: "Wer bist du?", it: "Chi sei?", en: "Who are you?" } as L,
  parent: { de: "👨‍👩‍👧 Eltern", it: "👨‍👩‍👧 Genitori", en: "👨‍👩‍👧 Parents" } as L,
  pinFor: { de: "PIN für", it: "PIN per", en: "PIN for" } as L,
  pinWrong: { de: "PIN falsch — versuch es noch einmal.", it: "PIN sbagliato — riprova.", en: "Wrong PIN — try again." } as L,
  enter: { de: "Rein", it: "Entra", en: "Enter" } as L,
  cancel: { de: "Abbrechen", it: "Annulla", en: "Cancel" } as L,
  privacyTitle: { de: "Datenschutz & deine Daten", it: "Privacy e i tuoi dati", en: "Privacy & your data" } as L,
  privacy: {
    de: "Nur das Nötigste: Spitzname, Avatar, Klasse, Regeln und Anfragen — auf diesem Gerät. Keine Chats, keine Ranglisten, kein Vergleich mit anderen Kindern. Kein echter Name nötig.",
    it: "Solo il minimo: soprannome, avatar, classe, regole e richieste — su questo dispositivo. Niente chat, niente classifiche, nessun confronto con altri bambini. Nessun nome vero necessario.",
    en: "Only the minimum: nickname, avatar, year, rules and requests — on this device. No chats, no leaderboards, no comparison with other children. No real name needed.",
  } as L,
  exportBtn: { de: "Familie als JSON exportieren", it: "Esporta famiglia (JSON)", en: "Export family as JSON" } as L,
  importBtn: { de: "Familie aus JSON importieren", it: "Importa famiglia da JSON", en: "Import family from JSON" } as L,
  importOk: { de: "Import fertig ✓", it: "Import completato ✓", en: "Import done ✓" } as L,
  importFailed: {
    de: "Diese Datei ist kein gültiger Familien-Export.",
    it: "Questo file non è un export famiglia valido.",
    en: "That file is not a valid family export.",
  } as L,
  deleteBtn: { de: "Familie löschen", it: "Elimina famiglia", en: "Delete family" } as L,
  deleteWarn: {
    de: "Löscht Kinder, Regeln und Anfragen auf diesem Gerät. Lernfortschritte und XP bleiben. Zum Bestätigen tippe:",
    it: "Elimina bambini, regole e richieste su questo dispositivo. Progressi e XP restano. Per confermare scrivi:",
    en: "Deletes children, rules and requests on this device. Learning progress and XP stay. To confirm, type:",
  } as L,
  deleteConfirm: { de: "Endgültig löschen", it: "Elimina definitivamente", en: "Delete for good" } as L,
} satisfies Record<string, L>;

const inputStyle: React.CSSProperties = {
  font: "inherit", padding: "13px 16px", minHeight: 54, width: "100%",
  border: "2px solid var(--ink)", borderRadius: 14, background: "#fff",
  boxSizing: "border-box",
};

function FamilieInner() {
  const { p } = useProgress();
  const lang: Lang = p.lang;
  const {
    family, loaded, role, activeChildId, createFamily, joinFamily,
    setActiveChild, exportFamilyJson, importFamilyJson, deleteFamily,
  } = useFamily();
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [joinError, setJoinError] = useState(false);
  const [pinFor, setPinFor] = useState<string | null>(null);
  const [pin, setPin] = useState("");
  const [pinError, setPinError] = useState(false);
  const [copied, setCopied] = useState(false);
  const [importMsg, setImportMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [deleteStep, setDeleteStep] = useState(false);
  const [deleteText, setDeleteText] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  if (!loaded) {
    return (
      <>
        <h1>{T.title[lang]}</h1>
        <p className="lead" role="status">{T.loading[lang]}</p>
      </>
    );
  }

  if (!family) {
    return (
      <>
        <h1>{T.title[lang]}</h1>
        <p className="lead">{T.sub[lang]}</p>
        <div className="grid3">
          <div className="card">
            <h3>{T.createTitle[lang]}</h3>
            <div className="login-field" style={{ marginTop: 12 }}>
              <label htmlFor="family-name">{T.familyName[lang]}</label>
              <input id="family-name" style={inputStyle} type="text" value={name}
                maxLength={80} placeholder={T.familyNamePh[lang]} autoComplete="off"
                onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="cta-row">
              <button type="button" className="btn primary"
                onClick={() => createFamily(name)}>
                {T.create[lang]}
              </button>
            </div>
          </div>
          <div className="card">
            <h3>{T.joinTitle[lang]}</h3>
            <p className="small" style={{ marginTop: 8 }}>{T.joinHint[lang]}</p>
            <div className="login-field" style={{ marginTop: 12 }}>
              <label htmlFor="family-code">{T.inviteCodeLabel[lang]}</label>
              <input id="family-code" style={{
                ...inputStyle, textTransform: "uppercase", letterSpacing: "0.2em",
                fontWeight: 800, fontSize: "1.2rem",
              }} type="text" value={code} maxLength={6} placeholder="K7PX2A"
                autoComplete="off" autoCapitalize="characters"
                onChange={(e) => { setCode(e.target.value.toUpperCase()); setJoinError(false); }} />
            </div>
            {joinError && (
              <p className="feedback no" role="alert">{T.joinInvalid[lang]}</p>
            )}
            <div className="cta-row">
              <button type="button" className="btn ghost"
                onClick={() => { if (!joinFamily(code)) setJoinError(true); }}>
                {T.join[lang]}
              </button>
            </div>
          </div>
        </div>
        <p className="callout" style={{ marginTop: 20 }}>{T.localNote[lang]}</p>
      </>
    );
  }

  const pinChild = family.children.find((c) => c.id === pinFor);
  const deleteWord = family.familyName.trim() || "DELETE";

  function pickChild(id: string) {
    if (setActiveChild(id)) {
      setPinFor(null); setPin(""); setPinError(false);
    } else {
      setPinFor(id); setPin(""); setPinError(false);
    }
  }

  function submitPin() {
    if (!pinFor) return;
    if (setActiveChild(pinFor, pin)) {
      setPinFor(null); setPin(""); setPinError(false);
    } else {
      setPinError(true);
    }
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(family?.inviteCode ?? "");
      setCopied(true);
    } catch { /* clipboard non disponibile: il codice è leggibile a schermo */ }
  }

  function downloadExport() {
    const json = exportFamilyJson();
    if (!json) return;
    const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = "mathe-teacher-family.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function onImportFile(file: File | undefined) {
    if (!file) return;
    const ok = importFamilyJson(await file.text());
    setImportMsg(ok
      ? { ok: true, text: T.importOk[lang] }
      : { ok: false, text: T.importFailed[lang] });
  }

  const profileBtn = (active: boolean): React.CSSProperties => ({
    minHeight: 52, padding: "10px 18px", borderRadius: 999, fontWeight: 800,
    border: active ? "3px solid var(--teal)" : "2px solid var(--line)",
    background: active ? "#e7f3ee" : "#fff", color: "var(--ink)", cursor: "pointer",
    maxWidth: "100%", overflowWrap: "anywhere",
  });

  return (
    <>
      <h1>{family.familyName || T.title[lang]}</h1>
      <p className="lead">{T.sub[lang]}</p>

      <section aria-label={T.who[lang]} style={{ marginTop: 18 }}>
        <p className="small" style={{ margin: "0 0 8px", fontWeight: 800 }}>{T.who[lang]}</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button type="button" style={profileBtn(role === "parent")}
            aria-pressed={role === "parent"}
            onClick={() => { setActiveChild(null); setPinFor(null); }}>
            {T.parent[lang]}
          </button>
          {family.children.map((child) => (
            <button key={child.id} type="button"
              style={profileBtn(role === "child" && activeChildId === child.id)}
              aria-pressed={role === "child" && activeChildId === child.id}
              onClick={() => pickChild(child.id)}>
              {child.avatar} {child.nickname}
            </button>
          ))}
        </div>
        {pinChild && (
          <div className="card" style={{ marginTop: 14, maxWidth: 420 }}>
            <div className="login-field">
              <label htmlFor="profile-pin">
                {T.pinFor[lang]} {pinChild.avatar} {pinChild.nickname}
              </label>
              <input id="profile-pin" style={{ ...inputStyle, letterSpacing: "0.4em" }}
                type="password" inputMode="numeric" autoComplete="off" maxLength={4}
                value={pin} placeholder="••••"
                onChange={(e) => { setPin(e.target.value.replace(/\D/g, "")); setPinError(false); }}
                onKeyDown={(e) => { if (e.key === "Enter") submitPin(); }} />
            </div>
            {pinError && <p className="feedback no" role="alert">{T.pinWrong[lang]}</p>}
            <div className="cta-row">
              <button type="button" className="btn primary small-btn" onClick={submitPin}>
                {T.enter[lang]}
              </button>
              <button type="button" className="btn ghost small-btn"
                onClick={() => { setPinFor(null); setPin(""); setPinError(false); }}>
                {T.cancel[lang]}
              </button>
            </div>
          </div>
        )}
      </section>

      {role === "parent" && family.inviteCode && (
        <div className="card" style={{
          marginTop: 20, textAlign: "center", borderColor: "var(--amber)",
          background: "#fffaf0",
        }}>
          <p style={{ margin: 0 }}>{T.yourCode[lang]}</p>
          <p style={{
            fontSize: "clamp(2.2rem, 9vw, 3.4rem)", fontWeight: 800,
            letterSpacing: "0.18em", margin: "8px 0", overflowWrap: "anywhere",
          }}>
            {family.inviteCode}
          </p>
          <button type="button" className="btn ghost small-btn" onClick={() => void copyCode()}>
            {copied ? T.copied[lang] : T.copy[lang]}
          </button>
          <p className="small" style={{ marginTop: 12 }}>{T.localNote[lang]}</p>
        </div>
      )}

      {role === "child"
        ? <ChildDashboard lang={lang} />
        : <FamilyDashboard lang={lang} />}

      {role === "parent" && (
        <section className="section" aria-label={T.privacyTitle[lang]}>
          <h2>{T.privacyTitle[lang]}</h2>
          <p className="lead">{T.privacy[lang]}</p>
          <div className="cta-row">
            <button type="button" className="btn ghost" onClick={downloadExport}>
              {T.exportBtn[lang]}
            </button>
            <button type="button" className="btn ghost"
              onClick={() => fileRef.current?.click()}>
              {T.importBtn[lang]}
            </button>
            <input ref={fileRef} type="file" accept="application/json,.json"
              style={{ display: "none" }} aria-hidden="true" tabIndex={-1}
              onChange={(e) => {
                void onImportFile(e.target.files?.[0]);
                e.target.value = "";
              }} />
            {!deleteStep && (
              <button type="button" className="btn ghost danger"
                onClick={() => setDeleteStep(true)}>
                {T.deleteBtn[lang]}
              </button>
            )}
          </div>
          {importMsg && (
            <p className={`feedback ${importMsg.ok ? "ok" : "no"}`} role="status">
              {importMsg.text}
            </p>
          )}
          {deleteStep && (
            <div className="card" style={{ marginTop: 16 }}>
              <p>{T.deleteWarn[lang]} <b>{deleteWord}</b></p>
              <div className="login-field" style={{ maxWidth: 360, marginTop: 12 }}>
                <label htmlFor="family-delete-confirm">{deleteWord}</label>
                <input id="family-delete-confirm" style={inputStyle} type="text"
                  value={deleteText} autoComplete="off" placeholder={deleteWord}
                  onChange={(e) => setDeleteText(e.target.value)} />
              </div>
              <div className="cta-row">
                <button type="button" className="btn primary danger-btn"
                  disabled={deleteText.trim() !== deleteWord}
                  onClick={() => { deleteFamily(); setDeleteStep(false); setDeleteText(""); }}>
                  {T.deleteConfirm[lang]}
                </button>
                <button type="button" className="btn ghost"
                  onClick={() => { setDeleteStep(false); setDeleteText(""); }}>
                  {T.cancel[lang]}
                </button>
              </div>
            </div>
          )}
        </section>
      )}
    </>
  );
}

export default function FamiliePage() {
  return (
    <FamilyProvider>
      <FamilieInner />
    </FamilyProvider>
  );
}
