import type { Dict } from '../i18n';
import { Reveal } from './Reveal';
import { Star } from './Star';

// TODO: replace with real team members (photo, name, initials) when available.
const INITIALS = ['NA', 'NA', 'NA', 'NA'];

export function Team({ t }: { t: Dict }) {
  return (
    <section id="equipo" className="section">
      <div className="container">
        <div className="team-head">
          <div>
            <Reveal className="kicker">
              <Star />
              {t.team.kicker}
            </Reveal>
            <Reveal as="h2" delay={100} className="h2 team-title">
              {t.team.title}
            </Reveal>
          </div>
          <Reveal as="p" delay={200} className="lead team-sub">
            {t.team.sub}
          </Reveal>
        </div>
        <div className="team-grid">
          {t.team.roles.map((role, i) => (
            <Reveal key={i} className="team-card">
              <div className="team-photo">
                <span className="team-initials">{INITIALS[i]}</span>
                <span className="team-note">{t.team.note}</span>
              </div>
              <div className="team-name">{t.team.name}</div>
              <div className="team-role">{role}</div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
