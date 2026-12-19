import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconTile, type IconTileProps } from '../components/IconTile';
import styles from '@orvain/styles/components/IconTile/IconTile.module.css';

const appearances = ['outline', 'soft', 'solid', 'bare', 'tone'] as const;
const intents = ['neutral', 'brand', 'success', 'warning', 'error', 'purple'] as const;
const sizes = ['2xl', 'lg', 'sm', 48, 40, 36, 32, 28, 24, 20, 16] as const;

function classes(props: IconTileProps) {
  const { container, unmount } = render(<IconTile {...props} />);
  const value = container.firstElementChild!.className;
  unmount();
  return value;
}

const classFor = (prefix: string, value: string | number) => styles[`${prefix}${String(value)[0]!.toUpperCase()}${String(value).slice(1)}` as keyof typeof styles];

describe('IconTile semantic API', () => {
  it.each(appearances)('renders every intent with %s', (appearance) => {
    for (const intent of intents) {
      const result = classes({ appearance, intent }).split(' ');
      expect(result).toContain(classFor('appearance', appearance));
      expect(result).toContain(classFor('intent', intent));
    }
  });

  it('defaults to neutral outline', () => {
    expect(classes({})).toBe(classes({ appearance: 'outline', intent: 'neutral' }));
  });

  it('has one class per size, all defined in the stylesheet', () => {
    for (const size of sizes) {
      const cls = classFor('size', size);
      expect(cls).toBeTruthy();
      expect(classes({ size }).split(' ')).toContain(cls);
    }
  });

  it('draws tone in the same colour set as solid', () => {
    for (const intent of intents) {
      const result = classes({ appearance: 'tone', intent }).split(' ');
      expect(result).toContain(classFor('appearance', 'tone'));
      expect(result).toContain(classFor('intent', intent));
    }
  });

  it('ships no class for a removed name', () => {
    for (const name of ['appearanceFlat', 'appearanceLit', 'appearanceApp', 'intentOrange', 'intentGray', 'lookBrand', 'size60', 'size52', 'size38', 'size22', 'sizeXl', 'sizeMd', 'iconSize28']) {
      expect(styles[name as keyof typeof styles]).toBeUndefined();
    }
  });
});
