import { act, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Spinner, type SpinnerSize } from '../components/Spinner';
import { spinner as c } from '../../../../tests/cases/Spinner';

const SIZES: SpinnerSize[] = [8, 12, 14, 16, 18, 20, 24, 40];

describe(c.name, () => {
  afterEach(() => vi.useRealTimers());

  it(c.sizes, () => {
    for (const type of ['line', 'dots', 'ring', 'arc', 'stopwatch'] as const) {
      const { unmount } = render(<Spinner type={type} label="Loading" />);
      const status = screen.getByRole('status', { name: 'Loading' });
      expect(status).toHaveAttribute('data-type', type);
      expect(status).toHaveAttribute('data-shape', type);
      expect(status).toHaveAttribute('data-size', '16');
      unmount();
      for (const size of SIZES) {
        const r = render(<Spinner type={type} size={size} label="Loading" />);
        expect(screen.getByRole('status')).toHaveAttribute('data-size', String(size));
        r.unmount();
      }
    }
  });

  it(c.line, () => {
    const { container } = render(<Spinner label="Loading" />);
    expect(screen.getByRole('status')).toHaveAttribute('data-shape', 'line');
    expect(container.querySelectorAll('.lineSvg rect')).toHaveLength(8);
    expect(container.querySelectorAll('.lineHead')).toHaveLength(1);
  });

  it(c.tone, () => {
    const { rerender } = render(<Spinner type="ring" label="Loading" />);
    expect(screen.getByRole('status')).toHaveAttribute('data-tone', 'brand');
    rerender(<Spinner type="ring" tone="inherit" label="Loading" />);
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
      const { container, unmount } = render(<Spinner type={type} label="Loading" />);
      const status = screen.getByRole('status');
      expect(status).toHaveAttribute('data-type', type);
      const inner = container.querySelector(`[data-shape="${shape}"]`)!;
      expect(inner).toHaveAttribute('data-size', '40');
      expect(inner).toHaveAttribute('aria-hidden', 'true');
      expect(inner.classList.contains('track')).toBe(track);
      expect(container.querySelector('.footnote')).toHaveTextContent('Loading');
      unmount();
    }
    render(<Spinner type="icon" size={20} label="Working" />);
    expect(screen.getByRole('status', { name: 'Working' })).toHaveAttribute('data-shape', 'stopwatch');
  });

  it(c.arc, () => {
    const { container, rerender } = render(<Spinner type="arc" label="Loading" />);
    expect(container.querySelectorAll('circle')).toHaveLength(1);
    expect(container.querySelector('.arcHead')).not.toBeNull();
    rerender(<Spinner type="arc" track label="Loading" />);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
    expect(container.querySelector('.arcTrack')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveClass('track');
  });

  it(c.ringTrack, () => {
    const { rerender } = render(<Spinner type="ring" label="Loading" />);
    expect(screen.getByRole('status')).not.toHaveClass('track');
    rerender(<Spinner type="ring" track label="Loading" />);
    expect(screen.getByRole('status')).toHaveClass('track');
  });

  it(c.dots, () => {
    const { container } = render(<Spinner type="dots" size={24} label="Typing" />);
    expect(container.querySelectorAll('.dot')).toHaveLength(3);
    expect(screen.getByRole('status', { name: 'Typing' })).toHaveClass('type-dots');
  });

  it(c.icon, () => {
    const { container, rerender } = render(<Spinner type="icon" size={20} label="Working" />);
    expect(container.querySelector('.iconSpin svg')).not.toBeNull();
    rerender(<Spinner type="icon" size={20} label="Working" swapIcon={<b data-testid="glyph" />} />);
    expect(screen.getByTestId('glyph').closest('.iconSpin')).not.toBeNull();
  });

  it(c.decorative, () => {
    const { container } = render(<Spinner type="ring" aria-hidden="true" />);
    expect(screen.queryByRole('status')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild).not.toHaveAttribute('aria-live');
  });

  it(c.progressBar, () => {
    const { container } = render(<Spinner type="progressBar" label="Uploading" value={42} />);
    const bar = screen.getByRole('progressbar', { name: 'Uploading' });
    expect(bar).toHaveAttribute('aria-valuenow', '42');
    expect(container.firstElementChild).not.toHaveAttribute('role');
    expect(container.querySelectorAll('[role="progressbar"]')).toHaveLength(1);
  });

  it(c.progressRing, () => {
    const { container, rerender } = render(<Spinner type="progressCircle" label="Uploading" value={25} />);
    const svg = container.querySelector('svg.ring')!;
    expect(svg).toHaveAttribute('viewBox', '0 0 48 48');
    expect(screen.getByRole('progressbar', { name: 'Uploading' })).toHaveAttribute('aria-valuenow', '25');
    rerender(<Spinner type="progressHybridCircle" label="Uploading" value={25} />);
    expect(container.querySelector('svg.ring')).not.toBeNull();
    expect(container.querySelector('.withValue')).toHaveTextContent('25%');
  });

  it(c.countUp, () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
    const { container } = render(<Spinner type="percentageIndicator" label="Done" value={60} />);
    act(() => {
      vi.advanceTimersByTime(720);
    });
    expect(container.querySelector('.numberRow > .heading')).toHaveTextContent('6');
  });
});
