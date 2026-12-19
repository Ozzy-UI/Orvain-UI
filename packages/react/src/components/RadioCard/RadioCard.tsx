import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Radio } from '../Radio';
import { useRadioGroup } from '../RadioGroup/RadioGroupContext';
import { FieldLabel } from '../FieldLabel';
import { FieldHintText } from '../FieldHintText';
import { Badge } from '../Badge';
import base from '@orvain/styles/internal/SelectionCard.module.css';
import styles from '@orvain/styles/components/RadioCard/RadioCard.module.css';

export type RadioCardType = 'basic' | 'avatars' | 'logos';
export type RadioCardIntent = 'neutral' | 'brand';
/** Code only. `default` = the Figma bordered card with the 16px Radio; `soft` = the radio
 *  blocks' card: fills, no border, the 18px filled-dot Radio (a grey card, a light brand
 *  tint when chosen, a grey read-only card, a quiet outline when disabled). */
/** `row` = a plain list row: no border and no fill at rest, a grey wash on hover, a light brand
 *  tint when chosen, tighter padding, the 18px filled-dot Radio. */
/** `tile` = a compact centred tile (a seat, a size): a grey fill at rest, the solid brand fill
 *  when chosen, a quiet outline when disabled; the circle is never drawn. */
export type RadioCardAppearance = 'default' | 'soft' | 'row' | 'tile';
/** Side of the card the radio sits on. Figma draws it at the end. */
export type RadioCardRadioPlacement = 'start' | 'end';
/** Figma "🖱️ State" axis. Every state draws the real <Radio>; read-only and disabled
 *  show it read-only / disabled. */
export type RadioCardState = 'default' | 'hover' | 'active' | 'readOnly' | 'disabled';

export interface RadioCardProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'readOnly'> {
  /** Figma "🧩 Type" axis — Basic (text only), Avatars (48px media slot),
   *  Logos (40px media slot). Defaults to Basic. */
  type?: RadioCardType;
  /** Figma "🎯 Intent" axis — the accent of the Active (chosen) state:
   *  Neutral = strong border + neutral radio, Brand = brand border + `brand` radio.
   *  Defaults to Neutral. */
  intent?: RadioCardIntent;
  /** Code only — `soft`: the radio blocks' card (fills instead of borders, the 18px
   *  filled-dot Radio). Defaults to `default` (the Figma card). */
  appearance?: RadioCardAppearance;
  /** Code only, with `appearance="row"`: `neutral` marks the chosen row with a grey fill (blue stays on the radio). Defaults to `brand`, the light blue tint. */
  chosen?: 'brand' | 'neutral';
  /** Side of the card the radio sits on. Defaults to `end` (Figma). Code only. */
  radioPlacement?: RadioCardRadioPlacement;
  /** Code only. `false` leaves the radio circle undrawn (the chosen fill marks the card); the
   *  input still covers the card, so pointer, keyboard and screen readers are unchanged. */
  mark?: boolean;
  /** Figma "🌙 Curved Radius=Yes" — bumps the outer corner radius from
   *  `--sm` (12px) to `--lg` (24px). */
  curvedRadius?: boolean;
  /** Figma "🖱️ State=Read Only" — the read-only surface and a read-only radio
   *  (focusable, never selected); body text keeps its colours. */
  readOnly?: boolean;
  /** Figma "🖱️ State=Disabled" — a disabled radio AND dimmed body text. */
  disabled?: boolean;
  /** Primary label text — Figma "editLabel" (FieldLabel title). */
  label?: ReactNode;
  /** Parenthetical sublabel — Figma "editSubLabel". */
  subLabel?: ReactNode;
  /** Inline pill (a Badge) at the end of the title row — Figma "showBadge" / "New". */
  badge?: ReactNode;
  /** Description beneath the title (FieldLabel's hint line) — Figma "editDescription". */
  description?: ReactNode;
  /** Media node for Type=Avatars (an <Avatar/>). */
  avatar?: ReactNode;
  /** Media node for Type=Logos. */
  logo?: ReactNode;
  /** Error state: the error border on the card and the radio (pair with `errorText`). */
  invalid?: boolean;
  /** Alias of `invalid`, as on the text fields. */
  error?: boolean;
  /** Error message under the description (a FieldHintText). Marks the card `invalid`
   *  and joins `aria-describedby`. */
  errorText?: ReactNode;
  /** Muted "(Optional)" after the title (FieldLabel). Ignored when `required`. */
  optional?: boolean;
  /** Replaces the "(Optional)" word. */
  optionalText?: string;
  /** Fires with the next checked value when the user selects the card
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
  /** Code only — content under the title and description, in the text column (a feature list). */
  children?: ReactNode;
  /** Code only — content between the text and the radio (a price). */
  trailing?: ReactNode;
}

function resolveStateAttr(disabled: boolean, readOnly: boolean): 'disabled' | 'read-only' | undefined {
  if (disabled) return 'disabled';
  if (readOnly) return 'read-only';
  return undefined;
}

/** RadioCard — Figma "Radio Button Card [1.0]": a selectable card that draws the real
 *  <Radio> (its input covers the whole card), a FieldLabel header (title, sublabel, Badge,
 *  required / optional, the description as its hint line) and a FieldHintText error. Cards
 *  sharing a `name` (or inside a <RadioGroup>, with a `value`) form one radio group. */
export const RadioCard = forwardRef<HTMLInputElement, RadioCardProps>(
  (
    {
      type = 'basic',
      intent = 'neutral',
      appearance = 'default',
      chosen = 'brand',
      radioPlacement = 'end',
      mark = true,
      curvedRadius = false,
      readOnly: readOnlyProp = false,
      disabled: disabledProp = false,
      label,
      subLabel,
      badge,
      description,
      avatar,
      logo,
      invalid: invalidProp = false,
      error = false,
      errorText,
      optional = false,
      optionalText,
      required,
      id: idProp,
      className,
      'aria-describedby': ariaDescribedBy,
      children,
      trailing,
      ...rest
    },
    ref,
  ) => {
    const group = useRadioGroup();
    const generated = useId();
    const inputId = idProp ?? `orvain-radio-card-${generated}`;
    const descriptionId = description != null ? `${inputId}-description` : undefined;
    const errorId = errorText != null ? `${inputId}-error` : undefined;
    const titleId = `${inputId}-title`;
    const describedBy = [descriptionId, errorId, ariaDescribedBy].filter(Boolean).join(' ') || undefined;
    const invalid = invalidProp || error || errorText != null || (group?.invalid ?? false);
    const disabled = disabledProp || (group?.disabled ?? false);
    const readOnly = readOnlyProp || (group?.readOnly ?? false);
    const isRequired = required ?? group?.required ?? false;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const innerRef = useRef<HTMLInputElement | null>(null);
    const setRef = (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    // The input covers the whole card (Radio hitArea="container"), so a pointer
    // click anywhere selects it. A click dispatched on the card's own text
    // (assistive tech, scripts) is passed on to the input too; the title
    // <label for> and the input handle their own.
    useEffect(() => {
      const root = rootRef.current;
      if (!root) return undefined;
      const onClick = (event: Event) => {
        const target = event.target as Element | null;
        if (!target || target.closest('input, label, a, button')) return;
        innerRef.current?.focus();
        innerRef.current?.click();
      };
      root.addEventListener('click', onClick);
      return () => root.removeEventListener('click', onClick);
    }, []);

    const nonInteractive = disabled || readOnly;
    const soft = appearance === 'soft';
    const row = appearance === 'row';

    const media =
      type === 'avatars' && avatar != null ? (
        <span className={clsx(base.media, styles.media)} aria-hidden="true">{avatar}</span>
      ) : type === 'logos' && logo != null ? (
        <span className={clsx(base.media, styles.media)} aria-hidden="true">{logo}</span>
      ) : null;

    return (
      <div
        ref={rootRef}
        className={clsx(base.root, styles.root, className)}
        data-type={type}
        data-intent={intent}
        data-appearance={appearance === 'default' ? undefined : appearance}
        data-chosen={chosen === 'neutral' ? 'neutral' : undefined}
        data-mark={mark ? undefined : 'false'}
        data-radio-placement={radioPlacement === 'start' ? 'start' : undefined}
        data-curved={curvedRadius || undefined}
        data-state={resolveStateAttr(disabled, readOnly)}
        data-interactive={nonInteractive ? undefined : true}
        data-invalid={invalid || undefined}
        // The dimmed title and description belong to the inactive card, not just its input.
        aria-disabled={disabled || undefined}
      >
        <div className={base.content}>
          {media}
          <div className={base.text}>
            <FieldLabel
              className={styles.header}
              label={
                <>
                  {label}
                  {subLabel != null && <span className={styles.subLabel}>{subLabel}</span>}
                </>
              }
              htmlFor={inputId}
              labelId={titleId}
              required={isRequired}
              optional={optional}
              optionalText={optionalText}
              action={
                badge != null ? (
                  <Badge
                    intent={disabled ? 'disabled' : 'brand'}
                    appearance="soft"
                    size="2xs"
                    pill
                    label={badge}
                  />
                ) : undefined
              }
              hint={description}
              hintId={descriptionId}
            />
            {errorText != null && <FieldHintText state="error" hint={errorText} id={errorId} />}
            {children}
          </div>
        </div>
        {trailing != null && <div className={styles.trailing}>{trailing}</div>}
        {/* The real Radio in every state: Read-Only stays focusable but is never
            selected; Disabled is natively disabled. Name = the title <label>; the
            description and error are linked via aria-describedby. */}
        <Radio
          ref={setRef}
          id={inputId}
          className={styles.radio}
          hitArea="container"
          size={soft || row ? 18 : 16}
          brand={intent === 'brand' || soft || row}
          invalid={invalid}
          disabled={disabled}
          readOnly={readOnly}
          required={isRequired || undefined}
          aria-describedby={describedBy}
          {...rest}
        />
      </div>
    );
  },
);

RadioCard.displayName = 'RadioCard';
