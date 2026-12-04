import {
  forwardRef,
  useId,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Checkbox, type CheckboxProps } from '../Checkbox';
import { FieldLabel } from '../FieldLabel';
import { FieldHintText } from '../FieldHintText';
import { Badge } from '../Badge';
import { LinkButton } from '../LinkButton';
import styles from '@orvain/styles/components/CheckboxWithLabel/CheckboxWithLabel.module.css';

/* The row draws its header with FieldLabel (title, sublabel, badge, required / optional,
   description as the hint line), the error with FieldHintText and the link with LinkButton;
   the mark-only and size options stay on Checkbox (pass them through `checkboxProps`). */
export interface CheckboxWithLabelProps
  extends Omit<
    CheckboxProps,
    'id' | 'aria-describedby' | 'size' | 'decorative' | 'hitArea' | 'labelPlacement' | 'label' | 'description' | 'errorText'
  > {
  /** Primary label text. Figma "editLabel". */
  label?: ReactNode;
  /** Parenthetical sublabel next to the primary label. */
  subLabel?: ReactNode;
  /** Inline pill (a Badge, e.g. "New") at the end of the title row. */
  badge?: ReactNode;
  /** Description beneath the title row (FieldLabel's hint line). */
  description?: ReactNode;
  /** Error message below the description (a FieldHintText). When set, the checkbox is marked
   *  `invalid` (error border + aria-invalid) and the message is linked through
   *  `aria-describedby`. Not in Figma — QA review (required consent boxes). */
  errorText?: ReactNode;
  /** Inline link (a LinkButton) rendered below the description. */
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
      error,
      required,
      optional = false,
      optionalText,
      linkLabel,
      linkHref,
      onLinkClick,
      rightCheckbox = false,
      id: idProp,
      className,
      disabled,
      readOnly = false,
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

    const handleLinkClick = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onLinkClick?.(event);
    };

    const linkCommon = {
      intent: 'neutral',
      defaultUnderline: true,
      leftIcon: false,
      rightIcon: false,
      disabled: disabled ?? false,
      className: styles.link,
      onClick: handleLinkClick,
    } as const;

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
            readOnly={readOnly}
            required={required}
            invalid={invalid || error || errorText != null}
            aria-describedby={describedBy}
            {...checkboxRest} {...checkboxProps}
          />
        </span>
        <div className={styles.content}>
          {/* The title is a <label for> (clicking it toggles); the description is
              FieldLabel's hint line, outside the <label>, so clicks on long body
              text don't toggle. */}
          <FieldLabel
            className={styles.header}
            label={
              <>
                {label}
                {subLabel != null && <span className={styles.subLabel}>{subLabel}</span>}
              </>
            }
            htmlFor={id}
            required={required ?? false}
            optional={optional}
            optionalText={optionalText}
            action={
              badge != null ? (
                <Badge intent={disabled ? 'disabled' : 'brand'} appearance="lighter" size="2xs" pill label={badge} />
              ) : undefined
            }
            hint={description}
            hintId={descriptionId}
          />
          {errorText != null && <FieldHintText state="error" hint={errorText} id={errorId} />}
          {linkLabel != null &&
            // A disabled link is not a link (APG): it renders as a disabled LinkButton (no href).
            (linkHref != null && !disabled ? (
              <LinkButton {...linkCommon} href={linkHref}>
                {linkLabel}
              </LinkButton>
            ) : (
              <LinkButton {...linkCommon}>{linkLabel}</LinkButton>
            ))}
        </div>
      </div>
    );
  },
);

CheckboxWithLabel.displayName = 'CheckboxWithLabel';
