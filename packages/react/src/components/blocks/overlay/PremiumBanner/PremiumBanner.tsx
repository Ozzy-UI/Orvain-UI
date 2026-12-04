import { forwardRef } from 'react';
import { Alert } from '../../../Alert';
import type { PremiumBannerProps } from '../../../Alert/AlertTint';

export type {
  PremiumBannerProps,
  PremiumBannerIntent,
  PremiumBannerAppearance,
  PremiumBannerComposition,
  PremiumBannerShape,
  PremiumBannerAction,
} from '../../../Alert/AlertTint';

/**
 * @deprecated Use `<Alert>` (its default `tint` look is this inline alert). Kept as a wrapper: it draws exactly the
 * same alert.
 */
export const PremiumBanner = forwardRef<HTMLDivElement, PremiumBannerProps>(
  ({ intent = 'info', appearance = 'tint', composition = 'content', ...props }, ref) => (
    <Alert ref={ref} intent={intent} appearance={appearance} composition={composition} {...props} />
  ),
);
PremiumBanner.displayName = 'PremiumBanner';
