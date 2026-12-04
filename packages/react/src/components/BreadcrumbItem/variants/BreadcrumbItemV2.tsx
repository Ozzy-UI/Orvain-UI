import {
  forwardRef,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../../Icon';
import { IconBase } from '../../Icon/IconBase';
import { iconFlatChevronDown, iconHomeRounded } from '@orvain/icons';
import type { IconSource } from '@orvain/icons';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemBase.module.css';

/** Force a transient visual state (stories / design parity). `hover` also fires via
 *  real `:hover`; `active` is the real `active` prop. */
export type BreadcrumbItemV2State = 'default' | 'hover';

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
  /** Accessible name when the item is icon-only (no visible label). */
  iconLabel?: string;
  /** Figma "rightChevron" — render the trailing dropdown chevron.
   *  Defaults to `true`, except for icon-only items (Figma: no chevron). */
  rightChevron?: boolean;
  /** Figma "🎨 Fill" axis — pad + round the row and reveal the hover pill. */
  fill?: boolean;
  /** Figma "🖱️ State = Active" — the current page. Reflected as `aria-current="page"`. */
  active?: boolean;
  /** Force the hover visual (stories / design parity). */
  state?: BreadcrumbItemV2State;
  className?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (2 instances).
   *  @example <BreadcrumbItemV2 iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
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

export type BreadcrumbItemV2Props = ButtonOnlyProps | AnchorOnlyProps | SpanOnlyProps;

type AnyEl = HTMLButtonElement | HTMLAnchorElement | HTMLSpanElement;
type Handlers = {
  onMouseEnter?: (e: MouseEvent<AnyEl>) => void;
  onFocus?: (e: FocusEvent<AnyEl>) => void;
};

export const BreadcrumbItemV2 = forwardRef<AnyEl, BreadcrumbItemV2Props>((props, ref) => {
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
    as: _as,
    onMouseEnter,
    onFocus,
    ...rest
  } = props as CommonProps & Handlers & {
    'aria-label'?: string;
    as?: 'button' | 'a' | 'span';
    [key: string]: unknown;
  };

  const as = _as ?? 'button';
  const labelRef = useRef<HTMLSpanElement>(null);
  // Full label as a native title only when the label is visibly truncated.
  const [labelTruncated, setLabelTruncated] = useState(false);

  const labelContent = children ?? label;
  const showLabel = text && labelContent != null && labelContent !== '';
  const iconOnly = icon && !showLabel;
  // Figma: icon-only items carry no dropdown chevron.
  const showChevron = rightChevron ?? !iconOnly;

  const classes = clsx(
    styles.root,
    fill && styles.fill,
    active && styles.active,
    as === 'span' && styles.static,
    state === 'hover' && styles.stateHover,
    className,
  );

  const measureLabel = () => {
    const el = labelRef.current;
    setLabelTruncated(el != null && el.scrollWidth > el.clientWidth);
  };

  const handlers: Required<Handlers> = {
    onMouseEnter: (event) => {
      measureLabel();
      onMouseEnter?.(event);
    },
    onFocus: (event) => {
      measureLabel();
      onFocus?.(event);
    },
  };

  // Icon-only items have no visible text, so they need an explicit accessible name.
  const accessibleName = ariaLabel ?? (showLabel ? undefined : iconLabel);

  const content = (
    <>
      {icon && (
        <span className={styles.iconWrap}>
          <IconBase
            icon={iconName}
            size={20}
            strokeWidth={1.5}
            className={styles.icon}
            aria-hidden
            {...iconProps}
          />
        </span>
      )}
      {showLabel && (
        <span
          ref={labelRef}
          className={styles.label}
          title={labelTruncated && typeof labelContent === 'string' ? labelContent : undefined}
        >
          {labelContent}
        </span>
      )}
      {showChevron && (
        <span className={styles.chevron} aria-hidden="true">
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

  if (as === 'span') {
    return (
      <span
        ref={ref as React.Ref<HTMLSpanElement>}
        {...(rest as HTMLAttributes<HTMLSpanElement>)}
        {...shared}
      >
        {content}
      </span>
    );
  }

  if (as === 'a') {
    const { href, ...anchorRest } = rest as {
      href?: string;
      [key: string]: unknown;
    };
    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={href}
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...shared}
      >
        {content}
      </a>
    );
  }

  const { type = 'button', ...buttonRest } = rest as {
    type?: 'button' | 'submit' | 'reset';
    [key: string]: unknown;
  };
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type={type}
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
      {...shared}
    >
      {content}
    </button>
  );
});

BreadcrumbItemV2.displayName = 'BreadcrumbItemV2';
