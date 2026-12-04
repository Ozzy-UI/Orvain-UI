import { forwardRef, useCallback, useRef, type CSSProperties, type ElementType, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { useScrollEdges } from '../../internal/useScrollEdges';
import styles from '@orvain/styles/components/ScrollFade/ScrollFade.module.css';

/** Which way the content scrolls: the fades sit on the top and bottom (`vertical`)
 *  or on the inline start and end (`horizontal`). */
export type ScrollFadeOrientation = 'vertical' | 'horizontal';

/** When an edge fades.
 *  - `auto`   — only while there is more content past that edge (scroll position aware). Default.
 *  - `always` — always, for clipped content that moves without scrolling (marquee, drum wheel)
 *    or a list that keeps both fades at rest. */
export type ScrollFadeMode = 'auto' | 'always';

/** Which edges may fade; `none` turns the fade off without changing the markup. */
export type ScrollFadeEdges = 'both' | 'start' | 'end' | 'none';

/** Element a ScrollFade renders: a block container or a list, so the markup can stay as it was. */
export type ScrollFadeElement = 'div' | 'section' | 'article' | 'aside' | 'nav' | 'main' | 'ul' | 'ol' | 'dl' | 'pre' | 'span';

/** A fade length: a number is px, a string any CSS length (`'16%'`, `'2rem'`). */
export type ScrollFadeSize = number | string;

export interface ScrollFadeProps extends HTMLAttributes<HTMLElement> {
  /** Rendered element. Default `div`; use `ul`, `ol`, `section`… to keep the markup. */
  as?: ScrollFadeElement;
  /** Scroll direction. Default `vertical`. */
  orientation?: ScrollFadeOrientation;
  /** `auto` (default) fades an edge only while there is more content past it; `always` fades it always. */
  mode?: ScrollFadeMode;
  /** Which edges may fade. Default `both`. */
  edges?: ScrollFadeEdges;
  /** Fade length of both edges. Default 32 (px). */
  size?: ScrollFadeSize;
  /** Fade length of the start edge (top / inline start), over `size`. */
  startSize?: ScrollFadeSize;
  /** Fade length of the end edge (bottom / inline end), over `size`. */
  endSize?: ScrollFadeSize;
  children?: ReactNode;
}

const length = (v: ScrollFadeSize) => (typeof v === 'number' ? `${v}px` : v);

/**
 * ScrollFade — a scroll container whose edges fade out (a CSS mask, so it works
 * on any surface and in dark mode). In `auto` mode an edge fades only while there is
 * more content that way, and the fade follows the scroll; `always` keeps the fades
 * on. The element is the scroller: give it the overflow and size in your own class.
 */
export const ScrollFade = forwardRef<HTMLElement, ScrollFadeProps>(
  (
    { as = 'div', orientation = 'vertical', mode = 'auto', edges = 'both', size = 32, startSize, endSize, className, style, children, ...rest },
    ref,
  ) => {
    const Tag = as as ElementType;
    const own = useRef<HTMLElement | null>(null);
    const setRef = useCallback(
      (node: HTMLElement | null) => {
        own.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      },
      [ref],
    );
    const live = useScrollEdges(own, orientation, mode === 'auto' && edges !== 'none');
    const start = (edges === 'both' || edges === 'start') && (mode === 'always' || live.start);
    const end = (edges === 'both' || edges === 'end') && (mode === 'always' || live.end);
    const vars = {
      '--scroll-fade-start': length(startSize ?? size),
      '--scroll-fade-end': length(endSize ?? size),
    } as CSSProperties;
    return (
      <Tag
        ref={setRef}
        className={clsx(styles.root, orientation === 'horizontal' && styles.horizontal, className)}
        style={{ ...vars, ...style }}
        data-fade-start={start || undefined}
        data-fade-end={end || undefined}
        {...rest}
      >
        {children}
      </Tag>
    );
  },
);

ScrollFade.displayName = 'ScrollFade';
