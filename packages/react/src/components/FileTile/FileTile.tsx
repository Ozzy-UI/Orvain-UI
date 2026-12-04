import { forwardRef, type HTMLAttributes, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconTimelineTick } from '@orvain/icons';
import { FileTypeIcon } from '../FileTypeIcon';
import { IconBase } from '../Icon/IconBase';
import { Image } from '../Image';
import { Text } from '../Text';
import styles from '@orvain/styles/components/FileTile/FileTile.module.css';

/** `tile`: a filled tile with the name over a second line. `row`: a clear one-line row for a list of attachments. */
export type FileTileLayout = 'tile' | 'row';

/** The tile's fill: `muted` on a white card, `light` on a grey page or bubble. */
export type FileTileSurface = 'muted' | 'light';

export interface FileTileProps extends Omit<HTMLAttributes<HTMLElement>, 'onClick' | 'children'> {
  /** The file name. */
  name: string;
  /** A format, an extension or a file name for the icon ("fig", "PDF", "report.xlsx"). Defaults to `name`. */
  type?: string | undefined;
  /** A picture to show instead of the file-type icon. */
  src?: string | undefined;
  /** The second line ("Figma · 4.2 MB"). */
  meta?: string | undefined;
  /** See {@link FileTileLayout}. Defaults to `tile`. */
  layout?: FileTileLayout | undefined;
  /** See {@link FileTileSurface}; `tile` only. Defaults to `muted`. */
  surface?: FileTileSurface | undefined;
  /** Content after the text (a count bubble, a small action). */
  trailing?: ReactNode;
  /** Keeps a slot for a tick before the file; `true` draws the tick. On a button it is also the pressed state when `selected` is not set. */
  tick?: boolean | undefined;
  /** What the tick says to a screen reader ("Done"). Leave it out on a button, where the pressed state already says it. */
  tickLabel?: string | undefined;
  /** The selected look. A button gets `aria-pressed`, a link `aria-current`. */
  selected?: boolean | undefined;
  /** Cannot be pressed; the picture or icon greys out. */
  disabled?: boolean | undefined;
  /** Renders a link. */
  href?: string | undefined;
  /** Renders a button (when there is no `href`). */
  onClick?: ((event: MouseEvent<HTMLElement>) => void) | undefined;
}

/**
 * FileTile: one attachment. A thumbnail picture or the file-type icon, the
 * file name, an optional second line, optional trailing content and an
 * optional tick, as a filled tile or a one-line row. `href` renders a link,
 * `onClick` a button, otherwise a static span. Other attributes (aria-*,
 * data-*, tabIndex) reach the root. Width: the tile fills its container; set
 * `--file-tile-width` to fix it.
 */
export const FileTile = forwardRef<HTMLElement, FileTileProps>(
  (
    { name, type, src, meta, layout = 'tile', surface = 'muted', trailing, tick, tickLabel, selected, disabled = false, href, onClick, className, ...rest },
    ref,
  ) => {
    const row = layout === 'row';
    const Tag = href !== undefined ? 'a' : onClick !== undefined ? 'button' : 'span';
    const interactive = Tag !== 'span';

    const content = (
      <>
        {tick !== undefined ? (
          <span className={styles.tick}>
            {tick ? (
              <IconBase icon={iconTimelineTick} size={16} {...(tickLabel ? { 'aria-label': tickLabel } : {})} />
            ) : null}
          </span>
        ) : null}
        <span className={styles.thumb} aria-hidden="true">
          {src ? (
            <Image src={src} alt="" className={styles.picture} loading="eager" />
          ) : row ? (
            <FileTypeIcon type={type ?? name} size={20} className={styles.icon} />
          ) : (
            <FileTypeIcon type={type ?? name} size={40} radius={6} className={styles.icon} />
          )}
        </span>
        <span className={styles.text}>
          <Text as="span" size={14} weight={row ? 'medium' : 'semiBold'} tone={disabled ? 'disabled' : 'primary'} leading={20} truncate className={styles.name}>
            {name}
          </Text>
          {meta ? (
            <>
              {/* a space between the lines, so the name and the second line read as two words */}{' '}
              <Text as="span" size={12} weight="medium" tone={disabled ? 'disabled' : 'mutedOnFill'} leading={16} numeric truncate className={styles.meta}>
                {meta}
              </Text>
            </>
          ) : null}
        </span>
        {trailing != null && trailing !== false ? <span className={styles.trailing}>{trailing}</span> : null}
      </>
    );

    const classes = clsx(
      styles.root,
      row ? styles.row : surface === 'light' && styles.surfaceLight,
      interactive && styles.interactive,
      selected && styles.selected,
      disabled && styles.disabled,
      className,
    );
    const data = { 'data-layout': layout, 'data-selected': selected ? '' : undefined, 'data-disabled': disabled ? '' : undefined };

    if (Tag === 'a') {
      return (
        <a
          ref={ref as never}
          className={classes}
          {...data}
          aria-current={selected ? 'true' : undefined}
          aria-disabled={disabled ? 'true' : undefined}
          {...rest}
          href={disabled ? undefined : href}
          onClick={disabled ? undefined : onClick}
        >
          {content}
        </a>
      );
    }
    if (Tag === 'button') {
      return (
        <button ref={ref as never} type="button" className={classes} {...data} aria-pressed={selected ?? tick} disabled={disabled} {...rest} onClick={onClick}>
          {content}
        </button>
      );
    }
    return (
      <span ref={ref as never} className={classes} {...data} {...rest}>
        {content}
      </span>
    );
  },
);

FileTile.displayName = 'FileTile';
