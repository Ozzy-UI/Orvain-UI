import { forwardRef, useId, type MouseEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Switch, type SwitchProps } from '../Switch';
import styles from '@orvain/styles/components/SwitchWithLabel/SwitchWithLabel.module.css';

export type SwitchWithLabelBadgeTone = 'brand' | 'neutral';

export interface SwitchWithLabelProps
  extends Omit<SwitchProps, 'id' | 'aria-describedby'> {
  /** Primary label text. Figma "editLabel". */
  label?: ReactNode;
  /** Parenthetical sublabel next to the primary label. */
  subLabel?: ReactNode;
  /** Inline pill (defaults to "New") rendered to the right of the sublabel. */
  badge?: ReactNode;
  /** Pill colours: `brand` (default, Figma) or `neutral` grey. */
  badgeTone?: SwitchWithLabelBadgeTone;
  /** One wrapping row: switch, title and pill flow on a line and wrap as
   *  needed (orvain.dev detail cards). The pill sits outside the label, so it
   *  is not part of the switch's name. No description or link. */
  inline?: boolean;
  /** Description paragraph beneath the title row. */
  description?: ReactNode;
  /** Inline link rendered below the description. */
  linkLabel?: ReactNode;
  /** When provided, the link renders as an `<a>` with this href. */
  linkHref?: string;
  /** Click handler for the link (called on both anchor and button forms). */
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Figma "↔️ Right/Left Switch=Yes" — flips Switch to the right side. */
  rightSwitch?: boolean;
  /** Figma "📌 State=Read-Only" — locks the switch (visually matches the
   *  disabled treatment per Figma, but stays focusable and announces its
   *  state) while keeping label colours default and the link visible. */
  readOnly?: boolean;
  /** Optional id passed to the underlying button; auto-generated via useId() otherwise. */
  id?: string;
  /** Overrides forwarded to the inner `<Switch>`.
   *  @example <SwitchWithLabel switchToggleProps={{ size: 'md', intent: 'grey' }} /> */
  switchToggleProps?: Partial<SwitchProps>;
}

export const SwitchWithLabel = forwardRef<HTMLButtonElement, SwitchWithLabelProps>(
  (
    {
      label,
      subLabel,
      badge,
      badgeTone = 'brand',
      inline = false,
      description,
      linkLabel,
      linkHref,
      onLinkClick,
      rightSwitch = false,
      readOnly = false,
      id: idProp,
      className,
      disabled,
      intent = 'grey',
      switchToggleProps,
      ...switchRest
    },
    forwardedRef,
  ) => {
    const generatedId = useId();
    const id = idProp ?? `orvain-switch-toggle-label-${generatedId}`;
    const descriptionId = description != null && !inline ? `${id}-description` : undefined;
    const hasDescription = description != null && !inline;
    /* Figma omits the link button entirely in the Disabled state, but
       keeps it in Read-Only + Description. */
    const showLink = !disabled && !inline && linkLabel != null;

    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onLinkClick?.(event);
    };

    const linkNode = showLink ? (
      linkHref != null ? (
        <a className={styles.link} href={linkHref} onClick={handleLinkClick}>
          {linkLabel}
        </a>
      ) : (
        <button type="button" className={styles.link} onClick={handleLinkClick}>
          {linkLabel}
        </button>
      )
    ) : null;

    const badgeNode = (
      <span className={clsx(styles.badge, badgeTone === 'neutral' && styles.badgeNeutral)}>{badge}</span>
    );

    return (
      <div
        className={clsx(
          styles.root,
          hasDescription && styles.withDescription,
          inline && styles.inline,
          disabled && styles.disabled,
          className,
        )}
        data-right-switch={rightSwitch || undefined}
        data-readonly={readOnly || undefined}
        // The dimmed label and description belong to the inactive control, not just the switch.
        aria-disabled={disabled || undefined}
      >
        <span className={styles.switchSlot}>
          <Switch
            ref={forwardedRef}
            id={id}
            disabled={disabled}
            readOnly={readOnly}
            intent={intent}
            aria-describedby={descriptionId}
            {...switchRest} {...switchToggleProps}
          />
        </span>
        <div className={styles.content}>
          <div className={styles.text}>
            {/* A button is a labelable element, so `htmlFor` both names the
                switch and forwards title clicks to it. Read-only is passed as
                Switch `readOnly` (disabled look per Figma, but focusable and
                non-toggling), so the Switch itself ignores those clicks, and a
                disabled button ignores them natively. */}
            <label htmlFor={id} className={styles.title}>
              <span className={styles.label}>{label}</span>
              {subLabel != null && <span className={styles.subLabel}>{subLabel}</span>}
              {badge != null && !inline && badgeNode}
            </label>
            {hasDescription && (
              <p id={descriptionId} className={styles.description}>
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

SwitchWithLabel.displayName = 'SwitchWithLabel';

