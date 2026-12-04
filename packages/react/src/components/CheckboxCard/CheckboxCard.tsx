import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  type InputHTMLAttributes,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { Checkbox } from '../Checkbox';
import { FieldLabel } from '../FieldLabel';
import { FieldHintText } from '../FieldHintText';
import { Badge } from '../Badge';
import base from '@orvain/styles/internal/SelectionCard.module.css';
import styles from '@orvain/styles/components/CheckboxCard/CheckboxCard.module.css';

export type CheckboxCardType = 'basic' | 'avatars' | 'logos';
export type CheckboxCardIntent = 'neutral' | 'brand';
/** Code only. `default` = the Figma bordered card; `soft` = fills, no border
 *  (a grey card, a light brand tint when checked, a grey read-only card, a
 *  dashed outline at full colour with a purple dot badge when disabled);
 *  `row` = a plain list row (no border or fill at rest, a grey wash on hover,
 *  a light brand tint when checked, an 18px box). */
export type CheckboxCardAppearance = 'default' | 'soft' | 'row';
/** Side of the card the checkbox sits on. Figma draws it at the end. */
export type CheckboxCardCheckboxPlacement = 'start' | 'end';
/** Figma "🖱️ State" axis. Every state draws the real <Checkbox> on the
 *  right; read-only and disabled show it read-only / disabled. */
export type CheckboxCardState =
  | 'default'
  | 'hover'
  | 'active'
  | 'readOnly'
  | 'disabled';

export interface CheckboxCardProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size' | 'readOnly'
  > {
  /** Figma "🧩 Type" axis — Basic (text only), Avatars (48px media slot),
   *  Logos (40px media slot). Defaults to Basic. */
  type?: CheckboxCardType;
  /** Figma "🎯 Intent" axis — the accent of the Active (checked) state:
   *  Neutral = strong border + neutral box, Brand = brand border + `brand`
   *  box. Defaults to Neutral. */
  intent?: CheckboxCardIntent;
  /** Code only — `soft`: fills instead of borders, for cards in a grid (the
   *  Checkbox blocks). Disabled reads as locked: a dashed outline, full-colour
   *  text and a purple dot badge. Defaults to `default` (the Figma card). */
  appearance?: CheckboxCardAppearance;
  /** Figma "🌙 Curved Radius=Yes" — bumps the outer corner radius from
   *  `--sm` (12px) to `--lg` (24px). */
  curvedRadius?: boolean;
  /** Figma "🖱️ State=Read Only" — the read-only surface and a read-only
   *  box (focusable, never toggles); body text keeps its colours. */
  readOnly?: boolean;
  /** Figma "🖱️ State=Disabled" — a disabled box AND body text dimmed to
   *  `neutrals/content/disabled`. */
  disabled?: boolean;
  /** Primary label text — Figma "editLabel" (FieldLabel title). */
  label?: ReactNode;
  /** Parenthetical sublabel — Figma "editSubLabel". */
  subLabel?: ReactNode;
  /** Inline pill (a Badge) at the end of the title row — Figma "showBadge" / "New". */
  badge?: ReactNode;
  /** Description beneath the title (FieldLabel's hint line) — Figma "editDescription". */
  description?: ReactNode;
  /** Custom media node for Type=Avatars. When omitted the slot is empty
   *  (consumer is expected to pass an <Avatar/>). */
  avatar?: ReactNode;
  /** Custom media node for Type=Logos. When omitted the slot is empty. */
  logo?: ReactNode;
  /** Render the underlying input in the indeterminate (mixed) state. */
  indeterminate?: boolean;
  /** Error state: the error border on the card and the box, `aria-invalid`. */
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
  /** Fires with the next checked value when the user toggles the control
   *  (Vue `update:checked`). */
  onCheckedChange?: (checked: boolean) => void;
  /** Side of the card the checkbox sits on. Defaults to `end` (Figma). Code only. */
  checkboxPlacement?: CheckboxCardCheckboxPlacement;
  /** Code only. Content between the text and the checkbox (a value, a price). */
  trailing?: ReactNode;
  /** Code only. Content under the row, inside the card (a slider that folds open once the card
   *  is ticked). It is not part of the click target: its own controls work as usual. */
  body?: ReactNode;
}

/** CSS reads `data-state` literally — emit kebab-case to match the
 *  `.root[data-state='read-only']` selector in the module. */
function resolveStateAttr(
  disabled: boolean,
  readOnly: boolean,
): 'disabled' | 'read-only' | undefined {
  if (disabled) return 'disabled';
  if (readOnly) return 'read-only';
  return undefined;
}

export const CheckboxCard = forwardRef<HTMLInputElement, CheckboxCardProps>(
  (
    {
      type = 'basic',
      intent = 'neutral',
      appearance = 'default',
      curvedRadius = false,
      readOnly = false,
      disabled = false,
      label,
      subLabel,
      badge,
      description,
      avatar,
      logo,
      indeterminate = false,
      invalid: invalidProp = false,
      error = false,
      errorText,
      optional = false,
      optionalText,
      checkboxPlacement = 'end',
      trailing,
      body,
      required,
      id: idProp,
      className,
      'aria-describedby': ariaDescribedBy,
      ...rest
    },
    ref,
  ) => {
    const generated = useId();
    const inputId = idProp ?? `orvain-checkbox-card-${generated}`;
    const descriptionId =
      description != null ? `${inputId}-description` : undefined;
    const errorId = errorText != null ? `${inputId}-error` : undefined;
    const titleId = `${inputId}-title`;
    const describedBy =
      [descriptionId, errorId, ariaDescribedBy].filter(Boolean).join(' ') || undefined;
    const invalid = invalidProp || error || errorText != null;

    const rootRef = useRef<HTMLDivElement | null>(null);
    const innerRef = useRef<HTMLInputElement | null>(null);
    const setRef = (node: HTMLInputElement | null) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    // The input covers the whole card (Checkbox hitArea="container"), so a
    // pointer click anywhere toggles it. A click dispatched on the card's own
    // text (assistive tech, scripts) is passed on to the input too; the title
    // <label for> and the input handle their own.
    useEffect(() => {
      const root = rootRef.current;
      if (!root) return undefined;
      const onClick = (event: Event) => {
        const target = event.target as Element | null;
        if (!target || target.closest('input, label, a, button, [data-card-body]')) return;
        innerRef.current?.focus();
        innerRef.current?.click();
      };
      root.addEventListener('click', onClick);
      return () => root.removeEventListener('click', onClick);
    }, []);

    const nonInteractive = disabled || readOnly;
    const state = resolveStateAttr(disabled, readOnly);

    // Media slot (avatars / logos) — rendered only for matching types.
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
        data-checkbox-placement={checkboxPlacement === 'start' ? 'start' : undefined}
        data-curved={curvedRadius || undefined}
        data-state={state}
        data-interactive={nonInteractive ? undefined : true}
        data-invalid={invalid || undefined}
        // The dimmed title and description belong to the inactive card, not just its input.
        aria-disabled={disabled || undefined}
      >
        <div className={clsx(base.content, styles.content)}>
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
              required={required ?? false}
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
          </div>
        </div>
        {trailing != null && <div className={styles.trailing}>{trailing}</div>}
        {/* The real Checkbox in every state: Read-Only stays focusable but can't
            be toggled (APG); Disabled is natively disabled. Name = the title
            <label>; the description and error are linked via aria-describedby. */}
        <Checkbox
          ref={setRef}
          id={inputId}
          className={styles.checkbox}
          hitArea="container"
          size={appearance === 'row' ? 18 : 16}
          brand={intent === 'brand'}
          indeterminate={indeterminate}
          invalid={invalid}
          disabled={disabled}
          readOnly={readOnly}
          required={required}
          aria-describedby={describedBy}
          {...rest}
        />
        {body != null && (
          <div className={styles.body} data-card-body="">
            {body}
          </div>
        )}
      </div>
    );
  },
);

CheckboxCard.displayName = 'CheckboxCard';
