import { forwardRef, useEffect, useRef, useState, type ImgHTMLAttributes, type CSSProperties } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/Image/Image.module.css';

export type ImageFit = 'cover' | 'contain' | 'fill' | 'none';
export type ImageRadiusToken = 'none' | 'tag' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full';
/** A radius token, or a corner in px (scaled by `--orvain-corner-scale`, like token corners). */
export type ImageRadius = ImageRadiusToken | number;

export interface ImageProps extends ImgHTMLAttributes<HTMLImageElement> {
  /** Image source. */
  src?: string | undefined;
  /** `width / height`, e.g. `16/9`, `1`, `'4 / 3'`. */
  aspectRatio?: number | string | undefined;
  /** `object-fit`. Written inline only when set; unset, the image covers (a parent's CSS can override it). */
  fit?: ImageFit | undefined;
  /** Corner radius: a token (`'tag'` is 6, `'md'` 8, `'lg'` 12, `'xl'` 16...) or px (`14`). Written inline only when set. */
  radius?: ImageRadius | undefined;
  /** Fill the nearest positioned parent (absolute, inset 0, 100% × 100%), for photos inside a frame. */
  fill?: boolean | undefined;
  /** Focal point (`object-position`), e.g. `'50% 30%'` or `'top'`. */
  position?: string | undefined;
  /** Colour shown while the image loads: `true` for the skeleton fill, or any CSS colour. */
  placeholder?: boolean | string | undefined;
  /** Source to show instead if `src` fails to load (tried once). */
  fallbackSrc?: string | undefined;
  /** Soft fade-in once the image has loaded (or failed), not on mount — a lazy image fades in when it arrives. */
  fadeIn?: boolean | undefined;
  /** Alternative text. Defaults to `''` (decorative). */
  alt?: string | undefined;
  /** Defaults to `'lazy'`. Pass `'eager'` for a photo on screen at first paint. */
  loading?: 'eager' | 'lazy' | undefined;
  /** Defaults to `'async'`. */
  decoding?: 'sync' | 'async' | 'auto' | undefined;
}

const RADIUS_MAP: Record<ImageRadiusToken, string> = {
  none: '0',
  tag:  'calc(var(--orvain-border-radius-tag) * 1px)',
  sm:   'calc(var(--orvain-border-radius-sm) * 1px)',
  md:   'calc(var(--orvain-border-radius-md) * 1px)',
  lg:   'calc(var(--orvain-border-radius-lg) * 1px)',
  xl:   'calc(var(--orvain-border-radius-xl) * 1px)',
  '2xl':'calc(var(--orvain-border-radius-2xl) * 1px)',
  full: '9999px',
};

/** CSS value for an Image / ImageFrame radius. Shared with ImageFrame. */
export const imageRadius = (radius: ImageRadius): string =>
  typeof radius === 'number' ? (radius > 0 ? `calc(${radius}px * var(--orvain-corner-scale, 1))` : '0') : RADIUS_MAP[radius];

export const Image = forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      aspectRatio, fit, radius, fill = false, position, placeholder = false, fallbackSrc, fadeIn = false,
      className, style, alt = '', loading = 'lazy', decoding = 'async', src, onLoad, onError, ...rest
    },
    ref,
  ) => {
    // Loaded = load or error fired (an error must not leave the image invisible).
    const [loaded, setLoaded] = useState(false);
    const [failed, setFailed] = useState(false);
    const imgRef = useRef<HTMLImageElement | null>(null);
    const setRef = (node: HTMLImageElement | null) => {
      imgRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };
    // A cached image can finish before the listener runs; a new src starts over.
    useEffect(() => {
      setFailed(false);
      setLoaded(!!imgRef.current?.complete);
    }, [src]);
    const inline: CSSProperties = {
      ...(aspectRatio != null ? { aspectRatio: String(aspectRatio) } : null),
      ...(fit != null ? { objectFit: fit } : null),
      ...(radius != null ? { borderRadius: imageRadius(radius) } : null),
      ...(position != null ? { objectPosition: position } : null),
      ...(typeof placeholder === 'string' ? { backgroundColor: placeholder } : null),
      ...style,
    };
    const useFallback = failed && fallbackSrc != null;
    return (
      <img
        ref={setRef}
        alt={alt}
        loading={loading}
        decoding={decoding}
        src={useFallback ? fallbackSrc : src}
        className={clsx(styles.root, fill && styles.fill, placeholder === true && styles.placeholder, fadeIn && styles.fadeIn, fadeIn && loaded && styles.fadeInLoaded, className)}
        style={Object.keys(inline).length ? inline : undefined}
        data-loaded={fadeIn && loaded ? '' : undefined}
        data-fallback={useFallback ? '' : undefined}
        onLoad={(e) => { setLoaded(true); onLoad?.(e); }}
        onError={(e) => {
          if (fallbackSrc != null && !failed) setFailed(true);
          else setLoaded(true);
          onError?.(e);
        }}
        {...rest}
      />
    );
  },
);

Image.displayName = 'Image';
