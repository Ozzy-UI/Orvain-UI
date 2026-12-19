import { titleWhenCut } from '@orvain/utils';
import {
  forwardRef,
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { iconArrowLeft, iconArrowRight, iconArrowUpRight, iconChevronDown, iconChevronLeft, iconChevronRight } from '@orvain/icons';
import { enCommon } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { useMessages } from '../../internal/useMessages';
import inline from '@orvain/styles/components/InlineLink/InlineLink.module.css';
import standalone from '@orvain/styles/components/Link/Link.module.css';
import mirror from '@orvain/styles/components/Icon/IconBase.module.css';

/**
 * `inline` sits inside a line of text and takes its sentence's line height (sign-in and
 * legal lines, card footers). `standalone` is the 16px link box with a padded hit area
 * and a focus outline (banner and toast actions, "Read reviews", mega-menu links).
 */
export type LinkVariant = 'inline' | 'standalone';
/**
 * `ink` primary text · `muted` secondary text that darkens on hover · `brand`, `success`,
 * `warning`, `error` · `inverse` on ink or dark surfaces. `placeholder` is Figma's
 * "Place-Holder" row of the standalone set (white on dark, pressed dims to the disabled
 * grey); inline draws it as `inverse`.
 */
export type LinkTone = 'ink' | 'muted' | 'brand' | 'success' | 'warning' | 'error' | 'inverse' | 'placeholder';
/** Text size in px, or `inherit` to follow the sentence. Inline defaults to 13, standalone to 16. */
export type LinkSize = 12 | 13 | 14 | 16 | 'inherit';
/**
 * A drawn icon, or `none`. `chevron` is the Figma link chevron, `arrow` nudges 2px on
 * hover (inline), `external` marks a link that opens a new tab, `disclosure` is a down
 * chevron that turns over while the link is `expanded`. Pass an element to draw your own.
 */
export type LinkIconName = 'none' | 'chevron' | 'arrow' | 'external' | 'disclosure';
export type LinkIcon = LinkIconName | ReactElement;
/** `always` underlined, or `hover`: underlined on hover and keyboard focus only. `menu` (inline only) is the
 *  solid underline of a word that opens a menu or an editor: hover, or `aria-expanded`, washes the word.
 *  `dotted` is the old name of `menu` (deprecated; it never drew dots). */
export type LinkUnderline = 'always' | 'hover' | 'menu' | 'dotted';
/** Forced visual state — for docs / visual tests only, not product code. */
export type LinkState = 'default' | 'hover' | 'focused' | 'pressed' | 'visited';

type CommonProps = {
  children?: ReactNode;
  /** Sets the defaults: `inline` (default) or `standalone`. */
  variant?: LinkVariant;
  /** Default `ink` inline, `muted` standalone. */
  tone?: LinkTone;
  size?: LinkSize;
  /** Default `none` inline, `chevron` standalone. */
  leadingIcon?: LinkIconName | ReactElement;
  /** Default `none` inline (`external` when `external` is set), `chevron` standalone. */
  trailingIcon?: LinkIconName | ReactElement;
  /**
   * Default `always` inline, `hover` standalone. Standalone `always` also draws a
   * hover surface behind the box.
   */
  underline?: LinkUnderline;
  /**
   * Opens in a new tab: adds `target="_blank"`, `rel="noopener noreferrer"`, the
   * external icon and a visually hidden "(opens in a new tab)". Links only.
   */
  external?: boolean;
  /**
   * Makes the link a disclosure (it unfolds content in place): sets `aria-expanded`, and the trailing icon
   * defaults to the `disclosure` chevron, which turns over while open. Standalone also drops its leading
   * chevron and washes on hover instead of underlining. Pair it with `aria-controls`.
   */
  expanded?: boolean;
  disabled?: boolean;
  state?: LinkState;
  className?: string;
};

/** No `href` → renders `<button type="button">` (an in-page action: Enter and Space activate it). */
export type LinkAsButtonProps = CommonProps & {
  href?: undefined;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'children' | 'disabled' | 'className'>;

/** With `href` → renders a real `<a href>` (navigation: middle-click, open in new tab, link role). */
export type LinkAsLinkProps = CommonProps & {
  href: string;
} & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children' | 'href' | 'className'>;

export type LinkProps = LinkAsButtonProps | LinkAsLinkProps;

/* ── inline ─────────────────────────────────────────────────────────────── */
const inlineSize: Record<string, string | undefined> = {
  '12': inline.size12,
  '13': inline.size13,
  '14': inline.size14,
  '16': inline.size16,
  inherit: inline.sizeInherit,
};
const inlineTone: Record<LinkTone, string | undefined> = {
  ink: inline.toneInk,
  muted: inline.toneMuted,
  brand: inline.toneBrand,
  success: inline.toneSuccess,
  warning: inline.toneWarning,
  error: inline.toneError,
  inverse: inline.toneInverse,
  placeholder: inline.toneInverse,
};
const inlineState: Record<Exclude<LinkState, 'default'>, string | undefined> = {
  hover: inline.stateHover,
  focused: inline.stateFocused,
  pressed: inline.statePressed,
  visited: inline.stateVisited,
};

/* ── standalone ─────────────────────────────────────────────────────────── */
/* 16 is the box's own size, so it adds no class. */
const standaloneSize: Record<string, string | undefined> = {
  '12': standalone.size12,
  '13': standalone.size13,
  '14': standalone.size14,
  '16': undefined,
  inherit: standalone.sizeInherit,
};
const standaloneTone: Record<LinkTone, string | undefined> = {
  muted: undefined,
  ink: standalone.intentInk,
  inverse: standalone.intentInverseOnDark,
  brand: standalone.intentBrand,
  success: standalone.intentSuccess,
  warning: standalone.intentWarning,
  error: standalone.intentError,
  placeholder: standalone.intentPlaceholder,
};
const standaloneState: Record<Exclude<LinkState, 'default'>, string | undefined> = {
  hover: standalone.stateHover,
  focused: standalone.stateFocused,
  pressed: standalone.statePressed,
  visited: undefined,
};

/* Figma chevrons: 12-unit viewBox, 0.8 stroke (≈1.9px at 28px), round caps. */
const ChevronLeftBox = (
  <svg className={mirror.mirrorRtl} width={28} height={28} viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M7 3.5L4.854 5.646a.5.5 0 000 .708L7 8.5"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);
const ChevronRightBox = (
  <svg className={mirror.mirrorRtl} width={28} height={28} viewBox="0 0 12 12" fill="none" aria-hidden="true">
    <path
      d="M5 3.5L7.146 5.646a.5.5 0 010 .708L5 8.5"
      stroke="currentColor"
      strokeWidth={0.8}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const standaloneGlyph = (name: Exclude<LinkIconName, 'none'>, leading: boolean): ReactNode => {
  if (name === 'disclosure') return <IconBase icon={iconChevronDown} size={16} />;
  if (name === 'chevron') return leading ? ChevronLeftBox : ChevronRightBox;
  if (name === 'arrow') return <IconBase icon={leading ? iconArrowLeft : iconArrowRight} size={16} />;
  return <IconBase icon={iconArrowUpRight} size={16} />;
};

const inlineGlyph = (name: Exclude<LinkIconName, 'none'>, leading: boolean) => {
  if (name === 'disclosure') return iconChevronDown;
  if (name === 'chevron') return leading ? iconChevronLeft : iconChevronRight;
  if (name === 'arrow') return leading ? iconArrowLeft : iconArrowRight;
  return iconArrowUpRight;
};

/**
 * Link — one text link in two presets. `variant="inline"` (default) sits in a line of
 * text: underline always on, hover and pressed turn the underline to the text colour,
 * keyboard focus shows the blue ring. `variant="standalone"` is the 16px link box:
 * chevrons either side, underline on hover (or always, with a hover surface), a focus
 * outline in the tone's colour. With `href` it is a real `<a>`; without, a `<button>`.
 */
export const Link = forwardRef<HTMLButtonElement | HTMLAnchorElement, LinkProps>((props, ref) => {
  const {
    children,
    variant = 'inline',
    tone,
    size,
    leadingIcon,
    trailingIcon,
    underline,
    external = false,
    expanded,
    disabled = false,
    state = 'default',
    className,
    href,
    onClick,
    ...rest
  } = props as CommonProps & {
    href?: string;
    onClick?: (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => void;
    [key: string]: unknown;
  };
  const t = useMessages(enCommon);

  const isInline = variant === 'inline';
  const isLink = href !== undefined;
  const opensNewTab = isLink && external;
  const isDisclosure = expanded !== undefined;
  const lead: LinkIcon = leadingIcon ?? (isInline || isDisclosure ? 'none' : 'chevron');
  const trail: LinkIcon = trailingIcon ?? (opensNewTab ? 'external' : isDisclosure ? 'disclosure' : isInline ? 'none' : 'chevron');

  const classes = isInline
    ? clsx(
        inline.root,
        inlineSize[String(size ?? 13)],
        inlineTone[tone ?? 'ink'],
        underline === 'hover' && inline.underlineHover,
        (underline === 'menu' || underline === 'dotted') && inline.underlineMenu,
        disabled && inline.disabled,
        state !== 'default' && inlineState[state],
        className,
      )
    : clsx(
        standalone.button,
        standaloneTone[tone ?? 'muted'],
        (underline ?? 'hover') === 'always' && standalone.underline,
        size !== undefined && standaloneSize[String(size)],
        isDisclosure && standalone.disclosure,
        disabled && standalone.disabled,
        state !== 'default' && standaloneState[state],
        className,
      );

  const handleClick = (event: MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    onClick?.(event);
  };

  const inlineIcon = (icon: LinkIcon, leading: boolean) => {
    if (icon === 'none') return null;
    if (typeof icon !== 'string') {
      return (
        <span className={clsx(inline.glyph, leading && inline.glyphLeading)} aria-hidden="true">
          {icon}
        </span>
      );
    }
    return (
      <span
        className={clsx(
          inline.glyph,
          leading && inline.glyphLeading,
          icon === 'external' ? inline.glyphExternal : !leading && icon === 'arrow' && inline.glyphArrow,
          icon === 'disclosure' && standalone.iconDisclosure,
        )}
        aria-hidden="true"
      >
        <IconBase icon={inlineGlyph(icon, leading)} size={16} aria-hidden="true" />
      </span>
    );
  };

  const standaloneIcon = (icon: LinkIcon, leading: boolean) =>
    icon === 'none' ? null : (
      <span className={clsx(standalone.iconSlot, icon === 'disclosure' && standalone.iconDisclosure)} aria-hidden="true">
        {typeof icon === 'string' ? standaloneGlyph(icon, leading) : icon}
      </span>
    );

  const newTabNote = opensNewTab && (
    <span className={isInline ? inline.srOnly : standalone.srOnly}> {t('common.opensInNewTab')}</span>
  );

  const content = isInline ? (
    <>
      {inlineIcon(lead, true)}
      {children}
      {inlineIcon(trail, false)}
      {newTabNote}
    </>
  ) : (
    <>
      {standaloneIcon(lead, true)}
      <span
        className={clsx(standalone.label, typeof children === 'string' && standalone.labelText)}
        onPointerEnter={titleWhenCut}
      >
        {children}
      </span>
      {standaloneIcon(trail, false)}
      {newTabNote}
    </>
  );

  if (isLink) {
    const anchorRest = rest as AnchorHTMLAttributes<HTMLAnchorElement>;
    return (
      <a
        {...anchorRest}
        ref={ref as Ref<HTMLAnchorElement>}
        className={classes}
        // Disabled link: drop href (not followable) but keep the link role.
        href={disabled ? undefined : href}
        role={disabled ? 'link' : anchorRest.role}
        aria-disabled={disabled || undefined}
        tabIndex={disabled ? -1 : anchorRest.tabIndex}
        aria-expanded={expanded ?? anchorRest['aria-expanded']}
        target={opensNewTab ? '_blank' : anchorRest.target}
        rel={opensNewTab ? 'noopener noreferrer' : anchorRest.rel}
        onClick={handleClick}
      >
        {content}
      </a>
    );
  }

  const { type = 'button', ...buttonRest } = rest as { type?: 'button' | 'submit' | 'reset'; [key: string]: unknown };
  return (
    <button
      {...(buttonRest as ButtonHTMLAttributes<HTMLButtonElement>)}
      ref={ref as Ref<HTMLButtonElement>}
      type={type}
      className={classes}
      aria-disabled={disabled || undefined}
      aria-expanded={expanded ?? (buttonRest['aria-expanded'] as boolean | undefined)}
      tabIndex={disabled ? -1 : (buttonRest.tabIndex as number | undefined)}
      onClick={handleClick}
    >
      {content}
    </button>
  );
});

Link.displayName = 'Link';
