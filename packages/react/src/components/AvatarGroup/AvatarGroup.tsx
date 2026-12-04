import {
  forwardRef,
  isValidElement,
  useEffect,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type Key,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Avatar, avatarPersonas, type AvatarProps } from '../Avatar';
import { RollText } from '../RollText';
import styles from '@orvain/styles/components/AvatarGroup/AvatarGroup.module.css';

/**
 * Figma "Size" property of Avatar Group [1.0] — the avatar diameter in px.
 * The counter is `size + 4` (2px ring each side).
 */
export type AvatarGroupSize = 16 | 20 | 24 | 28 | 32 | 36 | 40 | 48 | 56 | 64 | 72 | 80 | 100;

/**
 * Code only: `tight` overlaps the faces by 8px at any size, cuts each out of the
 * surface behind (`--avatar-cutout`) with a 2px ring and draws the +N counter as
 * a pill the faces' own height that tucks under the last face.
 *
 * `pill`: Figma "Compact Avatar Group [1.0]": the faces (2px overlap, first on
 * top) and a "+N" label inside a pill on the surface. Sizes 24 / 32 / 40
 * (default 40), `max` 3 by default, `appearance` and `shadow` apply.
 */
export type AvatarGroupVariant = 'default' | 'tight' | 'pill';

/** `variant="pill"` only: solid (no stroke) or outline (1px subtle inside stroke). */
export type AvatarGroupAppearance = 'solid' | 'outline';

/**
 * Code only: how the +N reads. `default` is the variant's own counter (Figma's
 * disc, or tight's pill); `text` is plain "+N" a small gap after the last face
 * (`--ag-counter-gap`, default 6px), in the font and colour the group sits in.
 * `chip` is a quiet grey chip the faces' own height, a small gap (4px) after the
 * last face. `face` is a seat of the faces' own size: a quiet disc with a hairline,
 * cut out of the surface like a `ring` face.
 */
export type AvatarGroupCounter = 'default' | 'text' | 'chip' | 'face';

/**
 * Code only: what a seat in the group shows. `in` (default) is the face.
 * `out`: the face is not in the group: folded to nothing and not counted; with
 * `motion` it grows in from the gap when its state changes, and folds away again.
 * `empty`: a dashed empty seat nobody holds yet (no face is drawn).
 * `leaving`: the face is on its way out: grey and faded.
 * `waiting`: a face waiting to join: faded with a warm ring, a small gap after
 * the others; it fills in and closes the gap when its state turns `in`.
 * Give the group a `size` when you use states.
 */
export type AvatarGroupItemState = 'in' | 'out' | 'empty' | 'leaving' | 'waiting';

/**
 * Per-avatar config when consumers pass `avatars` as data.
 */
export type AvatarGroupItem = AvatarProps & {
  /** Stable unique identifier for list keying. Falls back to array index when omitted. */
  id?: string;
  /**
   * `variant="pill"` only: the avatar's accent colour (e.g. its memoji /
   * illustration background). Figma's "adaptive" verified badge takes this
   * colour. Defaults to the persona's badge colour for non-photo persona
   * avatars; an explicit `verifiedBadgeColor` always wins.
   */
  accentColor?: string;
  /** Code only. Default `in`. See `AvatarGroupItemState`. Not on `pill`. */
  state?: AvatarGroupItemState;
};

export interface AvatarGroupProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /**
   * Avatar configs to render.
   * Pass either this OR `children` (Avatar instances) — not both.
   */
  avatars?: ReadonlyArray<AvatarGroupItem>;
  /**
   * Figma "Size" (avatar diameter in px). Drives the avatars, overlap and
   * counter together. Omit to keep the responsive default, which follows
   * the Avatar's viewport breakpoints (32 → 100).
   */
  size?: AvatarGroupSize;
  /** Default `default` (Figma's overlap and counter). */
  variant?: AvatarGroupVariant;
  /** Code only: how far each face slides over the one before it, in px.
   *  Overrides the size's (or `tight`'s) overlap. */
  overlap?: number;
  /** Code only: cuts each face out of the surface behind with a 2px ring
   *  (`--avatar-cutout`, white by default), as `tight` does. */
  ring?: boolean;
  /** Code only. Default `default`. See `AvatarGroupCounter`. */
  counter?: AvatarGroupCounter;
  /** Code only: the stack opens a little (each overlap eases to `--ag-spread`,
   *  default 4px) while the group, or an ancestor marked `data-avatar-spread`
   *  (a card it sits on), is hovered or holds focus. Not on `pill`. */
  spreadOnHover?: boolean;
  /** Code only: each face has its own motion. A face that joins after the group is
   *  on screen pops in, a face whose `state` changes grows in or folds away in place
   *  (its neighbours move over calmly), and the +N counter pops in and rolls its
   *  digits. Still under reduced motion. Not on `pill`; turns `spreadOnHover` off. */
  motion?: boolean;
  /** Code only, with `motion`: the index of the face that bobs once (a nudge before
   *  it is removed, say). An index past the last face shown bobs the +N counter. */
  nudge?: number;
  /** Avatar instances, or any round item (a flag, a logo): each child takes a seat.
   *  Use when you need per-avatar control beyond `AvatarGroupItem`. */
  children?: ReactNode;
  /** Maximum avatars displayed before collapsing into the +N counter. Figma default: 4 (3 for `pill`). */
  max?: number;
  /** `variant="pill"` only. Default `solid`. */
  appearance?: AvatarGroupAppearance;
  /** `variant="pill"` only: Figma's soft drop shadow. `false` keeps the pill flat
   *  (a 1px hairline edge; outline keeps its own stroke). Default `true`. */
  shadow?: boolean;
  /** Whether to render the trailing +N counter when overflow is detected (the pill
   *  always shows it when there is overflow or a `moreLabel`). */
  showMore?: boolean;
  /**
   * Total avatar count used to compute `+N`. Defaults to `avatars.length`
   * (or the count of `children` when consumer-rendered).
   */
  total?: number;
  /** Override the auto-derived counter label (e.g. "+9", "+99+"). */
  moreLabel?: string;
  className?: string;
  /** Overrides forwarded to the inner `<Avatar>`.
   *  @example <AvatarGroup avatarProps={{ variant: 'image' }} /> */
  avatarProps?: Partial<AvatarProps>;
}

function countChildren(children: ReactNode): number {
  if (children == null || children === false) return 0;
  if (Array.isArray(children)) {
    return children.reduce((acc: number, c) => acc + countChildren(c), 0);
  }
  return 1;
}

/** A child's own key (so a face keeps its seat when the list changes), else its place. */
function childKey(child: ReactNode, i: number): Key {
  return isValidElement(child) && child.key != null ? child.key : i;
}

/** Pill: Figma's adaptive verified badge: explicit colour → accent → persona accent. */
function resolveBadgeColor(item: AvatarProps, accentColor?: string): string | undefined {
  if (item.verifiedBadgeColor !== undefined) return item.verifiedBadgeColor;
  if (accentColor !== undefined) return accentColor;
  // Persona accent only where the persona background shows (the photo
  // variant brings its own background, so it keeps the brand colour).
  const variant = item.variant ?? 'image';
  if (item.persona && variant !== 'image') {
    return avatarPersonas[item.persona]?.verifiedBadgeColor;
  }
  return undefined;
}

/** One seat. With `motion`, a seat that mounts after the group is on screen pops in. */
function Seat({ pop, className, ...rest }: HTMLAttributes<HTMLSpanElement> & { pop: boolean }) {
  // Decided once, when the seat mounts: the faces the group starts with stay still.
  const [popIn] = useState(pop);
  return <span className={clsx(className, popIn && styles.pop)} {...rest} />;
}

export const AvatarGroup = forwardRef<HTMLSpanElement, AvatarGroupProps>(
  (
    {
      avatars,
      children,
      size,
      variant = 'default',
      max: maxProp,
      appearance = 'solid',
      shadow = true,
      overlap,
      ring = false,
      counter = 'default',
      spreadOnHover = false,
      motion = false,
      nudge,
      showMore = true,
      total,
      moreLabel,
      'aria-label': ariaLabel,
      className,
      style,
      avatarProps,
      ...rest
    },
    ref,
  ) => {
    const isPill = variant === 'pill';
    const max = maxProp ?? (isPill ? 3 : 4);
    const childArray = Array.isArray(children)
      ? children.filter((c) => c != null && c !== false)
      : children != null && children !== false
        ? [children]
        : [];

    const dataDriven = !!avatars && avatars.length > 0;
    const seatCount = dataDriven
      ? avatars.length
      : countChildren(children);
    // A face whose state is `out` holds a folded seat but is not in the group.
    const isOut = (a: AvatarGroupItem) => !isPill && a.state === 'out';
    const itemCount = dataDriven ? avatars.filter((a) => !isOut(a)).length : seatCount;

    const effectiveTotal = total ?? itemCount;
    const visibleCount = Math.min(seatCount, Math.max(0, max));
    const shownCount = dataDriven ? avatars.slice(0, visibleCount).filter((a) => !isOut(a)).length : visibleCount;
    const remaining = Math.max(0, effectiveTotal - shownCount);
    const renderCounter = isPill ? remaining > 0 || moreLabel != null : showMore && remaining > 0;
    const counterText = moreLabel ?? `+${remaining}`;

    const visibleAvatars = dataDriven
      ? (avatars ?? []).slice(0, visibleCount)
      : null;
    const visibleChildren = !dataDriven
      ? childArray.slice(0, visibleCount)
      : null;

    // Seats pop in only once the group itself is on screen.
    const [ready, setReady] = useState(false);
    useEffect(() => {
      if (motion) setReady(true);
    }, [motion]);
    const pop = motion && ready;

    if (isPill) {
      const pillSize = size ?? 40;
      // With nothing visible (max = 0) the group is just the total, not "0 people and N more".
      const pillAriaLabel =
        visibleCount === 0
          ? `${remaining} ${remaining === 1 ? 'person' : 'people'}`
          : `${visibleCount} ${visibleCount === 1 ? 'person' : 'people'}` +
            (remaining > 0 ? ` and ${remaining} more` : '');
      return (
        <span
          ref={ref}
          className={clsx(
            styles.pill,
            appearance === 'outline' ? styles.pillOutline : styles.pillSolid,
            !shadow && styles.pillFlat,
            !renderCounter && styles.pillNoCounter,
            visibleCount === 0 && styles.pillNoAvatars,
            className,
          )}
          data-appearance={appearance}
          data-size={pillSize}
          role="group"
          aria-label={ariaLabel ?? pillAriaLabel}
          {...rest}
        >
          {/* First avatar on top (z-index n…1), kept on purpose: Figma's
              last-on-top order clips each verified badge under the next avatar. */}
          {visibleCount > 0 && (
            <span className={styles.pillAvatars} data-name="Avatars">
              {visibleAvatars?.map(({ accentColor, state: _state, ...item }, i) => {
                const badgeColor = resolveBadgeColor({ ...item, ...avatarProps }, accentColor);
                return (
                  <span key={item.id ?? i} className={styles.pillItem} style={{ zIndex: visibleCount - i }}>
                    <Avatar
                      {...item}
                      size={pillSize}
                      {...avatarProps}
                      {...(badgeColor !== undefined ? { verifiedBadgeColor: badgeColor } : {})}
                    />
                  </span>
                );
              })}
              {visibleChildren?.map((child, i) => (
                <span key={i} className={styles.pillItem} style={{ zIndex: visibleCount - i }}>
                  {child}
                </span>
              ))}
            </span>
          )}
          {renderCounter && (
            <p className={styles.pillLabel} role="img" aria-label={`${remaining} more`}>
              {counterText}
            </p>
          )}
        </span>
      );
    }

    return (
      <span
        ref={ref}
        className={clsx(
          styles.root,
          variant === 'tight' && styles.tight,
          ring && styles.ring,
          counter === 'text' && styles.counterText,
          counter === 'chip' && styles.counterChip,
          counter === 'face' && styles.counterFace,
          spreadOnHover && !motion && styles.spread,
          motion && styles.motion,
          className,
        )}
        role="group"
        aria-label={ariaLabel ?? `${effectiveTotal} people`}
        data-size={size}
        style={overlap !== undefined ? ({ '--ag-overlap': `${overlap}px`, ...style } as CSSProperties) : style}
        {...rest}
      >
        {visibleAvatars?.map(({ accentColor: _accent, state, ...item }, i) => (
          <Seat
            key={item.id ?? i}
            pop={pop}
            className={clsx(styles.item, motion && nudge === i && styles.nudge)}
            data-state={state}
            style={{ zIndex: i + 1 }}
          >
            {state === 'empty' ? null : (
              <Avatar
                {...item}
                {...(size !== undefined ? { size } : {})}
                {...avatarProps}
              />
            )}
          </Seat>
        ))}
        {visibleChildren?.map((child, i) => (
          <Seat
            key={childKey(child, i)}
            pop={pop}
            className={clsx(styles.item, motion && nudge === i && styles.nudge)}
            style={{ zIndex: i + 1 }}
          >
            {child}
          </Seat>
        ))}
        {/* With motion the counter keeps its seat, folded, so it can grow in and out. */}
        {(renderCounter || motion) && (
          <span
            className={clsx(styles.counter, motion && renderCounter && nudge !== undefined && nudge >= visibleCount && styles.nudge)}
            data-name="More"
            data-state={renderCounter ? undefined : 'out'}
            role={renderCounter ? 'img' : undefined}
            aria-label={renderCounter ? `${remaining} more` : undefined}
            aria-hidden={renderCounter ? undefined : true}
            style={{ zIndex: variant === 'tight' ? 0 : visibleCount + 1 }}
          >
            {renderCounter && (
              <span className={styles.counterLabel} aria-hidden="true">
                {motion ? <RollText look="digits" decorative value={counterText} /> : counterText}
              </span>
            )}
          </span>
        )}
      </span>
    );
  },
);

AvatarGroup.displayName = 'AvatarGroup';
