import { forwardRef, type HTMLAttributes, type MouseEventHandler, type ReactNode } from 'react';
import { AlertBar, type BannerAppearance, type BannerIntent, type BannerShape } from './AlertBar';
import { AlertTint, type PremiumBannerAppearance, type PremiumBannerIntent, type PremiumBannerShape } from './AlertTint';
import { AlertCard, type AlertActionsPlacement, type AlertCardStatus, type AlertExpandable } from './AlertCard';
import { AlertInsight } from './AlertInsight';

/**
 * `tint` (default): the inline alert, a tinted card with a white icon chip, title, body and link actions.
 * `bar`: the full-width page banner (Figma "Banner"), one line with icon, title, description, link and ×.
 * `card`: a white raised card with a 32px tinted status square, pill actions, an optional expandable body.
 * `wash`: the same card tinted in the status colour, with a solid status square.
 * `insight`: a raised insight card with a 40px solid square, one title and one line.
 */
export type AlertLook = 'tint' | 'bar' | 'card' | 'wash' | 'insight';
/** The status. `update` is the feature / what's-new intent; `insight` the one-sentence AI insight. */
export type AlertIntent = 'info' | 'success' | 'warning' | 'error' | 'update' | 'insight';
/** `tint` look: `tint` · `solid` · `neutral`. `bar` look: `filled` · `light` · `lighter` · `stroke`. */
export type AlertAppearance = 'tint' | 'solid' | 'neutral' | 'filled' | 'light' | 'lighter' | 'stroke';
/** `tint` look: `content` (title, body, link actions) or `label` (one line with a small button). */
export type AlertComposition = 'content' | 'label';
/** `tint` look: `rounded` · `pill`. `bar` look: `bar` (full width) · `card` (the inline tip). */
export type AlertShape = 'rounded' | 'pill' | 'bar' | 'card';
export type { AlertActionsPlacement, AlertExpandable };

export interface AlertAction {
  label: string;
  onClick: () => void;
}

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Which alert to draw. Default `tint`. */
  look?: AlertLook;
  /** Status. Default per look: `info` (tint, card, wash, insight), `error` (bar). */
  intent?: AlertIntent;
  /** `tint` and `bar` looks. Default `tint` / `filled`. */
  appearance?: AlertAppearance;
  /** `tint` look. Default `content`. */
  composition?: AlertComposition;
  /** `tint` and `bar` looks. */
  shape?: AlertShape;
  /** Title line. */
  title?: ReactNode;
  /** Body content (`tint`, `card`, `wash`, `insight`). */
  children?: ReactNode;
  /** Slot after the text: `tint` (content composition) and `bar`. */
  action?: ReactNode;
  /** `tint` look: primary link action, or the Label button. */
  primaryAction?: AlertAction;
  /** `tint` look: secondary link action. */
  secondaryAction?: AlertAction;
  /** The × was pressed. `tint` shows the × only when this is set. */
  onDismiss?: () => void;
  /** Leading icon override. */
  icon?: ReactNode;
  /** `tint` look: make it a live region (`status` / `alert`). */
  live?: boolean;

  /** `bar` look: show the leading status icon. Default true. */
  leftIcon?: boolean;
  /** `bar` look: replaces the status icon. */
  swapLeftIcon?: ReactNode | null;
  /** `bar` look: show the description. Default true. */
  description?: boolean;
  /** `bar` look: description text. */
  descriptionText?: ReactNode;
  /** `bar` look: show the trailing link button. Default true. */
  linkButton?: boolean;
  /** `bar` look: link button label. */
  actionLabel?: ReactNode;
  /** `bar` look: link button click. */
  onAction?: MouseEventHandler<HTMLButtonElement>;
  /** `bar`, `card`, `wash`, `insight`: show the ×. Default true. */
  dismissIcon?: boolean;
  /** Accessible name of the ×. Default `common.dismiss` ("Dismiss"). */
  dismissAriaLabel?: string;
  /** `bar` look: visually hidden prefix read before the title. */
  intentLabel?: string;
  /** Live-region role (every look; on `tint` it replaces what `live` picks). */
  role?: string | undefined;

  /** `card` and `wash` looks: pill actions (FlatButtons). */
  actions?: ReactNode;
  /** `card` and `wash` looks: `below` the text (default), in a `footer` row with `meta`, or `inline` on the title line. */
  actionsPlacement?: AlertActionsPlacement;
  /** `card` and `wash` looks: a small line under the body (a countdown, "Stays until you close it"). */
  meta?: ReactNode;
  /** `card` and `wash` looks: more content at the end of the text column (e.g. a visually hidden note). */
  extra?: ReactNode;
  /** `card` and `wash` looks: the status square shows a turning refresh glyph. */
  busy?: boolean;
  /** `card` and `wash` looks: an expandable body that opens from a chevron (`toggle`) or from the whole header (`header`). */
  expandable?: AlertExpandable;
  /** Expandable: open or not. */
  open?: boolean;
  /** Expandable: the chevron or header was pressed; receives the open state asked for. */
  onToggle?: (open: boolean) => void;
  /** Expandable: content of the region that opens (actions follow it). */
  details?: ReactNode;
  /** Expandable: a closed body shows one line. */
  clampBody?: boolean;
  /** Expandable `toggle`: accessible names of the chevron. */
  showDetailsLabel?: string;
  hideDetailsLabel?: string;
  /** `card` and `wash` looks: something after the title text (a tag). */
  titleAddon?: ReactNode;
  /** `card` and `wash` looks: drawn inside the ×, under its glyph (e.g. a countdown ring). */
  dismissAdornment?: ReactNode;
  /** `card` and `wash` looks: class on the ×. */
  dismissClassName?: string;
  /** `card` and `wash` looks: first child of the card (e.g. a wipe behind the content). */
  before?: ReactNode;
  /** `card` and `wash` looks: last child of the card (e.g. a bar along the bottom edge). */
  after?: ReactNode;
  /** `card` and `wash` looks: a new key draws the content again (its entry animation replays). */
  contentKey?: string | number;
}

const BAR_INTENT: Record<AlertIntent, BannerIntent> = {
  info: 'information',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'feature',
  insight: 'insight',
};
const TINT_INTENT: Record<AlertIntent, PremiumBannerIntent> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'update',
  insight: 'info',
};
const CARD_STATUS: Record<AlertIntent, AlertCardStatus> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'info',
  insight: 'info',
};


/** Drops the keys whose value is undefined (the looks keep their own defaults; exactOptionalPropertyTypes). */
function defined<T extends Record<string, unknown>>(o: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  const out: Record<string, unknown> = {};
  for (const k in o) if (o[k] !== undefined) out[k] = o[k];
  return out as { [K in keyof T]?: Exclude<T[K], undefined> };
}

/**
 * One alert for every inline message: the tinted inline alert (default), the page banner bar, the raised alert
 * card and its tinted wash, and the insight card. `Banner` and `PremiumBanner` are kept as deprecated wrappers.
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>((props, ref) => {
  const {
    look = 'tint',
    intent,
    appearance,
    composition,
    shape,
    title,
    children,
    action,
    primaryAction,
    secondaryAction,
    onDismiss,
    icon,
    live,
    leftIcon,
    swapLeftIcon,
    description,
    descriptionText,
    linkButton,
    actionLabel,
    onAction,
    dismissIcon,
    dismissAriaLabel,
    intentLabel,
    role,
    actions,
    actionsPlacement,
    meta,
    extra,
    busy,
    expandable,
    open,
    onToggle,
    details,
    clampBody,
    showDetailsLabel,
    hideDetailsLabel,
    titleAddon,
    dismissAdornment,
    dismissClassName,
    before,
    after,
    contentKey,
    ...rest
  } = props;

  if (look === 'bar') {
    return (
      <AlertBar
        ref={ref}
        {...defined({
          intent: intent ? BAR_INTENT[intent] : undefined,
          appearance: appearance as BannerAppearance | undefined,
          shape: shape as BannerShape | undefined,
          title: title,
          leftIcon: leftIcon,
          swapLeftIcon: swapLeftIcon,
          description: description,
          descriptionText: descriptionText,
          linkButton: linkButton,
          actionLabel: actionLabel,
          onAction: onAction,
          action: action,
          dismissIcon: dismissIcon,
          onDismiss: onDismiss,
          dismissAriaLabel: dismissAriaLabel,
          intentLabel: intentLabel,
          role: role,
        })}
        {...rest}
      />
    );
  }
  if (look === 'card' || look === 'wash') {
    return (
      <AlertCard
        ref={ref}
        look={look}
        status={CARD_STATUS[intent ?? 'info']}
        {...defined({
          title: title,
          children: children,
          clampBody: clampBody,
          meta: meta,
          extra: extra,
          actions: actions,
          actionsPlacement: actionsPlacement,
          icon: icon,
          busy: busy,
          showDismiss: dismissIcon ?? true,
          onDismiss: onDismiss,
          dismissAriaLabel: dismissAriaLabel,
          dismissAdornment: dismissAdornment,
          dismissClassName: dismissClassName,
          expandable: expandable,
          open: open,
          onToggle: () => onToggle?.(!open),
          details: details,
          titleAddon: titleAddon,
          showDetailsLabel: showDetailsLabel,
          hideDetailsLabel: hideDetailsLabel,
          before: before,
          after: after,
          contentKey: contentKey,
          role: role,
        })}
        {...rest}
      />
    );
  }
  if (look === 'insight') {
    return (
      <AlertInsight
        ref={ref}
        status={CARD_STATUS[intent ?? 'info']}
        {...defined({
          title: title,
          children: children,
          icon: icon,
          actions: actions,
          showDismiss: dismissIcon ?? true,
          onDismiss: onDismiss,
          dismissAriaLabel: dismissAriaLabel,
          role: role,
        })}
        {...rest}
      />
    );
  }
  return (
    <AlertTint
      ref={ref}
      {...defined({
        intent: intent ? TINT_INTENT[intent] : undefined,
        appearance: appearance as PremiumBannerAppearance | undefined,
        composition: composition,
        shape: shape as PremiumBannerShape | undefined,
        title: title,
        action: action,
        primaryAction: primaryAction,
        secondaryAction: secondaryAction,
        onDismiss: onDismiss,
        icon: icon,
        live: live,
        role: role,
      })}
      {...rest}
    >
      {children}
    </AlertTint>
  );
});
Alert.displayName = 'Alert';
