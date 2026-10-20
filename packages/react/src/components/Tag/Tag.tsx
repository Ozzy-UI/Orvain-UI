import { forwardRef, type Ref } from 'react';
import { TagV1, type TagV1Props } from './variants/TagV1';
import { TagV2, type TagV2Props } from './variants/TagV2';
import { SkeuomorphicTag, type SkeuomorphicTagProps } from '../SkeuomorphicTag';

export type TagVariant = 'v1' | 'v2' | 'skeuomorphic';

/**
 * Props for {@link Tag}. Discriminated by `variant`; defaults to `'v2'`.
 *
 * V1 has `appearance` (stroke/gray) and `leadingType` (icon/avatar/country/logo).
 * V2 has `onlyIcon` (square mode) and a richer `state` set (`focused`/`readOnly`).
 * V1 and V2 become a toggle (`<button aria-pressed>`) when `selected` is set.
 * `skeuomorphic` renders the SkeuomorphicTag — distinct visual treatment
 * (shadowed cake-glyph + cancel icon) with its own `state` axis
 * (`activeGrey`/`activeBrand` etc.).
 */
export type TagProps =
  | ({ variant: 'v1' } & TagV1Props)
  | ({ variant?: 'v2' } & TagV2Props)
  | ({ variant: 'skeuomorphic' } & SkeuomorphicTagProps);

/** The root is a `<span>`, or a `<button>` for a selectable tag without ×. */
export const Tag = forwardRef<HTMLElement, TagProps>(
  ({ variant = 'v2', ...props }, ref) => {
    // `variant` is consumed here so it never reaches the DOM.
    if (variant === 'v1') {
      return <TagV1 ref={ref} {...(props as TagV1Props)} />;
    }
    if (variant === 'skeuomorphic') {
      return (
        <SkeuomorphicTag
          ref={ref as Ref<HTMLSpanElement>}
          {...(props as SkeuomorphicTagProps)}
        />
      );
    }
    return <TagV2 ref={ref} {...(props as TagV2Props)} />;
  },
);

Tag.displayName = 'Tag';
