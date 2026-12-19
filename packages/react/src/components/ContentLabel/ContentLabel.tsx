import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import { Text } from '../Text';
import { IconButton } from '../IconButton';
import styles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';

/** What the leading visual is: a company logo or a brand mark. Both sit in a 40 square. */
export type ContentLabelType = 'brand' | 'company';

/** One trailing 40px round icon button of the interactive row (more, open). */
export interface ContentLabelAction {
  /** Passed back to `onAction`. */
  id: string;
  /** The icon of the button. */
  icon: IconSource;
  /** Accessible name of the icon-only button. */
  label: string;
}

export interface ContentLabelProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'title'> {
  /** What the leading visual is. Default `brand`. */
  type?: ContentLabelType;
  /** Primary label text. */
  label: string;
  /** A second line under the label. Left out, the row is the label alone. */
  description?: string;
  /** The leading visual: a logo, an Icon Tile, an image. Drawn in a 40 square. */
  leadingVisual?: ReactNode;
  /**
   * The row looks like a menu row (12 padding, 16 radius, surface-softer on hover and
   * keyboard focus) and carries `actions`. Default `false`: the label stays a plain, unpadded line.
   */
  interactive?: boolean;
  /** Trailing 40px round icon buttons. */
  actions?: ContentLabelAction[];
  /** Fires with the action's `id` when one of `actions` is clicked. */
  onAction?: (id: string) => void;
}

/**
 * ContentLabel: a leading visual, a label with an optional second line and, on the
 * interactive row, trailing icon buttons.
 */
export const ContentLabel = forwardRef<HTMLDivElement, ContentLabelProps>(
  (
    {
      type = 'brand',
      label,
      description,
      leadingVisual,
      interactive = false,
      actions,
      onAction,
      className,
      'aria-label': ariaLabel,
      ...rest
    },
    ref,
  ) => (
    <div
      ref={ref}
      className={clsx(styles.root, interactive && styles.interactive, className)}
      data-type={type}
      role="group"
      aria-label={ariaLabel ?? label}
      {...rest}
    >
      {leadingVisual != null && (
        <span className={styles.plainVisual} aria-hidden="true">
          {leadingVisual}
        </span>
      )}

      <div className={styles.content}>
        <div className={styles.text}>
          <Text size={14} weight="medium" truncate fullTextOnHover className={styles.label}>{label}</Text>
          {description ? <Text size={14} tone="secondary" className={styles.description}>{description}</Text> : null}
        </div>
      </div>

      {actions && actions.length > 0 && (
        <div className={styles.actions}>
          {actions.map((action) => (
            <IconButton
              icon={action.icon}
              size={40}
              shape="round"
              look="secondary"
              key={action.id}
              type="button"
              aria-label={action.label}
              data-action={action.id}
              onClick={() => onAction?.(action.id)}
            />
          ))}
        </div>
      )}
    </div>
  ),
);

ContentLabel.displayName = 'ContentLabel';
