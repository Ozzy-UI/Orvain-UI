import {
  forwardRef,
  useId,
  type ButtonHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { SpinnerInline } from '../Spinner/SpinnerInline';
import { Badge } from '../Badge';
import { LinkButton } from '../LinkButton';
import styles from '@orvain/styles/components/Switch/Switch.module.css';

/** Figma "✅ Active" axis — colour treatment when checked. `ink` (code only) is the dark track of
 *  the progress cards: a faint ink wash when off, the inverse surface when on. `inverse` (code only) is the same
 *  switch on a dark band that flips in dark mode: a faint light wash when off, the light ink when on.
 *  `inverseOnDark` (code only) is that switch on a surface that is dark in both themes (the agents' ink bar). */
export type SwitchIntent = 'grey' | 'brand' | 'ink' | 'inverse' | 'inverseOnDark';

/** Side of the track the `label` sits on. */
export type SwitchLabelPlacement = 'start' | 'end';

/** Figma "Size" axis — md = Medium 44×24, sm = Small 36×20, xs = x-Small 29×16. `2xs` (code only) is 26×16 for toolbars. */
export type SwitchSize = 'md' | 'sm' | 'xs' | '2xs';

/** How the switch is drawn. `default` is the Figma Switch/Toggle. `settings` (code only) is the
 *  switch of the website settings blocks: an ink-wash off track, a brand on track, a bold tick / cross
 *  in the thumb, a thumb that stretches while pressed and a gap-and-ring focus. */
export type SwitchAppearance = 'default' | 'settings';

/** Where the `label` goes. `inside`: drawn inside the button, beside the track (one control named by
 *  its text). `beside`: a `<label>` next to the switch, with the optional sub-label, badge,
 *  description and link (Figma "Switch/Toggle Label"; formerly `SwitchWithLabel`). */
export type SwitchLabelLayout = 'inside' | 'beside';

/** Pill colours of the `badge`: `brand` (Figma) or `neutral` grey. */
export type SwitchBadgeTone = 'brand' | 'neutral';

export interface SwitchProps
  extends Omit<
    ButtonHTMLAttributes<HTMLButtonElement>,
    'children' | 'onChange' | 'type' | 'role' | 'aria-checked'
  > {
  /** Controlled checked state. Use with `onCheckedChange`. */
  checked?: boolean;
  /** Uncontrolled initial checked state. Ignored when `checked` is provided. */
  defaultChecked?: boolean;
  /** Figma "✅ Active" — colour treatment when checked (default 'grey'). */
  intent?: SwitchIntent;
  /** Figma "Size" — md (44×24, default) | sm (36×20) | xs (29×16). */
  size?: SwitchSize;
  /** Figma "☄️ Icon" — render the ×/✓ glyph inside the thumb. */
  icon?: boolean;
  /** Figma "Rings" variant — halo around the track (same look as focus). */
  rings?: boolean;
  /** Off track in a light brand tint instead of grey (website settings
   *  rows). Only changes the unchecked, enabled look.
   *  @default false */
  offTint?: boolean;
  /** Read-only: looks disabled (Figma "Read-Only") but stays focusable and
   *  announces its state; click / Space / Enter don't toggle. */
  readOnly?: boolean;
  /** How the switch is drawn: the Figma switch (default) or the website settings switch (`settings`,
   *  always shows the tick / cross). Sizes md and sm.
   *  @default 'default' */
  appearance?: SwitchAppearance;
  /** A change is being saved: the thumb spins, `aria-busy` is set and clicks don't toggle
   *  (`onClick` still fires). The thumb stays where it went. */
  busy?: boolean;
  /** Required and on: a lock in the thumb; focusable, `aria-disabled`, clicks don't toggle
   *  (`onClick` still fires, so the page can say why). */
  locked?: boolean;
  /** Refusal shake: the switch nudges side to side (0.36s) each time this turns on. Use it when a
   *  change is refused or fails. */
  nudge?: boolean;
  /** With `aria-disabled` (which keeps the switch focusable but stops it toggling; `onClick` still
   *  fires): the setting rests (paused) and keeps its value, so the switch dims to 45%
   *  instead of taking the disabled look. */
  rest?: boolean;
  /** Label text. With `labelLayout="inside"` (default) it is drawn inside the button, beside the
   *  track: the label and the track are one switch, named by the label, so no `aria-label` is needed.
   *  With `labelLayout="beside"` it is the title of a `<label>` next to the switch. Any node.
   *  @example <Switch intent="ink" label="Auto" /> */
  label?: ReactNode;
  /** Which side of the track the `label` sits on. Default `start` inside (label, then track) and
   *  `end` beside (switch, then label). */
  labelPlacement?: SwitchLabelPlacement;
  /** Where the label goes (see `SwitchLabelLayout`). `beside` is chosen automatically when
   *  `subLabel`, `badge`, `description`, `linkLabel` or `inline` is set. */
  labelLayout?: SwitchLabelLayout;
  /** Beside layout: parenthetical sub-label next to the title. */
  subLabel?: ReactNode;
  /** Beside layout: a small pill after the title (Figma "New"). */
  badge?: ReactNode;
  /** Beside layout: pill colours, `brand` (default) or `neutral`. */
  badgeTone?: SwitchBadgeTone;
  /** Beside layout: a paragraph under the title that describes the switch (`aria-describedby`). */
  description?: ReactNode;
  /** Beside layout: a link under the description. Hidden while disabled. */
  linkLabel?: ReactNode;
  /** Beside layout: when set the link is an `<a>` with this href, else a button. */
  linkHref?: string;
  /** Beside layout: link clicks (anchor or button form). */
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Beside layout: one wrapping row (switch, title and pill flow on a line; orvain.dev detail
   *  cards). The pill sits outside the label, so it is not part of the switch's name. No
   *  description or link. */
  inline?: boolean;
  /** Fires with the next checked value on click / Enter / Space. */
  onCheckedChange?: (checked: boolean) => void;
}

const INTENT_CLASS: Record<SwitchIntent, string | undefined> = {
  grey:  styles.intentGrey,
  brand: styles.intentBrand,
  ink:   styles.intentInk,
  inverse: styles.intentInverse,
  inverseOnDark: styles.intentInverseOnDark,
};

/** Inner ✓ glyph — Figma export (Icons/check, viewBox 8×8, 0.533 line). */
const CHECK_PATHS = ['M1.66667 4.4L3.41667 6L6.33333 2'];

/** Inner × glyph — Figma export (Icons/close, viewBox 8×8, 0.533 line). */
const X_PATHS = ['M5.5 2.5L2.5 5.5', 'M5.5 5.5L2.5 2.5'];

/** Settings glyphs (viewBox 10×10): cross, tick and lock. */
const S_OFF = 'M3.2 3.2l3.6 3.6M6.8 3.2L3.2 6.8';
const S_ON = 'M2.4 5.3l1.8 1.8 3.5-3.9';
const LOCK_SHACKLE = 'M3.7 4.7V3.8a1.3 1.3 0 0 1 2.6 0v.9';

export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(
  (
    {
      checked,
      defaultChecked = false,
      intent = 'grey',
      size = 'md',
      icon = false,
      rings = false,
      offTint = false,
      readOnly = false,
      appearance = 'default',
      busy = false,
      locked = false,
      nudge = false,
      rest = false,
      label,
      labelPlacement,
      labelLayout,
      subLabel,
      badge,
      badgeTone = 'brand',
      description,
      linkLabel,
      linkHref,
      onLinkClick,
      inline = false,
      disabled = false,
      id: idProp,
      'aria-label': ariaLabel,
      'aria-disabled': ariaDisabledProp,
      'aria-describedby': ariaDescribedBy,
      onCheckedChange,
      onClick,
      className,
      ...restProps
    },
    ref,
  ) => {
    const [isChecked, setChecked] = useControllableState({
      value: checked,
      defaultValue: defaultChecked,
      onChange: onCheckedChange,
      name: 'Switch checked',
    });

    const beside =
      labelLayout === 'beside' ||
      (labelLayout == null &&
        (subLabel != null || badge != null || description != null || linkLabel != null || inline));
    const inside = label != null && !beside;
    const placement = labelPlacement ?? (beside ? 'end' : 'start');
    const settings = appearance === 'settings';
    /* Focusable but inert: aria-disabled, or a lock (always aria-disabled). */
    const ariaDisabled = locked || ariaDisabledProp === true || ariaDisabledProp === 'true';

    const generatedId = useId();
    const id = idProp ?? (beside ? `orvain-switch-toggle-label-${generatedId}` : undefined);
    const hasDescription = beside && description != null && !inline;
    const descriptionId = hasDescription ? `${id}-description` : undefined;

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      onClick?.(event);
      /* Read-only, locked, aria-disabled and busy stay in the tab order but never toggle. */
      if (readOnly || ariaDisabled || busy) {
        event.preventDefault();
        return;
      }
      if (event.defaultPrevented || disabled) return;
      setChecked(!isChecked);
    };

    const glyphs = settings ? (
      <>
        <svg className={clsx(styles.sGlyph, styles.sOff)} viewBox="0 0 10 10" focusable="false" aria-hidden="true">
          <path d={S_OFF} />
        </svg>
        <svg className={clsx(styles.sGlyph, styles.sOn)} viewBox="0 0 10 10" focusable="false" aria-hidden="true">
          <path d={S_ON} />
        </svg>
        <svg className={clsx(styles.sGlyph, styles.sLock)} viewBox="0 0 10 10" focusable="false" aria-hidden="true">
          <rect x="2.6" y="4.7" width="4.8" height="3.4" rx=".9" />
          <path d={LOCK_SHACKLE} />
        </svg>
        <SpinnerInline type="ring" size={12} className={styles.spin} aria-hidden="true" />
      </>
    ) : busy ? (
      <span className={styles.spin} />
    ) : locked ? (
      <svg className={clsx(styles.glyph, styles.lockGlyph)} viewBox="0 0 10 10" focusable="false" aria-hidden="true">
        <rect x="2.6" y="4.7" width="4.8" height="3.4" rx=".9" />
        <path d={LOCK_SHACKLE} />
      </svg>
    ) : icon ? (
      <svg
        className={styles.glyph}
        viewBox="0 0 8 8"
        fill="none"
        stroke="currentColor"
        strokeWidth={0.533333}
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
        aria-hidden="true"
      >
        {(isChecked ? CHECK_PATHS : X_PATHS).map((d) => (
          <path key={d} d={d} vectorEffect="non-scaling-stroke" />
        ))}
      </svg>
    ) : null;

    const thumb = (
      <span className={styles.thumb} aria-hidden="true">
        {glyphs}
      </span>
    );

    const button = (
      <button
        ref={ref}
        type="button"
        role="switch"
        id={id}
        aria-checked={isChecked}
        aria-label={ariaLabel}
        aria-readonly={readOnly || undefined}
        aria-disabled={ariaDisabled || undefined}
        aria-busy={busy || undefined}
        aria-describedby={ariaDescribedBy ?? descriptionId}
        disabled={disabled}
        data-state={isChecked ? 'on' : 'off'}
        data-intent={intent}
        data-size={size}
        data-icon={icon || settings || undefined}
        data-readonly={readOnly || undefined}
        data-appearance={settings ? 'settings' : undefined}
        data-label-placement={inside ? placement : undefined}
        className={clsx(
          styles.root,
          isChecked && styles.checked,
          (isChecked || intent === 'ink' || intent === 'inverse' || intent === 'inverseOnDark') && INTENT_CLASS[intent],
          inside && styles.withLabel,
          (disabled || (ariaDisabled && !locked && !settings)) && styles.disabled,
          (readOnly || (locked && !settings)) && styles.readOnly,
          rings && styles.rings,
          offTint && styles.offTint,
          settings && styles.settings,
          busy && styles.busy,
          locked && styles.locked,
          rest && styles.rest,
          nudge && styles.nudge,
          !beside && className,
        )}
        onClick={handleClick}
        {...restProps}
      >
        {inside ? (
          <>
            <span className={styles.labelText}>{label}</span>
            <span className={styles.track}>{thumb}</span>
          </>
        ) : (
          thumb
        )}
      </button>
    );

    if (!beside) return button;

    /* Figma omits the link in the Disabled state, but keeps it in Read-Only. */
    const showLink = !disabled && !inline && linkLabel != null;
    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onLinkClick?.(event);
    };
    /* The same parts as CheckboxWithLabel's row: a LinkButton (an `<a>` with `href`, else a button)
       and a 2xs pill Badge. */
    const linkCommon = {
      intent: 'neutral',
      defaultUnderline: true,
      leftIcon: false,
      rightIcon: false,
      className: styles.fieldLink,
      onClick: handleLinkClick,
    } as const;
    const linkNode = showLink ? (
      linkHref != null ? (
        <LinkButton {...linkCommon} href={linkHref}>
          {linkLabel}
        </LinkButton>
      ) : (
        <LinkButton {...linkCommon}>{linkLabel}</LinkButton>
      )
    ) : null;
    const badgeNode = (
      <Badge
        className={styles.fieldBadge}
        intent={disabled ? 'disabled' : badgeTone === 'neutral' ? 'neutral' : 'brand'}
        appearance="lighter"
        size="2xs"
        pill
        label={badge}
      />
    );

    return (
      <div
        className={clsx(
          styles.field,
          hasDescription && styles.fieldDescribed,
          inline && styles.fieldInline,
          disabled && styles.fieldDisabled,
          className,
        )}
        data-right-switch={placement === 'start' || undefined}
        data-readonly={readOnly || undefined}
        // The dimmed label and description belong to the inactive control, not just the switch.
        aria-disabled={disabled || undefined}
      >
        <span className={styles.fieldSlot}>{button}</span>
        <div className={styles.fieldContent}>
          <div className={styles.fieldText}>
            {/* A button is a labelable element, so `htmlFor` both names the switch and forwards
                title clicks to it; read-only, locked and disabled switches ignore them. */}
            <label htmlFor={id} className={styles.fieldTitle}>
              <span className={styles.fieldLabel}>{label}</span>
              {subLabel != null && <span className={styles.fieldSubLabel}>{subLabel}</span>}
              {badge != null && !inline && badgeNode}
            </label>
            {hasDescription && (
              <p id={descriptionId} className={styles.fieldDescription}>
                {description}
              </p>
            )}
          </div>
          {linkNode}
        </div>
        {badge != null && inline && badgeNode}
      </div>
    );
  },
);

Switch.displayName = 'Switch';
