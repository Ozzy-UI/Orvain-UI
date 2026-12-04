import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import { enFormsShared } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/FieldLabel/FieldLabel.module.css';

export interface FieldLabelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The title. */
  label: ReactNode;
  /** Id of the control the `<label>` names (`for`). */
  htmlFor?: string | undefined;
  /** Id of the `<label>` element itself, for a control named through `aria-labelledby`. */
  labelId?: string | undefined;
  /** Red asterisk after the title (aria-hidden; set `required` on the control). Hides "(Optional)". */
  required?: boolean;
  /** Muted "(Optional)" after the title, part of the control's name. Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word (`forms.shared.optionalTag`). */
  optionalText?: string | undefined;
  /** 16px info-circle at the end of the title row (decorative). */
  showInfo?: boolean;
  /** Figma Fancy Button = Yes: the info-circle in Neutrals/Content/Primary instead of the faint default. */
  infoFancy?: boolean;
  /** Interactive content at the end of the title row, e.g. an info tip button. */
  action?: ReactNode;
  /** Hint line below the title. Give it `hintId` and point the control's `aria-describedby` at it. */
  hint?: ReactNode;
  /** Id of the hint line. */
  hintId?: string | undefined;
  /** Overrides forwarded to the info-circle `<Icon>`. */
  iconProps?: Partial<IconProps> | undefined;
}

/**
 * FieldLabel — Figma "Field Header Label [1.0]" (4992:29547). The header of a
 * text field: title, required asterisk or "(Optional)", info icon or tip,
 * hint line. Input, SearchField, PhoneNumberField, TextArea and FormField
 * draw their header with it; use it on its own above a custom control.
 */
export const FieldLabel = forwardRef<HTMLDivElement, FieldLabelProps>(
  (
    {
      label,
      htmlFor,
      labelId,
      required = false,
      optional = false,
      optionalText,
      showInfo = false,
      infoFancy = false,
      action,
      hint,
      hintId,
      iconProps,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enFormsShared);
    return (
      <div ref={ref} className={clsx(styles.root, className)} {...rest}>
        <div className={styles.row}>
          <label id={labelId} htmlFor={htmlFor} className={styles.title}>
            {label}
            {required ? (
              <span className={styles.required} aria-hidden="true">
                *
              </span>
            ) : optional ? (
              <>
                {' '}
                <span className={styles.optional}>{optionalText ?? t('forms.shared.optionalTag')}</span>
              </>
            ) : null}
          </label>
          {showInfo && (
            <span className={clsx(styles.info, infoFancy && styles.infoFancy)} aria-hidden="true">
              <IconBase icon={iconInfoCircle} size={16} {...iconProps} />
            </span>
          )}
          {action != null && action !== false && <span className={styles.action}>{action}</span>}
        </div>
        {hint != null && hint !== '' && hint !== false && (
          <p id={hintId} className={styles.hint}>
            {hint}
          </p>
        )}
      </div>
    );
  },
);

FieldLabel.displayName = 'FieldLabel';
