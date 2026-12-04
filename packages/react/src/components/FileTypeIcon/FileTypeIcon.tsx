import { forwardRef, useId, useMemo, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { fileIconFamily, fileIconMarkup } from '@orvain/utils';
import styles from '@orvain/styles/components/FileTypeIcon/FileTypeIcon.module.css';
import { FAMILY } from './family';

/** File formats with their own glyph. Any other extension or file name
 *  ("report.xlsx", "notes.md") also works and picks the matching glyph,
 *  or a plain page when it is unknown. */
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
  | 'MKV'
  | 'WAV'
  | 'M4A'
  | 'MP4'
  | 'SRT'
  | 'CSV'
  | 'JSON'
  | 'SQL'
  | 'PARQUET';

/** Icon size in px (square). */
export type FileTypeIconSize = number;

export interface FileTypeIconProps
  extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** A format, an extension or a file name. Defaults to `'PDF'`. */
  type?: FileTypeIconType | (string & {});
  /** Size in px. Defaults to 40px, or the `--file-upload-icon-size` custom
   *  property set by a parent. */
  size?: FileTypeIconSize;
  /** Corner radius in px. Defaults to the icon set's own radius for the size. */
  radius?: number;
}

/** The Orvain file icon (the Tone set): a tile in the type's hue with a big
 *  glyph pressed in a step darker. */
export const FileTypeIcon = forwardRef<HTMLSpanElement, FileTypeIconProps>(
  ({ type = 'PDF', 'aria-label': ariaLabel, size, radius, className, style, ...rest }, ref) => {
    const isLabelled = typeof ariaLabel === 'string' && ariaLabel.length > 0;
    const uid = useId().replace(/[^a-zA-Z0-9]/g, '');
    const markup = useMemo(
      () => fileIconMarkup(type, size ?? 40, { ...(radius !== undefined ? { radius } : {}), idPrefix: uid }),
      [type, size, radius, uid],
    );

    return (
      <span
        ref={ref}
        {...rest}
        className={clsx(styles.root, FAMILY[fileIconFamily(type)], className)}
        style={size !== undefined ? { height: size, ...style } : style}
        data-type={type}
        role={isLabelled ? 'img' : undefined}
        aria-label={isLabelled ? ariaLabel : undefined}
        aria-hidden={isLabelled ? undefined : true}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    );
  },
);

FileTypeIcon.displayName = 'FileTypeIcon';
