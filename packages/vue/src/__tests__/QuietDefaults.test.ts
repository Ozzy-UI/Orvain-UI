import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import { AvatarGroup } from '../components/AvatarGroup';
import { FileTypeIcon } from '../components/FileTypeIcon';
import type { FileTypeIconType } from '../components/FileTypeIcon/FileTypeIcon.vue';
import groupStyles from '@orvain/styles/components/AvatarGroup/AvatarGroup.module.css';
import fileStyles from '@orvain/styles/components/FileTypeIcon/FileTypeIcon.module.css';
import { quietDefaults as c } from '../../../../tests/cases/QuietDefaults';
import { stylesSrc } from '../../../../tests/setup/styles-src';
import { cls } from './utils';

/* jsdom does not lay out or apply :hover, so the stylesheet rules are pinned. */
function ruleBody(file: string, selector: string): string {
  const css = readFileSync(join(stylesSrc, 'components', file), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  for (const [, selectors, body] of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    if (selectors!.split(',').map((s) => s.trim()).includes(selector)) return body!;
  }
  throw new Error(`no rule ${selector} in ${file}`);
}

const NEW_TYPES: [FileTypeIconType, string, string][] = [
  ['WAV', 'fiAudio', 'wav'], ['M4A', 'fiAudio', 'mp3'], ['MP4', 'fiVideo', 'avi'], ['SRT', 'fiDoc', 'txt'],
  ['CSV', 'fiSheet', 'csv'], ['JSON', 'fiCode', 'code'], ['SQL', 'fiCode', 'code'], ['PARQUET', 'fiSheet', 'csv'],
];

describe(c.name, () => {

  it(c.avatarGroupShadow, async () => {
    const { container, rerender } = render(AvatarGroup, { props: { variant: 'pill' } });
    expect(container.firstElementChild).not.toHaveClass(cls(groupStyles, 'pillFlat'));
    await rerender({ shadow: false });
    expect(container.firstElementChild).toHaveClass(cls(groupStyles, 'pillFlat'));
  });

  it(c.cardHover, () => {
    const hover = ruleBody('Card/Card.module.css', '.interactive:hover');
    expect(hover).not.toMatch(/transform|box-shadow/);
  });

  it(c.buttonBoxSizing, () => {
    const flat = readFileSync(join(stylesSrc, 'components/FlatButton/FlatButton.module.css'), 'utf8');
    expect(flat).toMatch(/\.button \{[^}]*box-sizing: border-box/);
    const skeuo = readFileSync(join(stylesSrc, 'components/FlatButton/FlatButtonRaised.module.css'), 'utf8');
    expect(skeuo).toMatch(/\.button \{[^}]*box-sizing: border-box/);
  });

  it(c.tertiaryHover, () => {
    const css = readFileSync(join(stylesSrc, 'components/FlatButton/FlatButton.module.css'), 'utf8');
    expect(css).not.toMatch(/\.intentNeutral\.variantTertiary:where\(:hover/);
    expect(css).toMatch(/\.surfaceRaised[^{]*:where\(:hover[^{]*\{[^}]*overlay-light-x2/);
    expect(css).toMatch(/\.surfaceRaised[^{]*:where\(:active[^{]*\{[^}]*overlay-soft/);
  });

  it(c.fileTypes, () => {
    for (const [type, family, glyph] of NEW_TYPES) {
      const { container, unmount } = render(FileTypeIcon, { props: { type } });
      expect(container.firstElementChild).toHaveClass(cls(fileStyles, family));
      expect(container.querySelector('svg')).toHaveAttribute('data-type', glyph);
      unmount();
    }
  });

});
