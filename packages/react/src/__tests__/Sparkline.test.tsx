import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Sparkline } from '../components/Sparkline';
import styles from '@orvain/styles/components/Sparkline/Sparkline.module.css';
import lineStyles from '@orvain/styles/components/ChartLine/ChartLine.module.css';
import referenceStyles from '@orvain/styles/components/ChartReference/ChartReference.module.css';
import dashStyles from '@orvain/styles/internal/ChartDash.module.css';
import lineBarStyles from '@orvain/styles/components/AverageLine/AverageLine.module.css';
import segmentStyles from '@orvain/styles/components/ChartBarSegment/ChartBarSegment.module.css';
import tooltipStyles from '@orvain/styles/components/ChartTooltip/ChartTooltip.module.css';
import { sparkline as c } from '../../../../tests/cases/Sparkline';
import { axe, cls } from './utils';

/** The stressed point: a (solid) ChartLine point. */
const dot = (container: HTMLElement) => container.querySelector(`.${cls(lineStyles, 'node')}`) as HTMLElement | null;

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
    expect(dot(container)).toHaveClass(cls(lineStyles, 'nodeSolid'));
  });

  it(c.average, () => {
    const { container, rerender } = render(<Sparkline data={[2, 6, 4]} />);
    expect(container.querySelector(`.${cls(styles, 'average')}`)).toBeNull();
    rerender(<Sparkline data={[2, 6, 4]} average />);
    // A dotted ChartReference at the mean, drawn from the shared dash, under the trend.
    const avg = container.querySelector(`.${cls(styles, 'average')}`) as HTMLElement;
    expect(avg).toHaveClass(cls(referenceStyles, 'line'));
    expect(avg.style.getPropertyValue('--ref-at')).toBe('0.5');
    expect(avg.querySelector(`.${cls(lineBarStyles, 'line')}`)).toHaveClass(cls(dashStyles, 'dotted'), cls(dashStyles, 'dottedH'));
    expect(avg.querySelector(`.${cls(lineBarStyles, 'tag')}`)).toBeNull();
  });

  it(c.area, () => {
    const { container, rerender } = render(<Sparkline data={[1, 3]} />);
    expect(container.querySelector('path[fill^="url(#"]')).toBeNull();
    rerender(<Sparkline data={[1, 3]} type="area" />);
    expect(container.querySelector('path[fill^="url(#"]')).toBeNull();
    expect(container.querySelector(`path.${cls(lineStyles, 'areaSolid')}`)).toHaveAttribute('fill-opacity', '0.14');
  });

  it(c.bars, () => {
    const { container } = render(<Sparkline data={[2, 4, 8]} type="bars" />);
    const bars = Array.from(container.querySelectorAll(`.${cls(styles, 'bar')}`)) as HTMLElement[];
    expect(bars).toHaveLength(3);
    expect(bars.map((b) => b.style.blockSize)).toEqual(['25%', '50%', '100%']);
    expect(bars[0]).toHaveClass(cls(segmentStyles, 'round'));
    expect(bars[0]).not.toHaveClass(cls(segmentStyles, 'ghost40'));
    expect(bars.map((b) => b.style.getPropertyValue('--chart-color'))).toEqual([
      'var(--orvain-chart-heat-blue-1)',
      'var(--orvain-chart-heat-blue-1)',
      'var(--orvain-chart-heat-blue-3)',
    ]);
    expect(dot(container)).toBeNull();
    const none = render(<Sparkline data={[2, 4]} type="bars" highlight={null} />);
    const flat = Array.from(none.container.querySelectorAll(`.${cls(styles, 'bar')}`)) as HTMLElement[];
    expect(flat.map((b) => b.style.getPropertyValue('--chart-color'))).toEqual(['var(--orvain-chart-heat-blue-2)', 'var(--orvain-chart-heat-blue-2)']);
  });

  it(c.winLoss, () => {
    const { container } = render(<Sparkline data={[1, -1, 1]} type="bars" />);
    expect(container.querySelector(`.${cls(styles, 'bars')}`)).toHaveAttribute('data-split');
    const bars = Array.from(container.querySelectorAll(`.${cls(styles, 'bar')}`)) as HTMLElement[];
    expect(bars[1]).toHaveAttribute('data-loss');
    expect(bars[1]!.style.getPropertyValue('--chart-color')).toBe('var(--orvain-chart-heat-grey-1)');
    expect(bars[2]!.style.getPropertyValue('--chart-color')).toBe('var(--orvain-chart-heat-blue-3)');
    expect(bars.some((b) => b.style.getPropertyValue('--chart-color').includes('red'))).toBe(false);
  });

  it(c.interactive, () => {
    const onActiveChange = vi.fn();
    const { container } = render(
      <Sparkline data={[2, 6, 4]} interactive labels={['Mon', 'Tue', 'Wed']} seriesLabel="Sales" aria-label="Sales" onActiveChange={onActiveChange} />,
    );
    const root = screen.getByRole('img', { name: 'Sales' });
    expect(root).toHaveAttribute('tabindex', '0');
    expect(container.querySelector(`.${cls(styles, 'crosshair')}`)).toBeNull();
    fireEvent.focus(root);
    expect(onActiveChange).toHaveBeenLastCalledWith(2);
    fireEvent.keyDown(root, { key: 'ArrowLeft' });
    expect(onActiveChange).toHaveBeenLastCalledWith(1);
    expect((container.querySelector(`.${cls(styles, 'crosshair')}`) as HTMLElement).style.insetInlineStart).toBe('50%');
    const tip = screen.getByRole('tooltip');
    expect(tip).toHaveClass(cls(tooltipStyles, 'root'));
    expect(tip).toHaveTextContent('Tue');
    expect(tip).toHaveTextContent('+200%');
    expect(tip).toHaveTextContent('Sales');
    fireEvent.blur(root);
    expect(onActiveChange).toHaveBeenLastCalledWith(null);
    expect(screen.queryByRole('tooltip')).toBeNull();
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
    expect((on.container.querySelector(`.${cls(styles, 'baseline')}`) as HTMLElement).style.getPropertyValue('--ref-at')).toBe('0');
  });

  it(c.size, () => {
    const { container } = render(<Sparkline data={[1, 2]} width={80} height={24} color="var(--lime)" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.style.inlineSize).toBe('80px');
    expect(root.style.blockSize).toBe('24px');
    expect(root.style.getPropertyValue('--chart-color')).toBe('var(--lime)');
  });

  it(c.ghost, () => {
    const ink = 'var(--orvain-color-content-primary)';
    const plain = render(<Sparkline data={[2, 4, 8]} type="bars" color={ink} lit={[2]} />);
    const strip = plain.container.querySelector(`.${cls(styles, 'bars')}`) as HTMLElement;
    expect(strip).not.toHaveAttribute('data-track');
    expect(strip.style.getPropertyValue('--sparkline-ghost')).toBe('');
    expect(plain.container.querySelector('[data-ghost]')).toBeNull();
    expect((plain.container.firstElementChild as HTMLElement).style.minBlockSize).toBe('');
    const { container } = render(<Sparkline data={[2, 4, 8]} type="bars" color={ink} lit={[2]} ghost={0.35} track={false} height={12} minHeight={12} />);
    const bars = container.querySelector(`.${cls(styles, 'bars')}`) as HTMLElement;
    expect(bars).toHaveAttribute('data-track', 'none');
    expect(bars.style.getPropertyValue('--sparkline-ghost')).toBe('0.35');
    expect(Array.from(bars.children).map((b) => b.hasAttribute('data-ghost'))).toEqual([true, true, false]);
    expect((container.firstElementChild as HTMLElement).style.minBlockSize).toBe('12px');
  });

  it(c.state, async () => {
    const onRetry = vi.fn();
    const { container, rerender } = render(<Sparkline data={[1, 3, 2]} state="loading" />);
    expect(screen.getByRole('status')).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector('path')).toBeNull();
    rerender(<Sparkline data={[]} state="empty" emptyTitle="No data" />);
    expect(screen.getByText('No data')).toBeInTheDocument();
    rerender(<Sparkline data={[]} state="error" onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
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
