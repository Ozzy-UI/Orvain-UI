import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/PaginationItem/PaginationItem.module.css';

/** Figma "🧩 Type" axis. "Contant Label" → `constantLabel`, "Colapsed" → `collapsed`. */
export type PaginationItemType = 'label' | 'number' | 'constantLabel' | 'collapsed';
/** Figma "🎨 Appearance" axis (chrome types only). */
export type PaginationItemAppearance = 'fillWhite' | 'outline' | 'fillBlack';
/** Figma "📏 Size" — 36 / 32 / 28. Omit it to follow the viewport (28 < 768px, 32 < 1440px, 36 above). */
export type PaginationItemSize = 36 | 32 | 28;
/** Force a transient visual state (stories / design parity). `hover` also fires via real `:hover`. */
export type PaginationItemState = 'default' | 'hover';

const TYPE_CLASS: Record<PaginationItemType, string> = {
  label: styles.label!,
  number: styles.number!,
  constantLabel: styles.constantLabel!,
  collapsed: styles.collapsed!,
};

const APPEARANCE_CLASS: Record<PaginationItemAppearance, string> = {
  fillWhite: styles.fillWhite!,
  outline: styles.outline!,
  fillBlack: styles.fillBlack!,
};

const SIZE_CLASS: Record<PaginationItemSize, string | undefined> = {
  36: styles.size36,
  32: styles.size32,
  28: styles.size28,
};

const FALLBACK: Record<PaginationItemType, string> = {
  label: 'Label',
  number: '1',
  constantLabel: 'Label',
  collapsed: '...',
};

type CommonProps = {
  /** Figma "🧩 Type" — Label / Number / Constant label / Collapsed (ellipsis). */
  type?: PaginationItemType;
  /** Figma "🎨 Appearance" — only affects the chrome types (`label`, `number`). */
  appearance?: PaginationItemAppearance;
  /** Figma "💊 Pill" — fully round the item. */
  pill?: boolean;
  /** Figma "🖱️ State = Active" — the current page. Reflected as `aria-current="page"`. */
  active?: boolean;
  /** Figma "🖱️ State = Disabled". */
  disabled?: boolean;
  /** Figma "📏 Size" — 36 / 32 / 28. Default: follows the viewport. */
  size?: PaginationItemSize;
  /** Force the hover visual (stories / design parity). */
  state?: PaginationItemState;
  /** Visible content (page number / label). Defaults per `type`. */
  label?: string;
  /** Override the content with arbitrary nodes. */
  children?: ReactNode;
  className?: string;
};

type ButtonOnlyProps = CommonProps & {
  as?: 'button';
} & Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'type' | 'disabled'
  >;

type AnchorOnlyProps = CommonProps & {
  as: 'a';
  href?: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'>;

export type PaginationItemProps = ButtonOnlyProps | AnchorOnlyProps;

export const PaginationItem = forwardRef<
  HTMLButtonElement | HTMLAnchorElement,
  PaginationItemProps
>((props, ref) => {
  const {
    type = 'label',
    appearance = 'fillWhite',
    pill = false,
    active = false,
    disabled = false,
    size,
    state = 'default',
    label,
    children,
    'aria-label': ariaLabel,
    className,
    ...rest
  } = props as CommonProps & { as?: 'button' | 'a'; 'aria-label'?: string; [key: string]: unknown };

  const as = (props as { as?: 'button' | 'a' }).as ?? 'button';
  const isChrome = type === 'label' || type === 'number';
  const content = children ?? label ?? FALLBACK[type];

  const classes = clsx(
    styles.root,
    TYPE_CLASS[type],
    // Appearance only styles the chrome types; bare types own their colours.
    isChrome && APPEARANCE_CLASS[appearance],
    pill && styles.pill,
    active && styles.active,
    size !== undefined && SIZE_CLASS[size],
    state === 'hover' && styles.stateHover,
    disabled && styles.disabled,
    className,
  );

  const body = <span className={styles.text}>{content}</span>;

  if (as === 'a') {
    const { href, onClick, onKeyDown, ...anchorRest } = rest as {
      href?: string;
      onClick?: (e: MouseEvent<HTMLAnchorElement>) => void;
      onKeyDown?: (e: KeyboardEvent<HTMLAnchorElement>) => void;
      [key: string]: unknown;
    };

    // <a> has no native `disabled`: drop href, remove from tab order, and swallow activation.
    const swallow = (
      e: MouseEvent<HTMLAnchorElement> | KeyboardEvent<HTMLAnchorElement>,
    ) => {
      e.preventDefault();
      e.stopPropagation();
    };

    return (
      <a
        ref={ref as React.Ref<HTMLAnchorElement>}
        href={disabled ? undefined : href}
        aria-label={ariaLabel}
        aria-current={active ? 'page' : undefined}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : undefined}
        className={classes}
        onClick={disabled ? swallow : onClick}
        onMouseDown={disabled ? swallow : undefined}
        onMouseUp={disabled ? swallow : undefined}
        onKeyDown={
          disabled
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') swallow(e);
              }
            : onKeyDown
        }
        {...(anchorRest as AnchorHTMLAttributes<HTMLAnchorElement>)}
      >
        {body}
      </a>
    );
  }

  const { ...buttonRest } = rest as { [key: string]: unknown };
  return (
    <button
      ref={ref as React.Ref<HTMLButtonElement>}
      type="button"
      disabled={disabled}
      aria-label={ariaLabel}
      aria-current={active ? 'page' : undefined}
      className={classes}
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
    >
      {body}
    </button>
  );
});

PaginationItem.displayName = 'PaginationItem';
