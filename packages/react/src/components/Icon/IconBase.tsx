import { forwardRef, useId, type SVGAttributes } from 'react';
import {
  defaultIconStrokeWidth,
  defaultIconViewBox,
  resolveIconSize,
  resolveIconStroke,
  type IconDefinition,
  type IconSize,
  type IconStroke,
} from '@orvain/icons';
import { clsx } from 'clsx';
import { useIconDefinition } from '../../internal/iconNames';
import styles from '@orvain/styles/components/Icon/IconBase.module.css';

/** Icons that point along the reading direction, mirrored right to left. Keyboard keys,
 *  text alignment, sidebars and diagonal arrows keep their drawing. */
const MIRROR_RTL = /^(?:arrow|chevron|carousel-chevron|mega-chevron|tree-chevron|flat-arrow)-(?:left|right)(?:-|$)|^right-arrow-head$|^breadcrumb-(?:sep-(?:arrow|head)|back)$/;

export interface IconBaseProps extends Omit<SVGAttributes<SVGSVGElement>, 'name' | 'style' | 'color'> {
  /** The icon to draw: a definition (`iconChevronDown`) or, for values that come
   *  from a consumer prop, an icon name. */
  icon: IconDefinition | string | undefined;
  /** Px, or a step of the size scale: `xs` 12, `sm` 14, `md` 16, `lg` 20, `xl` 24. */
  size?: IconSize | number;
  /** The glyph colour (inline). `null` sets none, so a stylesheet's `color` on the svg applies. */
  color?: string | null;
  /** A width, or a preset: `regular` 1.5 (default), `medium` 1.6. */
  strokeWidth?: IconStroke | number;
  title?: string;
  /** A consumer's `iconProps={{ name }}` override; wins over `icon`, as before. */
  name?: string;
}

/**
 * Internal icon renderer. Library components draw their own icons with
 * definitions (`<IconBase icon={iconChevronDown} />`) and never import an icon
 * set. Names (from consumer props) resolve through the icons the app registered
 * (`registerIcons`, `@orvain/icons/all`); an unregistered name draws nothing
 * until it is registered.
 */
export const IconBase = forwardRef<SVGSVGElement, IconBaseProps>(
  (
    {
      icon,
      size = 24,
      color = 'currentColor',
      strokeWidth = defaultIconStrokeWidth,
      title,
      className,
      name,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const source = name ?? icon;
    const definition = useIconDefinition(source);
    const body = definition?.body ?? '';

    const pixelSize = resolveIconSize(size);
    const viewBox = definition?.viewBox ?? defaultIconViewBox;
    const titleId = title ? `orvain-icon-${generatedId}` : undefined;

    // An icon is decorative unless it has been given a name. `title` is the
    // Orvain-specific path, but a consumer passing the native `aria-label` /
    // `aria-labelledby` must work too — previously those were silently
    // overridden by `aria-hidden="true"`.
    const hasAccessibleName =
      Boolean(title) ||
      rest['aria-label'] !== undefined ||
      rest['aria-labelledby'] !== undefined;

    return (
      <svg
        ref={ref}
        width={pixelSize}
        height={pixelSize}
        viewBox={viewBox}
        // Bodies stroke with currentColor and many paths omit `fill`; without
        // this they'd inherit SVG's default black fill. The few filled shapes
        // (progress pies, colour badges) set their fill explicitly.
        // Consumers can still override.
        fill="none"
        strokeWidth={resolveIconStroke(strokeWidth)}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        // Lets a component tune one glyph (e.g. its stroke) without wrapping it.
        // An unregistered name keeps its name here too, so it can be found in the DOM.
        data-icon-name={definition?.name ?? (typeof source === 'string' ? source : undefined)}
        role={hasAccessibleName ? 'img' : undefined}
        aria-hidden={hasAccessibleName ? undefined : true}
        aria-labelledby={titleId}
        style={color === null ? undefined : { color }}
        xmlns="http://www.w3.org/2000/svg"
        className={clsx(definition && MIRROR_RTL.test(definition.name) && styles.mirrorRtl, className) || undefined}
        {...rest}
      >
        {title ? <title id={titleId}>{title}</title> : null}
        <g dangerouslySetInnerHTML={{ __html: body }} />
      </svg>
    );
  },
);

IconBase.displayName = 'IconBase';
