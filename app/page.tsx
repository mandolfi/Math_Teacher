"use client";
import Link from "next/link";
import { blocks, firstBlock } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { landing } from "@/lib/landing-texts";
import { useProgress } from "@/lib/progress";
import { NumberLineSvg } from "@/components/Visual";

export default function Home() {
  const { p, accountStatus } = useProgress();
  const lang = p.lang;
  const demoHref = `/lektion/${firstBlock.lessons[0].id}`;
  return (
    <>
      <section className="hero">
        <p className="eyebrow">5. Klasse · Gymnasium Bayern · LehrplanPLUS</p>
        <h1>{ui.tagline[lang]}</h1>
        <p className="lead">{ui.heroSub[lang]}</p>
        <div className="hero-line" aria-hidden>
          <NumberLineSvg min={-5} max={5} step={1}
            markers={[{ v: -3, tone: "b" }, { v: 0, tone: "c" }, { v: 3, tone: "a" }]} />
        </div>
        <div className="cta-row">
          <Link className="btn primary" href={demoHref}>▶ {ui.startDemo[lang]}</Link>
          <Link className="btn ghost" href="/kurs">{ui.seeMap[lang]}</Link>
          {accountStatus !== "signed-in" && (
            <Link className="btn ghost" href="/signup">{ui.createAccountCta[lang]}</Link>
          )}
        </div>
        <p className="small">{ui.noLogin[lang]}</p>
        <ul className="stat-strip">
          {landing.stats.map((s) => (
            <li key={s.n + s.label.de}><b>{s.n}</b><span>{s.label[lang]}</span></li>
          ))}
        </ul>
      </section>

      <section>
        <h2>{landing.benefitsTitle[lang]}</h2>
        <div className="grid3">
          {landing.benefits.map((b) => (
            <div className="card benefit-card" key={b.title.de}>
              <p className="benefit-icon" aria-hidden>{b.icon}</p>
              <h3>{b.title[lang]}</h3>
              <p>{b.text[lang]}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2>{ui.howTitle[lang]}</h2>
        <div className="grid3">
          {ui.how.map((h) => (
            <div className="card" key={h.t.de}><h3>{h.t[lang]}</h3><p>{h.d[lang]}</p></div>
          ))}
        </div>
      </section>

      <section>
        <h2>{ui.blocksTitle[lang]}</h2>
        <p className="lead">{ui.blocksSub[lang]}</p>
        <div className="block-list">
          {blocks.map((b) => (
            <div key={b.code} className="block-row">
              <span className="block-code">{b.code}</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h3>{b.nameDe}</h3>
                <p>{b.short[lang]}</p>
                <p className="small">{fill(ui.hours[lang], { n: b.hours })}</p>
              </div>
              <span className="badge">{ui.available[lang]}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="parents-band">
        <p className="eyebrow">{landing.parentsEyebrow[lang]}</p>
        <h2 style={{ marginTop: 0 }}>{landing.parentsTitle[lang]}</h2>
        <p className="lead">{landing.parentsLead[lang]}</p>
        <div className="grid3 parents-grid">
          {landing.parentsPoints.map((point) => (
            <div className="card" key={point.title.de}>
              <h3>{point.title[lang]}</h3><p>{point.text[lang]}</p>
            </div>
          ))}
        </div>
        <div className="cta-row">
          <Link className="btn primary" href={demoHref}>▶ {ui.startDemo[lang]}</Link>
          {accountStatus !== "signed-in" ? (
            <Link className="btn ghost" href="/signup">{ui.createAccountCta[lang]}</Link>
          ) : (
            <Link className="btn ghost" href="/konto">{ui.navAccount[lang]}</Link>
          )}
        </div>
      </section>

      <section>
        <h2>{landing.faqTitle[lang]}</h2>
        <div className="faq-list">
          {landing.faq.map((item) => (
            <details className="faq-item" key={item.q.de}>
              <summary>{item.q[lang]}</summary>
              <p>{item.a[lang]}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="final-cta">
        <h2 style={{ marginTop: 0 }}>{landing.finalTitle[lang]}</h2>
        <p className="lead" style={{ marginInline: "auto" }}>{landing.finalText[lang]}</p>
        <div className="cta-row" style={{ justifyContent: "center" }}>
          <Link className="btn primary" href={demoHref}>▶ {ui.startDemo[lang]}</Link>
          <Link className="btn ghost" href="/kurs">{ui.seeMap[lang]}</Link>
        </div>
      </section>
    </>
  );
}
