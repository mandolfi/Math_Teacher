"use client";
import Link from "next/link";
import { ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

export default function Footer() {
  const { p } = useProgress();
  return (
    <footer className="footer">
      <p>{ui.footer[p.lang]}</p>
      <p>
        <Link href="/privacy">{ui.privacyLink[p.lang]}</Link>
        {" · "}
        <Link href="/terms">{ui.termsLink[p.lang]}</Link>
        {" · "}
        <Link href="/konto">{ui.navAccount[p.lang]}</Link>
      </p>
    </footer>
  );
}
