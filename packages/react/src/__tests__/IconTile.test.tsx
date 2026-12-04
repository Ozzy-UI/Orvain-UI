import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { IconTile, type IconTileProps, type IconTileAppearance, type IconTileIntent } from '../components/IconTile';
import styles from '@orvain/styles/components/IconTile/IconTile.module.css';

const appearances = ['outline', 'soft', 'solid', 'bare'] as const;
const intents = ['neutral', 'brand', 'success', 'warning', 'error', 'purple', 'orange'] as const;
const appearanceAliases = {
  stroke: 'outline', lighter: 'soft', 'icon-only': 'bare',
  'outline-white': 'outline', 'white-shadow': 'outline', ghost: 'soft',
  'ghost-outline': 'outline', 'solid-outline': 'solid', fancy: 'solid',
} as const;
const intentAliases = { gray: 'neutral', black: 'neutral', light: 'neutral', red: 'error', green: 'success', yellow: 'warning' } as const;

function classes(props: IconTileProps) {
  const { container, unmount } = render(<IconTile {...props} />);
  const value = container.firstElementChild!.className;
  unmount();
  return value;
}

const classFor = (prefix: string, value: string) => styles[`${prefix}${value[0]!.toUpperCase()}${value.slice(1)}` as keyof typeof styles];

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

  it.each(Object.entries(appearanceAliases))('maps legacy appearance %s to %s', (alias, canonical) => {
    for (const intent of intents) {
      expect(classes({ appearance: alias as IconTileAppearance, intent }))
        .toBe(classes({ appearance: canonical, intent }));
    }
  });

  it.each(Object.entries(intentAliases))('maps legacy intent %s to %s', (alias, canonical) => {
    for (const appearance of appearances) {
      expect(classes({ appearance, intent: alias as IconTileIntent }))
        .toBe(classes({ appearance, intent: canonical }));
    }
  });

  it.each(['flat', 'app', 'lit', 'tone'] as const)('keeps the %s special look', (appearance) => {
    expect(classes({ appearance }).split(' ')).toContain(classFor('appearance', appearance));
  });

  it.each(['flat', 'app', 'lit', 'tone'] as const)('keeps a face per intent name on %s', (appearance) => {
    for (const intent of [...intents, ...Object.keys(intentAliases)] as IconTileIntent[]) {
      expect(classes({ appearance, intent }).split(' ')).toContain(classFor('look', intent));
    }
    expect(classes({ appearance, intent: 'light' })).not.toBe(classes({ appearance, intent: 'neutral' }));
    expect(classes({ appearance })).toBe(classes({ appearance, intent: 'gray' }));
  });

  it('gives the main looks no special face', () => {
    expect(classes({ appearance: 'solid', intent: 'light' }).split(' ')).not.toContain(classFor('look', 'light'));
  });
});
