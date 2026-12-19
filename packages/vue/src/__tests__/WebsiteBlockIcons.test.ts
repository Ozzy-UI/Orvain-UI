import { render } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import ModalStatusIcon from '../components/blocks/overlay/ModalStatusIcon/ModalStatusIcon.vue';
import PasswordStrength from '../components/PasswordStrength/PasswordStrength.vue';
import RatingBar from '../components/RatingBar/RatingBar.vue';

/* Approved website-blocks icon changes: the components draw the
   orvain.dev glyphs. Mirrors packages/react/src/__tests__/WebsiteBlockIcons.test.tsx. */
const STATUS = {
  error: 'M13.51 2C14.73',
  warning: 'M13.92 21H10.08',
  success: 'M8 12.5L10.5 15L16 9',
  info: 'M12 16V12',
};

const html = (el: Element | null) => el?.innerHTML ?? '';

describe('website-block icons', () => {

  it('ModalStatusIcon status types use the outline glyphs (container and bare)', async () => {
    const { container, rerender } = render(ModalStatusIcon, { props: { type: 'error', container: true } });
    expect(html(container)).toContain(STATUS.error);
    await rerender({ type: 'info', container: false });
    expect(html(container)).toContain(STATUS.info);
  });

  it('an unmet password rule shows an empty outlined circle', () => {
    const { container } = render(PasswordStrength, { props: { strength: 'empty', criteria: ['At least 8 characters'] } });
    expect(html(container)).toContain('r="10"');
  });

  it('the emoji rating bar shows five different faces, angry to grinning', () => {
    const { container } = render(RatingBar, { props: { type: 'emoji' }, attrs: { 'aria-label': 'Rate' } });
    const markup = html(container);
    for (const id of ['angry-odsEmojiFace', 'frowning-odsEmojiFace', 'neutral-odsEmojiFace', '-smiling-odsEmojiFace', 'grinning-smiling-eyes-odsEmojiFace']) {
      expect(markup).toContain(id);
    }
  });

});
