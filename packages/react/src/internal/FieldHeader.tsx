import type { IconProps } from '../components/Icon';
import { IconBase } from '../components/Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import styles from '@orvain/styles/internal/FieldHeader.module.css';

export interface FieldHeaderProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  optional?: boolean;
  showLabelInfo?: boolean;
  /** Figma "Field Header Label [1.0]" Fancy Button = Yes: the info-circle is drawn in Neutrals/Content/Primary instead of the faint default. Default `false`. */
  labelInfoFancy?: boolean;
  hint?: string | undefined;
  hintId: string;
  iconProps?: Partial<IconProps> | undefined;
}

/** Figma "Field Header Label [1.0]" for the premium Text Input fields. */
export function FieldHeader({
  label,
  htmlFor,
  required = false,
  optional = true,
  showLabelInfo = true,
  labelInfoFancy = false,
  hint,
  hintId,
  iconProps,
}: FieldHeaderProps) {
  return (
    <div className={styles.header}>
      <div className={styles.headerRow}>
        {/* "(Optional)" sits inside the label so it is part of the input's
            accessible name. */}
        <label htmlFor={htmlFor} className={styles.title}>
          {label}
          {!required && optional && <span className={styles.optional}>(Optional)</span>}
        </label>
        {required && (
          <span className={styles.required} aria-hidden="true">
            *
          </span>
        )}
        {showLabelInfo && (
          <span className={labelInfoFancy ? `${styles.headerInfo} ${styles.headerInfoFancy}` : styles.headerInfo} aria-hidden="true">
            <IconBase icon={iconInfoCircle} size={16} {...iconProps} />
          </span>
        )}
      </div>
      {hint && (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
