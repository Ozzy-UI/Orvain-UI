import {
  forwardRef,
  useId,
  type ChangeEvent,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { clsx } from 'clsx';
import { useRadioGroup } from '../RadioGroup/RadioGroupContext';
import { FieldLabel } from '../FieldLabel';
import { FieldHintText } from '../FieldHintText';
import styles from '@orvain/styles/components/Radio/Radio.module.css';

/** Mark size: `16` is the Figma radio (a 16px circle in a 20px box, default); `18` is the
 *  blocks' filled mark (an 18px circle, 1.5px ring, a 7px dot that scales in when chosen). */
export type RadioSize = 16 | 18;

/** Click area around the circle: `default` overhangs the slot to 24px; `container` stretches
 *  the input over the nearest positioned ancestor (a selectable card: RadioCard). */
export type RadioHitArea = 'default' | 'container';

/** Side of the circle the `label` sits on. */
export type RadioLabelPlacement = 'start' | 'end';

const ARROW_KEYS = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

export interface RadioProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Mark size. `16` (default) draws the Figma radio; `18` draws the blocks' filled mark:
   *  an 18×18 box, a 1.5px ring, and when chosen a solid fill with a 7px dot. `shadow` is
   *  ignored at 18. */
  size?: RadioSize;
  /** Draw only the mark: `aria-hidden` spans, no input, no focus. For a row or card that
   *  carries `role="radio"` / `role="menuitemradio"` itself. State comes from `checked`,
   *  `disabled`, `invalid` and `readOnly`; hover and press follow the nearest `[role="radio"]` /
   *  `[role="menuitemradio"]` ancestor (none while it is `aria-disabled="true"`). Default `false`. */
  decorative?: boolean;
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — elevated inner shape: a 13×13 disc when Resting,
   *  or a 10×10 floating dot when Active (both carry the drop shadow). */
  shadow?: boolean;
  /** Error state (a required choice left empty): the text fields' error ring on the
   *  unchosen circle (aria-invalid belongs to the radiogroup, not a radio: pair it
   *  with `errorText` or a RadioGroup `errorText`). Not in Figma. */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the `label` (a FieldHintText, as on the text fields). Marks the radio
   *  `invalid` and joins its `aria-describedby`. Shown only with a `label`. */
  errorText?: ReactNode;
  /** Muted "(Optional)" after the `label` (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** Read-only: the read-only surface, stays focusable, but is never selected by a click,
   *  Space or the arrow keys. Code only.
   *  @default false */
  readOnly?: boolean;
  /** `container` makes the nearest positioned ancestor (a card) the click target. Code only.
   *  @default 'default' */
  hitArea?: RadioHitArea;
  /** Text beside the circle, wired as a `<label>` (clicking it selects). As Checkbox's `label`. */
  label?: ReactNode;
  /** Which side of the circle the `label` sits on. Default `end` (circle, then label). */
  labelPlacement?: RadioLabelPlacement;
  /** A secondary line under the `label` (FieldLabel's hint line), linked through `aria-describedby`. */
  description?: ReactNode;
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
}

export const Radio = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      brand = false,
      shadow = false,
      size = 16,
      decorative = false,
      invalid: invalidProp = false,
      error = false,
      errorText,
      optional = false,
      optionalText,
      required: requiredProp,
      readOnly: readOnlyProp = false,
      hitArea = 'default',
      label,
      labelPlacement = 'end',
      description,
      disabled: disabledProp,
      className,
      id: idProp,
      name,
      value,
      checked,
      defaultChecked,
      onChange,
      onClick,
      onKeyDown,
      onCheckedChange,
      'aria-describedby': describedByProp,
      ...rest
    },
    ref,
  ) => {
    // Inside a <RadioGroup>, a radio with a `value` reads its name, checked
    // state and change handler from the group; the group's disabled,
    // read-only, error and required flags reach every radio inside it.
    const group = useRadioGroup();
    const generatedId = useId();
    const disabled = disabledProp || group?.disabled || undefined;
    const readOnly = readOnlyProp || (group?.readOnly ?? false);
    const invalid = invalidProp || error || errorText != null || (group?.invalid ?? false);
    const required = requiredProp ?? (group?.required || undefined);
    const hasLabel = label != null && !decorative;
    const id = idProp ?? (hasLabel ? `orvain-radio-${generatedId}` : undefined);
    const descriptionId = hasLabel && description != null ? `${id}-description` : undefined;
    const errorId = hasLabel && errorText != null ? `${id}-error` : undefined;
    const describedBy = [describedByProp, descriptionId, errorId].filter(Boolean).join(' ') || undefined;

    const rootData = {
      'data-brand': brand || undefined,
      'data-shadow': shadow || undefined,
      'data-size': size === 18 ? '18' : undefined,
      'data-invalid': invalid || undefined,
      'data-readonly': readOnly || undefined,
      'data-hit-area': hitArea !== 'default' ? hitArea : undefined,
    } as const;

    if (decorative) {
      return (
        <span
          ref={ref as unknown as Ref<HTMLSpanElement>}
          className={clsx(styles.root, className)}
          style={rest.style}
          aria-hidden="true"
          data-decorative="true"
          data-checked={checked || undefined}
          data-disabled={disabled || undefined}
          {...rootData}
        >
          <span className={styles.box} />
          <span className={styles.inner} />
          <span className={styles.dot} />
        </span>
      );
    }
    const inGroup = group != null && value !== undefined;
    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
      if (readOnly) return;
      onChange?.(event);
      onCheckedChange?.(event.target.checked);
    };
    const selectionProps = inGroup
      ? {
          name: group.name,
          checked: group.value === String(value),
          onChange: (event: ChangeEvent<HTMLInputElement>) => {
            if (readOnly) return;
            handleChange(event);
            if (event.target.checked) group.select(String(value));
          },
        }
      : { name, checked, defaultChecked, onChange: handleChange };

    const control = (
      <span className={clsx(styles.root, !hasLabel && className)} {...rootData}>
        <input
          ref={ref}
          type="radio"
          className={styles.input}
          id={id}
          disabled={disabled}
          required={required}
          value={value}
          aria-describedby={describedBy}
          onClick={(event: MouseEvent<HTMLInputElement>) => {
            onClick?.(event);
            /* Read-only stays in the tab order but is never selected: a cancelled
               click puts the native check back where it was. */
            if (readOnly) event.preventDefault();
          }}
          onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event);
            /* The arrow keys would move the selection to the next radio. */
            if (readOnly && ARROW_KEYS.has(event.key)) event.preventDefault();
          }}
          {...selectionProps}
          {...rest}
        />
        <span className={styles.box} aria-hidden="true" />
        <span className={styles.inner} aria-hidden="true" />
        <span className={styles.dot} aria-hidden="true" />
      </span>
    );

    if (!hasLabel) return control;

    return (
      <div
        className={clsx(styles.field, className)}
        data-label-placement={labelPlacement}
        data-disabled={disabled || undefined}
      >
        {control}
        <div className={styles.fieldText}>
          <FieldLabel
            label={label}
            htmlFor={id}
            required={required ?? false}
            optional={optional}
            optionalText={optionalText}
            hint={description}
            hintId={descriptionId}
          />
          {errorText != null && <FieldHintText state="error" hint={errorText} id={errorId} />}
        </div>
      </div>
    );
  },
);

Radio.displayName = 'Radio';
