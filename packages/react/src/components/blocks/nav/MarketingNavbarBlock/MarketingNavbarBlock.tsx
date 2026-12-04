import { defaultNavbarContent } from '@orvain/utils';
import { MarketingBar, NavbarRoot } from '../NavbarParts';
import type { MarketingNavbarBlockProps } from '../NavbarParts/types';

const NO_IMAGES = {};

/**
 * Marketing navbar, Refined: a white bar whose menus open as one shared panel with a caret, rows with a sliding highlight and a live preview.
 * The menus are the shared panel system of the navbar blocks; navigation follows the
 * WAI-ARIA disclosure pattern. Everything it says is the `content` prop.
 */
export function MarketingNavbarBlock({ content = defaultNavbarContent, images = NO_IMAGES, defaultSignedIn, onNavigate, onSignedInChange, ...rest }: MarketingNavbarBlockProps) {
  return (
    <NavbarRoot look="m0" content={content} images={images} minHeight={640} {...rest}>
      <MarketingBar look="refined" defaultSignedIn={defaultSignedIn} onNavigate={onNavigate} onSignedInChange={onSignedInChange} />
    </NavbarRoot>
  );
}
