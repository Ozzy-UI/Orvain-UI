import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { KbdKey } from '../components/KbdKey';
import { Highlight } from '../components/Highlight';
import { IconTile } from '../components/IconTile';
import kbd from '@orvain/styles/components/KbdKey/KbdKey.module.css';
import hl from '@orvain/styles/components/Highlight/Highlight.module.css';
import tile from '@orvain/styles/components/IconTile/IconTile.module.css';
import { sharedItemsWave4 as c } from '../../../../tests/cases/SharedItemsWave4';

describe(c.name, () => {
  it(c.kbdQuiet, () => {
    const { container } = render(<KbdKey size="2xs" quiet label="esc" />);
    const cap = container.querySelector('kbd')!;
    expect(cap).toHaveClass(kbd.quiet as string, kbd.size2xs as string);
    expect(cap).toHaveTextContent('esc');
  });

  it(c.kbdQuietOff, () => {
    const { container } = render(<KbdKey size="xs" label="K" />);
    expect(container.querySelector('kbd')).not.toHaveClass(kbd.quiet as string);
  });

  it(c.highlightUnderline, () => {
    const { container } = render(<Highlight tone="underline">ask</Highlight>);
    const mark = container.querySelector('mark')!;
    expect(mark).toHaveClass(hl.root as string, hl.toneUnderline as string);
    expect(mark).toHaveAttribute('data-tone', 'underline');
    expect(mark).toHaveTextContent('ask');
  });

  it(c.iconTileFlatPurple, () => {
    const { container } = render(
      <IconTile appearance="flat" intent="purple" size={32} iconSize={16}>
        <svg />
      </IconTile>,
    );
    const box = container.firstElementChild!;
    expect(box).toHaveClass(tile.appearanceFlat as string, tile.intentPurple as string);
    expect(box).toHaveAttribute('aria-hidden', 'true');
  });
});
