import { forwardRef } from 'react';
import { Alert, type AlertIntent } from '../Alert';
import type { BannerIntent, BannerProps } from '../Alert/AlertBar';

export type { BannerIntent, BannerAppearance, BannerShape, BannerProps } from '../Alert/AlertBar';

const INTENT: Record<BannerIntent, AlertIntent> = {
  error: 'error',
  warning: 'warning',
  success: 'success',
  information: 'info',
  feature: 'update',
  insight: 'insight',
};

/**
 * @deprecated Use `<Alert look="bar">` (intents `information` → `info`, `feature` → `update`). Kept as a wrapper:
 * it draws exactly the same banner.
 */
export const Banner = forwardRef<HTMLDivElement, BannerProps>(
  (
    {
      intent = 'error',
      appearance = 'filled',
      leftIcon = true,
      description = true,
      linkButton = true,
      dismissIcon = true,
      shape = 'bar',
      ...props
    },
    ref,
  ) => (
    <Alert
      ref={ref}
      look="bar"
      intent={INTENT[intent]}
      appearance={appearance}
      leftIcon={leftIcon}
      description={description}
      linkButton={linkButton}
      dismissIcon={dismissIcon}
      shape={shape}
      {...props}
    />
  ),
);
Banner.displayName = 'Banner';
