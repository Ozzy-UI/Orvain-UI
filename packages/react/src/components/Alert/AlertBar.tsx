import {
  forwardRef,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { OrvainMessageKey } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { iconChevronRightSoft } from '@orvain/icons';
import { ALERT_CARD_GLYPHS, STATUS_GLYPH } from './glyphs';
import { AiMark } from '../AiMark';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import { enCommon, enNavigationBanner } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { Link } from '../Link';
import { CloseButton } from '../../internal/CloseButton';
import styles from '@orvain/styles/components/Alert/AlertBar.module.css';

/** Figma "🚦 Status" plus the code-only `insight`: one AI-written sentence (the AI Star mark, AI accent tint). */
export type BannerIntent = 'error' | 'warning' | 'success' | 'information' | 'feature' | 'insight';
/** `soft` (default): the lightest grey bar. `solid`: the bar filled with the status colour, for loud page-wide news. */
export type BannerAppearance = 'soft' | 'solid';

export interface AlertBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Figma "🚦 Status" axis. */
  intent?: BannerIntent;
  /** `soft` (default) or `solid`. */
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
  /** Live-region role. Defaults to `alert` for errors and `status` otherwise; pass `''` for none (a static tip). */
  role?: string | undefined;
  className?: string | undefined;
}

const INTENT_CLASS: Record<BannerIntent, string> = {
  error:       styles.intentError!,
  warning:     styles.intentWarning!,
  success:     styles.intentSuccess!,
  information: styles.intentInformation!,
  feature:     styles.intentFeature!,
  insight:     styles.intentInsight!,
};

const APPEARANCE_CLASS: Record<BannerAppearance, string> = {
  soft:  styles.appSoft!,
  solid: styles.appSolid!,
};

const INTENT_LABEL_KEY = {
  error:       'navigation.banner.error',
  warning:     'navigation.banner.warning',
  success:     'navigation.banner.success',
  information: 'navigation.banner.information',
  feature:     'navigation.banner.feature',
  insight:     'navigation.banner.insight',
} as const satisfies Record<BannerIntent, OrvainMessageKey>;

/* The banner draws the same status set as the alert cards and toasts (one icon per case), a little larger. */
const BAR_GLYPH: Record<Exclude<BannerIntent, 'insight'>, keyof typeof ALERT_CARD_GLYPHS> = {
  information: STATUS_GLYPH.info,
  success: STATUS_GLYPH.success,
  warning: STATUS_GLYPH.warning,
  error: STATUS_GLYPH.error,
  feature: STATUS_GLYPH.update,
};

function DefaultLeftIcon({ intent }: { intent: BannerIntent }) {
  if (intent === 'insight') return <AiMark appearance="star" size="xs" />;
  return <IconBase icon={ALERT_CARD_GLYPHS[BAR_GLYPH[intent]]} size={20} strokeWidth={1.6} />;
}

// Internal: the `bar` look of Alert. A full-width page banner: status icon, title,
// description, a link or action and a dismiss button. `intent="insight"` is the
// one-sentence AI insight callout. Hook: `data-stack="narrow"` on it stacks it as on a phone when its container is 480px or less.
export const AlertBar = forwardRef<HTMLDivElement, AlertBarProps>((props, ref) => {
  const {
    intent = 'error',
    appearance = 'soft',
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
      className={clsx(styles.root, INTENT_CLASS[intent], APPEARANCE_CLASS[appearance], className)}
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
