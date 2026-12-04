import { render } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from '../components/VisuallyHidden';
import { LiveRegion } from '../components/LiveRegion';
import styles from '@orvain/styles/components/VisuallyHidden/VisuallyHidden.module.css';
import { visuallyHidden as c } from '../../../../tests/cases/VisuallyHidden';

describe(c.name, () => {
  it(c.hidden, () => {
    const { container } = render(VisuallyHidden, { slots: { default: 'Sending request' } });
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('SPAN');
    expect(el.classList.contains(styles.root as string)).toBe(true);
    expect(el.textContent).toBe('Sending request');
    expect(el).not.toHaveAttribute('aria-live');
  });

  it(c.attrs, () => {
    const { container } = render(VisuallyHidden, { slots: { default: 'ID number' }, attrs: { class: 'x', 'data-x': '1' } });
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('x')).toBe(true);
    expect(el.classList.contains(styles.root as string)).toBe(true);
    expect(el).toHaveAttribute('data-x', '1');
  });
});

describe(`${c.name} live`, () => {
  it(c.live, async () => {
    const { container, rerender } = render(VisuallyHidden, { props: { live: true }, slots: { default: 'Slide 1 of 6' } });
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveAttribute('role', 'status');
    expect(el).toHaveAttribute('aria-live', 'polite');
    expect(el.classList.contains(styles.root as string)).toBe(true);
    await rerender({ live: 'polite' });
    expect(container.firstElementChild).toBe(el);
    expect(el).toHaveAttribute('aria-live', 'polite');
  });

  it(c.liveAssertive, () => {
    const { container } = render(VisuallyHidden, { props: { live: 'assertive' }, slots: { default: 'Upload failed' } });
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveAttribute('role', 'alert');
    expect(el).toHaveAttribute('aria-live', 'assertive');
  });

  it(c.liveRole, () => {
    const given = render(VisuallyHidden, { props: { live: 'assertive', role: 'status' }, slots: { default: 'Removed' } }).container.firstElementChild as HTMLElement;
    const bare = render(VisuallyHidden, { props: { live: true, role: null }, slots: { default: 'Saved' } }).container.firstElementChild as HTMLElement;
    expect(given).toHaveAttribute('role', 'status');
    expect(given).toHaveAttribute('aria-live', 'assertive');
    expect(bare).not.toHaveAttribute('role');
    expect(bare).toHaveAttribute('aria-live', 'polite');
  });

  it(c.as, () => {
    const label = render(VisuallyHidden, { props: { as: 'label' }, attrs: { for: 'q' }, slots: { default: 'Search' } }).container.firstElementChild as HTMLElement;
    const live = render(VisuallyHidden, { props: { as: 'span', live: true }, slots: { default: '3 results' } }).container.firstElementChild as HTMLElement;
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveAttribute('for', 'q');
    expect(label).not.toHaveAttribute('role');
    expect(live.tagName).toBe('SPAN');
    expect(live).toHaveAttribute('role', 'status');
  });

  it(c.liveRegionWrapper, () => {
    const { container } = render(LiveRegion, { props: { message: 'Slide 2 of 6' } });
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el).not.toHaveAttribute('role');
    expect(el).toHaveAttribute('aria-live', 'polite');
    expect(el.classList.contains(styles.root as string)).toBe(true);
    expect(el.textContent).toBe('Slide 2 of 6');
  });
});
