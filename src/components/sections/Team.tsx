import {
  Briefcase01Icon,
  DrawingModeIcon,
  Flag01Icon,
  IdeaIcon,
  Layers01Icon,
  SecurityCheckIcon,
  SourceCodeIcon,
  UserGroupIcon,
} from '@hugeicons/core-free-icons';
import type { IconSvgElement } from '@hugeicons/react';
import { useId, useRef, useState } from 'react';
import { useReveal } from '../../anim/useReveal';
import { useAmbientPause } from '../../anim/useAmbientPause';
import { initialsOf, TEAM } from '../../config';
import type { Dict } from '../../i18n';
import { Halos } from '../brand/Halos';
import { GlassCard } from '../ui/GlassCard';
import { Icon } from '../ui/Icon';
import { Kicker } from '../ui/Kicker';
import './team.css';

interface TeamProps {
  t: Dict;
}

/** One icon per value, in the same order as `t.team.values`: innovation, professionalism, minimalism, trust. */
const VALUE_ICONS: IconSvgElement[] = [IdeaIcon, Briefcase01Icon, Layers01Icon, SecurityCheckIcon];

/** One icon per role, in the same order as `t.team.roles` (and `TEAM`): direction, product & design, engineering, community & growth. */
const ROLE_ICONS: IconSvgElement[] = [Flag01Icon, DrawingModeIcon, SourceCodeIcon, UserGroupIcon];

/** "Menos tareas. Más control." -> ["Menos tareas.", "Más control."]; one sentence stays whole. */
function splitSentences(text: string): [string, string] {
  const m = /^(.+?[.!?])\s+(.+)$/.exec(text.trim());
  return m ? [m[1], m[2]] : [text, ''];
}

interface PersonProps {
  role: string;
  icon: IconSvgElement;
  name?: string;
  photo?: string;
}

/**
 * Team card. Works with just a role (icon in a gradient ring), then with a name
 * (initials on the brand gradient + name) and with a photo (replaces icon / initials).
 * The reveal runs on the <li>; the raised look and hover lift live on the inner card.
 */
function Person({ role, icon, name, photo: src }: PersonProps) {
  // A photo URL that fails to load falls back to the initials (or the role icon); a new URL is tried again.
  const [broken, setBroken] = useState<string | null>(null);
  const photo = src && src !== broken ? src : undefined;
  return (
    <li className="person-slot" data-reveal data-testid="team-card">
      <GlassCard className="person">
        <div className={`person__avatar${photo ? ' person__avatar--photo' : ''}`}>
          {photo ? (
            <img
              src={photo}
              alt={name ?? role}
              width={160}
              height={160}
              loading="lazy"
              decoding="async"
              onError={() => setBroken(photo)}
            />
          ) : name ? (
            <span className="person__face person__face--initials" data-testid="team-initials" aria-hidden="true">
              {initialsOf(name)}
            </span>
          ) : (
            <span className="person__face person__face--icon">
              <Icon icon={icon} size={30} />
            </span>
          )}
        </div>
        {name ? (
          <>
            <p className="person__name">{name}</p>
            <p className="person__role">{role}</p>
          </>
        ) : (
          <p className="person__name person__name--role">{role}</p>
        )}
      </GlassCard>
    </li>
  );
}

export function Team({ t }: TeamProps) {
  const root = useRef<HTMLElement>(null);
  const tm = t.team;
  const [lead, follow] = splitSentences(tm.valueProp);
  const titleId = useId();

  // Content is visible in CSS by default; the hook only writes GSAP from-states (no-op under reduced motion).
  useReveal(root, { stagger: 0.07 });

  // Endless decorative CSS animations pause while the section is offscreen.
  useAmbientPause(root);

  return (
    <section id="equipo" ref={root} className="team">
      <div className="team__bg" aria-hidden="true">
        <Halos variant="section" />
      </div>
      <div className="container">
        <header className="team__head">
          <div data-reveal>
            <Kicker>{tm.kicker}</Kicker>
          </div>
          <h2 id={titleId} className="team__title" data-reveal>
            {tm.title}
          </h2>
        </header>

        <div className="team__about">
          <div className="team__story">
            <p className="team__prop" data-testid="team-prop" data-reveal>
              {lead}
              {follow && (
                <>
                  {' '}
                  <span className="text-grad">{follow}</span>
                </>
              )}
            </p>
            <div className="team__mission" data-reveal>
              <p className="team__label">{tm.missionLabel}</p>
              <p className="team__mission-text">{tm.mission}</p>
            </div>
          </div>

          <div className="team__values-wrap">
            <p className="team__label" data-reveal>
              {tm.valuesLabel}
            </p>
            <ul className="team__values">
              {tm.values.map((v, i) => (
                <li key={v.title} className="value-slot" data-reveal>
                  <GlassCard as="article" className="value">
                    <span className="value__icon">
                      <Icon icon={VALUE_ICONS[i] ?? VALUE_ICONS[0]} size={20} />
                    </span>
                    <h3 className="value__title">{v.title}</h3>
                    <p className="value__text">{v.text}</p>
                  </GlassCard>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* TEAM is read at render time, so filling in names/photos in config.ts is all it takes. */}
        <ul className="team__grid" aria-labelledby={titleId}>
          {tm.roles.map((role, i) => (
            <Person
              key={role}
              role={role}
              icon={ROLE_ICONS[i] ?? ROLE_ICONS[0]}
              name={TEAM[i]?.name?.trim() || undefined}
              photo={TEAM[i]?.photo || undefined}
            />
          ))}
        </ul>
      </div>
    </section>
  );
}
