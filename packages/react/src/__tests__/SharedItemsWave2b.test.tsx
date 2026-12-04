import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { progressRingFraction } from '@orvain/utils';
import { ProgressRing } from '../components/ProgressRing';
import styles from '@orvain/styles/components/ProgressRing/ProgressRing.module.css';
import { sharedItemsWave2b as c } from '../../../../tests/cases/SharedItemsWave2b';

const circles = (root: Element) => Array.from(root.querySelectorAll('circle'));

describe(c.name, () => {
  it(c.ring, () => {
    const { container } = render(<ProgressRing value={1} max={4} size={30} radius={12} strokeWidth={3} className="x" />);
    const svg = container.querySelector('svg') as SVGSVGElement;
    expect(svg).toHaveAttribute('viewBox', '0 0 30 30');
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg).toHaveClass('x');
    const [track, arc] = circles(svg);
    expect(track!.classList.contains(styles.track as string)).toBe(true);
    expect(arc!.classList.contains(styles.value as string)).toBe(true);
    expect(arc).toHaveAttribute('stroke-linecap', 'round');
    const len = 2 * Math.PI * 12;
    expect(Number(arc!.getAttribute('stroke-dasharray'))).toBeCloseTo(len, 6);
    expect(Number(arc!.getAttribute('stroke-dashoffset'))).toBeCloseTo(len * 0.75, 6);
    expect(arc!.hasAttribute('data-complete')).toBe(false);
  });

  it(c.ringComplete, () => {
    const full = render(<ProgressRing value={3} max={3} />);
    const arc = circles(full.container)[1]!;
    expect(arc.hasAttribute('data-complete')).toBe(true);
    expect(Number(arc.getAttribute('stroke-dashoffset'))).toBe(0);
    const empty = render(<ProgressRing value={0} max={0} />);
    const none = circles(empty.container)[1]!;
    expect(none.hasAttribute('data-complete')).toBe(false);
    expect(Number(none.getAttribute('stroke-dashoffset'))).toBeCloseTo(Number(none.getAttribute('stroke-dasharray')), 6);
  });

  it(c.ringWidths, () => {
    const { container } = render(<ProgressRing value={50} size={32} radius={14.25} strokeWidth={2} trackWidth={1.5} />);
    const [track, arc] = circles(container);
    expect(track).toHaveAttribute('stroke-width', '1.5');
    expect(arc).toHaveAttribute('stroke-width', '2');
    expect(track).toHaveAttribute('cx', '16');
    const plain = render(<ProgressRing value={50} />);
    expect(circles(plain.container)[0]).toHaveAttribute('r', '7');
  });

  it(c.ringFraction, () => {
    expect(progressRingFraction(1, 4)).toBe(0.25);
    expect(progressRingFraction(9, 4)).toBe(1);
    expect(progressRingFraction(-1, 4)).toBe(0);
    expect(progressRingFraction(2, 0)).toBe(0);
  });
});
