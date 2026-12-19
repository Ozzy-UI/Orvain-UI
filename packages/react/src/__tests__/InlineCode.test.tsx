import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { InlineCode } from '../components/InlineCode';
import styles from '@orvain/styles/components/InlineCode/InlineCode.module.css';
import { inlineCode as c } from '../../../../tests/cases/InlineCode';

describe(c.name, () => {
  it(c.renders, () => {
    const { container } = render(<InlineCode>pnpm dev</InlineCode>);
    const chip = container.querySelector('code') as HTMLElement;
    expect(chip).not.toBeNull();
    expect(chip.textContent).toBe('pnpm dev');
    expect(chip.classList.contains(styles.root as string)).toBe(true);
    for (const k of ['sizeSm', 'sizeMd', 'toneSuccess', 'toneError'] as const) expect(chip.classList.contains(styles[k] as string)).toBe(false);
  });

  it(c.sizes, () => {
    const map = { sm: styles.sizeSm, md: styles.sizeMd } as const;
    for (const [size, cls] of Object.entries(map)) {
      const chip = render(<InlineCode size={size as keyof typeof map}>main</InlineCode>).container.querySelector('code') as HTMLElement;
      expect(chip.classList.contains(cls as string)).toBe(true);
    }
  });

  it(c.tones, () => {
    const map = { success: styles.toneSuccess, error: styles.toneError } as const;
    for (const [tone, cls] of Object.entries(map)) {
      const chip = render(<InlineCode tone={tone as keyof typeof map}>200</InlineCode>).container.querySelector('code') as HTMLElement;
      expect(chip.classList.contains(cls as string)).toBe(true);
    }
    const neutral = render(<InlineCode tone="neutral">x</InlineCode>).container.querySelector('code') as HTMLElement;
    expect(neutral.classList.contains(styles.toneSuccess as string)).toBe(false);
    expect(neutral.classList.contains(styles.toneError as string)).toBe(false);
  });

  it(c.passThrough, () => {
    const chip = render(
      <InlineCode className="mine" title="branch">
        main
      </InlineCode>,
    ).container.querySelector('code') as HTMLElement;
    expect(chip.classList.contains('mine')).toBe(true);
    expect(chip.getAttribute('title')).toBe('branch');
  });
});
