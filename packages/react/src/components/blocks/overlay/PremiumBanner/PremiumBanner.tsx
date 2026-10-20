import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../../../Icon/IconBase';
import { iconInbox } from '@orvain/icons';
import { useDismissWithExit } from '../../../../internal/useDismissWithExit';
import { FlatButton } from '../../../FlatButton';
import { LinkButton } from '../../../LinkButton';
import { CloseButton } from '../../../../internal/CloseButton';
import styles from '@orvain/styles/components/blocks/overlay/PremiumBanner/PremiumBanner.module.css';
import { FileTypeIcon } from '../../../FileTypeIcon';

export type PremiumBannerIntent = 'info' | 'success' | 'warning' | 'error' | 'update';
export type PremiumBannerAppearance = 'tint' | 'solid' | 'neutral';
export type PremiumBannerComposition = 'content' | 'label';
export type PremiumBannerShape = 'rounded' | 'pill';

export interface PremiumBannerAction {
  label: string;
  onClick: () => void;
}

export interface PremiumBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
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


export const PremiumBanner = forwardRef<HTMLDivElement, PremiumBannerProps>(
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
    const { setRef, dismiss } = useDismissWithExit(ref, onDismiss);
    const role = !live ? undefined : intent === 'error' || intent === 'warning' ? 'alert' : 'status';

    return (
      <div
        ref={setRef}
        role={role}
        data-appearance={appearance}
        data-composition={composition}
        data-shape={shape}
        className={clsx(styles.root, styles[`intent-${intent}`], className)}
        {...rest}
      >
        <span className={styles.icon}>{icon ?? (isLabel ? LABEL_ICON : CONTENT_ICON)}</span>
        <div className={styles.body}>
          {title ? <div className={styles.title}>{title}</div> : null}
          {children ? <div className={styles.text}>{children}</div> : null}
          {!isLabel && (primaryAction || secondaryAction) ? (
            <div className={styles.actions}>
              {primaryAction ? (
                <LinkButton
                  className={styles.link!}
                  defaultUnderline
                  leftIcon={false}
                  rightIcon={false}
                  label={primaryAction.label}
                  onClick={primaryAction.onClick}
                />
              ) : null}
              {secondaryAction ? (
                <LinkButton
                  className={clsx(styles.link, styles.secondary)}
                  leftIcon={false}
                  rightIcon={false}
                  label={secondaryAction.label}
                  onClick={secondaryAction.onClick}
                />
              ) : null}
            </div>
          ) : null}
        </div>
        {!isLabel && action ? <div className={styles.action}>{action}</div> : null}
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
        {onDismiss ? (
          <CloseButton className={styles.dismiss} label="Dismiss" onClick={dismiss} />
        ) : null}
      </div>
    );
  },
);
PremiumBanner.displayName = 'PremiumBanner';
