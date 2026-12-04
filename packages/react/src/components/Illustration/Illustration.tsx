import { forwardRef, type SVGAttributes } from 'react';
import { clsx } from 'clsx';
import { illustrationLoaders, type IllustrationName } from '@orvain/assets';
import { useAssetLoader } from '../Asset/useAssetLoader';
import styles from '@orvain/styles/components/Illustration/Illustration.module.css';

export interface IllustrationProps extends Omit<SVGAttributes<SVGSVGElement>, 'name' | 'width'> {
  /** Registry key, e.g. `search-filled-floor` (Figma set + Style + Background). */
  name: IllustrationName;
  /** Rendered width in px; height follows the artwork's aspect ratio. Defaults to the Figma size. */
  size?: number;
  /** Alias of `size`. Wins when both are given. */
  width?: number;
  /** Accessible name. Without it the illustration is decorative (`aria-hidden`). */
  label?: string;
}

// Shown (empty) until the illustration's own chunk has loaded, so layout does not jump.
const FALLBACK_WIDTH = 320;
const FALLBACK_HEIGHT = 260;

export const Illustration = forwardRef<SVGSVGElement, IllustrationProps>(
  ({ name, size, width, label, className, ...rest }, ref) => {
    const current = useAssetLoader(illustrationLoaders, name);
    const naturalWidth = current?.width ?? FALLBACK_WIDTH;
    const naturalHeight = current?.height ?? FALLBACK_HEIGHT;
    const renderedWidth = width ?? size ?? naturalWidth;
    const renderedHeight = (renderedWidth * naturalHeight) / naturalWidth;

    const hasAccessibleName =
      Boolean(label) || rest['aria-label'] !== undefined || rest['aria-labelledby'] !== undefined;

    return (
      <svg
        ref={ref}
        width={renderedWidth}
        height={renderedHeight}
        viewBox={current?.viewBox ?? `0 0 ${FALLBACK_WIDTH} ${FALLBACK_HEIGHT}`}
        fill="none"
        focusable="false"
        role={hasAccessibleName ? 'img' : undefined}
        aria-hidden={hasAccessibleName ? undefined : true}
        aria-label={label}
        data-orvain-illustration={name}
        xmlns="http://www.w3.org/2000/svg"
        className={clsx(styles.root, className)}
        {...rest}
        dangerouslySetInnerHTML={{ __html: current?.body ?? '' }}
      />
    );
  },
);

Illustration.displayName = 'Illustration';
