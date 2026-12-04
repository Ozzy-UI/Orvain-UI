import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../../Icon';
import { IconBase } from '../../Icon/IconBase';
import { iconFlatChevronDown, iconHomeRounded } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import { Tooltip, type TooltipProps } from '../../Tooltip';
import base from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemBase.module.css';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemV1.module.css';

/** Force a transient visual state (stories / design parity). `hover` also fires via
 *  real `:hover`; `active` is the real `active` prop. */
export type BreadcrumbItemV1State = 'default' | 'hover';

type CommonProps = {
  /** Figma "edit text" — breadcrumb label (shown when `text`). */
  label?: string;
  /** Override the label with arbitrary content. */
  children?: ReactNode;
  /** Figma "📝 Text" axis — render the label. */
  text?: boolean;
  /** Figma "☄️ Icon" axis — render the leading glyph. */
  icon?: boolean;
  /** Leading glyph (defaults to the rounded "home-rounded" house). */
  iconName?: IconSource;
  /** Accessible name AND name tooltip text when the item is icon-only
   *  (Figma "Icon + Hover Style = Attribute"). */
  iconLabel?: string;
  /** Figma "rightChevron" — render the trailing dropdown chevron.
   *  Defaults to `true`, except for icon-only items (Figma: no chevron). */
  rightChevron?: boolean;
  /** Figma "🎨 Fill" axis — pad + round the row and reveal the hover pill. */
  fill?: boolean;
  /** Figma "🖱️ State = Active" — the current page. Reflected as `aria-current="page"`. */
  active?: boolean;
  /** Force the hover visual (stories / design parity). */
  state?: BreadcrumbItemV1State;
  className?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <BreadcrumbItemV1 iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to the inner `<Tooltip>` (icon-only items).
   *  @example <BreadcrumbItemV1 tooltipProps={{ size: '2xs', placement: 'top-left' }} /> */
  tooltipProps?: Partial<TooltipProps>;
};

type ButtonOnlyProps = CommonProps & {
  as?: 'button';
} & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'type'
  >;

type AnchorOnlyProps = CommonProps & {
  as: 'a';
  href?: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>;

/** Non-interactive crumb — the current page rendered as plain text (not a Tab stop). */
type SpanOnlyProps = CommonProps & {
  as: 'span';
} & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

export type BreadcrumbItemV1Props = ButtonOnlyProps | AnchorOnlyProps | SpanOnlyProps;

type AnyEl = HTMLButtonElement | HTMLAnchorElement | HTMLSpanElement;
type Handlers = {
  onKeyDown?: (e: KeyboardEvent<AnyEl>) => void;
  onMouseEnter?: (e: MouseEvent<AnyEl>) => void;
  onMouseLeave?: (e: MouseEvent<AnyEl>) => void;
  onFocus?: (e: FocusEvent<AnyEl>) => void;
  onBlur?: (e: FocusEvent<AnyEl>) => void;
};

export const BreadcrumbItemV1 = forwardRef<AnyEl, BreadcrumbItemV1Props>((props, ref) => {
  const {
    label,
    children,
    text = true,
    icon = true,
    iconName = iconHomeRounded,
    iconLabel,
    rightChevron,
    fill = false,
    active = false,
    state = 'default',
    className,
    'aria-label': ariaLabel,
    iconProps,
    tooltipProps,
    as: _as,
    onKeyDown,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    ...rest
  } = props as CommonProps & Handlers & {
    'aria-label'?: string;
    as?: 'button' | 'a' | 'span';
    [key: string]: unknown;
  };

  const as = _as ?? 'button';
  const tooltipId = useId();
  const labelRef = useRef<HTMLSpanElement>(null);
  // Escape hides the tooltip without moving focus (APG tooltip); reset on leave/blur.
  const [tooltipDismissed, setTooltipDismissed] = useState(false);
  // While the pointer is over the crumb, Escape must dismiss the tooltip even though
  // the crumb has no keyboard focus (WCAG 1.4.13 dismissible): listen on the document.
  const [hovered, setHovered] = useState(false);
  useEffect(() => {
    if (!hovered) return undefined;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setTooltipDismissed(true);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [hovered]);
  // Full label as a native title only when the label is visibly truncated.
  const [labelTruncated, setLabelTruncated] = useState(false);

  const labelContent = children ?? label;
  const showLabel = text && labelContent != null && labelContent !== '';
  const iconOnly = icon && !showLabel;
  // Figma: icon-only items carry no dropdown chevron.
  const showChevron = rightChevron ?? !iconOnly;

  const classes = clsx(
    base.root,
    styles.root,
    fill && [base.fill, styles.fill],
    active && base.active,
    as === 'span' && base.static,
    state === 'hover' && [base.stateHover, styles.stateHover],
    className,
  );

  const measureLabel = () => {
    const el = labelRef.current;
    setLabelTruncated(el != null && el.scrollWidth > el.clientWidth);
  };

  const handlers: Required<Handlers> = {
    onKeyDown: (event) => {
      if (event.key === 'Escape') setTooltipDismissed(true);
      onKeyDown?.(event);
    },
    onMouseEnter: (event) => {
      setHovered(true);
      measureLabel();
      onMouseEnter?.(event);
    },
    onMouseLeave: (event) => {
      setHovered(false);
      setTooltipDismissed(false);
      onMouseLeave?.(event);
    },
    onFocus: (event) => {
      measureLabel();
      onFocus?.(event);
    },
    onBlur: (event) => {
      setTooltipDismissed(false);
      onBlur?.(event);
    },
  };

  // Icon-only items have no visible text, so they need an explicit accessible name.
  const accessibleName = ariaLabel ?? (showLabel ? undefined : iconLabel);

  const content = (
    <>
      {icon && (
        <span className={base.iconWrap}>
          <IconBase
            icon={iconName}
            size={20}
            strokeWidth={1.5}
            className={base.icon}
            aria-hidden
            {...iconProps}
          />
        </span>
      )}
      {showLabel && (
        <span
          ref={labelRef}
          className={base.label}
          title={labelTruncated && typeof labelContent === 'string' ? labelContent : undefined}
        >
          {labelContent}
        </span>
      )}
      {showChevron && (
        <span className={clsx(base.chevron, styles.chevron)} aria-hidden="true">
          {/* Website-blocks fix: the site's flat chevron (was Figma's filled arrow-down-01). */}<IconBase icon={iconFlatChevronDown} size={20} {...iconProps} />
        </span>
      )}
    </>
  );

  const shared = {
    className: classes,
    'aria-label': accessibleName,
    'aria-current': active ? ('page' as const) : undefined,
    ...handlers,
  };

  let element: ReactNode;
  if (as === 'span') {
    element = (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        {...(rest as HTMLAttributes<HTMLSpanElement>)}
        {...shared}
      >
        {content}
      </span>
    );
  } else if (as === 'a') {
    const { href, ...anchorRest } = rest as {
      href?: string;
      [key: string]: unknown;
    };
    element = (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...shared}
      >
        {content}
      </a>
    );
  } else {
    const { type = 'button', ...buttonRest } = rest as {
      type?: 'button' | 'submit' | 'reset';
      [key: string]: unknown;
    };
    element = (
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type={type}
        {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
        {...shared}
      >
        {content}
      </button>
    );
  }

  if (!iconOnly) return element;

  // Figma "Icon + Hover Style = Attribute": the name tooltip is for icon-only crumbs.
  // It is a sibling of the interactive element (a <div> is not valid inside
  // <button>/<a>) and repeats the accessible name, so it stays out of the a11y tree.
  return (
    <span className={styles.tooltipAnchor}>
      {element}
      <Tooltip
        id={tooltipId}
        className={clsx(styles.tooltip, tooltipDismissed && styles.tooltipDismissed)}
        placement="bottom-center"
        theme="dark"
        size="2xs"
        aria-hidden="true"
        {...tooltipProps}
      >
        {iconLabel}
      </Tooltip>
    </span>
  );
});

BreadcrumbItemV1.displayName = 'BreadcrumbItemV1';
