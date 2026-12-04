import {
  forwardRef,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { OrvainMessageKey } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { iconAlertTriangle, iconCheckCircleSolid, iconChevronRightSoft, iconCloseCircleSolid, iconHappy, iconInfoCircle, iconAiSparkleRounded } from '@orvain/icons';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import { enCommon, enNavigationBanner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { Link } from '../Link';
import { CloseButton } from '../../internal/CloseButton';
import styles from '@orvain/styles/components/Alert/AlertBar.module.css';

/** Figma "🚦 Status" plus the code-only `insight`: one AI-written sentence (sparkle glyph, AI accent tint). */
export type BannerIntent = 'error' | 'warning' | 'success' | 'information' | 'feature' | 'insight';
export type BannerAppearance = 'filled' | 'light' | 'lighter' | 'stroke';
/** `bar` = Figma's full-width page banner; `card` = the website's inline tip
 *  (24px radius, left-aligned, status icon in a white 38px chip). */
export type BannerShape = 'bar' | 'card';

export interface AlertBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "🚦 Status" axis. */
  intent?: BannerIntent;
  /** Figma "🎨 Appearance" axis. */
  appearance?: BannerAppearance;
  /** Figma "✏️ Edit Text" — banner title. */
  title?: ReactNode;
  /** Figma "Left Icon" axis — show the leading status icon. */
  leftIcon?: boolean;
  /** Override the intent's default left icon. */
  swapLeftIcon?: ReactNode | null;
  /** Figma "Description" axis — show the description segment. */
  description?: boolean;
  /** Figma "✏️ Edit Description" — description text. */
  descriptionText?: ReactNode;
  /** Figma "Link Button" axis — show the trailing action button. */
  linkButton?: boolean;
  /** Action button label. */
  actionLabel?: ReactNode;
  /** Action button click handler. */
  onAction?: MouseEventHandler<HTMLButtonElement>;
  /** Any action after the text, e.g. a round icon button (↗) instead of the text link. */
  action?: ReactNode;
  /** Figma "Dismiss Icon" axis — show the dismiss button. */
  dismissIcon?: boolean;
  /** Dismiss button click handler. */
  onDismiss?: () => void;
  /** Accessible name for the icon-only dismiss button. Default `common.dismiss` ("Dismiss"). */
  dismissAriaLabel?: string;
  /**
   * Visually hidden prefix read before the title ("Error: …") so screen
   * readers hear the intent, which is otherwise shown only by colour and
   * icon. Defaults to the intent name (`navigation.banner.<intent>`); pass `''` to omit.
   */
  intentLabel?: string;
  /** `bar` (default, Figma) or `card` (website inline tip).
   *  @default 'bar' */
  shape?: BannerShape;
  /** Live-region role. Defaults to `alert` for errors and `status` otherwise; pass `''` for none (a static tip). */
  role?: string | undefined;
  className?: string | undefined;
}

/** @deprecated Use `AlertProps` with `look="bar"`. */
export type BannerProps = AlertBarProps;

const INTENT_CLASS: Record<BannerIntent, string> = {
  error:       styles.intentError!,
  warning:     styles.intentWarning!,
  success:     styles.intentSuccess!,
  information: styles.intentInformation!,
  feature:     styles.intentFeature!,
  insight:     styles.intentInsight!,
};

const APPEARANCE_CLASS: Record<BannerAppearance, string> = {
  filled:  styles.appFilled!,
  light:   styles.appLight!,
  lighter: styles.appLighter!,
  stroke:  styles.appStroke!,
};

const INTENT_LABEL_KEY = {
  error:       'navigation.banner.error',
  warning:     'navigation.banner.warning',
  success:     'navigation.banner.success',
  information: 'navigation.banner.information',
  feature:     'navigation.banner.feature',
  insight:     'navigation.banner.insight',
} as const satisfies Record<BannerIntent, OrvainMessageKey>;

/*
 * The status icons come from the icon set (24px grid), stroked at 1.8 so they draw 1.5px at 20px.
 * Success and Error are the set's filled discs: the check / X is a hole, and `discKnock` paints
 * --ban-knock behind it (intent colour on the white Filled disc, white on the intent-coloured disc elsewhere).
 */

/**
 * Default status icon per intent. Success uses Figma's check-circle; Error
 * uses an x-circle (QA review: a check says "done"); Feature uses the happy face on
 * every appearance — Figma's Feature/Filled layer is filled white by mistake
 * and exports as a plain disc, the intended glyph is the outline face.
 */
function DefaultLeftIcon({ intent }: { intent: BannerIntent }) {
  if (intent === 'warning') return <IconBase icon={iconAlertTriangle} size={20} strokeWidth={1.8} />;
  if (intent === 'information') return <IconBase icon={iconInfoCircle} size={20} strokeWidth={1.8} />;
  // `happy` is drawn on a 14.33 grid: 1.075 there is 1.5px at 20px.
  if (intent === 'feature') return <IconBase icon={iconHappy} size={20} strokeWidth={1.075} />;
  if (intent === 'insight') return <IconBase icon={iconAiSparkleRounded} size={20} strokeWidth={1.8} />;
  // Error is an x-circle (QA review: a check says "done").
  return <IconBase icon={intent === 'error' ? iconCloseCircleSolid : iconCheckCircleSolid} size={20} strokeWidth={1.8} className={styles.discKnock} />;
}

// Internal: the `bar` look of Alert (and the surface under its `tint` look). A full-width page banner or an inline card tip: status icon, title,
// description, a link or action and a dismiss button. `intent="insight"` is the
// one-sentence AI insight callout.
export const AlertBar = forwardRef<HTMLDivElement, AlertBarProps>((props, ref) => {
  const {
    intent = 'error',
    appearance = 'filled',
    title,
    leftIcon = true,
    swapLeftIcon = null,
    description = true,
    descriptionText,
    linkButton = true,
    actionLabel,
    onAction,
    action,
    dismissIcon = true,
    onDismiss,
    dismissAriaLabel: dismissAriaLabelProp,
    intentLabel: intentLabelProp,
    shape = 'bar',
    className,
    role,
    ...rest
  } = props;

  const t = useMessages(enCommon, enNavigationBanner);
  const dismissAriaLabel = dismissAriaLabelProp ?? t('common.dismiss');
  const intentLabel = intentLabelProp ?? t(INTENT_LABEL_KEY[intent]);
  const showLeftIcon = leftIcon || swapLeftIcon != null;
  const { setRef, dismiss } = useDismissWithExit(ref, onDismiss);

  return (
    <div
      ref={setRef}
      role={role === '' ? undefined : (role ?? (intent === 'error' ? 'alert' : 'status'))}
      className={clsx(styles.root, INTENT_CLASS[intent], APPEARANCE_CLASS[appearance], shape === 'card' && styles.shapeCard, className)}
      {...rest}
    >
      {showLeftIcon && (
        <span className={styles.icon} aria-hidden="true">
          {swapLeftIcon ?? <DefaultLeftIcon intent={intent} />}
        </span>
      )}
      <div className={styles.text}>
        <span className={styles.title}>
          {intentLabel && <span className={styles.srOnly}>{`${intentLabel}: `}</span>}
          {title}
        </span>
        {description && descriptionText != null && (
          <>
            <span className={styles.separator} aria-hidden="true">{'∙'}</span>
            <span className={styles.description}>{descriptionText}</span>
          </>
        )}
      </div>
      {action != null ? <span className={styles.actionSlot}>{action}</span> : null}
      {linkButton && actionLabel != null && (
        <Link
          variant="standalone"
          className={styles.action!}
          underline="always"
          leadingIcon="none"
          trailingIcon={<IconBase icon={iconChevronRightSoft} size={20} strokeWidth={1.8} />}
          onClick={onAction}
        >
          {actionLabel}
        </Link>
      )}
      {dismissIcon && (
        <CloseButton className={styles.dismiss} label={dismissAriaLabel} onClick={dismiss} />
      )}
    </div>
  );
});

AlertBar.displayName = 'AlertBar';
