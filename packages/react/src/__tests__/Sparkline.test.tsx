import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Sparkline } from '../components/Sparkline';
import styles from '@orvain/styles/components/Sparkline/Sparkline.module.css';
import lineStyles from '@orvain/styles/components/ChartLine/ChartLine.module.css';
import segmentStyles from '@orvain/styles/components/ChartBarSegment/ChartBarSegment.module.css';
import { sparkline as c } from '../../../../tests/cases/Sparkline';
import { axe, cls } from './utils';

const dot = (container: HTMLElement) => container.querySelector(`.${cls(styles, 'dot')}`) as HTMLElement | null;

describe(c.name, () => {
  it(c.decorative, () => {
    const { container, rerender } = render(<Sparkline data={[1, 2]} />);
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    rerender(<Sparkline data={[1, 2]} aria-label="Sales, rising" />);
    expect(screen.getByRole('img', { name: 'Sales, rising' })).toHaveClass(cls(styles, 'root'));
  });

  it(c.line, () => {
    const { container } = render(<Sparkline data={[2, 6, 4]} />);
    // The range is the data's own (2–6), so the lowest point sits on the bottom edge.
    expect(container.querySelector(`path.${cls(lineStyles, 'line')}`)).toHaveAttribute('d', 'M0 1000 L500 0 L1000 500');
    expect(dot(container)!.style.left).toBe('100%');
    expect(dot(container)!.style.top).toBe('50%');
  });

  it(c.average, () => {
    const { container, rerender } = render(<Sparkline data={[2, 6, 4]} />);
    expect(container.querySelector(`.${cls(styles, 'average')}`)).toBeNull();
    rerender(<Sparkline data={[2, 6, 4]} average />);
    expect((container.querySelector(`.${cls(styles, 'average')}`) as HTMLElement).style.top).toBe('50%');
  });

  it(c.area, () => {
    const { container, rerender } = render(<Sparkline data={[1, 3]} />);
    expect(container.querySelector('path[fill^="url(#"]')).toBeNull();
    rerender(<Sparkline data={[1, 3]} type="area" />);
    expect(container.querySelector('path[fill^="url(#"]')).toBeInTheDocument();
  });

  it(c.bars, () => {
    const { container } = render(<Sparkline data={[2, 4, 8]} type="bars" />);
    const bars = Array.from(container.querySelectorAll(`.${cls(styles, 'bar')}`)) as HTMLElement[];
    expect(bars).toHaveLength(3);
    expect(bars.map((b) => b.style.blockSize)).toEqual(['25%', '50%', '100%']);
    expect(bars[0]).toHaveClass(cls(segmentStyles, 'ghost40'));
    expect(bars[2]).not.toHaveClass(cls(segmentStyles, 'ghost40'));
    expect(dot(container)).toBeNull();
  });

  it(c.highlight, () => {
    const { container, rerender } = render(<Sparkline data={[0, 10, 5]} highlight={1} />);
    expect(dot(container)!.style.left).toBe('50%');
    expect(dot(container)!.style.top).toBe('0%');
    rerender(<Sparkline data={[0, 10, 5]} highlight={null} />);
    expect(dot(container)).toBeNull();
  });

  it(c.baseline, () => {
    const off = render(<Sparkline data={[1, 3, 2]} />);
    expect(off.container.querySelector(`.${cls(styles, 'baseline')}`)).toBeNull();
    const on = render(<Sparkline data={[1, 3, 2]} baseline />);
    expect((on.container.querySelector(`.${cls(styles, 'baseline')}`) as HTMLElement).style.top).toBe('100%');
  });

  it(c.size, () => {
    const { container } = render(<Sparkline data={[1, 2]} width={80} height={24} color="var(--lime)" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.inlineSize).toBe('80px');
    expect(root.style.blockSize).toBe('24px');
    expect(root.style.getPropertyValue('--chart-color')).toBe('var(--lime)');
  });

  it(c.ghost, () => {
    const plain = render(<Sparkline data={[2, 4, 8]} type="bars" lit={[2]} />);
    const strip = plain.container.querySelector(`.${cls(styles, 'bars')}`) as HTMLElement;
    expect(strip).not.toHaveAttribute('data-track');
    expect(strip.style.getPropertyValue('--sparkline-ghost')).toBe('');
    expect(plain.container.querySelector('[data-ghost]')).toBeNull();
    expect((plain.container.firstElementChild as HTMLElement).style.minBlockSize).toBe('');
    const { container } = render(<Sparkline data={[2, 4, 8]} type="bars" lit={[2]} ghost={0.35} track={false} height={12} minHeight={12} />);
    const bars = container.querySelector(`.${cls(styles, 'bars')}`) as HTMLElement;
    expect(bars).toHaveAttribute('data-track', 'none');
    expect(bars.style.getPropertyValue('--sparkline-ghost')).toBe('0.35');
    expect(Array.from(bars.children).map((b) => b.hasAttribute('data-ghost'))).toEqual([true, true, false]);
    expect((container.firstElementChild as HTMLElement).style.minBlockSize).toBe('12px');
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <Sparkline data={[1, 3, 2]} aria-label="Trend" />
        <Sparkline data={[1, 3, 2]} type="bars" />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
