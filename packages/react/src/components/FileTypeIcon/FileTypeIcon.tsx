import { forwardRef, useId, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FileTypeIcon/FileTypeIcon.module.css';

/** Figma "Type" axis — 14 file-format identifiers. */
export type FileTypeIconType =
  | 'PDF'
  | 'SVG'
  | 'JPG'
  | 'AI'
  | 'PSD'
  | 'DOC'
  | 'XLS'
  | 'PPT'
  | 'ZIP'
  | 'TXT'
  | 'AVI'
  | 'MP3'
  | 'GIF'
  | 'MKV';

/** Icon height in px (Figma "Size" property). Width follows the
 *  105.974:120 aspect ratio. */
export type FileTypeIconSize = number;

export interface FileTypeIconProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Figma "Type" axis. Defaults to `'PDF'` (Figma row-order default). */
  type?: FileTypeIconType;
  /** Fixed icon height in px (Figma "Size" property). Defaults to 40px,
   *  or the `--file-upload-icon-size` custom property set by a parent. */
  size?: FileTypeIconSize;
}

const TYPE_CLASS: Record<FileTypeIconType, string> = {
  PDF: styles.typePDF!,
  SVG: styles.typeSVG!,
  JPG: styles.typeJPG!,
  AI:  styles.typeAI!,
  PSD: styles.typePSD!,
  DOC: styles.typeDOC!,
  XLS: styles.typeXLS!,
  PPT: styles.typePPT!,
  ZIP: styles.typeZIP!,
  TXT: styles.typeTXT!,
  AVI: styles.typeAVI!,
  MP3: styles.typeMP3!,
  GIF: styles.typeGIF!,
  MKV: styles.typeMKV!,
};

/* Figma fileUploadIcon.geometry — viewBox 105.974×120. Body corners are
 * circular (r 8.571). The fold notch sits at (66.234, 0) → (105.974, 39.740)
 * — 37.5% of the width — with a rounded inner corner (r 8.571) and a
 * drop shadow, clipped to the body like Figma's mask. */
const VIEW_BOX_W = 105.974;
const VIEW_BOX_H = 120;
const BODY_PATH =
  'M97.4026 120H8.57143C3.83756 120 0 116.162 0 111.429V8.57143C0 3.83756 3.83756 0 8.57143 0H66.2338L105.974 39.7403V111.429C105.974 116.162 102.136 120 97.4026 120Z';
const FOLD_PATH =
  'M105.974 39.7403H74.8052C70.0713 39.7403 66.2338 35.9027 66.2338 31.1688V0L105.974 39.7403Z';

export const FileTypeIcon = forwardRef<HTMLSpanElement, FileTypeIconProps>(
  ({ type = 'PDF', 'aria-label': ariaLabel, size, className, style, ...rest }, ref) => {
    const isLabelled = typeof ariaLabel === 'string' && ariaLabel.length > 0;
    const rawId = useId().replace(/:/g, '');
    const bodyGradientId = `${rawId}b`;
    const foldGradientId = `${rawId}f`;
    const shadowFilterId = `${rawId}s`;
    const glowFilterId = `${rawId}g`;
    const clipId = `${rawId}c`;

    return (
      <span
        ref={ref}
        {...rest}
        className={clsx(styles.root, TYPE_CLASS[type], className)}
        style={size !== undefined ? { height: size, ...style } : style}
        data-type={type}
        role={isLabelled ? 'img' : undefined}
        aria-label={isLabelled ? ariaLabel : undefined}
        aria-hidden={isLabelled ? undefined : true}
      >
        <svg
          className={styles.svg}
          viewBox={`0 0 ${VIEW_BOX_W} ${VIEW_BOX_H}`}
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          focusable="false"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bodyGradientId} x1="0" y1="0" x2="0" y2="120" gradientUnits="userSpaceOnUse">
              <stop offset="0" className={styles.bodyTop} />
              <stop offset={type === 'AVI' ? 0.9429 : 1} className={styles.bodyBottom} />
            </linearGradient>
            <linearGradient id={foldGradientId} x1="0" y1="0" x2="0" y2="39.7403" gradientUnits="userSpaceOnUse">
              <stop offset="0" className={styles.foldTop} />
              <stop offset="1" className={styles.foldBottom} />
            </linearGradient>
            <filter id={shadowFilterId} x="56" y="-10" width="60" height="60" filterUnits="userSpaceOnUse" colorInterpolationFilters="sRGB">
              <feDropShadow dx="0.779221" dy="0.38961" stdDeviation="4.87013" floodColor="#000" floodOpacity="0.33" />
            </filter>
            <filter id={glowFilterId} x="-20" y="30" width="146" height="90" filterUnits="userSpaceOnUse">
              <feGaussianBlur stdDeviation="7.597" />
            </filter>
            <clipPath id={clipId}>
              <path d={BODY_PATH} />
            </clipPath>
          </defs>
          <path d={BODY_PATH} fill={`url(#${bodyGradientId})`} />
          <g clipPath={`url(#${clipId})`} style={{ isolation: 'isolate' }}>
            <rect className={styles.glow} x="18.701" y="58.052" width="69.351" height="32.727" filter={`url(#${glowFilterId})`} />
            <text className={styles.label} x={54.07} y={89.8}>
              {type}
            </text>
            <path d={FOLD_PATH} fill={`url(#${foldGradientId})`} filter={`url(#${shadowFilterId})`} />
          </g>
        </svg>
      </span>
    );
  },
);

FileTypeIcon.displayName = 'FileTypeIcon';
