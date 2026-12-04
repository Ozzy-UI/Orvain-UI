import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ElementType,
  type FocusEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { iconHome01, type IconSource } from '@orvain/icons';
import type { IconProps } from '../../Icon';
import { IconBase } from '../../Icon/IconBase';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemTrail.module.css';

/** How long the pointer or focus rests on a cut label before its full name shows. */
const TIP_DELAY = 500;

type CommonProps = {
  /** The crumb's name. */
  label?: string;
  /** Override the label with arbitrary content. */
  children?: ReactNode;
  /** Draw the leading 16px glyph (the house unless `iconName` says otherwise). Defaults to
   *  `true` when `iconName` is given, else `false`. */
  icon?: boolean;
  /** Leading glyph: giving one draws it (unless `icon={false}`). */
  iconName?: IconSource;
  /** What leads the crumb: an avatar, a file icon, a symbol… Wins over `icon`. */
  lead?: ReactNode;
  /** The current page: ink text of 14/600 with `aria-current="page"`. */
  active?: boolean;
  /** `capsule` is the glide look (radius 16, padding 0/12, no hover wash). Default `default`. */
  shape?: 'default' | 'capsule';
  /** The home crumb: it keeps its lead and hides its label while the trail is narrow. */
  compact?: boolean;
  /** Show the full name in a delayed tooltip when the label is cut short. Default `true`. */
  truncationTooltip?: boolean;
  /** Attributes for the label element (a test hook, a data attribute…). */
  labelProps?: Record<string, unknown>;
  className?: string;
  /** Overrides forwarded to the leading `<Icon>`. */
  iconProps?: Partial<IconProps>;
};

type ButtonOnlyProps = CommonProps & { as?: 'button' } & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'type'
  >;
type AnchorOnlyProps = CommonProps & {
  as: 'a';
  href?: string;
  /** Draw the link with your own component (a router `Link`) instead of `<a>`; it gets the
   *  link's attributes (`href`, class, handlers, ref, children) and any other props passed. */
  linkAs?: ElementType;
} & Omit<
    AnchorHTMLAttributes<HTMLAnchorElement>,
    'children'
  >;
type SpanOnlyProps = CommonProps & { as: 'span' } & Omit<HTMLAttributes<HTMLSpanElement>, 'children'>;

export type BreadcrumbItemTrailProps = ButtonOnlyProps | AnchorOnlyProps | SpanOnlyProps;

type AnyEl = HTMLButtonElement | HTMLAnchorElement | HTMLSpanElement;
type Handlers = {
  onMouseEnter?: (e: MouseEvent<AnyEl>) => void;
  onMouseLeave?: (e: MouseEvent<AnyEl>) => void;
  onFocus?: (e: FocusEvent<AnyEl>) => void;
  onBlur?: (e: FocusEvent<AnyEl>) => void;
  onKeyDown?: (e: KeyboardEvent<AnyEl>) => void;
  onPointerDown?: (e: React.PointerEvent<AnyEl>) => void;
};

/**
 * One crumb of the trail look: a 32px row with an optional lead and a label. An ancestor
 * is a link (or a button), the current page is plain ink text carrying `aria-current`.
 * A label cut short shows its full name in a dark tooltip after a short delay, on hover
 * and on keyboard focus; Escape, leaving and pressing hide it.
 */
export const BreadcrumbItemTrail = forwardRef<AnyEl, BreadcrumbItemTrailProps>((props, ref) => {
  const {
    label,
    children,
    icon,
    iconName,
    lead,
    active = false,
    shape = 'default',
    compact = false,
    truncationTooltip = true,
    labelProps,
    className,
    iconProps,
    as = 'button',
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    onKeyDown,
    onPointerDown,
    ...rest
  } = props as CommonProps &
    Handlers & { as?: 'button' | 'a' | 'span'; [key: string]: unknown };

  const tipId = useId();
  const labelRef = useRef<HTMLSpanElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [tip, setTip] = useState(false);
  useEffect(() => () => clearTimeout(timer.current), []);

  const arm = () => {
    if (!truncationTooltip) return;
    const el = labelRef.current;
    if (!el || el.scrollWidth <= el.clientWidth) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setTip(true), TIP_DELAY);
  };
  const disarm = () => {
    clearTimeout(timer.current);
    setTip(false);
  };

  const handlers: Required<Handlers> = {
    onMouseEnter: (e) => {
      arm();
      onMouseEnter?.(e);
    },
    onMouseLeave: (e) => {
      disarm();
      onMouseLeave?.(e);
    },
    onFocus: (e) => {
      if (e.currentTarget.matches(':focus-visible')) arm();
      onFocus?.(e);
    },
    onBlur: (e) => {
      disarm();
      onBlur?.(e);
    },
    onKeyDown: (e) => {
      if (e.key === 'Escape') disarm();
      onKeyDown?.(e);
    },
    onPointerDown: (e) => {
      disarm();
      onPointerDown?.(e);
    },
  };

  const labelContent = children ?? label;
  const leading =
    lead ??
    ((icon ?? iconName !== undefined) ? (
      <IconBase
        icon={iconName ?? iconHome01}
        size={16}
        strokeWidth={1.6}
        {...iconProps}
      />
    ) : null);
  const content = (
    <>
      {leading}
      {labelContent != null && labelContent !== '' ? (
        <span ref={labelRef} {...labelProps} className={clsx(styles.label, labelProps?.className as string | undefined)}>
          {labelContent}
        </span>
      ) : null}
      {tip ? (
        // Inside the crumb so it never remounts it (focus stays); hidden from the
        // accessible name, it is the crumb's description while shown.
        <span id={tipId} className={styles.tip} aria-hidden="true">
          {typeof labelContent === 'string' ? labelContent : labelRef.current?.textContent}
        </span>
      ) : null}
    </>
  );

  const shared = {
    className: clsx(
      styles.root,
      active && styles.current,
      shape === 'capsule' && styles.capsule,
      compact && styles.compact,
      tip && styles.tipOn,
      className,
    ),
    'aria-current': active ? ('page' as const) : undefined,
    'aria-describedby': tip ? tipId : (rest['aria-describedby'] as string | undefined),
    ...handlers,
  };

  let element: ReactNode;
  if (as === 'span') {
    element = (
      <span ref={ref as React.Ref<HTMLSpanElement>} {...(rest as HTMLAttributes<HTMLSpanElement>)} {...shared}>
        {content}
      </span>
    );
  } else if (as === 'a') {
    const { linkAs: LinkAs, ...anchorRest } = rest as { linkAs?: ElementType };
    element = LinkAs ? (
      <LinkAs ref={ref} {...anchorRest} {...shared}>
        {content}
      </LinkAs>
    ) : (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
        {...shared}
      >
        {content}
      </a>
    );
  } else {
    const { type = 'button', ...buttonRest } = rest as { type?: 'button' | 'submit' | 'reset' };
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

  return element;
});

BreadcrumbItemTrail.displayName = 'BreadcrumbItemTrail';
