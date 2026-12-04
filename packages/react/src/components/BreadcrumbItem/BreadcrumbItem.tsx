import { forwardRef } from 'react';
import {
  BreadcrumbItemV1,
  type BreadcrumbItemV1Props,
} from './variants/BreadcrumbItemV1';
import {
  BreadcrumbItemV2,
  type BreadcrumbItemV2Props,
} from './variants/BreadcrumbItemV2';
import {
  BreadcrumbItemTrail,
  type BreadcrumbItemTrailProps,
} from './variants/BreadcrumbItemTrail';

/** `v1` / `v2` are the Figma items; `trail` is the look of Breadcrumbs (32px, the blocks' look). */
export type BreadcrumbItemVariant = 'v1' | 'v2' | 'trail';

/** Props for {@link BreadcrumbItem}. Discriminated by `variant`; defaults to `'v1'`. */
export type BreadcrumbItemProps =
  | ({ variant?: 'v1' } & BreadcrumbItemV1Props)
  | ({ variant: 'v2' } & BreadcrumbItemV2Props)
  | ({ variant: 'trail' } & BreadcrumbItemTrailProps);

export const BreadcrumbItem = forwardRef<
  HTMLButtonElement | HTMLAnchorElement | HTMLSpanElement,
  BreadcrumbItemProps
>((props, ref) => {
  const { variant = 'v1', ...rest } = props as { variant?: BreadcrumbItemVariant } & Record<string, unknown>;
  if (variant === 'trail') {
    return <BreadcrumbItemTrail ref={ref} {...(rest as BreadcrumbItemTrailProps)} />;
  }
  if (variant === 'v2') {
    return <BreadcrumbItemV2 ref={ref} {...(rest as BreadcrumbItemV2Props)} />;
  }
  return <BreadcrumbItemV1 ref={ref} {...(rest as BreadcrumbItemV1Props)} />;
});

BreadcrumbItem.displayName = 'BreadcrumbItem';
