"use client";

// UI gamification leggera: scheda livello con barra, collezione badge,
// chip badge per blocco (mappa). Testi da lib/gamification.ts (locali,
// lib/i18n.ts è di un altro filone). Nessuna classifica, nessuna streak.
import type { Lang } from "@/lib/i18n";
import {
  deriveBadges, earnedBadgeCount, gamificationTexts as gt, levelForXp,
  type BadgeState, type BlockLike, type ProgressLike,
} from "@/lib/gamification";

export function LevelCard({ xp, lang }: { xp: number; lang: Lang }) {
  const info = levelForXp(xp);
  const { current, next } = info;
  const label = `${gt.level[lang]} ${current.level} · ${current.name[lang]} · ${info.xp} XP`;
  return (
    <div className="card level-card">
      <div className="level-head">
        <span className="level-icon" aria-hidden>{current.icon}</span>
        <div>
          <p className="eyebrow" style={{ margin: 0 }}>{gt.yourLevel[lang]}</p>
          <h3 style={{ margin: 0 }}>
            {gt.level[lang]} {current.level} · {current.name[lang]}
          </h3>
        </div>
        <span className="xp level-xp">★ {info.xp} XP</span>
      </div>
      <div
        className="level-bar"
        role="progressbar"
        aria-valuenow={info.progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
      >
        <div className="level-bar-fill" style={{ width: `${info.progressPct}%` }} />
      </div>
      <p className="small" style={{ margin: "8px 0 0" }}>
        {next
          ? gt.xpToNext(info.xpToNext, `${gt.level[lang]} ${next.level} · ${next.name[lang]}`)[lang]
          : gt.maxLevel[lang]}
      </p>
    </div>
  );
}

function BadgeTile({ badge, lang }: { badge: BadgeState; lang: Lang }) {
  const state = badge.earned ? gt.earned[lang] : gt.notYet[lang];
  return (
    <li className={`badge-tile${badge.earned ? " earned" : ""}`}>
      <span className="badge-tile-icon" aria-hidden>{badge.earned ? badge.icon : "🔒"}</span>
      <div>
        <p className="badge-tile-name">
          {badge.name[lang]}
          {badge.blockCode ? <span className="badge-tile-code"> {badge.blockCode}</span> : null}
        </p>
        <p className="small" style={{ margin: 0 }}>{badge.how[lang]}</p>
        <p className="small badge-tile-state" style={{ margin: "2px 0 0" }}>
          {badge.earned ? `✓ ${state}` : `${state} · ${badge.done}/${badge.total}`}
        </p>
      </div>
    </li>
  );
}

export function BadgeCollection({
  progress, blocks, lang,
}: {
  progress: ProgressLike;
  blocks: readonly BlockLike[];
  lang: Lang;
}) {
  const badges = deriveBadges(progress, blocks);
  const earned = earnedBadgeCount(badges);
  return (
    <section className="section" aria-label={gt.badges[lang]}>
      <h2>{gt.badges[lang]} <span className="badge-count">{earned}/{badges.length}</span></h2>
      <p className="lead">{gt.badgesSub[lang]}</p>
      <ul className="badge-grid">
        {badges.map((b) => <BadgeTile key={b.id} badge={b} lang={lang} />)}
      </ul>
    </section>
  );
}

/** Chip compatta per la mappa: badge del blocco, ottenuto o in arrivo. */
export function BlockBadgeChip({
  progress, block, lang,
}: {
  progress: ProgressLike;
  block: BlockLike;
  lang: Lang;
}) {
  const badge = deriveBadges(progress, [block])[0];
  return (
    <span
      className={`block-badge-chip${badge.earned ? " earned" : ""}`}
      title={`${gt.badgeForBlock(block.code)[lang]}: ${badge.name[lang]} — ${badge.how[lang]}`}
    >
      <span aria-hidden>{badge.earned ? badge.icon : "🔒"}</span>{" "}
      {badge.name[lang]}
      {!badge.earned && <span className="block-badge-progress"> {badge.done}/{badge.total}</span>}
    </span>
  );
}
