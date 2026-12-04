import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { FieldLabel } from '../FieldLabel';
import { FieldHintText } from '../FieldHintText';
import styles from '@orvain/styles/components/Checkbox/Checkbox.module.css';

/** Box size in px: 16 (Figma, default) or 18 (the website blocks' box: radius 5.5, 1.5px ring). */
export type CheckboxSize = 16 | 18;

/** Click area around the box: `default` overhangs the slot to 24px; `large` is a 28px square (table cells);
 *  `container` stretches the input over the nearest positioned ancestor (a selectable card). */
export type CheckboxHitArea = 'default' | 'large' | 'container';

/** Side of the box the `label` sits on. */
export type CheckboxLabelPlacement = 'start' | 'end';

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
  /** Figma "Brand?=Yes" — recolour Active/Focused states with brand-blue. */
  brand?: boolean;
  /** Figma "Shadow=Yes" — show the elevated 13×13 inner white tile on Resting. */
  shadow?: boolean;
  /** Figma appearance=Unspecified — render the minus glyph (mixed state).
   *  Overlay-only; supplied to the DOM via input.indeterminate, which lights up
   *  CSS `:indeterminate` and is exposed natively as "mixed" to assistive tech. */
  indeterminate?: boolean;
  /** Error state (e.g. an unticked required consent box): red Resting border +
   *  `aria-invalid`. Pair with a message linked via `aria-describedby`
   *  (CheckboxWithLabel's `errorText` does both). Not in Figma. */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the `label` (a FieldHintText, as on the text fields). Marks the box
   *  `invalid` and joins `aria-describedby`. Shown only with a `label`. */
  errorText?: ReactNode;
  /** Muted "(Optional)" after the `label` (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** `round` draws a circle instead of the 4px-radius square (a done / reviewed tick). Default `square`. */
  shape?: 'square' | 'round';
  /** Green fill when checked, in place of the neutral (or `brand`) one. Not in Figma. */
  success?: boolean;
  /** Box size: 16 (default) or 18, the blocks' box (radius 5.5, 1.5px ring, a tick that draws in).
   *  At 18 the root is exactly 18×18. Code only.
   *  @default 16 */
  size?: CheckboxSize;
  /** Draw only the mark: spans, `aria-hidden`, no input, no focus stop. For a row, card or menu
   *  item that carries `role="checkbox"` itself. The state comes from `checked`, `indeterminate`,
   *  `disabled` and `readOnly`; hover and press follow the nearest checkbox, menuitemcheckbox or option ancestor (a listbox row). Code only.
   *  @default false */
  decorative?: boolean;
  /** Read-only: a dimmed fill, stays focusable and announces `aria-readonly`, but never toggles. Code only.
   *  @default false */
  readOnly?: boolean;
  /** `large` makes the whole 28×28 cell the click target (a table's select column; pair with
   *  `indeterminate` for its tri-state header). Code only.
   *  @default 'default' */
  hitArea?: CheckboxHitArea;
  /** Text beside the box, wired as a `<label>` (clicking it toggles). Mirrors Switch's `label`. */
  label?: ReactNode;
  /** Which side of the box the `label` sits on. Default `end` (box, then label). */
  labelPlacement?: CheckboxLabelPlacement;
  /** A secondary line under the `label` (FieldLabel's hint line), linked through `aria-describedby`. */
  description?: ReactNode;
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
}

/** Inner 12×12 check glyph — Figma "Checks/Checkboxes/Good". */
function CheckGlyph() {
  // viewBox is 12×12 so the path maps 1:1 to the iconWrapper (12px on every axis).
  // Figma tick geometry (7×6px). Stroke (checkbox.iconStrokeWidth, set in CSS) stays 1.6px on purpose: Figma's 0.8px
  // renders as a sub-pixel smear at 1x and fails 3:1 non-text contrast.
  return (
    <svg
      className={styles.iconCheck}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d="M2.5 6.6 L5.125 9 L9.5 3"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Inner 12×12 minus glyph — Figma "Add/Minus Icons" (6px horizontal bar). */
function MinusGlyph() {
  return (
    <svg
      className={styles.iconMinus}
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <line
        x1={3}
        y1={6}
        x2={9}
        y2={6}
        stroke="currentColor"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** The 18px box's 14px glyph: a tick that draws in and a dash that grows from the centre. */
function Glyph18() {
  return (
    <svg className={styles.glyph18} viewBox="0 0 16 16" aria-hidden="true" focusable="false">
      <path className={styles.glyph18Check} pathLength={1} d="M3.9 8.3l2.7 2.7 5.6-6" />
      <path className={styles.glyph18Dash} d="M4.6 8h6.8" />
    </svg>
  );
}

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      brand = false,
      shadow = false,
      indeterminate = false,
      invalid: invalidProp = false,
      error = false,
      errorText,
      optional = false,
      optionalText,
      required,
      shape = 'square',
      success = false,
      size = 16,
      decorative = false,
      readOnly = false,
      hitArea = 'default',
      label,
      labelPlacement = 'end',
      description,
      disabled,
      checked,
      defaultChecked,
      className,
      id: idProp,
      onChange,
      onClick,
      onCheckedChange,
      'aria-describedby': describedByProp,
      ...rest
    },
    ref,
  ) => {
    const innerRef = useRef<HTMLInputElement | null>(null);
    const generatedId = useId();
    const hasLabel = label != null && !decorative;
    const invalid = invalidProp || error || errorText != null;
    const id = idProp ?? (hasLabel ? `orvain-checkbox-${generatedId}` : undefined);
    const descriptionId = hasLabel && description != null ? `${id}-description` : undefined;
    const errorId = hasLabel && errorText != null ? `${id}-error` : undefined;
    const describedBy = [describedByProp, descriptionId, errorId].filter(Boolean).join(' ') || undefined;

    // Native indeterminate is a DOM-only property — sync it here so the CSS
    // :indeterminate pseudo-class and assistive-tech state both reflect the prop.
    // No aria-checked: ARIA in HTML disallows it on a native checkbox, and a
    // static attribute goes stale ("mixed") once the user toggles the box.
    useEffect(() => {
      if (innerRef.current) {
        innerRef.current.indeterminate = indeterminate;
      }
    }, [indeterminate]);

    const setRef = (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    const glyphs = size === 18 ? (
      <Glyph18 />
    ) : (
      <>
        <CheckGlyph />
        <MinusGlyph />
      </>
    );

    const rootData = {
      'data-brand': brand || undefined,
      'data-shadow': shadow || undefined,
      'data-invalid': invalid || undefined,
      'data-shape': shape === 'round' ? 'round' : undefined,
      'data-success': success || undefined,
      'data-size': size === 18 ? '18' : undefined,
      'data-readonly': readOnly || undefined,
      'data-hit-area': hitArea !== 'default' ? hitArea : undefined,
    } as const;

    if (decorative) {
      return (
        <span
          className={clsx(styles.root, className)}
          {...rootData}
          data-decorative="true"
          data-checked={(checked ?? defaultChecked) && !indeterminate ? 'true' : undefined}
          data-indeterminate={indeterminate || undefined}
          data-disabled={disabled || undefined}
          aria-hidden="true"
        >
          <span className={styles.box} />
          <span className={styles.iconWrapper}>{glyphs}</span>
        </span>
      );
    }

    const control = (
      <span className={clsx(styles.root, !hasLabel && className)} {...rootData}>
        <input
          ref={setRef}
          type="checkbox"
          className={styles.input}
          id={id}
          checked={checked}
          defaultChecked={defaultChecked}
          disabled={disabled}
          required={required}
          aria-invalid={invalid || undefined}
          aria-readonly={readOnly || undefined}
          aria-describedby={describedBy}
          onClick={(event: MouseEvent<HTMLInputElement>) => {
            onClick?.(event);
            /* Read-only stays in the tab order but never toggles. */
            if (readOnly) event.preventDefault();
          }}
          onChange={(event) => {
            if (readOnly) return;
            onChange?.(event);
            onCheckedChange?.(event.target.checked);
          }}
          {...rest}
        />
        <span className={styles.box} aria-hidden="true" />
        <span className={styles.inner} aria-hidden="true" />
        <span className={styles.iconWrapper} aria-hidden="true">
          {glyphs}
        </span>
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

Checkbox.displayName = 'Checkbox';
