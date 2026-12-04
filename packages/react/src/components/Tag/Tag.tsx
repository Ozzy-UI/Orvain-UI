import { forwardRef } from 'react';
import { TagV1, type TagV1Props } from './variants/TagV1';
import { TagSoft, type TagSoftProps } from './variants/TagSoft';

/** `soft` (default) is the main Tag. `v1` is the old Box look (Figma Tag 1.0), @deprecated: use `soft`.
 *  It stays only so existing code keeps working; the library itself no longer uses it. */
export type TagVariant = 'soft' | 'v1';

/**
 * Props for {@link Tag}. Discriminated by `variant`; defaults to `'soft'`.
 *
 * `soft` is the main Tag: the pill chip (sizes 24 / 28 / 30 / 32, grey that turns brand-tinted
 * when selected, tones, leading dot / icon / avatar / tick, trailing count / × / menu chevron).
 * `v1` is the Box look (Figma "Tag [1.0]"): `appearance` (stroke/gray) and `leadingType`
 * (icon/avatar/country/logo); it becomes a toggle (`<button aria-pressed>`) when `selected` is set.
 */
export type TagProps =
  | ({ variant?: 'soft' } & TagSoftProps)
  | ({ variant: 'v1' } & TagV1Props);

/** The root is a `<span>`, or a `<button>` for a selectable or action tag without ×. */
export const Tag = forwardRef<HTMLElement, TagProps>(
  ({ variant = 'soft', ...props }, ref) => {
    // `variant` is consumed here so it never reaches the DOM.
    if (variant === 'v1') {
      return <TagV1 ref={ref} {...(props as TagV1Props)} />;
    }
    return <TagSoft ref={ref} {...(props as TagSoftProps)} />;
  },
);

Tag.displayName = 'Tag';
