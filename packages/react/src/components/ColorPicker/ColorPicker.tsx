import {
  forwardRef,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type KeyboardEvent,
  type ReactElement,
} from 'react';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import type { IconProps } from '../Icon';
import { IconBase } from '../Icon/IconBase';
import { iconClose, iconColorPicker, iconDroplet, iconPlus, iconRefresh, type IconDefinition } from '@orvain/icons';
import { ColorFillTypeIcon, type ColorType, type ColorFillTypeIconProps } from '../ColorFillTypeIcon';
import { ColorSlider, type ColorSliderProps, type ColorSliderValue } from '../ColorSlider';
import { ColorSpectrum, type ColorSpectrumProps } from '../ColorSpectrum';
import {
  ColorValueInput,
  type ColorInputFormat,
  type ColorValueInputProps,
} from '../ColorValueInput';
import { ColorSwatch, type ColorDotColor, type ColorSwatchProps } from '../ColorSwatch';
import { Badge } from '../Badge';
import { FlatButton, type FlatButtonSize, type FlatButtonVariant } from '../FlatButton';
import { HorizontalTabItem } from '../HorizontalTabItem';
import { formatColor, hsvToRgb, toHex, toHex6, toHsva, type Hsva, contrastReadout } from './colorMath';
import styles from '@orvain/styles/components/ColorPicker/ColorPicker.module.css';

/** Figma "Style" axis — Basic (flat surfaces) vs Fancy (header + skeuomorphic). */
export type ColorPickerStyle = 'basic' | 'fancy';

/** The five fill types shown in the selector row (Figma "Collection"). */
export type ColorPickerType = Extract<
  ColorType,
  'solid' | 'gradient' | 'radial' | 'angular' | 'diamond'
>;

export interface ColorPickerProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange'> {
  /** Figma "Style" — `basic` (flat) or `fancy` (tabbed header + elevated cards). Default `basic`. */
  colorStyle?: ColorPickerStyle;
  /** Figma "Pill" — round every chip/button/field to a stadium shape. Default `false`. */
  pill?: boolean;
  /** Controlled selected fill type. Pair with `onTypeChange`. */
  selectedType?: ColorPickerType;
  /** Uncontrolled initial fill type (Figma default = `gradient`). */
  defaultSelectedType?: ColorPickerType;
  /** Fires when a fill type is chosen in the selector row. */
  onTypeChange?: (type: ColorPickerType) => void;
  /** Recently-used swatches (the app's own history; none by default). */
  recentColors?: ColorDotColor[];
  /** Uncontrolled initial colour — hex or `rgb()/rgba()` (Figma sample = `#335CFF`). */
  hexValue?: string;
  /** Show the live contrast chip beside "Recently used" (website): the WCAG
   *  ratio against white or black, whichever reads better, e.g.
   *  "AA · 5.4:1 on white". @default false */
  showContrast?: boolean;
  /** Fancy only: put the colour field first, above the fill-type row and
   *  Stops (website "Fancy picker"; Figma draws the fill-type row first).
   *  @default false */
  spectrumFirst?: boolean;
  /** Controlled colour (`#RRGGBB`, or `#RRGGBBAA` when translucent). Pair with `onValueChange`. */
  value?: string;
  /** Fires with the new colour (`#RRGGBB` / `#RRGGBBAA`) whenever any control
   *  changes it — field, hue, opacity, value input or a swatch. */
  onValueChange?: (value: string) => void;
  /** Fires when the Fancy header close (✕) button is activated. */
  onClose?: () => void;
  /** Swatches offered by the Fancy "Libraries" tab (default: the full palette). */
  libraryColors?: ColorDotColor[];
  /** Overrides forwarded to the inner `<ColorSwatch>`.
   *  @example <ColorPicker colorDotsProps={{ disabled: true, color: 'gray' }} /> */
  colorDotsProps?: Partial<ColorSwatchProps>;
  /** Overrides forwarded to the inner `<ColorValueInput>`.
   *  @example <ColorPicker colorInputTypeProps={{ disabled: true, type: 'Hex' }} /> */
  colorInputTypeProps?: Partial<ColorValueInputProps>;
  /** Overrides forwarded to the inner `<ColorSpectrum>`.
   *  @example <ColorPicker colorSpectrumProps={{ disabled: true, color: 'currentColor' }} /> */
  colorSpectrumProps?: Partial<ColorSpectrumProps>;
  /** Overrides forwarded to every `<ColorSlider>` rendered by this component (3 instances).
   *  @example <ColorPicker colorSliderProps={{ disabled: true, color: 'currentColor' }} /> */
  colorSliderProps?: Partial<ColorSliderProps>;
  /** Overrides forwarded to the inner `<ColorFillTypeIcon>`.
   *  @example <ColorPicker colorTypeIconProps={{ pill: true, disabled: true }} /> */
  colorTypeIconProps?: Partial<ColorFillTypeIconProps>;
  /** Overrides forwarded to every icon-button `<Icon>` (add / reset stops,
   *  eyedropper, header actions).
   *  @example <ColorPicker iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps>;
}

/** Figma "Collection" order: Solid → Gradient → Radial → Angular → Diamond. */
const TYPES: ColorPickerType[] = ['solid', 'gradient', 'radial', 'angular', 'diamond'];

/** Swatch fills — mirrors ColorSwatch.module.css (.colorXxx --cmp-fill). A swatch
 *  is selected when the current colour equals its fill; picking one sets it. */
const SWATCH_HEX: Record<ColorDotColor, string> = {
  gray: '#6D6D6D',
  blue: '#005CF8',
  orange: '#FF9000',
  red: '#EC0D33',
  green: '#2ED714',
  yellow: '#FDDA2A',
  purple: '#9B49DD',
  sky: '#47C2FF',
  pink: '#DD49D5',
  teal: '#22D3BB',
  blue50: '#EBF2FF',
  blue100: '#C9DCFF',
  blue300: '#A6C5FF',
  blue600: '#3582FF',
  blue800: '#0042B7',
  navy: '#000F2D',
  black: '#070707',
};

/** Default "Libraries" tab swatches — the whole ColorSwatch palette. */
const DEFAULT_LIBRARY: ColorDotColor[] = [
  'gray', 'blue', 'orange', 'red', 'green', 'yellow', 'purple', 'sky', 'pink', 'teal',
];

/** A gradient stop. `fade` marks the default transparent start stop: it paints
 *  transparent on the track but loads (and keeps) its opaque colour as the value. */
interface Stop {
  position: number;
  color: Hsva;
  fade?: boolean;
}

/** Figma rest state: transparent → colour. */
const defaultStops = (c: Hsva): Stop[] => [
  { position: 0, color: { ...c }, fade: true },
  { position: 1, color: { ...c } },
];

const MAX_STOPS = 8;

const stopCss = (s: Stop): string => {
  const [r, g, b] = hsvToRgb(s.color.h, s.color.s, s.color.v);
  return `rgba(${r}, ${g}, ${b}, ${s.fade ? 0 : Math.round(s.color.a * 100) / 100})`;
};

/** Fallback when `hexValue` / `value` can't be parsed (Figma sample #335CFF). */
const FALLBACK: Hsva = { h: 227.94, s: 0.8, v: 1, a: 1 };

/** Accessible names for the otherwise icon-only action buttons. */
/** Fancy header tabs, in order. */
const TAB_ORDER = ['custom', 'libraries'] as const;
type ColorSourceTab = (typeof TAB_ORDER)[number];

const ADD_LABEL = 'Add stop';
const RESET_LABEL = 'Reset';
const EYEDROPPER_LABEL = 'Pick colour from screen';
const PICK_LABEL = 'Pick colour from screen';
const CLOSE_LABEL = 'Close';

/** Dark swatch border for the selected gradient chip (Figma Content/Primary). */
const ACTIVE_SWATCH_STYLE = { ['--cmp-swatch-border']: '#2a2a2a' } as CSSProperties;

interface ActionButtonProps {
  icon: IconDefinition;
  iconSize: number;
  label: string;
  className: string | undefined;
  /** Neutral FlatButton look: add / reset are Secondary xs (32px), the
   *  eyedropper Secondary md (48px), the header actions Tertiary 2xs (24px). */
  variant: FlatButtonVariant;
  size: FlatButtonSize;
  pill?: boolean;
  onClick?: (() => void) | undefined;
  disabled?: boolean;
  title?: string | undefined;
  /** Overrides forwarded to the inner `<Icon>`.
   *  @example <ColorPicker iconProps={{ size: 32, strokeWidth: 2 }} /> */
  iconProps?: Partial<IconProps> | undefined;
}

/** Icon-only neutral FlatButton — accessible name required. */
function ActionButton({
  icon,
  iconSize,
  label,
  className,
  variant,
  size,
  pill = false,
  iconProps,
  onClick,
  disabled,
  title,
}: ActionButtonProps): ReactElement {
  return (
    <FlatButton
      variant={variant}
      intent="neutral"
      size={size}
      pill={pill}
      iconOnly
      className={className}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      title={title}
      swapSoloIcon={<IconBase icon={icon} size={iconSize} aria-hidden="true" {...iconProps} />}
    />
  );
}

/**
 * ColorPicker — the full "Color Picker [1.0]" panel (Figma node 4943:18354).
 *
 * Orchestrates the existing colour primitives — {@link ColorFillTypeIcon} (fill-type
 * selector), {@link ColorSlider} (gradient / hue / opacity), {@link ColorSpectrum}
 * (saturation·brightness field), {@link ColorValueInput} (hex/RGB/CSS input) and
 * {@link ColorSwatch} (recently-used swatches) — plus the Stops add/reset, eyedropper
 * and (Fancy) header tab/close affordances.
 *
 * Two Figma axes drive the layout:
 *  • `colorStyle` — `basic` stacks Stops above the spectrum on flat sections;
 *    `fancy` adds a Custom/Libraries tab header, floats each section as an
 *    elevated card and moves the spectrum above the Stops.
 *  • `pill` — rounds every chip, button and field to a stadium shape.
 *
 * One colour drives every control: it is held as HSVA (so the hue survives
 * dragging to grey/black) and the field (s × v), hue, opacity, value input
 * and swatches all read and write it. Controlled via `value`/`onValueChange`,
 * uncontrolled from `hexValue`. The value input keeps a draft while typing and
 * commits on Enter/blur; unparseable text stays with `aria-invalid` (Escape
 * reverts).
 *
 * Roles: the selector row is a single-select group (`aria-pressed` chips); the
 * recently-used row is a `radiogroup`; the Fancy header is a `tablist`. Each
 * embedded primitive keeps its own WAI-ARIA slider / listbox behaviour.
 */
export const ColorPicker = forwardRef<HTMLDivElement, ColorPickerProps>(
  (
    {
      colorStyle = 'basic',
      pill = false,
      selectedType,
      defaultSelectedType = 'gradient',
      onTypeChange,
      recentColors = [],
      hexValue = '#335CFF',
      showContrast = false,
      spectrumFirst = false,
      value,
      onValueChange,
      onClose,
      libraryColors = DEFAULT_LIBRARY,
      className,
      colorDotsProps,
      colorInputTypeProps,
      colorSpectrumProps,
      colorSliderProps,
      colorTypeIconProps,
      iconProps,
      ...rest
    },
    ref,
  ) => {
    const isFancy = colorStyle === 'fancy';

    const [activeType, selectType] = useControllableState<ColorPickerType>({
      value: selectedType,
      defaultValue: defaultSelectedType,
      onChange: onTypeChange,
      name: 'ColorPicker selectedType',
    });

    const [activeTab, setActiveTab] = useState<ColorSourceTab>('custom');

    const groupId = useId();
    const recentName = `${groupId}-recent`;

    /* APG tabs — ←/→ wrap, Home/End jump; selection follows focus. */
    const tabNav = useListNavigation({
      count: TAB_ORDER.length,
      activeIndex: TAB_ORDER.indexOf(activeTab),
      onActiveIndexChange: (index) => setActiveTab(TAB_ORDER[index]!),
      orientation: 'horizontal',
    });
    const tabProps = (tab: ColorSourceTab) => {
      const { ref: tabRef, tabIndex } = tabNav.getItemProps(TAB_ORDER.indexOf(tab));
      return { ref: tabRef, tabIndex, onKeyDown: tabNav.onKeyDown };
    };

    /* ── Colour state — one HSVA source of truth ─────────────────────── */
    const [internal, setInternal] = useState<Hsva>(
      () => toHsva(value ?? hexValue) ?? FALLBACK,
    );
    /* Controlled: the `value` prop wins whenever it names a different colour
       than the internal HSVA (which is kept only to remember the hue/position
       for greys, where hex can't carry them). */
    const controlled = value !== undefined ? toHsva(value) : null;
    const color = controlled && toHex(controlled) !== toHex(internal) ? controlled : internal;
    const hex6 = toHex6(color);

    const [format, setFormat] = useState<ColorInputFormat>('Hex');
    const [draft, setDraft] = useState<string | null>(null);
    const [invalid, setInvalid] = useState(false);

    /* ── Gradient stops — each carries its own colour ─────────────────── */
    const [stops, setStops] = useState<Stop[]>(() => defaultStops(internal));
    const [activeStop, setActiveStop] = useState(0);
    const gradientRef = useRef<HTMLDivElement | null>(null);
    const pendingFocus = useRef<number | null>(null);

    /* After add / remove, move focus onto the chosen stop's handle. */
    useEffect(() => {
      if (pendingFocus.current === null) return;
      const handles = gradientRef.current?.querySelectorAll<HTMLElement>('[role="slider"]');
      handles?.[pendingFocus.current]?.focus();
      pendingFocus.current = null;
    });

    const update = (next: Hsva): void => {
      setInternal(next);
      if (activeType !== 'solid') {
        setStops((list) =>
          list.map((s, i) => (i === activeStop ? { position: s.position, color: next } : s)),
        );
      }
      if (toHex(next) !== toHex(color)) onValueChange?.(toHex(next));
    };

    /** Makes stop `index` active and loads its colour into the controls. */
    const loadStop = (index: number, list: Stop[] = stops): void => {
      const c = list[index]?.color;
      setActiveStop(index);
      if (!c) return;
      setInternal(c);
      if (toHex(c) !== toHex(color)) onValueChange?.(toHex(c));
    };

    const addStop = (): void => {
      if (stops.length >= MAX_STOPS) return;
      const sorted = [...stops].sort((a, b) => a.position - b.position);
      let at = 0.5;
      let gap = 0;
      for (let i = 1; i < sorted.length; i += 1) {
        const g = (sorted[i] as Stop).position - (sorted[i - 1] as Stop).position;
        if (g > gap) {
          gap = g;
          at = ((sorted[i] as Stop).position + (sorted[i - 1] as Stop).position) / 2;
        }
      }
      const base = stops[activeStop] ?? (stops[0] as Stop);
      setStops([...stops, { position: at, color: base.color }]);
      setActiveStop(stops.length);
      pendingFocus.current = stops.length;
    };

    const removeStop = (index: number): void => {
      if (stops.length <= 2) return;
      const next = stops.filter((_, i) => i !== index);
      const target = Math.max(0, index - 1);
      setStops(next);
      loadStop(target, next);
      pendingFocus.current = target;
    };

    const resetStops = (): void => {
      setStops(defaultStops(color));
      setActiveStop(0);
    };

    /* ── Eyedropper (Chromium EyeDropper API) ─────────────────────────── */
    const canPick = typeof window !== 'undefined' && 'EyeDropper' in window;
    const pickFromScreen = async (): Promise<void> => {
      try {
        const EyeDropperCtor = (window as unknown as {
          EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
        }).EyeDropper;
        const { sRGBHex } = await new EyeDropperCtor().open();
        const next = toHsva(sRGBHex, color.a);
        if (next) update(next);
      } catch {
        /* user pressed Escape */
      }
    };
    const pickTitle = canPick ? undefined : 'Not supported in this browser';

    /* Value input — commit on Enter/blur; invalid text stays for correction. */
    const commitDraft = (): void => {
      if (draft === null) return;
      const parsed = toHsva(draft, color.a);
      if (!parsed) {
        setInvalid(true);
        return;
      }
      update(parsed);
      setDraft(null);
      setInvalid(false);
    };

    const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
      if (event.key === 'Enter') commitDraft();
      if (event.key === 'Escape') {
        setDraft(null);
        setInvalid(false);
      }
    };

    const onFormatChange = (next: ColorInputFormat): void => {
      setFormat(next);
      setDraft(null);
      setInvalid(false);
    };

    const sliderNumber = (v: ColorSliderValue): number => (Array.isArray(v) ? (v[0] ?? 0) : v);

    /* ── Type-selector row (Figma "Collection") ───────────────────────── */
    const collection = (
      <div className={styles.collection} role="group" aria-label="Fill type">
        {TYPES.map((type) => {
          const isSelected = type === activeType;
          return (
            <span
              key={type}
              className={clsx(styles.typeItem, isSelected && styles.typeItemActive)}
            >
              <ColorFillTypeIcon
                colorType={type}
                pill={pill}
                aria-pressed={isSelected}
                style={isSelected ? ACTIVE_SWATCH_STYLE : undefined}
                onClick={() => selectType(type)} {...colorTypeIconProps}
              />
            </span>
          );
        })}
      </div>
    );

    /* ── Stops header + gradient slider ───────────────────────────────── */
    const stopsBlock = (
      <div className={styles.stops}>
        <div className={styles.stopsHeader}>
          <p className={styles.stopsLabel}>Stops</p>
          {/* Figma: 12px outline glyph at a 0.8px stroke (1.6 × 12/24) in
              both Pill modes. */}
          <ActionButton
            icon={iconPlus}
            iconSize={12}
            iconProps={{ strokeWidth: 1.6, ...iconProps }}
            label={ADD_LABEL}
            className={styles.iconButton}
            variant="secondary"
            size="xs"
            pill={pill}
            onClick={addStop}
            disabled={stops.length >= MAX_STOPS}
          />
          <ActionButton
            icon={iconRefresh}
            iconSize={12}
            iconProps={{ strokeWidth: 1.6, ...iconProps }}
            label={RESET_LABEL}
            className={styles.iconButton}
            variant="secondary"
            size="xs"
            pill={pill}
            onClick={resetStops}
          />
        </div>
        <ColorSlider
          ref={gradientRef}
          type="gradient"
          className={styles.gradientSlider}
          value={stops.map((s) => s.position)}
          colors={stops.map(stopCss)}
          activeStop={activeStop}
          onActiveStopChange={(i) => loadStop(i)}
          onRemoveStop={removeStop}
          onValueChange={(pos) =>
            setStops((list) =>
              list.map((s, i) => ({ ...s, position: Array.isArray(pos) ? (pos[i] ?? s.position) : s.position })),
            )
          }
          {...colorSliderProps}
        />
      </div>
    );

    const spectrum = (
      <ColorSpectrum
        border={!isFancy}
        className={styles.spectrum}
        hue={color.h}
        handleColor={hex6}
        value={{ x: color.s, y: 1 - color.v }}
        onValueChange={({ x, y }) => update({ ...color, s: x, v: 1 - y })}
        {...colorSpectrumProps}
      />
    );

    /* ── Eyedropper + hue/opacity sliders ─────────────────────────────── */
    const colorsRow = (
      <div className={styles.colorsRow}>
        <ActionButton
          icon={iconColorPicker}
          iconProps={iconProps}
          iconSize={isFancy ? 28 : 20}
          label={EYEDROPPER_LABEL}
          className={styles.eyedropperButton}
          variant="secondary"
          size="md"
          pill={pill}
          onClick={pickFromScreen}
          disabled={!canPick}
          title={pickTitle}
        />
        <div className={styles.sliderGroup}>
          <ColorSlider
            type="hue"
            className={styles.slider}
            aria-label="Hue"
            aria-valuetext={`Hue ${Math.round(color.h)}°`}
            value={color.h / 360}
            onValueChange={(v) => update({ ...color, h: sliderNumber(v) * 360 })}
            {...colorSliderProps}
          />
          <ColorSlider
            type="opacity"
            className={styles.slider}
            aria-label="Opacity"
            aria-valuetext={`Opacity ${Math.round(color.a * 100)}%`}
            color={hex6}
            value={color.a}
            onValueChange={(v) => update({ ...color, a: sliderNumber(v) })}
            {...colorSliderProps}
          />
        </div>
      </div>
    );

    return (
      <div
        ref={ref}
        className={clsx(
          styles.root,
          isFancy ? styles.fancy : styles.basic,
          pill && styles.pill,
          isFancy && spectrumFirst && styles.spectrumFirst,
          className,
        )}
        {...rest}
      >
        {/* ── Section 1 — Fancy header OR Basic type-selector ──────────── */}
        {isFancy ? (
          <div className={clsx(styles.section, styles.header)}>
            <div className={styles.headerInner}>
              <div className={styles.tabs} role="tablist" aria-label="Colour source">
                <HorizontalTabItem
                  {...tabProps('custom')}
                  id={`${groupId}-tab-custom`}
                  aria-controls={`${groupId}-panel-custom`}
                  active={activeTab === 'custom'}
                  className={styles.tab}
                  leftIcon={false}
                  rightIcon={false}
                  onClick={() => setActiveTab('custom')}
                >
                  Custom
                </HorizontalTabItem>
                <HorizontalTabItem
                  {...tabProps('libraries')}
                  id={`${groupId}-tab-libraries`}
                  aria-controls={`${groupId}-panel-libraries`}
                  active={activeTab === 'libraries'}
                  className={styles.tab}
                  leftIcon={false}
                  rightIcon={false}
                  onClick={() => setActiveTab('libraries')}
                >
                  Libraries
                </HorizontalTabItem>
              </div>
              <ActionButton
                icon={iconDroplet}
                iconProps={iconProps}
                iconSize={24}
                label={PICK_LABEL}
                className={styles.headerButton}
                variant="tertiary"
                size="2xs"
                onClick={pickFromScreen}
                disabled={!canPick}
                title={pickTitle}
              />
              <ActionButton
                icon={iconClose}
                iconProps={iconProps}
                iconSize={20}
                label={CLOSE_LABEL}
                className={clsx(styles.headerButton, styles.headerClose)}
                variant="tertiary"
                size="2xs"
                onClick={onClose}
              />
            </div>
          </div>
        ) : (
          <div className={clsx(styles.section, styles.collectionSection)}>{collection}</div>
        )}

        <div
          className={styles.panel}
          role={isFancy ? 'tabpanel' : undefined}
          id={isFancy ? `${groupId}-panel-custom` : undefined}
          aria-labelledby={isFancy ? `${groupId}-tab-custom` : undefined}
          hidden={isFancy && activeTab !== 'custom'}
        >
        {/* ── Section 2 — main controls ───────────────────────────────── */}
        <div className={clsx(styles.section, styles.mainSection)}>
          <div className={styles.mainInner}>
            {/* Fancy moves the type selector here and (via CSS `order`) the
                spectrum above Stops; Basic keeps the natural DOM order. */}
            {isFancy && collection}
            {activeType !== 'solid' && stopsBlock}
            {spectrum}
            {colorsRow}
          </div>
        </div>

        {/* ── Section 3 — input + recently used ───────────────────────── */}
        <div className={clsx(styles.section, styles.bottomSection)}>
          <div className={styles.bottomInner}>
            <ColorValueInput
              type={format}
              onTypeChange={onFormatChange}
              value={draft ?? formatColor(color, format)}
              onChange={(e) => {
                setDraft(e.target.value);
                setInvalid(false);
              }}
              onBlur={commitDraft}
              onKeyDown={onInputKeyDown}
              invalid={invalid}
              className={clsx(styles.input, pill && styles.inputPill)} {...colorInputTypeProps}
            />
            <div className={styles.lists}>
              <div className={styles.recentHeader}>
                <p className={styles.recentLabel}>Recently used</p>
                {showContrast && (() => {
                  const { ratio, level, on } = contrastReadout(color);
                  return (
                    <Badge
                      intent={level === 'Fail' ? 'error' : 'success'}
                      appearance="soft"
                      size="xs"
                      pill
                      className={styles.contrastBadge}
                      title={`${ratio}:1 against ${on}`}
                    >
                      <span className={styles.contrastChip}>
                        <span>{level}</span>
                        <span aria-hidden="true">·</span>
                        <span>{`${ratio}:1 on ${on}`}</span>
                      </span>
                    </Badge>
                  );
                })()}
              </div>
              <div className={styles.dots} role="radiogroup" aria-label="Recently used colours">
                {recentColors.map((swatch, index) => (
                  <ColorSwatch
                    key={`${swatch}-${index}`}
                    color={swatch}
                    name={recentName}
                    checked={hex6 === SWATCH_HEX[swatch]}
                    onChange={() => update(toHsva(SWATCH_HEX[swatch]) ?? color)}
                    size="lg" {...colorDotsProps}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
        </div>

        {/* Fancy "Libraries" tab — pick a library swatch (applies like a Recently Used dot). */}
        {isFancy && (
          <div
            className={styles.panel}
            role="tabpanel"
            id={`${groupId}-panel-libraries`}
            aria-labelledby={`${groupId}-tab-libraries`}
            hidden={activeTab !== 'libraries'}
          >
            <div className={clsx(styles.section, styles.bottomSection)}>
              <div className={styles.bottomInner}>
                <div className={styles.lists}>
                  <p className={styles.recentLabel}>Library colours</p>
                  <div className={styles.dots} role="radiogroup" aria-label="Library colours">
                    {libraryColors.map((swatch) => (
                      <ColorSwatch
                        key={swatch}
                        color={swatch}
                        name={`${groupId}-library`}
                        checked={hex6 === SWATCH_HEX[swatch]}
                        onChange={() => update(toHsva(SWATCH_HEX[swatch]) ?? color)}
                        size="lg"
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  },
);

ColorPicker.displayName = 'ColorPicker';
