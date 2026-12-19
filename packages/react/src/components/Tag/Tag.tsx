import { forwardRef } from 'react';
import { TagSoft, type TagSoftProps } from './variants/TagSoft';

/**
 * Props for {@link Tag}: the soft pill chip (sizes 24 / 28 / 30 / 32, grey that turns brand-tinted
 * when selected, tones, leading dot / icon / avatar / tick, trailing count / x / menu chevron).
 * `variant="soft"` is accepted so existing code keeps compiling; it is the only look.
 */
export type TagProps = TagSoftProps & { variant?: 'soft' };

/** The root is a `<span>`, or a `<button>` for a selectable or action tag without x. */
export const Tag = forwardRef<HTMLElement, TagProps>(({ variant: _variant = 'soft', ...props }, ref) => (
  // `variant` is consumed here so it never reaches the DOM.
  <TagSoft ref={ref} {...(props as TagSoftProps)} />
));

Tag.displayName = 'Tag';
