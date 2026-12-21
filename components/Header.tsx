"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANGS, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

export default function Header() {
  const { p, xp, setLang } = useProgress();
  const path = usePathname();
  const links = [
    { href: "/", label: ui.navHome[p.lang] },
    { href: "/kurs", label: ui.navMap[p.lang] },
    { href: "/labor", label: ui.navLab[p.lang] },
    { href: "/uebungen", label: ui.navExercises[p.lang] },
    { href: "/wiederholen", label: ui.navReview[p.lang] },
    { href: "/schulaufgabe", label: ui.navExam[p.lang] },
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
            className={path === l.href || (l.href !== "/" && path.startsWith(l.href)) ? "active" : ""}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="header-right">
        <span className="xp" title="XP">★ {xp} XP</span>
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
