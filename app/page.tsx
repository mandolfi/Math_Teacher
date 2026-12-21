"use client";
import Link from "next/link";
import { blocks, firstBlock } from "@/lib/content";
import { fill, ui } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { NumberLineSvg } from "@/components/Visual";

export default function Home() {
  const { p, accountStatus } = useProgress();
  const lang = p.lang;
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
          <Link className="btn primary" href={`/lektion/${firstBlock.lessons[0].id}`}>
            ▶ {ui.startDemo[lang]}
          </Link>
          <Link className="btn ghost" href="/kurs">{ui.seeMap[lang]}</Link>
          {accountStatus !== "signed-in" && (
            <Link className="btn ghost" href="/signup">{ui.createAccountCta[lang]}</Link>
          )}
        </div>
        <p className="small">{ui.noLogin[lang]}</p>
      </section>

      <section>
        <h2>{ui.howTitle[lang]}</h2>
        <div className="grid3">
          {ui.how.map((h) => (
            <div className="card" key={h.t.de}>
              <h3>{h.t[lang]}</h3>
              <p>{h.d[lang]}</p>
            </div>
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
              <div>
                <h3>{b.nameDe}</h3>
                <p>{b.short[lang]}</p>
                <p className="small">{fill(ui.hours[lang], { n: b.hours })}</p>
              </div>
              <span className="badge">{ui.available[lang]}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
