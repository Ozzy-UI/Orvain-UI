import {
  forwardRef,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type ElementType,
  type FocusEvent,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { iconHome01, type IconSource } from '@orvain/icons';
import { IconBase } from '../../Icon/IconBase';
import { TooltipTrigger } from '../../Tooltip/TooltipTrigger';
import { useIsomorphicLayoutEffect } from '../../../internal/useIsomorphicLayoutEffect';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemTrail.module.css';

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
  /** `capsule` is the glide look (pill, padding 0/12, no hover wash). Default `default`. */
  shape?: 'default' | 'capsule';
  /** The home crumb: it keeps its lead and hides its label while the trail is narrow. */
  compact?: boolean;
  /** Show the full name in the library tooltip when the label is cut short. Default `true`. */
  truncationTooltip?: boolean;
  /** Attributes for the label element (a test hook, a data attribute…). */
  labelProps?: Record<string, unknown>;
  className?: string;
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

/**
 * One crumb of the trail look: a 32px row with an optional lead and a label. An ancestor
 * is a link (or a button), the current page is plain ink text carrying `aria-current`.
 * A label cut short shows its full name in the library tooltip (TooltipTrigger, only
 * while the text is cut), 4px from the crumb.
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
    as = 'button',
    ...rest
  } = props as CommonProps & { as?: 'button' | 'a' | 'span'; [key: string]: unknown };

  const labelContent = children ?? label;
  // The tooltip (and its hidden bubble) is mounted only once the label is really cut,
  // so a label that fits adds nothing to the DOM.
  const withTip = truncationTooltip && typeof labelContent === 'string';
  const labelRef = useRef<HTMLSpanElement>(null);
  const [cut, setCut] = useState(false);
  // The tooltip also opens while the crumb itself has keyboard focus (focus lands on the link, not on the label inside).
  const [hoverTip, setHoverTip] = useState(false);
  const [focusTip, setFocusTip] = useState(false);
  useIsomorphicLayoutEffect(() => {
    const el = labelRef.current;
    if (!withTip || !el) {
      setCut(false);
      return undefined;
    }
    const measure = () => setCut(el.scrollWidth > el.clientWidth + 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [withTip, labelContent, cut]);
  const leading =
    lead ??
    ((icon ?? iconName !== undefined) ? (
      <IconBase icon={iconName ?? iconHome01} size={16} strokeWidth={1.6} />
    ) : null);
  const labelNode =
    labelContent != null && labelContent !== '' ? (
      <span ref={labelRef} {...labelProps} className={clsx(styles.label, labelProps?.className as string | undefined)}>
        {labelContent}
      </span>
    ) : null;
  const content = (
    <>
      {leading}
      {labelNode &&
        (withTip && cut ? (
          <TooltipTrigger
            onlyWhenCut
            content={labelContent as string}
            wrapperClassName={styles.labelTip}
            open={hoverTip || focusTip}
            onOpenChange={(next) => {
              setHoverTip(next);
              if (!next) setFocusTip(false);
            }}
          >
            {labelNode}
          </TooltipTrigger>
        ) : (
          labelNode
        ))}
    </>
  );

  const { onFocus: userFocus, onBlur: userBlur } = rest as {
    onFocus?: (e: FocusEvent<HTMLElement>) => void;
    onBlur?: (e: FocusEvent<HTMLElement>) => void;
  };
  const shared = {
    onFocus: (e: FocusEvent<HTMLElement>) => {
      userFocus?.(e);
      let visible = true;
      try {
        visible = e.currentTarget.matches(':focus-visible');
      } catch {
        /* old engines: treat all focus as keyboard focus */
      }
      if (visible && e.target === e.currentTarget) setFocusTip(true);
    },
    onBlur: (e: FocusEvent<HTMLElement>) => {
      userBlur?.(e);
      setFocusTip(false);
    },
    className: clsx(
      styles.root,
      active && styles.current,
      shape === 'capsule' && styles.capsule,
      compact && styles.compact,
      className,
    ),
    'aria-current': active ? ('page' as const) : undefined,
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
