import { forwardRef, type HTMLAttributes, type ElementType, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Card/Card.module.css';

/**
 * `accent`: the one tinted card of a page. Its fill comes from `--card-accent`
 * (and `--card-accent-border`), which a style can set; the default is the pale
 * brand tint.
 * `flat`: a plain surface card with no edge and no shadow, for pages whose
 * cards sit on a tinted canvas.
 * `lifted`: the blocks' card: no outer stroke, a soft top highlight and a quiet
 * resting lift (a hairline in dark mode). `--card-surface` swaps its fill (a
 * block's own gradient). Pair it with `radius="xl-plus"` (20px).
 * `glass`: a frosted panel over a photo that follows the theme; `glass-light`
 * stays light and `glass-ink` stays dark whatever the theme.
 * `ink`: a dark band that stays dark in both themes (a closing call to action).
 */
export type CardVariant = 'bordered' | 'elevated' | 'soft' | 'ghost' | 'accent' | 'flat' | 'lifted' | 'glass' | 'glass-light' | 'glass-ink' | 'ink';
/** `xl-plus` is 20px, between `xl` (16) and `2xl` (24). */
export type CardRadius = 'sm' | 'md' | 'lg' | 'xl' | 'xl-plus' | '2xl';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg' | 'xl';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  as?: ElementType;
  variant?: CardVariant;
  radius?: CardRadius;
  /** Inner padding preset. Defaults to 'md' (24px). */
  padding?: CardPadding;
  /** Renders as a clickable surface; hover darkens the edge (a 4% fill on `soft`, a tint on `flat`), with no lift or shadow. With an `onClick` on a
   *  non-interactive tag (the default `div`), the card also becomes a keyboard
   *  button: tab stop, `role="button"`, Enter / Space click it. */
  interactive?: boolean;
  /** The chosen card of a list (with `interactive`): drawn on the inverse
   *  surface with inverted text. Set `aria-current` or `aria-pressed` to match. */
  selected?: boolean;
  children?: ReactNode;
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      as = 'div',
      variant = 'bordered',
      radius = 'xl',
      padding = 'md',
      interactive = false,
      selected = false,
      className,
      children,
      ...rest
    },
    ref,
  ) => {
    const Tag = as as ElementType;
    // A clickable card on a plain tag must also work from the keyboard (APG button).
    const keyboardButton =
      interactive && rest.onClick !== undefined && typeof as === 'string' && !['a', 'button'].includes(as);
    const onButtonKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
      rest.onKeyDown?.(e);
      if (e.defaultPrevented || e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.currentTarget.click();
      }
    };
    return (
      <Tag
        ref={ref}
        className={clsx(
          styles.root,
          styles[`variant-${variant}`],
          styles[`radius-${radius}`],
          styles[`padding-${padding}`],
          interactive && styles.interactive,
          selected && styles.selected,
          className,
        )}
        {...rest}
        {...(keyboardButton && { role: rest.role ?? 'button', tabIndex: rest.tabIndex ?? 0, onKeyDown: onButtonKeyDown })}
      >
        {children}
      </Tag>
    );
  },
);

Card.displayName = 'Card';

/* ---------- Slots --------- */
export const CardHeader = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.header, className)} {...rest} />
  ),
);
CardHeader.displayName = 'CardHeader';

export const CardBody = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(
  ({ className, ...rest }, ref) => (
    <div ref={ref} className={clsx(styles.body, className)} {...rest} />
  ),
);
CardBody.displayName = 'CardBody';

/** `plain` (default) footer row, or a `tinted` full-bleed strip along the bottom of the card. */
export type CardFooterTone = 'plain' | 'tinted';

export interface CardFooterProps extends HTMLAttributes<HTMLDivElement> {
  /** `tinted`: a full-bleed strip with a muted fill, reaching the card's edges (default `plain`). */
  tone?: CardFooterTone;
}

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ tone = 'plain', className, ...rest }, ref) => (
    <div
      ref={ref}
      className={clsx(styles.footer, tone === 'tinted' && styles['tone-tinted'], className)}
      data-tone={tone === 'tinted' ? tone : undefined}
      {...rest}
    />
  ),
);
CardFooter.displayName = 'CardFooter';
