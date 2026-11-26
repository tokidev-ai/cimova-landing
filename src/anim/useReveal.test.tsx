import { render } from '@testing-library/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useRef } from 'react';
import { mockMatchMedia } from '../test/matchMedia';
import { useReveal } from './useReveal';

function Probe() {
  const ref = useRef<HTMLDivElement>(null);
  useReveal(ref, { stagger: 0.1 });
  return (
    <div ref={ref}>
      <p data-reveal>uno</p>
      <p data-reveal>dos</p>
      <p>tres</p>
    </div>
  );
}

afterEach(() => vi.restoreAllMocks());

test('useReveal leaves content untouched under reduced motion', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  const batch = vi.spyOn(ScrollTrigger, 'batch');
  const { getByText } = render(<Probe />);
  expect(getByText('uno').getAttribute('style')).toBeNull();
  expect(batch).not.toHaveBeenCalled();
});

describe('with motion', () => {
  test('each [data-reveal] node gets its own once-trigger at ~88% of the viewport', () => {
    const batch = vi.spyOn(ScrollTrigger, 'batch');
    const { getByText } = render(<Probe />);
    expect(batch).toHaveBeenCalledTimes(1);
    const [targets, vars] = batch.mock.calls[0];
    expect(targets).toEqual([getByText('uno'), getByText('dos')]);
    expect(vars).toMatchObject({ start: 'top 88%', once: true });
    expect(vars.interval).toBeGreaterThan(0);
    // The trigger returned per element is the element itself, not the whole scope.
    expect(batch.mock.results[0].value.map((st: ScrollTrigger) => st.trigger)).toEqual([getByText('uno'), getByText('dos')]);
  });

  test('targets start hidden and a batch entering together rises in with a stagger', () => {
    const batch = vi.spyOn(ScrollTrigger, 'batch');
    const to = vi.spyOn(gsap, 'to');
    const { getByText } = render(<Probe />);
    expect(Number(gsap.getProperty(getByText('dos'), 'opacity'))).toBe(0);
    to.mockClear();
    const onEnter = batch.mock.calls[0][1].onEnter as (els: Element[], sts: ScrollTrigger[]) => void;
    onEnter([getByText('uno'), getByText('dos')], []);
    expect(to).toHaveBeenCalledTimes(1);
    const [els, vars] = to.mock.calls[0];
    expect(els).toEqual([getByText('uno'), getByText('dos')]);
    expect(vars).toMatchObject({ opacity: 1, y: 0, stagger: 0.1 });
  });

  test('unmount kills the per-element triggers and clears the hidden state', () => {
    const batch = vi.spyOn(ScrollTrigger, 'batch');
    const { getByText, unmount } = render(<Probe />);
    const node = getByText('uno');
    const triggers = batch.mock.results[0].value as ScrollTrigger[];
    unmount();
    triggers.forEach((st) => expect(ScrollTrigger.getAll()).not.toContain(st));
    expect(node.style.opacity).toBe('');
  });
});
