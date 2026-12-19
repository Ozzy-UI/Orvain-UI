import { forwardRef, type CSSProperties, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/TourCard/TourCard.module.css';

/** Where the tour put the card, in px inside the tour's container. */
export interface TourCardPlace {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface TourCardProps extends HTMLAttributes<HTMLDivElement> {
  /** The tour is showing (the card hides with the Spotlight's fade). Defaults to true. */
  open?: boolean | undefined;
  /** The card is on its way out between steps (it fades out). */
  leaving?: boolean | undefined;
  /** The card glides to the next target instead of fading (left, top and size animate). */
  glide?: boolean | undefined;
  /** Position and size from the tour. Without it the card keeps `width` and its own place. */
  place?: TourCardPlace | null | undefined;
  /** Width without a `place`, in px. */
  width?: number | undefined;
  /** CSS transform-origin: the point the card grows from (its tail). */
  origin?: string | undefined;
  /** Side of the target the card is on: top, bottom, left, right, or dock (docked to the bottom on a phone). */
  side?: string | undefined;
  /** Where the tail sits, in px inside the card. `null` keeps an unplaced tail; `false` draws none. */
  tail?: { x: number; y: number } | null | false | undefined;
  /** Ref to the inner panel (`[data-ods-tour-card-inner]`, the box that clips the content to the card's corners), like Vue's exposed `inner`. */
  innerRef?: Ref<HTMLDivElement> | undefined;
  children?: ReactNode;
}

const px = (n: number) => `${n}px`;

/**
 * TourCard — the step card of a tour (Onboarding Tour). A non-modal dialog placed
 * inside the tour's container, never over the window: a hairline ring and the one
 * soft lift, a tail that points at the target, and (`dock`) a bottom sheet with a
 * grabber on a phone. Draw its content with the TourCard parts. Pair it with
 * {@link Spotlight} for the dimmed cut-out.
 */
export const TourCard = forwardRef<HTMLDivElement, TourCardProps>(function TourCard(
  { open = true, leaving = false, glide = false, place, width, origin, side, tail = null, innerRef, className, style, children, role = 'dialog', tabIndex = -1, ...rest },
  ref,
) {
  const placed: CSSProperties | undefined = place
    ? { left: px(place.x), top: px(place.y), width: px(place.width), height: px(place.height), transformOrigin: origin }
    : width !== undefined
      ? { width: px(width) }
      : undefined;
  return (
    <div
      ref={ref}
      role={role}
      tabIndex={tabIndex}
      className={clsx(styles.root, className)}
      data-side={side}
      data-closed={open ? undefined : ''}
      data-leaving={leaving || undefined}
      data-glide={glide || undefined}
      style={placed || style ? { ...placed, ...style } : undefined}
      {...rest}
    >
      {tail === false ? null : <span className={styles.tail} style={tail ? { left: px(tail.x), top: px(tail.y) } : undefined} />}
      <div ref={innerRef} className={styles.inner} data-ods-tour-card-inner>{children}</div>
    </div>
  );
});
TourCard.displayName = 'TourCard';

/** What every part of the card takes. */
export interface PartProps {
  className?: string | undefined;
  children?: ReactNode;
}
