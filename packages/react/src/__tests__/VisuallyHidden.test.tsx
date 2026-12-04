import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { VisuallyHidden } from '../components/VisuallyHidden';
import { LiveRegion } from '../components/LiveRegion';
import styles from '@orvain/styles/components/VisuallyHidden/VisuallyHidden.module.css';
import { visuallyHidden as c } from '../../../../tests/cases/VisuallyHidden';

describe(c.name, () => {
  it(c.hidden, () => {
    const { container } = render(<VisuallyHidden>Sending request</VisuallyHidden>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('SPAN');
    expect(el.classList.contains(styles.root as string)).toBe(true);
    expect(el.textContent).toBe('Sending request');
    expect(el).not.toHaveAttribute('aria-live');
  });

  it(c.attrs, () => {
    const { container } = render(
      <VisuallyHidden className="x" data-x="1">
        ID number
      </VisuallyHidden>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('x')).toBe(true);
    expect(el.classList.contains(styles.root as string)).toBe(true);
    expect(el).toHaveAttribute('data-x', '1');
  });
});

describe(`${c.name} live`, () => {
  it(c.live, () => {
    const { container, rerender } = render(<VisuallyHidden live>Slide 1 of 6</VisuallyHidden>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveAttribute('role', 'status');
    expect(el).toHaveAttribute('aria-live', 'polite');
    expect(el.classList.contains(styles.root as string)).toBe(true);
    rerender(<VisuallyHidden live="polite">Slide 2 of 6</VisuallyHidden>);
    expect(container.firstElementChild).toBe(el);
    expect(el.textContent).toBe('Slide 2 of 6');
  });

  it(c.liveAssertive, () => {
    const { container } = render(<VisuallyHidden live="assertive">Upload failed</VisuallyHidden>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el).toHaveAttribute('role', 'alert');
    expect(el).toHaveAttribute('aria-live', 'assertive');
  });

  it(c.liveRole, () => {
    const { container } = render(
      <>
        <VisuallyHidden live="assertive" role="status">Removed</VisuallyHidden>
        <VisuallyHidden live role={null}>Saved</VisuallyHidden>
      </>,
    );
    const [given, bare] = Array.from(container.children) as [HTMLElement, HTMLElement];
    expect(given).toHaveAttribute('role', 'status');
    expect(given).toHaveAttribute('aria-live', 'assertive');
    expect(bare).not.toHaveAttribute('role');
    expect(bare).toHaveAttribute('aria-live', 'polite');
  });

  it(c.as, () => {
    const { container } = render(
      <>
        <VisuallyHidden as="label" htmlFor="q">Search</VisuallyHidden>
        <VisuallyHidden as="span" live>3 results</VisuallyHidden>
      </>,
    );
    const [label, live] = Array.from(container.children) as [HTMLElement, HTMLElement];
    expect(label.tagName).toBe('LABEL');
    expect(label).toHaveAttribute('for', 'q');
    expect(label).not.toHaveAttribute('role');
    expect(live.tagName).toBe('SPAN');
    expect(live).toHaveAttribute('role', 'status');
  });

  it(c.liveRegionWrapper, () => {
    const { container } = render(<LiveRegion message="Slide 2 of 6" />);
    const el = container.firstElementChild as HTMLElement;
    expect(el.tagName).toBe('DIV');
    expect(el).not.toHaveAttribute('role');
    expect(el).toHaveAttribute('aria-live', 'polite');
    expect(el.classList.contains(styles.root as string)).toBe(true);
    expect(el.textContent).toBe('Slide 2 of 6');
  });
});
