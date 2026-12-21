"use client";
import { ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

export default function Footer() {
  const { p } = useProgress();
  return <footer className="footer">{ui.footer[p.lang]}</footer>;
}
