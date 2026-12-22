"use client";
import Link from "next/link";
import { blocksForGrade, parseGradeParam } from "@/lib/classes";
import ClassSelector from "@/components/ClassSelector";
import { fill, ui } from "@/lib/i18n";
import { landing } from "@/lib/landing-texts";
import { useProgress } from "@/lib/progress";
import { NumberLineSvg } from "@/components/Visual";

export default function HomeInner({ initialGrade }: { initialGrade?: number }) {
  const { p, accountStatus, setGrade } = useProgress();
  const lang = p.lang;
  const grade = parseGradeParam(initialGrade ? String(initialGrade) : null, p.currentGrade);
  const blocks = blocksForGrade(grade);
  const demoHref = `/lektion/${blocks[0].lessons[0].id}`;
  return (
    <>
      <section className="hero">
        <p className="eyebrow">Klasse 5 + 6 · Gymnasium Bayern · LehrplanPLUS</p>
        <h1>{ui.tagline[lang]}</h1>
        <p className="lead">{ui.heroSub[lang]}</p>
        <div className="hero-line" aria-hidden>
          <NumberLineSvg min={-5} max={5} step={1}
            markers={[{ v: -3, tone: "b" }, { v: 0, tone: "c" }, { v: 3, tone: "a" }]} />
        </div>
        <ClassSelector grade={grade} lang={lang} basePath="/" onSelect={setGrade} />
        <div className="cta-row">
          <Link className="btn primary" href={demoHref}>▶ {ui.startDemo[lang]}</Link>
          <Link className="btn ghost" href={`/kurs?klasse=${grade}`}>{ui.seeMap[lang]}</Link>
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
        <h2>{{ de: "Alle Fächer & Familie", it: "Tutte le materie e la famiglia", en: "All subjects & family" }[lang]}</h2>
        <div className="grid3">
          <div className="card">
            <p className="benefit-icon" aria-hidden>📚</p>
            <h3>{{ de: "5 Fächer, Klasse 5 + 6", it: "5 materie, Klasse 5 + 6", en: "5 subjects, grades 5 + 6" }[lang]}</h3>
            <p>{{ de: "Mathematik, Deutsch, Englisch, Geographie, Natur und Technik — Lektionen, Übungen und Challenges nach LehrplanPLUS.", it: "Matematica, tedesco, inglese, geografia, scienze — lezioni, esercizi e challenge secondo LehrplanPLUS.", en: "Maths, German, English, geography, science — lessons, exercises and challenges following the LehrplanPLUS." }[lang]}</p>
            <Link className="btn" href="/fach">{{ de: "Fächer öffnen", it: "Apri le materie", en: "Open subjects" }[lang]}</Link>
          </div>
          <div className="card">
            <p className="benefit-icon" aria-hidden>👨‍👩‍👧‍👦</p>
            <h3>{{ de: "XP werden zu Belohnungen", it: "Gli XP diventano premi", en: "XP becomes rewards" }[lang]}</h3>
            <p>{{ de: "Eltern setzen Ziele — 15 XP = 45 Minuten Switch, 100 XP = Extra-Zeit, 1000 XP = Wunschspielzeug. Kinder sehen ihren Fortschritt und fragen die Belohnung an.", it: "I genitori fissano gli obiettivi: 15 XP = 45 minuti di Switch, 100 XP = tempo extra, 1000 XP = giocattolo desiderato. I bambini vedono i progressi e chiedono il premio.", en: "Parents set goals — 15 XP = 45 minutes of Switch, 100 XP = extra time, 1000 XP = a wished-for toy. Children see their progress and request the reward." }[lang]}</p>
            <Link className="btn" href="/familie">{{ de: "Familie einrichten", it: "Configura la famiglia", en: "Set up family" }[lang]}</Link>
          </div>
          <div className="card">
            <p className="benefit-icon" aria-hidden>🌈</p>
            <h3>Grundschule Klasse 1</h3>
            <p>{{ de: "Buchstaben mit dem Finger nachfahren, zählen, Farben und Formen — fast ohne Text, mit Ton und großen Knöpfen.", it: "Lettere da tracciare col dito, contare, colori e forme — quasi senza testo, con audio e pulsanti enormi.", en: "Trace letters with a finger, count, colours and shapes — almost no text, with sound and huge buttons." }[lang]}</p>
            <Link className="btn" href="/grundschule">{{ de: "Los geht's", it: "Si comincia", en: "Let's go" }[lang]}</Link>
          </div>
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
          <Link className="btn ghost" href={`/kurs?klasse=${grade}`}>{ui.seeMap[lang]}</Link>
        </div>
      </section>
    </>
  );
}
