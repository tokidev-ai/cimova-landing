import { fireEvent, render, screen, within } from '@testing-library/react';
import { TEAM, type TeamSlot } from '../../config';
import { translations } from '../../i18n';
import { mockMatchMedia } from '../../test/matchMedia';
import { Team } from './Team';

const original = TEAM.map((slot) => ({ ...slot }));
afterEach(() => {
  TEAM.forEach((slot, i) => {
    delete slot.name;
    delete slot.photo;
    Object.assign(slot, original[i]);
  });
});

function setSlot(i: number, patch: TeamSlot) {
  Object.assign(TEAM[i], patch);
}

test('no names yet → roles only, no initials', () => {
  render(<Team t={translations.es} />);
  expect(screen.getAllByTestId('team-card')).toHaveLength(4);
  expect(screen.getByText('Ingeniería')).toBeInTheDocument();
  expect(screen.queryByTestId('team-initials')).toBeNull();
});

test('name present → initials + name', () => {
  setSlot(0, { name: 'Ana Pérez' });
  render(<Team t={translations.es} />);
  expect(screen.getByTestId('team-initials')).toHaveTextContent('AP');
  expect(screen.getByText('Ana Pérez')).toBeInTheDocument();
  // The role stays visible next to the name.
  expect(screen.getByText(translations.es.team.roles[0])).toBeInTheDocument();
});

test('four values from brand manual (EN)', () => {
  render(<Team t={translations.en} />);
  ['Innovation', 'Professionalism', 'Minimalism', 'Trust'].forEach((v) => expect(screen.getByText(v)).toBeInTheDocument());
});

test('four values from brand manual (ES)', () => {
  render(<Team t={translations.es} />);
  ['Innovación', 'Formalidad', 'Minimalismo', 'Confianza'].forEach((v) => expect(screen.getByText(v)).toBeInTheDocument());
  expect(screen.getByText(translations.es.team.values[0].text)).toBeInTheDocument();
});

test('is the #equipo section with one h2 and the kicker; h3 only for the four values', () => {
  const { container } = render(<Team t={translations.es} />);
  expect(container.querySelector('section')).toHaveAttribute('id', 'equipo');
  expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(1);
  expect(screen.getByRole('heading', { level: 2 })).toHaveTextContent(translations.es.team.title);
  expect(screen.getByText('EQUIPO')).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
    translations.es.team.values.map((v) => v.title),
  );
});

test('value proposition and mission come from the dictionary', () => {
  render(<Team t={translations.en} />);
  const prop = screen.getByTestId('team-prop');
  expect(prop).toHaveTextContent(translations.en.team.valueProp);
  // The second sentence carries the brand gradient.
  expect(prop.querySelector('.text-grad')).toHaveTextContent('More control over your business.');
  expect(screen.getByText(translations.en.team.mission)).toBeInTheDocument();
});

test('role-only cards show the role label and a decorative icon', () => {
  render(<Team t={translations.en} />);
  const cards = screen.getAllByTestId('team-card');
  cards.forEach((card, i) => {
    expect(within(card).getByText(translations.en.team.roles[i])).toBeInTheDocument();
    const svg = card.querySelector('svg');
    expect(svg).not.toBeNull();
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(card.querySelector('img')).toBeNull();
  });
});

test('photo replaces icon and initials; alt is the name, or the role without a name', () => {
  setSlot(1, { photo: '/team/a.jpg', name: 'Luis Gómez' });
  setSlot(2, { photo: '/team/b.jpg' });
  render(<Team t={translations.es} />);
  const cards = screen.getAllByTestId('team-card');

  const withName = within(cards[1]).getByRole('img', { name: 'Luis Gómez' });
  expect(withName).toHaveAttribute('src', '/team/a.jpg');
  expect(withName).toHaveAttribute('loading', 'lazy');
  expect(withName).toHaveAttribute('width');
  expect(withName).toHaveAttribute('height');
  expect(within(cards[1]).queryByTestId('team-initials')).toBeNull();
  expect(cards[1].querySelector('svg')).toBeNull();
  expect(within(cards[1]).getByText('Luis Gómez')).toBeInTheDocument();

  const roleOnly = within(cards[2]).getByRole('img', { name: translations.es.team.roles[2] });
  expect(roleOnly).toHaveAttribute('src', '/team/b.jpg');
  expect(cards[2].querySelector('svg')).toBeNull();
});

test('content is visible under reduced motion', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<Team t={translations.es} />);
  screen.getAllByTestId('team-card').forEach((c) => expect(c).toBeVisible());
  expect(screen.getByText('Confianza')).toBeVisible();
});

test('the people list is named by the section heading (not the uppercase kicker)', () => {
  render(<Team t={translations.es} />);
  const list = screen.getAllByTestId('team-card')[0].parentElement!;
  expect(list).not.toHaveAttribute('aria-label');
  expect(list).toHaveAccessibleName(translations.es.team.title);
});

test('a photo that fails to load falls back to the initials, or to the role icon', () => {
  setSlot(1, { photo: '/team/broken-a.jpg', name: 'Luis Gómez' });
  setSlot(2, { photo: '/team/broken-b.jpg' });
  render(<Team t={translations.es} />);
  const cards = screen.getAllByTestId('team-card');
  fireEvent.error(within(cards[1]).getByRole('img'));
  fireEvent.error(within(cards[2]).getByRole('img'));
  expect(cards[1].querySelector('img')).toBeNull();
  expect(within(cards[1]).getByTestId('team-initials')).toHaveTextContent('LG');
  expect(cards[2].querySelector('img')).toBeNull();
  expect(cards[2].querySelector('svg')).not.toBeNull();
  expect(within(cards[2]).getByText(translations.es.team.roles[2])).toBeInTheDocument();
});
