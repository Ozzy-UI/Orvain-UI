import {
  forwardRef,
  type HTMLAttributes,
  type MouseEventHandler,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { IconBase } from '../Icon/IconBase';
import { iconAlertTriangle } from '@orvain/icons';
import { useDismissWithExit } from '../../internal/useDismissWithExit';
import { LinkButton } from '../LinkButton';
import { CloseButton } from '../../internal/CloseButton';
import styles from '@orvain/styles/components/Banner/Banner.module.css';

export type BannerIntent = 'error' | 'warning' | 'success' | 'information' | 'feature';
export type BannerAppearance = 'filled' | 'light' | 'lighter' | 'stroke';
/** `bar` = Figma's full-width page banner; `card` = the website's inline tip
 *  (24px radius, left-aligned, status icon in a white 38px chip). */
export type BannerShape = 'bar' | 'card';

export interface BannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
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
  /** Figma "Dismiss Icon" axis — show the dismiss button. */
  dismissIcon?: boolean;
  /** Dismiss button click handler. */
  onDismiss?: () => void;
  /** Accessible name for the icon-only dismiss button. */
  dismissAriaLabel?: string;
  /**
   * Visually hidden prefix read before the title ("Error: …") so screen
   * readers hear the intent, which is otherwise shown only by colour and
   * icon. Defaults to the intent name; pass `''` to omit.
   */
  intentLabel?: string;
  /** `bar` (default, Figma) or `card` (website inline tip).
   *  @default 'bar' */
  shape?: BannerShape;
  className?: string;
}

const INTENT_CLASS: Record<BannerIntent, string> = {
  error:       styles.intentError!,
  warning:     styles.intentWarning!,
  success:     styles.intentSuccess!,
  information: styles.intentInformation!,
  feature:     styles.intentFeature!,
};

const APPEARANCE_CLASS: Record<BannerAppearance, string> = {
  filled:  styles.appFilled!,
  light:   styles.appLight!,
  lighter: styles.appLighter!,
  stroke:  styles.appStroke!,
};

const INTENT_LABEL: Record<BannerIntent, string> = {
  error:       'Error',
  warning:     'Warning',
  success:     'Success',
  information: 'Information',
  feature:     'Feature',
};

/*
 * Figma's Banner icons are drawn on a 20px grid with 1.5px strokes — the
 * shared @orvain/icons glyphs are 24px-grid and render larger / thinner when
 * scaled to 20px, so the banner inlines Figma's own paths. The warning
 * triangle is the registry's `alert-triangle`, stroked at 1.8 so it draws
 * 1.5px at 20px like the others.
 */
const SVG_PROPS = {
  width: 20,
  height: 20,
  viewBox: '0 0 20 20',
  fill: 'none',
  'aria-hidden': true,
  focusable: false,
} as const;

/**
 * Figma "Icons/check-circle": a filled disc with a 1.5px check knocked out.
 * The check is painted in --ban-knock (intent colour on the white Filled
 * disc, white on the intent-coloured disc elsewhere).
 */
function CheckCircleIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path
        d="M18.33 10A8.33 8.33 0 1 0 1.67 10a8.33 8.33 0 0 0 16.66 0Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <path
        d="M6.67 10.42 8.82 12.57c.18.18.48.16.63-.05l3.88-5.44"
        style={{ stroke: 'var(--ban-knock)' }}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Error glyph: same filled disc with a 1.5px X knocked out in --ban-knock.
 * The QA review recommends an x-circle over Figma's check-circle on Error —
 * a check reads as "done". Drawn on the 20px grid to match the check-circle.
 */
function XCircleIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path
        d="M18.33 10A8.33 8.33 0 1 0 1.67 10a8.33 8.33 0 0 0 16.66 0Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <path
        d="M12.5 7.5 7.5 12.5M12.5 12.5 7.5 7.5"
        style={{ stroke: 'var(--ban-knock)' }}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoCircleIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path
        d="M18.33 10A8.33 8.33 0 1 0 1.67 10a8.33 8.33 0 0 0 16.66 0Z"
        stroke="currentColor"
        strokeWidth={1.5}
      />
      <path d="M10 9.17v4.58" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" />
      <circle cx={10} cy={6.67} r={0.83} fill="currentColor" />
    </svg>
  );
}

/** Figma "Icons/happy" — outline face, r 8.33, 1.5px stroke (Feature, every appearance). */
function HappyIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path
        transform="translate(1.0417 1.0417) scale(1.25)"
        d="M4.5 9.16667C5.10808 9.97627 6.0762 10.5 7.16667 10.5C8.25713 10.5 9.22527 9.97627 9.83333 9.16667M9.16667 4.5C9.16667 4.5 8.5 5.16667 8.5 5.83333C9 5.16667 10 5.16667 10.5 5.83333M5.16667 4.5C5.16667 4.5 5.83333 5.16667 5.83333 5.83333C5.33333 5.16667 4.33333 5.16667 3.83333 5.83333M13.8333 7.16667C13.8333 10.8486 10.8486 13.8333 7.16667 13.8333C3.48477 13.8333 0.5 10.8486 0.5 7.16667C0.5 3.48477 3.48477 0.5 7.16667 0.5C10.8486 0.5 13.8333 3.48477 13.8333 7.16667Z"
        stroke="currentColor"
        strokeWidth={1.2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronRightIcon() {
  return (
    <svg {...SVG_PROPS}>
      <path
        d="M8.33 5.83 11.91 9.41a.83.83 0 0 1 0 1.18L8.33 14.17"
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * Default status icon per intent. Success uses Figma's check-circle; Error
 * uses an x-circle (QA review: a check says "done"); Feature uses the happy face on
 * every appearance — Figma's Feature/Filled layer is filled white by mistake
 * and exports as a plain disc, the intended glyph is the outline face.
 */
function DefaultLeftIcon({ intent }: { intent: BannerIntent }) {
  if (intent === 'warning') return <IconBase icon={iconAlertTriangle} size={20} strokeWidth={1.8} />;
  if (intent === 'information') return <InfoCircleIcon />;
  if (intent === 'feature') return <HappyIcon />;
  if (intent === 'error') return <XCircleIcon />;
  return <CheckCircleIcon />;
}

export const Banner = forwardRef<HTMLDivElement, BannerProps>((props, ref) => {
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
    dismissIcon = true,
    onDismiss,
    dismissAriaLabel = 'Dismiss',
    intentLabel = INTENT_LABEL[intent],
    shape = 'bar',
    className,
    role,
    ...rest
  } = props;

  const showLeftIcon = leftIcon || swapLeftIcon != null;
  const { setRef, dismiss } = useDismissWithExit(ref, onDismiss);

  return (
    <div
      ref={setRef}
      role={role ?? (intent === 'error' ? 'alert' : 'status')}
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
      {linkButton && actionLabel != null && (
        <LinkButton
          className={styles.action!}
          defaultUnderline
          leftIcon={false}
          swapRightIcon={<ChevronRightIcon />}
          onClick={onAction}
        >
          {actionLabel}
        </LinkButton>
      )}
      {dismissIcon && (
        <CloseButton className={styles.dismiss} label={dismissAriaLabel} onClick={dismiss} />
      )}
    </div>
  );
});

Banner.displayName = 'Banner';
