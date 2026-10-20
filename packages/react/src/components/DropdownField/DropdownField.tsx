import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type HTMLAttributes,
  type KeyboardEvent,
  type MouseEvent,
  type MutableRefObject,
  type ReactElement,
  type ReactNode,
} from 'react';
import { clsx } from 'clsx';
import { sameList } from '@orvain/utils';
import { IconBase } from '../Icon/IconBase';
import { iconInfoCircle } from '@orvain/icons';
import { SelectOption, type SelectOptionProps } from '../SelectOption';
import { usePresence } from '../../internal/usePresence';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useListNavigation } from '../../internal/useListNavigation';
import { FormValue, useFocusOut, useFormReset, type FormAssociatedProps } from '../../internal/formField';
import styles from '@orvain/styles/components/DropdownField/DropdownField.module.css';

export type DropdownFieldState = 'default' | 'error' | 'success' | 'warning';

/** Field height mode — xs 40 / sm 48 / md 60 (Figma sheet) / lg 68. */
export type DropdownFieldSize = 'xs' | 'sm' | 'md' | 'lg';

/** A multi value lists at most this many labels, then "+N". */
const MULTI_SUMMARY_MAX = 2;

/** Smallest gap kept between a menu that outgrows its trigger and the viewport edge. */
const MENU_VIEWPORT_MARGIN = 8;
/** Size-dependent gap between the component and its menu (CSS). */
const menuOffset = (root: Element | null) =>
  (root && parseFloat(getComputedStyle(root).getPropertyValue('--sel-menu-offset'))) || 16;

const toArray = (v: string | string[] | undefined): string[] =>
  v == null ? [] : Array.isArray(v) ? v : [v];

export interface SelectGroupProps {
  /** Group header text (Figma "Dropdown Items [1.0]" section label). */
  label: string;
  children?: ReactNode;
}

/**
 * SelectGroup — a non-interactive header that precedes a run of `<SelectOption>`
 * children inside `<DropdownField>`. `<DropdownField>` reads `label` + `children` directly off
 * this element's props while flattening its menu (it never mounts this render
 * path itself); it also renders standalone as a `role="group"` list so it stays
 * inspectable outside of `<DropdownField>`.
 */
export function SelectGroup({ label, children }: SelectGroupProps) {
  const groupId = useId();
  return (
    <li role="presentation" className={styles.groupWrapper}>
      <span id={groupId} className={styles.groupLabel}>
        {label}
      </span>
      <ul role="group" aria-labelledby={groupId} className={styles.groupList}>
        {children}
      </ul>
    </li>
  );
}

interface FlatOption {
  value: string;
  label: ReactNode;
  disabled: boolean;
  icon?: SelectOptionProps['icon'];
  subLabel?: string;
  description?: ReactNode;
  badge?: ReactNode;
  content?: ReactNode;
  groupLabel?: string;
}

/** Plain-text label used for the trigger value + typeahead matching. */
const optionText = (o: FlatOption) => (typeof o.label === 'string' ? o.label : o.value);

/**
 * Figma "Dropdown Input [1.0]" chevron — 18px box, 7.5 × 3.2 path, 1.5px
 * stroke. Drawn pointing down; CSS rotates it 180° while the menu is open.
 */
const ChevronGlyph = () => (
  <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true" focusable="false">
    <path
      d="M5.25 7.5L8.46968 10.7197C8.76255 11.0126 9.23745 11.0126 9.53032 10.7197L12.75 7.5"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

function flattenOptions(children: ReactNode): FlatOption[] {
  const flat: FlatOption[] = [];
  const pushOption = (el: ReactElement<SelectOptionProps>, groupLabel?: string) => {
    const p = el.props;
    if (!p.value) return;
    flat.push({
      value: p.value,
      label: p.label ?? p.value,
      disabled: !!p.disabled,
      ...(p.icon !== undefined ? { icon: p.icon } : {}),
      ...(p.subLabel !== undefined ? { subLabel: p.subLabel } : {}),
      ...(p.description !== undefined ? { description: p.description } : {}),
      ...(p.badge !== undefined ? { badge: p.badge } : {}),
      ...(p.children !== undefined ? { content: p.children } : {}),
      ...(groupLabel !== undefined ? { groupLabel } : {}),
    });
  };
  const visit = (nodes: ReactNode) => {
    Children.forEach(nodes, (child) => {
      if (!isValidElement(child)) return;
      // Unwrap <>...</> / <Fragment> so option lists built from a variable
      // (e.g. `const OPTIONS = <>...</>`) flatten the same as inline JSX.
      if (child.type === Fragment) {
        visit((child.props as { children?: ReactNode }).children);
        return;
      }
      if (child.type === SelectGroup) {
        const { label: groupLabel, children: groupChildren } = child.props as SelectGroupProps;
        Children.forEach(groupChildren, (opt) => {
          if (isValidElement(opt) && opt.type === SelectOption) {
            pushOption(opt as ReactElement<SelectOptionProps>, groupLabel);
          }
        });
      } else if (child.type === SelectOption) {
        pushOption(child as ReactElement<SelectOptionProps>);
      }
    });
  };
  visit(children);
  return flat;
}

function renderOptionList(
  options: FlatOption[],
  activeIndex: number,
  selectedValues: string[],
  multiple: boolean,
  onSelect: (opt: FlatOption) => void,
  onHover: (i: number) => void,
  optionDomId: (i: number) => string,
): ReactNode[] {
  const renderOption = (opt: FlatOption, i: number) => (
    <SelectOption
      key={opt.value}
      id={optionDomId(i)}
      value={opt.value}
      label={opt.label}
      disabled={opt.disabled}
      {...(opt.icon !== undefined ? { icon: opt.icon } : {})}
      {...(opt.subLabel !== undefined ? { subLabel: opt.subLabel } : {})}
      {...(opt.description !== undefined ? { description: opt.description } : {})}
      {...(opt.badge !== undefined ? { badge: opt.badge } : {})}
      selected={selectedValues.includes(opt.value)}
      active={i === activeIndex}
      multiple={multiple}
      // Keep focus on the combobox input — a click on a (non-focusable)
      // row would otherwise blur it (APG select-only combobox).
      onMouseDown={(e) => e.preventDefault()}
      onMouseEnter={() => !opt.disabled && i !== activeIndex && onHover(i)}
      onFocus={() => !opt.disabled && i !== activeIndex && onHover(i)}
      onClick={() => onSelect(opt)}
      onKeyDown={(e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        e.preventDefault();
        e.stopPropagation();
        onSelect(opt);
      }}
    >
      {opt.content}
    </SelectOption>
  );

  // Consecutive options sharing a `groupLabel` render as one `role="group"`
  // list labelled by its header, so screen readers announce the group
  // (listbox > group > option).
  const nodes: ReactNode[] = [];
  let i = 0;
  while (i < options.length) {
    const groupLabel = options[i]!.groupLabel;
    if (groupLabel === undefined) {
      nodes.push(renderOption(options[i]!, i));
      i++;
      continue;
    }
    const start = i;
    const rows: ReactNode[] = [];
    while (i < options.length && options[i]!.groupLabel === groupLabel) {
      rows.push(renderOption(options[i]!, i));
      i++;
    }
    const headerId = `${optionDomId(start)}-group`;
    nodes.push(
      <li key={`group-${groupLabel}-${start}`} role="presentation" className={styles.groupWrapper}>
        <span id={headerId} className={styles.groupLabel}>
          {groupLabel}
        </span>
        <ul role="group" aria-labelledby={headerId} className={styles.groupList}>
          {rows}
        </ul>
      </li>,
    );
  }

  return nodes;
}

export interface DropdownFieldProps
  extends FormAssociatedProps,
    Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onBlur' | 'defaultValue' | 'children'> {
  /**
   * Form field name. The value is submitted as one hidden input carrying the
   * selected option's `value` (an empty string when nothing is selected), or,
   * with `multiple`, one entry per selected value under the same name
   * (`formData.getAll(name)`), nothing when empty.
   */
  name?: string;
  /** Controlled value — a string when single-select, `string[]` when `multiple`. */
  value?: string | string[];
  /** Initial value when uncontrolled. */
  defaultValue?: string | string[];
  placeholder?: string;
  /** Header title text. Header is shown when `label` is set. */
  label?: string;
  /** Renders the muted "(Optional)" suffix after the title when `required` is false. */
  optional?: boolean;
  /** Renders the small info icon at the end of the title row. */
  showLabelInfo?: boolean;
  /** Header hint line below the title (Figma "Field Header Label [1.0]"). */
  hint?: string;
  /** Neutral hint text below the field. Shown when `state` is `default`. */
  helperText?: string;
  /** Error message below the field. Shown when `state` is `error` (falls back to `helperText`). */
  errorText?: string;
  /** Footer info note — right-aligned trailing text (Figma footer "Info Here"). */
  infoNote?: string;
  /** Disabled state — flat surface, no border, no chevron, menu can't open. */
  disabled?: boolean;
  /**
   * Read-only — the committed value is shown and the field stays focusable,
   * but it can't be opened or changed (no chevron). Unlike `disabled` it
   * still submits.
   */
  readOnly?: boolean;
  /**
   * Renders the red asterisk next to the title and makes an empty field
   * block a native form submit (constraint validation).
   */
  required?: boolean;
  /** Figma "Pill" axis — rounds the field to a full pill. */
  pill?: boolean;
  /** Figma "Shadow" axis — adds the xs drop shadow on the field. */
  shadow?: boolean;
  /** Figma "State" axis — drives the border colour + footer message shown. */
  state?: DropdownFieldState;
  /** Multi-select — value/onValueChange become `string[]`, options render checkboxes,
   *  and picking an option doesn't close the menu. */
  multiple?: boolean;
  /** Renders an editable filter input inside the field instead of a static trigger. */
  searchable?: boolean;
  /** Loading state — replaces the trailing chevron with a spinner; menu won't open. */
  loading?: boolean;
  /**
   * Pins the field geometry to one mode — xs 40px (inline rows) / sm 48px /
   * md 60px (Figma sheet) / lg 68px. Omitted, the field follows the
   * viewport (48 → 60 at 768px → 68 at 1024px). The menu scales with it:
   * compact rows for xs / sm, Figma's panel for md / lg.
   */
  size?: DropdownFieldSize;
  onValueChange?: (value: string | string[]) => void;
  /** `<SelectOption>` / `<SelectGroup>` children that populate the menu. */
  children?: ReactNode;
  id?: string;
  className?: string;
  /** Uncontrolled — open the menu on mount (Storybook / testing). */
  defaultOpen?: boolean;
}

/**
 * Select — Figma "Dropdown Input [1.0]" (node 7926:14299). A "Text Input
 * [1.0]"-style trigger (State/Pill/Shadow axes shared with `<Input>`)
 * that opens a floating listbox of `<SelectOption>` / `<SelectGroup>` rows
 * styled after "Dropdown Items [1.0]". Implements the WAI-ARIA select-only
 * combobox pattern: focus stays on the trigger input, focus alone doesn't
 * open the menu, printable keys typeahead, and the active option is
 * tracked via `aria-activedescendant`.
 */
export const DropdownField = forwardRef<HTMLInputElement, DropdownFieldProps>(
  (
    {
      value,
      defaultValue,
      placeholder = 'Select...',
      label,
      optional = false,
      showLabelInfo = false,
      hint,
      helperText,
      errorText,
      infoNote,
      disabled = false,
      readOnly = false,
      required = false,
      pill = false,
      shadow = false,
      state = 'default',
      multiple = false,
      searchable = false,
      loading = false,
      size,
      onValueChange,
      children,
      'aria-label': ariaLabel,
      id,
      className,
      defaultOpen = false,
      name,
      form,
      onBlur,
      ...rest
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? `${generatedId}-sel`;
    const listId = `${selectId}-list`;
    const footerId = `${selectId}-footer`;
    const hintId = `${selectId}-hint`;
    const optionDomId = (i: number) => `${selectId}-opt-${i}`;

    const options = useMemo(() => flattenOptions(children), [children]);

    const controlledValues = useMemo(() => (value === undefined ? undefined : toArray(value)), [value]);
    const [selectedValues, commit, isControlled] = useControllableState<string[]>({
      value: controlledValues,
      defaultValue: () => toArray(defaultValue),
      onChange: (next) => onValueChange?.(multiple ? next : (next[0] ?? '')),
      name: 'Select value',
    });

    const canInteract = !disabled && !readOnly && !loading;
    const focusOut = useFocusOut(onBlur, rest);

    const [isOpen, setIsOpen] = useState(defaultOpen && canInteract);
    const [query, setQuery] = useState('');

    const rootRef = useRef<HTMLDivElement | null>(null);
    const inputRef = useRef<HTMLInputElement | null>(null);
    const chevronRef = useRef<HTMLButtonElement | null>(null);
    const menuRef = useRef<HTMLDivElement | null>(null);
    const { present: menuPresent } = usePresence(isOpen, menuRef);
    useFormReset(rootRef, form, () => {
      if (isControlled) return;
      const initial = toArray(defaultValue);
      commit((prev) => (sameList(prev, initial) ? prev : initial));
    });
    const setInputRef = (node: HTMLInputElement | null) => {
      inputRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) (ref as MutableRefObject<HTMLInputElement | null>).current = node;
    };

    // Option order, not click order — a multi value reads the same way the
    // menu lists it.
    const selectedOptions = useMemo(
      () => options.filter((o) => selectedValues.includes(o.value)),
      [options, selectedValues],
    );
    // Long multi selections summarise as "Apple, Cherry +2".
    const selectedLabels = selectedOptions.map(optionText);
    const displayText =
      selectedLabels.length > MULTI_SUMMARY_MAX
        ? `${selectedLabels.slice(0, MULTI_SUMMARY_MAX).join(', ')} +${selectedLabels.length - MULTI_SUMMARY_MAX}`
        : selectedLabels.join(', ');
    // Figma "Filled": the single selected option's icon + sub-label ride
    // along in the trigger.
    const selectedSingle = !multiple ? selectedOptions[0] : undefined;

    const filtered = useMemo(() => {
      if (!searchable) return options;
      const q = query.trim().toLowerCase();
      if (!q) return options;
      return options.filter((o) => optionText(o).toLowerCase().includes(q));
    }, [options, query, searchable]);

    // The active row skips disabled options and lands on the first enabled
    // one when the filtered set no longer holds it. Typeahead is select-only:
    // a searchable field types into its query instead.
    const nav = useListNavigation({
      count: filtered.length,
      isDisabled: (i) => !!filtered[i]?.disabled,
      getLabel: searchable ? undefined : (i) => optionText(filtered[i]!),
      defaultActiveIndex: 0,
      fallbackToFirst: true,
      focusStrategy: 'activedescendant',
      getItemId: optionDomId,
    });
    const { activeIndex, setActiveIndex } = nav;

    const open = useCallback(
      (seedFromSelection = true) => {
        if (!canInteract) return;
        if (!isOpen && seedFromSelection) {
          // Seed the active row from the selection so the menu opens on it.
          const sel = filtered.findIndex((o) => !o.disabled && selectedValues.includes(o.value));
          if (sel !== -1) setActiveIndex(sel);
        }
        setIsOpen(true);
      },
      [canInteract, isOpen, filtered, selectedValues, setActiveIndex],
    );

    const close = useCallback(() => {
      setIsOpen(false);
      setQuery('');
    }, []);

    const selectOption = useCallback(
      (opt: FlatOption) => {
        if (opt.disabled || !canInteract) return;
        if (multiple) {
          const next = selectedValues.includes(opt.value)
            ? selectedValues.filter((v) => v !== opt.value)
            : [...selectedValues, opt.value];
          commit(next);
        } else {
          // Re-picking the selected option is a no-op (no onValueChange).
          commit((prev) => (prev.length === 1 && prev[0] === opt.value ? prev : [opt.value]));
          close();
          // Focus never left the input (rows cancel mousedown); this is a
          // safety net and can't re-open the menu, since focus alone
          // doesn't open it.
          inputRef.current?.focus();
        }
      },
      [multiple, selectedValues, commit, close, canInteract],
    );

    // The menu sits in the top layer but stays a DOM child of the root.
    useDismiss({
      open: isOpen,
      ignore: [rootRef, menuRef],
      onDismiss: (reason) => {
        close();
        if (reason === 'escape') inputRef.current?.focus();
      },
    });

    // Keep the keyboard-active row in view in a scrolling menu. Pointer
    // hover also moves the active row, but must not scroll the list under
    // the cursor.
    const hoverNavRef = useRef(false);
    const hoverActive = useCallback(
      (i: number) => {
        hoverNavRef.current = true;
        setActiveIndex(i);
      },
      [setActiveIndex],
    );
    useEffect(() => {
      if (hoverNavRef.current) {
        hoverNavRef.current = false;
        return;
      }
      const menu = menuRef.current;
      const row = isOpen ? document.getElementById(`${selectId}-opt-${activeIndex}`) : null;
      if (!menu || !row) return;
      // Scroll the menu only (not `scrollIntoView`, which would also scroll
      // the page / Storybook docs when a menu mounts open).
      const pad = parseFloat(getComputedStyle(menu).paddingTop) || 0;
      const m = menu.getBoundingClientRect();
      const r = row.getBoundingClientRect();
      if (r.top < m.top + pad) menu.scrollTop -= m.top + pad - r.top;
      else if (r.bottom > m.bottom - pad) menu.scrollTop += r.bottom - (m.bottom - pad);
    }, [isOpen, activeIndex, selectId]);

    // The menu sits in the top layer, --sel-menu-offset below the component,
    // at least as wide as it (it may grow past its right edge and then shifts
    // left to stay in the viewport); it flips above the component when there's
    // more room there, and follows the field on scroll / resize.
    useFloating({
      open: menuPresent,
      anchor: rootRef,
      floating: menuRef,
      padding: MENU_VIEWPORT_MARGIN,
      measure: () => ({ offset: menuOffset(rootRef.current) }),
    });

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
      if (!searchable) return;
      // While closed the input shows the committed label; start the filter
      // from what was typed instead of appending to it ("Banana" + "c").
      const typed = (e.nativeEvent as { data?: string | null }).data;
      setQuery(!isOpen && typed != null ? typed : e.target.value);
      if (!isOpen) open();
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
      if (!canInteract) return;
      // Closed, the first arrow only opens (on the selected row).
      if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        open();
        return;
      }
      // Open: arrows, Home / End and typeahead move the active row. Closed,
      // Home / End and typeahead (select-only) open on the row they reach.
      if (isOpen || !searchable) {
        if (nav.onKeyDown(e)) {
          if (!isOpen) open(false);
          return;
        }
      }
      switch (e.key) {
        case 'Enter':
        case ' ': {
          if (e.key === ' ' && searchable) break; // let the user type spaces while filtering
          if (!isOpen) {
            e.preventDefault();
            open();
            break;
          }
          const opt = filtered[activeIndex];
          if (opt) {
            e.preventDefault();
            selectOption(opt);
          }
          break;
        }
        case 'Tab':
          if (isOpen) close();
          break;
        default:
          break;
      }
    };

    /**
     * Figma ships two distinct focus visuals — "Active" (muted wash, no
     * ring) and "Focused" (white surface, full ring) — that a plain
     * `:focus-visible` can't distinguish, since browsers treat text
     * fields as focus-visible on click as well as keyboard, even when
     * `readOnly` (the non-searchable trigger case). Per product decision
     * (see TextArea V1): Active = focused via pointer AND nothing
     * selected yet; Focused = has a selection, or focus arrived via
     * keyboard.
     */
    const pointerDownRef = useRef(false);
    const [isFocused, setIsFocused] = useState(false);
    const [focusedViaPointer, setFocusedViaPointer] = useState(false);

    // Set by a real press on the field; a label click only dispatches a
    // synthetic click on the input, which must focus without opening.
    const fieldPressRef = useRef(false);
    const handlePointerDown = () => {
      pointerDownRef.current = true;
      fieldPressRef.current = true;
    };
    // Focus alone never opens the menu (APG select-only combobox): Tab,
    // Shift+Tab and label clicks only focus the field.
    const handleFocus = () => {
      setIsFocused(true);
      setFocusedViaPointer(pointerDownRef.current);
      pointerDownRef.current = false;
    };
    const handleBlur = () => {
      setIsFocused(false);
      setFocusedViaPointer(false);
    };

    // The whole field is the trigger: a click on its padding, the leading
    // icon or the chevron focuses the input and opens (the chevron
    // toggles). mousedown is cancelled off the input so focus never
    // bounces to the chevron button / body.
    const handleFieldMouseDown = (e: MouseEvent<HTMLDivElement>) => {
      if (e.target !== inputRef.current) e.preventDefault();
    };
    const handleFieldClick = (e: MouseEvent<HTMLDivElement>) => {
      const pressed = fieldPressRef.current;
      fieldPressRef.current = false;
      if (!canInteract || !pressed) return;
      inputRef.current?.focus();
      // Select-only combobox toggles on click; a searchable field keeps
      // the menu open so clicking into the text to edit doesn't close it.
      if (isOpen && (!searchable || chevronRef.current?.contains(e.target as Node))) close();
      else open();
    };

    const isActiveState = isFocused && focusedViaPointer && selectedValues.length === 0;
    const isFocusedState = isFocused && !isActiveState;

    const showHeader = !!label;
    const isError = state === 'error';
    const isSuccess = state === 'success';
    const isWarning = state === 'warning';
    const footerText = isError ? (errorText ?? helperText) : helperText;
    const showFooter = !!footerText || !!infoNote;
    const accessibleName = ariaLabel ?? label;
    const isFiltering = searchable && isOpen;
    const leadIcon = !isFiltering ? selectedSingle?.icon : undefined;
    const subLabel = !searchable ? selectedSingle?.subLabel : undefined;
    const fieldValue = isFiltering ? query : subLabel ? `${displayText} ${subLabel}` : displayText;
    const showChevron = !loading && !disabled && !readOnly;
    const describedBy =
      [showHeader && hint ? hintId : null, footerText ? footerId : null].filter(Boolean).join(' ') ||
      undefined;

    return (
      <div
        {...rest}
        ref={rootRef}
        {...focusOut}
        className={clsx(
          styles.root,
          pill && styles.pill,
          shadow && styles.shadow,
          isError && styles.error,
          isSuccess && styles.success,
          isWarning && styles.warning,
          disabled && styles.disabled,
          readOnly && !disabled && styles.readonly,
          size === 'xs' && styles.sizeXs,
          size === 'sm' && styles.sizeSm,
          size === 'md' && styles.sizeMd,
          size === 'lg' && styles.sizeLg,
          className,
        )}
        data-open={isOpen || undefined}
        data-searchable={searchable || undefined}
        data-interaction={isActiveState ? 'active' : isFocusedState ? 'focused' : undefined}
      >
        {showHeader && (
          <div className={styles.header}>
            <label htmlFor={selectId} className={styles.title}>
              {label}
            </label>
            {required && (
              <span className={styles.required} aria-hidden="true">
                *
              </span>
            )}
            {!required && optional && <span className={styles.optional}>(Optional)</span>}
            {showLabelInfo && (
              <span className={styles.info} aria-hidden="true">
                <IconBase icon={iconInfoCircle} size={16} />
              </span>
            )}
            {hint && (
              <p id={hintId} className={styles.hint}>
                {hint}
              </p>
            )}
          </div>
        )}

        {/* Pointer surface only — keyboard + AT drive the combobox input, so the
            frame itself carries no role. */}
        <div
          role="presentation"
          className={clsx(
            styles.field,
            isActiveState && styles.active,
            isFocusedState && styles.focusedRing,
          )}
          onPointerDown={handlePointerDown}
          onMouseDown={handleFieldMouseDown}
          onClick={handleFieldClick}
        >
          {leadIcon && (
            <span className={styles.lead} aria-hidden="true">
              <IconBase icon={leadIcon} size={20} />
            </span>
          )}

          <span className={styles.control}>
            <input
              ref={setInputRef}
              id={selectId}
              type="text"
              role="combobox"
              className={clsx(styles.input, subLabel && styles.inputMasked)}
              placeholder={placeholder}
              value={fieldValue}
              readOnly={!searchable || readOnly}
              disabled={disabled}
              autoComplete="off"
              aria-label={showHeader ? ariaLabel : accessibleName}
              aria-required={required || undefined}
              aria-invalid={isError || undefined}
              aria-expanded={isOpen}
              aria-haspopup="listbox"
              aria-controls={isOpen ? listId : undefined}
              aria-autocomplete={searchable ? 'list' : 'none'}
              aria-activedescendant={isOpen ? nav.activeDescendant : undefined}
              aria-describedby={describedBy}
              aria-busy={loading || undefined}
              onChange={handleInputChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              onKeyDown={handleKeyDown}
            />
            {subLabel && (
              <span className={styles.valueDisplay} aria-hidden="true">
                <span className={styles.valueLabel}>{displayText}</span>
                <span className={styles.valueSubLabel}>{subLabel}</span>
              </span>
            )}
          </span>

          {loading && <span className={styles.spinner} role="img" aria-label="Loading" />}
          {showChevron && (
            <button
              ref={chevronRef}
              type="button"
              className={styles.chevron}
              tabIndex={-1}
              aria-label={isOpen ? 'Close options' : 'Open options'}
            >
              <ChevronGlyph />
            </button>
          )}
        </div>

        <FormValue
          name={name}
          form={form}
          value={multiple ? selectedValues : (selectedValues[0] ?? '')}
          required={required}
          disabled={disabled}
          onFocusRequest={() => inputRef.current?.focus()}
        />

        {showFooter && (
          <div
            className={clsx(
              styles.footerRow,
              isError && styles.errorText,
              isSuccess && styles.successText,
              isWarning && styles.warningText,
            )}
          >
            {footerText && (
              <>
                <span className={styles.info} aria-hidden="true">
                  <IconBase icon={iconInfoCircle} size={16} />
                </span>
                <p id={footerId} className={styles.footerText} role={isError ? 'alert' : undefined}>
                  {footerText}
                </p>
              </>
            )}
            {infoNote && <span className={styles.trailing}>{infoNote}</span>}
          </div>
        )}

        {menuPresent && (
          <div
            ref={menuRef}
            className={clsx(floatingClass, styles.menu)}
          >
            <ul
              id={listId}
              role="listbox"
              aria-label={accessibleName}
              aria-multiselectable={multiple || undefined}
              className={styles.list}
            >
              {filtered.length === 0 ? (
                <li role="presentation" className={styles.empty}>
                  No options
                </li>
              ) : (
                renderOptionList(
                  filtered,
                  activeIndex,
                  selectedValues,
                  multiple,
                  selectOption,
                  hoverActive,
                  optionDomId,
                )
              )}
            </ul>
          </div>
        )}
      </div>
    );
  },
);

DropdownField.displayName = 'DropdownField';
