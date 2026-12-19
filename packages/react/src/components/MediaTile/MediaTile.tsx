import { forwardRef, useState, type CSSProperties, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { ChartState } from '../Chart/ChartState';
import { Image } from '../Image';
import { Text } from '../Text';
import styles from '@orvain/styles/components/MediaTile/MediaTile.module.css';

/** Where the caption sits: under the media (`stack`) or beside it (`row`). */
export type MediaTileLayout = 'stack' | 'row';
/** `plain`: no padding, no fill. `card`: padded, washes on hover. `glass`: dark glass over a picture or a film. */
export type MediaTileSurface = 'plain' | 'card' | 'glass';
/** Name size: `sm` 12px, `md` 14px, `lg` the 16px bold word-mark (quiet until pointed at). */
export type MediaTileSize = 'sm' | 'md' | 'lg';
/** Media and caption line up at the start, or in the middle. */
export type MediaTileAlign = 'start' | 'center';
/** Where the `overlay` sits on the media: in the middle, along the bottom edge, or on the bottom corner. */
export type MediaTileOverlayPlacement = 'center' | 'bottom' | 'bottomEnd';

export interface MediaTileProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick' | 'children'> {
  /** The mark: an Icon Tile, a Logo tile, an Avatar or any node. Used when there is no `src`. */
  media?: ReactNode;
  /** A picture, drawn with the base Image in a rounded frame. */
  src?: string;
  /** Puts the `media` node in the picture frame (a thumbnail cut from a sprite sheet, a video poster). A `src` picture is always framed. */
  framed?: boolean;
  /** The picture's alternative text. Defaults to `''` (the caption or `aria-label` names the tile). */
  alt?: string;
  /** The picture's shape, `width / height` (`16 / 9`, `1`). Defaults to a square. */
  ratio?: number | string;
  /** The tile and its picture take the whole box they sit in (a justified photo grid). */
  fill?: boolean;
  /** Small line above the name ("Chapter 4"). */
  kicker?: ReactNode;
  /** The name. One line, cut with an ellipsis (unless `wrap`). */
  label?: ReactNode;
  /** The name runs over as many lines as it needs (an article title) and is not cut. */
  wrap?: boolean;
  /** Small line under the name ("2 · 1:45"). */
  meta?: ReactNode;
  /** Caption under the media (`stack`, default) or beside it (`row`). */
  layout?: MediaTileLayout;
  /** Media and caption at the start (default) or in the middle. */
  align?: MediaTileAlign;
  /** `plain` (default), `card` or `glass`. */
  surface?: MediaTileSurface;
  /** Name size. Defaults to `md`. */
  size?: MediaTileSize;
  /** Drawn over the media, not pressable on its own: a progress line, a tick, an upload ring. */
  overlay?: ReactNode;
  /** Where the overlay sits. Defaults to `center`. */
  overlayPlacement?: MediaTileOverlayPlacement;
  /** Picked. On a button it is also announced (`aria-pressed`); leave it unset on a tile that cannot be picked. */
  selected?: boolean;
  /** Where you are now (the chapter that is playing): `aria-current`. */
  current?: boolean;
  /** The picture is on its way: it blurs and the tile is `aria-busy`. */
  loading?: boolean;
  /** `ready` (default), or `loading`, `empty` and `error`: the shared in-block state in the tile's box (the picture's shape), in place of the tile. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
  /** The Retry pill of the `error` and `empty` states shows when this is set. */
  onRetry?: () => void;
  disabled?: boolean;
  /** Renders a link. */
  href?: string;
  /** Renders a button (when there is no `href`). */
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** The element, when it is not given by `href` / `onClick` (a button whose clicks a parent handles). */
  as?: 'a' | 'button' | 'div';
  /** A parent draws one hover wash for all tiles (a glider), so a `card` tile stays clear on hover. */
  sharedHighlight?: boolean;
  className?: string;
  style?: CSSProperties;
}

const SURFACE_CLASS: Record<MediaTileSurface, string | undefined> = { plain: styles.plain, card: styles.card, glass: styles.glass };
const OVERLAY_CLASS: Record<MediaTileOverlayPlacement, string | undefined> = {
  center: undefined,
  bottom: styles.overlayBottom,
  bottomEnd: styles.overlayBottomEnd,
};
const LABEL_SIZE = { sm: 12, md: 14, lg: 16 } as const;

/**
 * MediaTile: one tile you can press. Its media is a picture (`src`, the base
 * Image) or a mark (`media`: an Icon Tile, a Logo tile, an Avatar), with an
 * optional caption (`kicker`, `label`, `meta`) under it or beside it.
 * `href` renders a link, `onClick` a button (or `as` picks the element);
 * otherwise a static tile. Other attributes (`aria-label`, data-*, focus
 * handlers) reach the tile.
 */
export const MediaTile = forwardRef<HTMLElement, MediaTileProps>(
  (
    {
      media,
      src,
      framed = false,
      alt = '',
      ratio,
      fill = false,
      kicker,
      label,
      meta,
      wrap = false,
      layout = 'stack',
      align = 'start',
      surface = 'plain',
      size = 'md',
      overlay,
      overlayPlacement = 'center',
      selected,
      current = false,
      loading = false,
      state = 'ready',
      onRetry,
      disabled = false,
      href,
      onClick,
      as,
      sharedHighlight = false,
      className,
      style,
      ...rest
    },
    ref,
  ) => {
    // A picture that fails to load shows the frame's neutral fill, never the browser's broken-image glyph.
    const [badSrc, setBadSrc] = useState<string | undefined>(undefined);
    const Tag = as ?? (href !== undefined ? 'a' : onClick !== undefined ? 'button' : 'div');
    const interactive = Tag !== 'div';
    const hasNode = media !== undefined && media !== null && media !== false;
    const picture = src !== undefined || (framed && hasNode);
    const hasMedia = picture || hasNode;
    const hasCaption = [kicker, label, meta].some((x) => x !== undefined && x !== null && x !== false);

    const content = (
      <>
        {hasMedia && (
          <span className={styles.media}>
            {picture ? (
              <span className={styles.frame}>{src !== undefined ? (badSrc === src ? null : <Image src={src} alt={alt} fill draggable={false} onError={() => setBadSrc(src)} />) : media}</span>
            ) : (
              media
            )}
            {overlay !== undefined && overlay !== null && overlay !== false && (
              <span className={clsx(styles.overlay, OVERLAY_CLASS[overlayPlacement])}>{overlay}</span>
            )}
          </span>
        )}
        {hasCaption && (
          <span className={styles.caption}>
            {kicker !== undefined && kicker !== null && kicker !== false && (
              <Text as="span" size={12} weight="medium" leading={1.4} tone="inherit" truncate className={styles.kicker}>
                {kicker}
              </Text>
            )}
            {label !== undefined && label !== null && label !== false && (
              <Text
                as="span"
                size={LABEL_SIZE[size]}
                weight={size === 'lg' ? 'bold' : 'medium'}
                leading={1.4}
                tone="inherit"
                truncate={!wrap}
              >
                {label}
              </Text>
            )}
            {meta !== undefined && meta !== null && meta !== false && (
              <Text as="span" size={12} weight="regular" leading={1.4} tone="inherit" numeric truncate className={styles.meta}>
                {meta}
              </Text>
            )}
          </span>
        )}
      </>
    );

    const classes = clsx(
      styles.root,
      SURFACE_CLASS[surface],
      surface === 'glass' && clsx(styles.onGlass, (selected || current) && styles.onGlassStrong),
      size === 'lg' && styles.sizeLg,
      layout === 'row' && styles.row,
      align === 'center' && styles.alignCenter,
      picture && styles.picture,
      fill && styles.fill,
      interactive && styles.interactive,
      selected && styles.selected,
      current && styles.current,
      loading && styles.loading,
      disabled && styles.disabled,
      className,
    );
    const tileStyle = ratio !== undefined ? ({ '--media-tile-ratio': String(ratio), ...style } as CSSProperties) : style;
    const shared = {
      className: classes,
      style: tileStyle,
      'data-shared-highlight': sharedHighlight ? '' : undefined,
      'aria-current': current ? ('true' as const) : undefined,
      'aria-busy': loading ? true : undefined,
    };

    if (state !== 'ready')
      return (
        <div ref={ref as never} data-state={state} {...rest} className={clsx(styles.root, styles.stateTile, className)} style={tileStyle}>
          <ChartState illustration="photos-filled-floor" className={styles.state} state={state} family="media" tile name={typeof label === 'string' ? label : undefined} retry={!!onRetry} onRetry={onRetry} />
        </div>
      );
    if (Tag === 'a') {
      return (
        <a
          ref={ref as never}
          {...shared}
          {...rest}
          href={disabled ? undefined : href}
          aria-disabled={disabled ? true : undefined}
          onClick={disabled ? (event) => event.preventDefault() : onClick}
        >
          {content}
        </a>
      );
    }
    if (Tag === 'button') {
      return (
        <button ref={ref as never} type="button" {...shared} {...rest} aria-pressed={selected} disabled={disabled} onClick={onClick}>
          {content}
        </button>
      );
    }
    return (
      <div ref={ref as never} {...shared} {...rest} aria-disabled={disabled ? true : undefined}>
        {content}
      </div>
    );
  },
);

MediaTile.displayName = 'MediaTile';
