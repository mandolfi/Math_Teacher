"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { gamificationTexts, levelForXp } from "@/lib/gamification";

export default function Header() {
  const { p, xp, setLang, accountStatus, user, syncState, signOut } = useProgress();
  const nickname = (user?.name?.trim().split(/\s+/)[0] || user?.email?.split("@")[0] || "")
    .slice(0, 18);
  const path = usePathname();
  const level = levelForXp(xp).current;
  const k = `?klasse=${p.currentGrade ?? 5}`;
  const links = [
    { href: "/", label: ui.navHome[p.lang] },
    { href: `/kurs${k}`, label: ui.navMap[p.lang] },
    { href: `/labor${k}`, label: ui.navLab[p.lang] },
    { href: `/uebungen${k}`, label: ui.navExercises[p.lang] },
    { href: `/wiederholen${k}`, label: ui.navReview[p.lang] },
    { href: `/schulaufgabe${k}`, label: ui.navExam[p.lang] },
    { href: "/fach", label: { de: "Fächer", it: "Materie", en: "Subjects" }[p.lang] },
    { href: "/familie", label: { de: "Familie", it: "Famiglia", en: "Family" }[p.lang] },
  ];
  return (
    <header className="header">
      <Link href="/" className="logo" aria-label="Mathe Teacher">
        <span className="logo-mark" aria-hidden>−3·0·+3</span>
        <span>Mathe&nbsp;Teacher</span>
      </Link>
      <nav className="nav" aria-label="Hauptnavigation">
        {links.map((l) => (
          <Link key={l.href} href={l.href}
            className={path === l.href.split("?")[0] || (l.href !== "/" && path.startsWith(l.href.split("?")[0])) ? "active" : ""}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="header-right">
        <span className="xp" title={`${gamificationTexts.level[p.lang]} ${level.level} · ${level.name[p.lang]}`}>
          ★ {xp} XP <span className="xp-level" aria-label={`${gamificationTexts.level[p.lang]} ${level.level}`}>· {level.icon} {level.level}</span>
        </span>
        {accountStatus === "signed-in" ? (
          <>
            <Link href="/konto" className={`account-chip${path === "/konto" ? " active" : ""}`}
              title={syncState === "synced" ? ui.syncSaved[p.lang]
                : syncState === "syncing" ? ui.syncSaving[p.lang]
                : syncState === "offline" ? ui.syncOffline[p.lang] : ui.navAccount[p.lang]}>
              {syncState === "synced" ? "✓ " : syncState === "offline" ? "⚠ " : ""}
              {nickname || ui.navAccount[p.lang]}
            </Link>
            <button type="button" className="link-btn" onClick={() => void signOut()}>
              {ui.signOut[p.lang]}
            </button>
          </>
        ) : (
          <Link href="/login" className={`account-chip${path === "/login" || path === "/signup" ? " active" : ""}`}>
            {ui.navSignIn[p.lang]}
          </Link>
        )}
        <div className="lang-switch" role="group" aria-label="Sprache / Lingua / Language">
          {LANGS.map((l) => (
            <button key={l.code} onClick={() => setLang(l.code)}
              className={p.lang === l.code ? "active" : ""} aria-pressed={p.lang === l.code}>
              {l.label}
            </button>
          ))}
        </div>
      </div>
    </header>
  );
}
