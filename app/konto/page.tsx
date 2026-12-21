"use client";

// Pagina account: stato accesso/sync, vista genitore (sola lettura),
// export dati, cancellazione account. Da ospite: invito a creare account.
import { useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import ParentView from "@/components/ParentView";
import { BadgeCollection, LevelCard } from "@/components/Badges";
import { blocks } from "@/lib/content";

export default function Konto() {
  const { p, xp, accountStatus, user, syncState, signOut, clearAfterAccountDelete } = useProgress();
  const lang = p.lang;
  const [deleteStep, setDeleteStep] = useState<0 | 1>(0);
  const [deleteText, setDeleteText] = useState("");
  const [deleteState, setDeleteState] = useState<"idle" | "working" | "failed" | "auth-remains">("idle");

  async function exportData() {
    const res = await fetch("/api/account", { credentials: "same-origin" });
    if (!res.ok) return;
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "mathe-teacher-my-data.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  async function deleteAccount() {
    setDeleteState("working");
    try {
      const res = await fetch("/api/account", {
        method: "DELETE",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ confirmation: deleteText }),
      });
      if (!res.ok) throw new Error("delete failed");
    } catch {
      setDeleteState("failed");
      return;
    }
    // App data is gone; now try deleting the Neon Auth user itself.
    // Better Auth only allows this when enabled server-side, so a failure
    // here must be reported honestly instead of pretending full deletion.
    let authDeleted = false;
    try {
      const result = await authClient.deleteUser({});
      authDeleted = !result?.error;
    } catch { /* fall through */ }
    clearAfterAccountDelete();
    if (authDeleted) {
      window.location.assign("/");
      return;
    }
    try { await authClient.signOut(); } catch { /* still leave */ }
    setDeleteState("auth-remains");
  }

  if (accountStatus !== "signed-in") {
    return (
      <>
        <h1>{ui.accountTitle[lang]}</h1>
        {accountStatus === "unconfigured" ? (
          <p className="feedback no" role="status">{ui.accountNotConfigured[lang]}</p>
        ) : (
          <>
            <h2>{ui.accountGuestTitle[lang]}</h2>
            <p className="lead">{ui.accountGuestSub[lang]}</p>
            {accountStatus === "offline" && (
              <p className="feedback no" role="status">{ui.syncOffline[lang]}</p>
            )}
            <div className="cta-row">
              <Link className="btn primary" href="/signup">{ui.createAccountCta[lang]}</Link>
              <Link className="btn ghost" href="/login">{ui.navSignIn[lang]}</Link>
              <Link className="btn ghost" href="/kurs">{ui.navMap[lang]}</Link>
            </div>
            <LevelCard xp={xp} lang={lang} />
            <BadgeCollection progress={p} blocks={blocks} lang={lang} />
          </>
        )}
      </>
    );
  }

  const displayName = user?.name?.trim() || user?.email || "";
  return (
    <>
      <h1>{ui.accountTitle[lang]}</h1>
      <p className="lead">
        {ui.accountSignedInAs[lang]} <b>{displayName}</b>
        {user?.name && user?.email ? <> · {user.email}</> : null}
      </p>
      <p className="small" role="status">
        {syncState === "synced" ? `✓ ${ui.syncSaved[lang]}`
          : syncState === "syncing" ? ui.syncSaving[lang]
          : syncState === "offline" ? ui.syncOffline[lang]
          : ""}
      </p>
      <div className="cta-row">
        <Link className="btn primary" href="/kurs">{ui.navMap[lang]} →</Link>
        <button type="button" className="btn ghost" onClick={() => void signOut()}>
          {ui.signOut[lang]}
        </button>
      </div>

      <ParentView />

      <section className="section">
        <h2>{ui.accountTitle[lang]}</h2>
        <div className="cta-row">
          <button type="button" className="btn ghost" onClick={() => void exportData()}>
            {ui.exportData[lang]}
          </button>
          {deleteStep === 0 && deleteState !== "auth-remains" && (
            <button type="button" className="btn ghost danger" onClick={() => setDeleteStep(1)}>
              {ui.deleteAccount[lang]}
            </button>
          )}
        </div>
        {deleteState === "auth-remains" && (
          <p className="feedback no" role="alert">{ui.deleteAuthRemains[lang]}</p>
        )}
        {deleteStep === 1 && (
          <div className="card" style={{ marginTop: 16 }}>
            <p>{ui.deleteWarn[lang]}</p>
            <div className="login-field" style={{ maxWidth: 320 }}>
              <label htmlFor="delete-confirm">DELETE</label>
              <input id="delete-confirm" type="text" value={deleteText}
                onChange={(e) => setDeleteText(e.target.value)}
                autoComplete="off" placeholder="DELETE" />
            </div>
            {deleteState === "failed" && (
              <p className="feedback no" role="alert">{ui.deleteFailed[lang]}</p>
            )}
            <div className="cta-row">
              <button type="button" className="btn primary danger-btn"
                disabled={deleteText.trim().toUpperCase() !== "DELETE" || deleteState === "working"}
                onClick={() => void deleteAccount()}>
                {deleteState === "working" ? ui.deleteWorking[lang] : ui.deleteConfirmBtn[lang]}
              </button>
              <button type="button" className="btn ghost"
                onClick={() => { setDeleteStep(0); setDeleteText(""); setDeleteState("idle"); }}>
                {ui.cancel[lang]}
              </button>
            </div>
          </div>
        )}
      </section>
    </>
  );
}
