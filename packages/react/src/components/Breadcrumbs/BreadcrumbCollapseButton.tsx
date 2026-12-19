import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { iconMoreHorizontalRounded } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';

export interface BreadcrumbCollapseButtonProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'type'> {
  /** How many crumbs it holds: shown after the dots. Leave out for a bare "…". */
  count?: number;
  /** The accessible name (required: the button has no visible words). */
  'aria-label': string;
}

/**
 * The "…" button of a collapsed trail: one quiet pill FlatButton, with the number of
 * hidden crumbs after the dots when `count` is given. Breadcrumbs draws it for
 * `collapse`; blocks that fold their own trail use it too (spread a menu trigger on it).
 */
export const BreadcrumbCollapseButton = forwardRef<HTMLButtonElement, BreadcrumbCollapseButtonProps>(
  ({ count, ...rest }, ref) => {
    const glyph = <IconBase icon={iconMoreHorizontalRounded} size={16} strokeWidth={1.6} />;
    return (
      <FlatButton
        ref={ref}
        variant="quiet"
        size="xs"
        pill
        rightIcon={false}
        {...(count != null ? { swapLeftIcon: glyph, trailing: count } : { iconOnly: true, swapSoloIcon: glyph })}
        {...rest}
      />
    );
  },
);

BreadcrumbCollapseButton.displayName = 'BreadcrumbCollapseButton';
