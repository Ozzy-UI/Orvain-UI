import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconInbox } from '@orvain/icons';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import { AlertBar, type BannerIntent } from './AlertBar';
import { FlatButton } from '../FlatButton';
import { Link } from '../Link';
import { CloseButton } from '../../internal/CloseButton';
import { useMessages } from '../../internal/useMessages';
import { enCommon } from '@orvain/utils';
import { FileTypeIcon } from '../FileTypeIcon';
import styles from '@orvain/styles/components/Alert/AlertTint.module.css';

export type PremiumBannerIntent = 'info' | 'success' | 'warning' | 'error' | 'update';
export type PremiumBannerAppearance = 'tint' | 'solid' | 'neutral';
export type PremiumBannerComposition = 'content' | 'label';
export type PremiumBannerShape = 'rounded' | 'pill';

export interface PremiumBannerAction {
  label: string;
  onClick: () => void;
}

export interface AlertTintProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  intent?: PremiumBannerIntent;
  /** Figma "🎨 Appearance" axis. Defaults to `tint`. */
  appearance?: PremiumBannerAppearance;
  /** Figma "🧩 Composition" axis. Defaults to `content`. */
  composition?: PremiumBannerComposition;
  /** Figma "📐 Shape" axis — rounded (default) or pill. */
  shape?: PremiumBannerShape;
  title?: ReactNode;
  /** Body content. */
  children?: ReactNode;
  /** Optional action slot (right side). Ignored for `composition="label"`. */
  action?: ReactNode;
  /** Primary link action, rendered in the actions row (`composition="content"`)
   *  or as the Label button (`composition="label"`). */
  primaryAction?: PremiumBannerAction;
  /** Secondary link action, rendered next to `primaryAction`. `composition="content"` only. */
  secondaryAction?: PremiumBannerAction;
  /** Show a dismiss button. */
  onDismiss?: () => void;
  /** Leading icon override (defaults to Figma's composition glyph: inbox for Label, XLS document for Content Heavy). */
  icon?: ReactNode;
  /** Marks the alert as a live region (`status`/`alert`). Static inline alerts
   *  should leave this unset — they should not interrupt assistive tech. */
  live?: boolean;
}

/** @deprecated Use `AlertProps`. */
export type PremiumBannerProps = AlertTintProps;

/**
 * Figma 4878:20555 draws one glyph per composition, never one per intent:
 * - Label (Rounded / Pill): `Icons/inbox`, 24px, stroke 1.5, in the intent
 *   colour (same on Tint, Solid and Neutral; the tile stays white).
 * - Content Heavy: the multi-colour "File Upload Icons" XLS document
 *   illustration (21.195px), identical for every intent and appearance. Stored
 *   (website: the bare XLS FileTypeIcon glyph).
 */
const LABEL_ICON = <IconBase icon={iconInbox} size={24} />;
// Website: the bare 38px XLS file glyph (no tile).
const CONTENT_ICON = <FileTypeIcon className={styles.illustration} type="XLS" size={38} />;

/* The Banner intent behind each alert intent (its default live role and
   palette); the alert's own stylesheet paints the surface. */
const BANNER_INTENT: Record<PremiumBannerIntent, BannerIntent> = {
  info: 'information',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'feature',
};

export const AlertTint = forwardRef<HTMLDivElement, AlertTintProps>(
  (
    {
      intent = 'info',
      appearance = 'tint',
      composition = 'content',
      shape,
      title,
      children,
      action,
      primaryAction,
      secondaryAction,
      onDismiss,
      icon,
      live,
      className,
      ...rest
    },
    ref,
  ) => {
    const isLabel = composition === 'label';
    const t = useMessages(enCommon);
    const { setRef, dismiss } = useDismissWithExit(ref, onDismiss);
    // Static unless `live`: an empty role tells Banner to set none.
    const role = !live ? '' : intent === 'error' || intent === 'warning' ? 'alert' : 'status';
    const trailing =
      (!isLabel && action) || (isLabel && primaryAction) || onDismiss ? (
        <>
          {!isLabel && action ? <span className={styles.action}>{action}</span> : null}
          {isLabel && primaryAction ? (
            <FlatButton
              className={styles.button}
              variant="secondary"
              intent="neutral"
              size="xs"
              pill={shape === 'pill'}
              leftIcon={false}
              rightIcon={false}
              label={primaryAction.label}
              onClick={primaryAction.onClick}
            />
          ) : null}
          {onDismiss ? <CloseButton className={styles.dismiss} label={t('common.dismiss')} onClick={dismiss} /> : null}
        </>
      ) : null;

    // Built on Banner (card shape): Banner gives the surface, the live role and
    // the action row; the icon tile, title, body and link actions are the
    // alert's own, laid out in Banner's title slot.
    return (
      <AlertBar
        ref={setRef}
        shape="card"
        intent={BANNER_INTENT[intent]}
        role={role}
        intentLabel=""
        leftIcon={false}
        description={false}
        linkButton={false}
        dismissIcon={false}
        data-appearance={appearance}
        data-composition={composition}
        data-shape={shape}
        className={clsx(styles.root, styles[`intent-${intent}`], className)}
        title={
          <span className={styles.row}>
            <span className={styles.icon}>{icon ?? (isLabel ? LABEL_ICON : CONTENT_ICON)}</span>
            <span className={styles.body}>
              {title ? <span className={styles.title}>{title}</span> : null}
              {children ? <span className={styles.text}>{children}</span> : null}
              {!isLabel && (primaryAction || secondaryAction) ? (
                <span className={styles.actions}>
                  {primaryAction ? (
                    <Link
                      variant="standalone"
                      className={styles.link!}
                      underline="always"
                      leadingIcon="none"
                      trailingIcon="none"
                      onClick={primaryAction.onClick}
                    >
                      {primaryAction.label}
                    </Link>
                  ) : null}
                  {secondaryAction ? (
                    <Link
                      variant="standalone"
                      className={clsx(styles.link, styles.secondary)}
                      leadingIcon="none"
                      trailingIcon="none"
                      onClick={secondaryAction.onClick}
                    >
                      {secondaryAction.label}
                    </Link>
                  ) : null}
                </span>
              ) : null}
            </span>
          </span>
        }
        action={trailing}
        {...rest}
      />
    );
  },
);
AlertTint.displayName = 'AlertTint';
