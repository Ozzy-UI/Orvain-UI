import { render, screen } from '@testing-library/vue';
import { h, nextTick } from 'vue';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Spinner, { type SpinnerSize } from '../components/Spinner/Spinner.vue';
import { spinner as c } from '../../../../tests/cases/Spinner';

const SIZES: SpinnerSize[] = [8, 12, 14, 16, 18, 20, 24, 40];

describe(c.name, () => {
  afterEach(() => vi.useRealTimers());

  it(c.sizes, () => {
    for (const type of ['line', 'dots', 'ring', 'arc', 'stopwatch'] as const) {
      const { unmount } = render(Spinner, { props: { type, label: 'Loading' } });
      const status = screen.getByRole('status', { name: 'Loading' });
      expect(status).toHaveAttribute('data-type', type);
      expect(status).toHaveAttribute('data-shape', type);
      expect(status).toHaveAttribute('data-size', '16');
      unmount();
      for (const size of SIZES) {
        const r = render(Spinner, { props: { type, size, label: 'Loading' } });
        expect(screen.getByRole('status')).toHaveAttribute('data-size', String(size));
        r.unmount();
      }
    }
  });

  it(c.line, () => {
    const { container } = render(Spinner, { props: { label: 'Loading' } });
    expect(screen.getByRole('status')).toHaveAttribute('data-shape', 'line');
    expect(container.querySelectorAll('.lineSvg rect')).toHaveLength(8);
    expect(container.querySelectorAll('.lineHead')).toHaveLength(1);
  });

  it(c.tone, async () => {
    const { rerender } = render(Spinner, { props: { type: 'ring', label: 'Loading' } });
    expect(screen.getByRole('status')).toHaveAttribute('data-tone', 'brand');
    await rerender({ type: 'ring', tone: 'inherit', label: 'Loading' });
    expect(screen.getByRole('status')).toHaveAttribute('data-tone', 'inherit');
  });

  it(c.aliases, () => {
    const cases = [
      ['spinnerV1', 'line', false],
      ['spinnerV2', 'dots', false],
      ['spinnerV3', 'ring', true],
      ['animatedIcon', 'stopwatch', false],
    ] as const;
    for (const [type, shape, track] of cases) {
      const { container, unmount } = render(Spinner, { props: { type, label: 'Loading' } });
      const status = screen.getByRole('status');
      expect(status).toHaveAttribute('data-type', type);
      const inner = container.querySelector(`[data-shape="${shape}"]`)!;
      expect(inner).toHaveAttribute('data-size', '40');
      expect(inner).toHaveAttribute('aria-hidden', 'true');
      expect(inner.classList.contains('track')).toBe(track);
      expect(container.querySelector('.footnote')).toHaveTextContent('Loading');
      unmount();
    }
    render(Spinner, { props: { type: 'icon', size: 20, label: 'Working' } });
    expect(screen.getByRole('status', { name: 'Working' })).toHaveAttribute('data-shape', 'stopwatch');
  });

  it(c.arc, async () => {
    const { container, rerender } = render(Spinner, { props: { type: 'arc', label: 'Loading' } });
    expect(container.querySelectorAll('circle')).toHaveLength(1);
    expect(container.querySelector('.arcHead')).not.toBeNull();
    await rerender({ type: 'arc', track: true, label: 'Loading' });
    expect(container.querySelectorAll('circle')).toHaveLength(2);
    expect(container.querySelector('.arcTrack')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveClass('track');
  });

  it(c.ringTrack, async () => {
    const { rerender } = render(Spinner, { props: { type: 'ring', label: 'Loading' } });
    expect(screen.getByRole('status')).not.toHaveClass('track');
    await rerender({ type: 'ring', track: true, label: 'Loading' });
    expect(screen.getByRole('status')).toHaveClass('track');
  });

  it(c.dots, () => {
    const { container } = render(Spinner, { props: { type: 'dots', size: 24, label: 'Typing' } });
    expect(container.querySelectorAll('.dot')).toHaveLength(3);
    expect(screen.getByRole('status', { name: 'Typing' })).toHaveClass('type-dots');
  });

  it(c.icon, () => {
    const { container, unmount } = render(Spinner, { props: { type: 'icon', size: 20, label: 'Working' } });
    expect(container.querySelector('.iconSpin svg')).not.toBeNull();
    unmount();
    render(Spinner, { props: { type: 'icon', size: 20, label: 'Working' }, slots: { swapIcon: () => h('b', { 'data-testid': 'glyph' }) } });
    expect(screen.getByTestId('glyph').closest('.iconSpin')).not.toBeNull();
  });

  it(c.decorative, () => {
    const { container } = render(Spinner, { props: { type: 'ring' }, attrs: { 'aria-hidden': 'true' } });
    expect(screen.queryByRole('status')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild).not.toHaveAttribute('aria-live');
  });

  it(c.progressBar, () => {
    const { container } = render(Spinner, { props: { type: 'progressBar', label: 'Uploading', value: 42 } });
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar).toHaveAttribute('aria-valuenow', '42');
    expect(container.firstElementChild).not.toHaveAttribute('role');
    expect(container.querySelectorAll('[role="progressbar"]')).toHaveLength(1);
  });

  it(c.progressRing, async () => {
    const { container, rerender } = render(Spinner, { props: { type: 'progressCircle', label: 'Uploading', value: 25 } });
    const svg = container.querySelector('svg.ring')!;
    expect(svg).toHaveAttribute('viewBox', '0 0 48 48');
    expect(screen.getByRole('progressbar', { name: 'Uploading' })).toHaveAttribute('aria-valuenow', '25');
    await rerender({ type: 'progressHybridCircle', label: 'Uploading', value: 25 });
    expect(container.querySelector('svg.ring')).not.toBeNull();
    expect(container.querySelector('.withValue')).toHaveTextContent('25%');
  });

  it(c.countUp, async () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    const { container } = render(Spinner, { props: { type: 'percentageIndicator', label: 'Done', value: 60 } });
    vi.advanceTimersByTime(720);
    await nextTick();
    expect(container.querySelector('.numberRow > .heading')).toHaveTextContent('6');
  });
});
