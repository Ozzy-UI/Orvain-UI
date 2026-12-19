import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { AlertBar, type BannerAppearance, type BannerIntent } from './AlertBar';
import { AlertCard, type AlertActionsPlacement, type AlertCardStatus, type AlertExpandable } from './AlertCard';

/**
 * One Alert, one anatomy: a status square, the title and body, pill actions and a round ×.
 * `wash` (default): the soft alert, the lightest grey, flat; it sits in the page or a card.
 * `card`: the raised alert, white with the one soft shadow; it floats over content (toasts use it).
 * `bar`: the full-width page banner, one line with icon, title, description, link and ×.
 * A one-line alert is `wash` or `card` with `actionsPlacement="inline"` and no body.
 */
export type AlertLook = 'wash' | 'card' | 'bar';
/** The status. `update` is the feature / what's-new intent; `insight` the one-sentence AI insight (bar). */
export type AlertIntent = 'info' | 'success' | 'warning' | 'error' | 'update' | 'insight';
/** `bar` look: `soft` (default, the lightest grey) or `solid` (filled with the status colour, for loud page-wide news). */
export type AlertAppearance = 'soft' | 'solid';
export type { AlertActionsPlacement, AlertExpandable };

export interface AlertProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  /** Which alert to draw. Default `wash`. */
  look?: AlertLook;
  /** Status. Default `info` (`wash`, `card`), `error` (`bar`). */
  intent?: AlertIntent;
  /** `bar` look: `soft` (default) or `solid`. */
  appearance?: AlertAppearance;
  /** Title line. */
  title?: ReactNode;
  /** Body content (`wash`, `card`). */
  children?: ReactNode;
  /** `bar` look: a slot after the text. */
  action?: ReactNode;
  /** The × was pressed. */
  onDismiss?: () => void;
  /** Leading icon override: the glyph inside the status square (`wash`, `card`), e.g. the AI star for an insight. */
  icon?: ReactNode;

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
  /** Show the ×. Default true. */
  dismissIcon?: boolean;
  /** Accessible name of the ×. Default `common.dismiss` ("Dismiss"). */
  dismissAriaLabel?: string;
  /** `bar` look: visually hidden prefix read before the title. */
  intentLabel?: string;
  /** Live-region role (wins over `live`). */
  role?: string | undefined;
  /** Makes the alert a live region: `alert` for error and warning, `status` otherwise. Static by default. */
  live?: boolean;

  /** `card` and `wash` looks: pill actions (FlatButtons). */
  actions?: ReactNode;
  /** `card` and `wash` looks: `below` the text (default), in a `footer` row with `meta`, or `inline` on the title line. */
  actionsPlacement?: AlertActionsPlacement;
  /** `card` and `wash` looks: a small line under the body (a countdown, "Stays until you close it"). */
  meta?: ReactNode;
  /** `card` and `wash` looks: more content at the end of the text column (e.g. a visually hidden note). */
  extra?: ReactNode;
  /** `card` and `wash` looks: a spinner turns in the status square. */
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
  /** `card` and `wash` looks: extra attributes on the × (a block's data hook). */
  dismissAttrs?: Record<string, unknown>;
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
const CARD_STATUS: Record<AlertIntent, AlertCardStatus> = {
  info: 'info',
  success: 'success',
  warning: 'warning',
  error: 'error',
  update: 'update',
  insight: 'info',
};


/** Drops the keys whose value is undefined (the looks keep their own defaults; exactOptionalPropertyTypes). */
function defined<T extends Record<string, unknown>>(o: T): { [K in keyof T]?: Exclude<T[K], undefined> } {
  const out: Record<string, unknown> = {};
  for (const k in o) if (o[k] !== undefined) out[k] = o[k];
  return out as { [K in keyof T]?: Exclude<T[K], undefined> };
}

/**
 * One alert for every message: the soft alert (default) that sits in the page, the raised alert that floats
 * over content (and draws every toast card), and the page banner bar.
 */
export const Alert = forwardRef<HTMLDivElement, AlertProps>((props, ref) => {
  const {
    look = 'wash',
    intent,
    appearance,
    title,
    children,
    action,
    onDismiss,
    icon,
    leftIcon,
    swapLeftIcon,
    description,
    descriptionText,
    linkButton,
    actionLabel,
    dismissIcon,
    dismissAriaLabel,
    intentLabel,
    role: roleProp,
    live,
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
    dismissAttrs,
    before,
    after,
    contentKey,
    ...rest
  } = props;
  const role = roleProp ?? (live ? (intent === 'error' || intent === 'warning' ? 'alert' : 'status') : undefined);

  if (look === 'bar') {
    return (
      <AlertBar
        ref={ref}
        {...defined({
          intent: intent ? BAR_INTENT[intent] : undefined,
          appearance: appearance as BannerAppearance | undefined,
          title: title,
          leftIcon: leftIcon,
          swapLeftIcon: swapLeftIcon,
          description: description,
          descriptionText: descriptionText,
          linkButton: linkButton,
          actionLabel: actionLabel,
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
        showDismiss: dismissIcon ?? onDismiss != null,
        onDismiss: onDismiss,
        dismissAriaLabel: dismissAriaLabel,
        dismissAdornment: dismissAdornment,
        dismissClassName: dismissClassName,
        dismissAttrs: dismissAttrs,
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
});
Alert.displayName = 'Alert';
