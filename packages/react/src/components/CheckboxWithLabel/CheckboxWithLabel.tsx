import {
  forwardRef,
  useId,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Checkbox, type CheckboxProps } from '../Checkbox';
import styles from '@orvain/styles/components/CheckboxWithLabel/CheckboxWithLabel.module.css';

export interface CheckboxWithLabelProps extends Omit<CheckboxProps, 'id' | 'aria-describedby'> {
  /** Primary label text. Figma "editLabel". */
  label?: ReactNode;
  /** Parenthetical sublabel next to the primary label. */
  subLabel?: ReactNode;
  /** Inline pill (defaults to "New") rendered to the right of the sublabel. */
  badge?: ReactNode;
  /** Description paragraph beneath the title row. */
  description?: ReactNode;
  /** Error message below the description. When set, the checkbox is marked
   *  `invalid` (red border + aria-invalid) and the message is linked through
   *  `aria-describedby`. Not in Figma — QA review (required consent boxes). */
  errorText?: ReactNode;
  /** Inline link rendered below the description. */
  linkLabel?: ReactNode;
  /** When provided, the link renders as an `<a>` with this href. */
  linkHref?: string;
  /** Click handler for the link (called on both anchor and button forms). */
  onLinkClick?: (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => void;
  /** Figma "Right Checkbox?=Yes" — flips Checkbox to the right side. */
  rightCheckbox?: boolean;
  /** Optional id passed to the underlying input; auto-generated via useId() otherwise. */
  id?: string;
  /** Overrides forwarded to the inner `<Checkbox>`.
   *  @example <CheckboxWithLabel checkboxProps={{ shadow: true, disabled: true }} /> */
  checkboxProps?: Partial<CheckboxProps>;
}

export const CheckboxWithLabel = forwardRef<HTMLInputElement, CheckboxWithLabelProps>(
  (
    {
      label,
      subLabel,
      badge,
      description,
      errorText,
      invalid,
      linkLabel,
      linkHref,
      onLinkClick,
      rightCheckbox = false,
      id: idProp,
      className,
      disabled,
      checkboxProps,
      ...checkboxRest
    },
    ref,
  ) => {
    const generatedId = useId();
    const id = idProp ?? `orvain-checkbox-label-${generatedId}`;
    const descriptionId = description != null ? `${id}-description` : undefined;
    const errorId = errorText != null ? `${id}-error` : undefined;
    const describedBy = [descriptionId, errorId].filter(Boolean).join(' ') || undefined;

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
        data-right-checkbox={rightCheckbox || undefined}
        // The dimmed text and link belong to the inactive control, not just the input.
        aria-disabled={disabled || undefined}
      >
        <span className={styles.checkboxSlot}>
          <Checkbox
            ref={ref}
            id={id}
            disabled={disabled}
            invalid={invalid || errorText != null}
            aria-describedby={describedBy}
            {...checkboxRest} {...checkboxProps}
          />
        </span>
        <div className={styles.content}>
          <div className={styles.text}>
            {/* `htmlFor` ties label click → toggles checkbox via native label
                semantics. Description sits outside the <label> so clicks on
                long body text don't double-toggle the checkbox. */}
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
            {errorText != null && (
              <p id={errorId} className={styles.errorText}>
                {errorText}
              </p>
            )}
          </div>
          {linkNode}
        </div>
      </div>
    );
  },
);

CheckboxWithLabel.displayName = 'CheckboxWithLabel';
