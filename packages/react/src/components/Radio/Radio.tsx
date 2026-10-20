import { forwardRef, type ChangeEvent, type InputHTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { useRadioGroup } from '../RadioGroup/RadioGroupContext';
import styles from '@orvain/styles/components/Radio/Radio.module.css';

export interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — elevated inner shape: a 13×13 disc when Resting,
   *  or a 10×10 floating dot when Active (both carry the drop shadow). */
  shadow?: boolean;
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      brand = false,
      shadow = false,
      disabled,
      className,
      name,
      value,
      checked,
      defaultChecked,
      onChange,
      onCheckedChange,
      ...rest
    },
    ref,
  ) => {
    // Inside a <RadioGroup>, a radio with a `value` reads its name, checked
    // state and change handler from the group.
    const group = useRadioGroup();
    const inGroup = group != null && value !== undefined;
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      onChange?.(event);
      onCheckedChange?.(event.target.checked);
    };
    const selectionProps = inGroup
      ? {
          name: group.name,
          checked: group.value === String(value),
          onChange: (event: ChangeEvent<HTMLInputElement>) => {
            handleChange(event);
            if (event.target.checked) group.select(String(value));
          },
        }
      : { name, checked, defaultChecked, onChange: handleChange };

    return (
      <span
        className={clsx(styles.root, className)}
        data-brand={brand || undefined}
        data-shadow={shadow || undefined}
      >
        <input
          ref={ref}
          type="radio"
          className={styles.input}
          disabled={disabled || group?.disabled || undefined}
          value={value}
          {...selectionProps}
          {...rest}
        />
        <span className={styles.box} aria-hidden="true" />
        <span className={styles.inner} aria-hidden="true" />
        <span className={styles.dot} aria-hidden="true" />
      </span>
    );
  },
);

Radio.displayName = 'Radio';
