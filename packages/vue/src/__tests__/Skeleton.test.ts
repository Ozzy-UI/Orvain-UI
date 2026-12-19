import { render } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import Skeleton from '../components/Skeleton/Skeleton.vue';
import LoadingState from '../components/blocks/state/LoadingState/LoadingState.vue';
import { skeleton as c } from '../../../../tests/cases/Skeleton';

const root = (container: Element) => container.firstElementChild as HTMLElement;

describe(c.name, () => {
  it(c.textLines, () => {
    const { container } = render(Skeleton, { props: { shape: 'text', lines: 3 } });
    const el = root(container);
    expect(el).toHaveAttribute('data-shape', 'text');
    expect(el).toHaveAttribute('aria-hidden', 'true');
    const bars = Array.from(el.children);
    expect(bars).toHaveLength(3);
    expect(bars[2]!.className).not.toBe(bars[0]!.className);
    expect(bars[0]!.className).toBe(bars[1]!.className);
  });

  it(c.sizing, () => {
    const { container } = render(Skeleton, { props: { shape: 'text', width: '62%', height: 10, radius: 5 } });
    const el = root(container);
    expect(el.style.getPropertyValue('--skl-width')).toBe('62%');
    expect(el.style.getPropertyValue('--skl-h')).toBe('10px');
    expect(el.style.getPropertyValue('--skl-radius')).toBe('calc(5px * var(--orvain-corner-scale, 1))');
    const { container: c2 } = render(Skeleton, { props: { shape: 'circle', width: 32, radius: '50%' } });
    expect(root(c2).style.getPropertyValue('--skl-width')).toBe('32px');
    expect(root(c2).style.getPropertyValue('--skl-radius')).toBe('50%');
  });

  it(c.bareShapes, () => {
    for (const shape of ['circle', 'rect'] as const) {
      const { container } = render(Skeleton, { props: { shape, intent: 'card', height: 40 } });
      const el = root(container);
      expect(el).toHaveAttribute('data-shape', shape);
      expect(el).not.toHaveAttribute('data-intent');
      expect(el.children).toHaveLength(0);
      expect(el.style.getPropertyValue('--skl-h')).toBe(shape === 'rect' ? '40px' : '');
    }
    // `still` is kept for callers; the skeleton is always still, so the class list is the same.
    const moving = root(render(Skeleton, { props: { shape: 'rect' } }).container).classList.length;
    expect(root(render(Skeleton, { props: { shape: 'rect', still: true } }).container).classList.length).toBe(moving);
  });

  it(c.intentLines, () => {
    const { container } = render(Skeleton, { props: { intent: 'text', lines: 2, height: 12 } });
    const el = root(container);
    expect(el).toHaveAttribute('data-intent', 'text');
    expect(el.children).toHaveLength(2);
    expect(el.style.getPropertyValue('--skl-h')).toBe('12px');
    const { container: c2 } = render(Skeleton, { props: { intent: 'avatar', lines: 4, height: 12 } });
    expect(root(c2).children).toHaveLength(2);
    expect(root(c2).style.getPropertyValue('--skl-h')).toBe('');
  });

  it(c.loadingPresets, () => {
    const { container } = render(LoadingState, { props: { preset: 'list', rows: 2 } });
    expect(container.querySelectorAll('[data-intent="avatar"]')).toHaveLength(2);
    const { container: c2 } = render(LoadingState, { props: { preset: 'card' } });
    expect(c2.querySelectorAll('[data-intent="card"]')).toHaveLength(1);
    const { container: c3 } = render(LoadingState, { props: { preset: 'table', rows: 2 } });
    expect(c3.querySelectorAll('[data-intent="text"]')).toHaveLength(12);
    const { container: c4 } = render(LoadingState, { props: { preset: 'page' } });
    expect(c4.querySelectorAll('[data-intent="card"]')).toHaveLength(2);
    expect(c4.querySelectorAll('[data-intent="text"]')).toHaveLength(1);
    const { container: c5 } = render(LoadingState, { props: { preset: 'avatar' } });
    expect(c5.querySelectorAll('[data-intent="avatar"]')).toHaveLength(1);
  });
});
