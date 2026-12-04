import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { CodeSnippet } from '../components/CodeSnippet';
import { CompactAvatarGroup } from '../components/CompactAvatarGroup';
import { AvatarGroup } from '../components/AvatarGroup';
import { FileTypeIcon, type FileTypeIconType } from '../components/FileTypeIcon';
import snippetStyles from '@orvain/styles/components/CodeSnippet/CodeSnippet.module.css';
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

  it(c.codeSnippetShadow, () => {
    const { container, rerender } = render(<CodeSnippet code="const a = 1;" />);
    expect(container.firstElementChild).not.toHaveClass(cls(snippetStyles, 'flat'));
    rerender(<CodeSnippet code="const a = 1;" shadow={false} />);
    expect(container.firstElementChild).toHaveClass(cls(snippetStyles, 'flat'));
  });

  it(c.avatarGroupShadow, () => {
    const { container, rerender } = render(<AvatarGroup variant="pill" />);
    expect(container.firstElementChild).not.toHaveClass(cls(groupStyles, 'pillFlat'));
    rerender(<AvatarGroup variant="pill" shadow={false} />);
    expect(container.firstElementChild).toHaveClass(cls(groupStyles, 'pillFlat'));
    rerender(<CompactAvatarGroup shadow={false} />);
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
      const { container, unmount } = render(<FileTypeIcon type={type} />);
      expect(container.firstElementChild).toHaveClass(cls(fileStyles, family));
      expect(container.querySelector('svg')).toHaveAttribute('data-type', glyph);
      unmount();
    }
  });

});
