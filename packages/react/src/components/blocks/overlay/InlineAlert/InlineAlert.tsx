import { forwardRef } from 'react';
import { PremiumBanner, type PremiumBannerProps } from '../PremiumBanner';

/** Pass `onDismiss` to show a dismiss button; without it the alert is static. */
export type InlineAlertProps = Omit<PremiumBannerProps, 'action'>;

/** Alert intended for inline use (e.g. inside a form). Static unless `onDismiss` is set. */
export const InlineAlert = forwardRef<HTMLDivElement, InlineAlertProps>(
  (props, ref) => <PremiumBanner ref={ref} {...props} />,
);
InlineAlert.displayName = 'InlineAlert';
