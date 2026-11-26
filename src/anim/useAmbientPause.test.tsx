import { act, render } from '@testing-library/react';
import { useRef } from 'react';
import { mockMatchMedia } from '../test/matchMedia';
import { OFFSCREEN_ATTR, useAmbientPause } from './useAmbientPause';

/** A controllable IntersectionObserver: records instances and lets the test report entries. */
class FakeIO {
  static instances: FakeIO[] = [];
  observed = new Set<Element>();
  disconnected = false;
  constructor(public cb: IntersectionObserverCallback, public opts?: IntersectionObserverInit) {
    FakeIO.instances.push(this);
  }
  observe(el: Element) {
    this.observed.add(el);
  }
  unobserve(el: Element) {
    this.observed.delete(el);
  }
  disconnect() {
    this.disconnected = true;
    this.observed.clear();
  }
  takeRecords() {
    return [];
  }
  report(el: Element, isIntersecting: boolean) {
    act(() => this.cb([{ target: el, isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver));
  }
}

function Host({ id }: { id: string }) {
  const ref = useRef<HTMLElement>(null);
  useAmbientPause(ref);
  return <section ref={ref} data-testid={id} />;
}

const realIO = window.IntersectionObserver;
beforeEach(() => {
  FakeIO.instances = [];
  window.IntersectionObserver = FakeIO as unknown as typeof IntersectionObserver;
});
afterEach(() => {
  window.IntersectionObserver = realIO;
});

test('marks a host offscreen / onscreen from intersection entries', () => {
  const { getByTestId } = render(<Host id="a" />);
  const el = getByTestId('a');
  expect(el).not.toHaveAttribute(OFFSCREEN_ATTR); // nothing is paused before the first real entry
  const [io] = FakeIO.instances;
  expect(io.observed.has(el)).toBe(true);
  io.report(el, false);
  expect(el).toHaveAttribute(OFFSCREEN_ATTR, 'true');
  io.report(el, true);
  expect(el).toHaveAttribute(OFFSCREEN_ATTR, 'false');
});

test('one observer is shared by every host and disconnected when the last one unmounts', () => {
  const a = render(<Host id="a" />);
  const b = render(<Host id="b" />);
  expect(FakeIO.instances).toHaveLength(1);
  const [io] = FakeIO.instances;
  expect(io.observed.size).toBe(2);
  const el = a.getByTestId('a');
  io.report(el, false);
  a.unmount();
  expect(el).not.toHaveAttribute(OFFSCREEN_ATTR);
  expect(io.disconnected).toBe(false);
  b.unmount();
  expect(io.disconnected).toBe(true);
});

test('no-op under reduced motion', () => {
  mockMatchMedia({ '(prefers-reduced-motion: reduce)': true });
  render(<Host id="a" />);
  expect(FakeIO.instances).toHaveLength(0);
});

test('no-op without IntersectionObserver', () => {
  // @ts-expect-error simulating an environment without the API
  delete window.IntersectionObserver;
  const { getByTestId } = render(<Host id="a" />);
  expect(getByTestId('a')).not.toHaveAttribute(OFFSCREEN_ATTR);
});
