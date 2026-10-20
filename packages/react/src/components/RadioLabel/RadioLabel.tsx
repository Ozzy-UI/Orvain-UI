import {
  forwardRef,
  useId,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Radio, type RadioProps } from '../Radio';
import { useRadioGroup } from '../RadioGroup/RadioGroupContext';
import styles from '@orvain/styles/components/RadioLabel/RadioLabel.module.css';

export interface RadioLabelProps extends Omit<RadioProps, 'id' | 'aria-describedby'> {
  /** Primary label text. Figma "editLabel". */
  label?: ReactNode;
  /** Parenthetical sublabel next to the primary label. */
  subLabel?: ReactNode;
  /** Inline pill (defaults to "New") rendered to the right of the sublabel. */
  badge?: ReactNode;
  /** Description paragraph beneath the title row. */
  description?: ReactNode;
  /** Inline link rendered below the description. */
  linkLabel?: ReactNode;
  /** When provided, the link renders as an `<a>` with this href. */
  linkHref?: string;
  /** Click handler for the link (called on both anchor and button forms). */
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Figma "Right Checkbox?=Yes" — flips Radio to the right side. */
  rightRadio?: boolean;
  /** Trailing slot aligned to the row's start edge — Figma "Card Providers"
   *  chip in the payment-method rows (node 8540:29399). */
  trailing?: ReactNode | undefined;
  /** Optional id passed to the underlying input; auto-generated via useId() otherwise. */
  id?: string;
  /** Overrides forwarded to the inner `<Radio>`.
   *  @example <RadioLabel radioProps={{ shadow: true, disabled: true }} /> */
  radioProps?: Partial<RadioProps>;
}

export const RadioLabel = forwardRef<HTMLInputElement, RadioLabelProps>(
  (
    {
      label,
      subLabel,
      badge,
      description,
      linkLabel,
      linkHref,
      onLinkClick,
      rightRadio = false,
      trailing,
      id: idProp,
      className,
      disabled: disabledProp,
      radioProps,
      ...radioRest
    },
    ref,
  ) => {
    // A disabled <RadioGroup> dims every row (text + link), not just the radio.
    const group = useRadioGroup();
    const disabled = disabledProp || group?.disabled || false;
    const generatedId = useId();
    const id = idProp ?? `orvain-radio-label-${generatedId}`;
    const descriptionId = description != null ? `${id}-description` : undefined;

    const linkClass = clsx(styles.link, disabled && styles.disabledLink);
    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onLinkClick?.(event);
    };

    const linkNode = linkLabel != null ? (
      linkHref != null ? (
        // A disabled link is not a link (APG): render the same box as plain text.
        disabled ? (
          <span className={linkClass}>{linkLabel}</span>
        ) : (
          <a className={linkClass} href={linkHref} onClick={handleLinkClick}>
            {linkLabel}
          </a>
        )
      ) : (
        <button
          type="button"
          className={linkClass}
          disabled={disabled}
          onClick={handleLinkClick}
        >
          {linkLabel}
        </button>
      )
    ) : null;

    return (
      <div
        className={clsx(styles.root, disabled && styles.disabled, className)}
        data-right-radio={rightRadio || undefined}
        // The dimmed text and link belong to the inactive control, not just the input.
        aria-disabled={disabled || undefined}
      >
        <span className={styles.radioSlot}>
          <Radio
            ref={ref}
            id={id}
            disabled={disabled}
            aria-describedby={descriptionId}
            {...radioRest} {...radioProps}
          />
        </span>
        <div className={styles.content}>
          <div className={styles.text}>
            {/* `htmlFor` ties label click → toggles the radio via native label
                semantics. Description sits outside the <label> so clicks on
                long body text don't double-toggle. */}
            <label htmlFor={id} className={styles.title}>
              <span className={styles.label}>{label}</span>
              {subLabel != null && <span className={styles.subLabel}>{subLabel}</span>}
              {badge != null && <span className={styles.badge}>{badge}</span>}
            </label>
            {description != null && (
              <p id={descriptionId} className={styles.description}>
                {description}
              </p>
            )}
          </div>
          {linkNode}
        </div>
        {trailing != null && <div className={styles.trailing}>{trailing}</div>}
      </div>
    );
  },
);

RadioLabel.displayName = 'RadioLabel';
