<script lang="ts">
import type { ColorDotColor as LibraryColor } from '../ColorSwatch/ColorSwatch.vue';

/** Default "Libraries" tab swatches — the whole ColorSwatch palette. */
const DEFAULT_LIBRARY: LibraryColor[] = [
  'gray', 'blue', 'orange', 'red', 'green', 'yellow', 'purple', 'sky', 'pink', 'teal',
];
</script>

<script setup lang="ts">
import { computed, nextTick, ref, useId } from 'vue';
import { clsx } from 'clsx';
import { useControllableState } from '../../internal/useControllableState';
import { useListNavigation } from '../../internal/useListNavigation';
import type { ColorType, ColorFillTypeIconProps } from '../ColorFillTypeIcon/ColorFillTypeIcon.vue';
import IconBase from '../Icon/IconBase.vue';
import { iconClose, iconColorPicker, iconDroplet, iconPlus, iconRefresh } from '@orvain/icons';
import type { IconProps } from '../Icon/Icon.vue';
import ColorFillTypeIcon from '../ColorFillTypeIcon/ColorFillTypeIcon.vue';
import ColorSlider from '../ColorSlider/ColorSlider.vue';
import type { ColorSliderProps } from '../ColorSlider/ColorSlider.vue';
import ColorSpectrum from '../ColorSpectrum/ColorSpectrum.vue';
import type { ColorSpectrumProps } from '../ColorSpectrum/ColorSpectrum.vue';
import type { ColorSliderValue } from '../ColorSlider/ColorSlider.vue';
import ColorValueInput from '../ColorValueInput/ColorValueInput.vue';
import type { ColorInputFormat, ColorValueInputProps } from '../ColorValueInput/ColorValueInput.vue';
import ColorSwatch from '../ColorSwatch/ColorSwatch.vue';
import Badge from '../Badge/Badge.vue';
import { FlatButton } from '../FlatButton';
import { HorizontalTabItem } from '../HorizontalTabItem';
import type { ColorDotColor, ColorSwatchProps } from '../ColorSwatch/ColorSwatch.vue';
import { contrastReadout, formatColor, hsvToRgb, toHex, toHex6, toHsva, type Hsva } from './colorMath';
import styles from '@orvain/styles/components/ColorPicker/ColorPicker.module.css';

/** Figma "Style" axis — Basic (flat surfaces) vs Fancy (header + skeuomorphic). */
export type ColorPickerStyle = 'basic' | 'fancy';

/** The five fill types shown in the selector row (Figma "Collection"). */
export type ColorPickerType = Extract<
  ColorType,
  'solid' | 'gradient' | 'radial' | 'angular' | 'diamond'
>;

export interface ColorPickerProps {
  /** Figma "Style" — `basic` (flat) or `fancy` (tabbed header + elevated cards). Default `basic`. */
  colorStyle?: ColorPickerStyle;
  /** Figma "Pill" — round every chip/button/field to a stadium shape. Default `false`. */
  pill?: boolean;
  /** Controlled selected fill type (v-model:selectedType). */
  selectedType?: ColorPickerType;
  /** Uncontrolled initial fill type (Figma default = `gradient`). */
  defaultSelectedType?: ColorPickerType;
  /** Recently-used swatches (the app's own history; none by default). */
  recentColors?: ColorDotColor[];
  /** Swatches offered by the Fancy "Libraries" tab (default: the full palette). */
  libraryColors?: ColorDotColor[];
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
  /** Controlled colour (v-model) — `#RRGGBB`, or `#RRGGBBAA` when translucent. */
  modelValue?: string;
  /** Overrides forwarded to every `<Icon>` rendered by this component (5 instances).
   *  @example <ColorPicker :icon-props="{ size: 32, strokeWidth: 2 }" /> */
  iconProps?: Partial<IconProps>;
  /** Overrides forwarded to every `<ColorFillTypeIcon>` rendered by this component (2 instances).
   *  @example <ColorPicker :color-type-icon-props="{ pill: true, disabled: true }" /> */
  colorTypeIconProps?: Partial<ColorFillTypeIconProps>;
  /** Overrides forwarded to every `<ColorSlider>` rendered by this component (3 instances).
   *  @example <ColorPicker :color-slider-props="{ disabled: true, color: 'currentColor' }" /> */
  colorSliderProps?: Partial<ColorSliderProps>;
  /** Overrides forwarded to the inner `<ColorSpectrum>`.
   *  @example <ColorPicker :color-spectrum-props="{ disabled: true, color: 'currentColor' }" /> */
  colorSpectrumProps?: Partial<ColorSpectrumProps>;
  /** Overrides forwarded to the inner `<ColorValueInput>`.
   *  @example <ColorPicker :color-input-type-props="{ disabled: true, type: 'Hex' }" /> */
  colorInputTypeProps?: Partial<ColorValueInputProps>;
  /** Overrides forwarded to the inner `<ColorSwatch>`.
   *  @example <ColorPicker :color-dots-props="{ disabled: true, color: 'gray' }" /> */
  colorDotsProps?: Partial<ColorSwatchProps>;
}

const props = withDefaults(defineProps<ColorPickerProps>(), {
  recentColors: () => [],
  colorStyle: 'basic',
  pill: false,
  defaultSelectedType: 'gradient',
  hexValue: '#335CFF',
  libraryColors: () => DEFAULT_LIBRARY,
});

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
  (e: 'valueChange', value: string): void;
  (e: 'update:selectedType', type: ColorPickerType): void;
  (e: 'typeChange', type: ColorPickerType): void;
  (e: 'close'): void;
}>();

/** Figma "Collection" order: Solid → Gradient → Radial → Angular → Diamond. */
const TYPES: ColorPickerType[] = ['solid', 'gradient', 'radial', 'angular', 'diamond'];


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

const isFancy = computed(() => props.colorStyle === 'fancy');

const [activeType, selectType] = useControllableState<ColorPickerType>({
  value: () => props.selectedType,
  defaultValue: () => props.defaultSelectedType,
  onChange: (type) => {
    emit('update:selectedType', type);
    emit('typeChange', type);
  },
  name: 'ColorPicker selectedType',
});

const TAB_ORDER = ['custom', 'libraries'] as const;
type ColorSourceTab = (typeof TAB_ORDER)[number];
const activeTab = ref<ColorSourceTab>('custom');
/* APG tabs — ←/→ wrap, Home/End jump; selection follows focus. */
const tabNav = useListNavigation({
  count: TAB_ORDER.length,
  activeIndex: () => TAB_ORDER.indexOf(activeTab.value),
  onActiveIndexChange: (index) => {
    activeTab.value = TAB_ORDER[index]!;
  },
  orientation: 'horizontal',
});
const tabProps = (tab: ColorSourceTab) => {
  const { ref: tabRef, tabindex } = tabNav.getItemProps(TAB_ORDER.indexOf(tab));
  return { ref: tabRef, tabindex };
};
const recentColors = computed(() => props.recentColors);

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

/** Fallback when `hexValue` / `modelValue` can't be parsed (Figma sample #335CFF). */
const FALLBACK: Hsva = { h: 227.94, s: 0.8, v: 1, a: 1 };

/* ── Colour state — one HSVA source of truth ─────────────────────────── */
const internal = ref<Hsva>(toHsva(props.modelValue ?? props.hexValue) ?? FALLBACK);
/* Controlled: `modelValue` wins whenever it names a different colour than the
   internal HSVA (kept only to remember the hue/position for greys, where hex
   can't carry them). */
const color = computed<Hsva>(() => {
  const controlled = props.modelValue !== undefined ? toHsva(props.modelValue) : null;
  return controlled && toHex(controlled) !== toHex(internal.value) ? controlled : internal.value;
});
const hex6 = computed(() => toHex6(color.value));
const contrast = computed(() => contrastReadout(color.value));

const format = ref<ColorInputFormat>('Hex');
const draft = ref<string | null>(null);
const invalid = ref(false);
const inputText = computed(() => draft.value ?? formatColor(color.value, format.value));

/* ── Gradient stops — each carries its own colour ───────────────────── */
const stops = ref<Stop[]>(defaultStops(internal.value));
const activeStop = ref(0);
const stopsEl = ref<HTMLDivElement | null>(null);

/** After add / remove, move focus onto the chosen stop's handle. */
function focusStop(index: number): void {
  void nextTick(() => {
    stopsEl.value?.querySelectorAll<HTMLElement>('[role="slider"]')[index]?.focus();
  });
}

function update(next: Hsva): void {
  const changed = toHex(next) !== toHex(color.value);
  internal.value = next;
  if (activeType.value !== 'solid') {
    stops.value = stops.value.map((s, i) =>
      i === activeStop.value ? { position: s.position, color: next } : s,
    );
  }
  if (changed) {
    emit('update:modelValue', toHex(next));
    emit('valueChange', toHex(next));
  }
}

/** Makes stop `index` active and loads its colour into the controls. */
function loadStop(index: number, list: Stop[] = stops.value): void {
  const c = list[index]?.color;
  activeStop.value = index;
  if (!c) return;
  const changed = toHex(c) !== toHex(color.value);
  internal.value = c;
  if (changed) {
    emit('update:modelValue', toHex(c));
    emit('valueChange', toHex(c));
  }
}

function addStop(): void {
  if (stops.value.length >= MAX_STOPS) return;
  const sorted = [...stops.value].sort((a, b) => a.position - b.position);
  let at = 0.5;
  let gap = 0;
  for (let i = 1; i < sorted.length; i += 1) {
    const g = (sorted[i] as Stop).position - (sorted[i - 1] as Stop).position;
    if (g > gap) {
      gap = g;
      at = ((sorted[i] as Stop).position + (sorted[i - 1] as Stop).position) / 2;
    }
  }
  const base = stops.value[activeStop.value] ?? (stops.value[0] as Stop);
  const index = stops.value.length;
  stops.value = [...stops.value, { position: at, color: base.color }];
  activeStop.value = index;
  focusStop(index);
}

function removeStop(index: number): void {
  if (stops.value.length <= 2) return;
  const next = stops.value.filter((_, i) => i !== index);
  const target = Math.max(0, index - 1);
  stops.value = next;
  loadStop(target, next);
  focusStop(target);
}

function resetStops(): void {
  stops.value = defaultStops(color.value);
  activeStop.value = 0;
}

function onStops(v: ColorSliderValue): void {
  const pos = Array.isArray(v) ? v : [v];
  stops.value = stops.value.map((s, i) => ({ ...s, position: pos[i] ?? s.position }));
}

/* ── Eyedropper (Chromium EyeDropper API) ────────────────────────────── */
const canPick = typeof window !== 'undefined' && 'EyeDropper' in window;
const pickTitle = canPick ? undefined : 'Not supported in this browser';
async function pickFromScreen(): Promise<void> {
  try {
    const Ctor = (window as unknown as {
      EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> };
    }).EyeDropper;
    const { sRGBHex } = await new Ctor().open();
    const next = toHsva(sRGBHex, color.value.a);
    if (next) update(next);
  } catch {
    /* user pressed Escape */
  }
}

const sliderNumber = (v: ColorSliderValue): number => (Array.isArray(v) ? (v[0] ?? 0) : v);

function onSpectrum({ x, y }: { x: number; y: number }): void {
  update({ ...color.value, s: x, v: 1 - y });
}

function onHue(v: ColorSliderValue): void {
  update({ ...color.value, h: sliderNumber(v) * 360 });
}

function onOpacity(v: ColorSliderValue): void {
  update({ ...color.value, a: sliderNumber(v) });
}

function onSwatch(swatch: ColorDotColor): void {
  update(toHsva(SWATCH_HEX[swatch]) ?? color.value);
}

/* Value input — keep a draft while typing; commit on Enter/blur; invalid
   text stays (aria-invalid) for correction; Escape reverts. */
function onDraft(text: string): void {
  draft.value = text;
  invalid.value = false;
}

function commitDraft(): void {
  if (draft.value === null) return;
  const parsed = toHsva(draft.value, color.value.a);
  if (!parsed) {
    invalid.value = true;
    return;
  }
  update(parsed);
  draft.value = null;
  invalid.value = false;
}

/* Listeners fall through to ColorValueInput's root <div>, so they also see the
   format trigger/listbox — only act on events from the value <input>. */
function onInputKeyDown(event: KeyboardEvent): void {
  if ((event.target as HTMLElement).tagName !== 'INPUT') return;
  if (event.key === 'Enter') commitDraft();
  if (event.key === 'Escape') {
    draft.value = null;
    invalid.value = false;
  }
}

function onInputFocusOut(event: FocusEvent): void {
  if ((event.target as HTMLElement).tagName === 'INPUT') commitDraft();
}

function onFormatChange(next: ColorInputFormat): void {
  format.value = next;
  draft.value = null;
  invalid.value = false;
}

const rootClass = computed(() =>
  clsx(
    styles.root,
    isFancy.value ? styles.fancy : styles.basic,
    props.pill && styles.pill,
    isFancy.value && props.spectrumFirst && styles.spectrumFirst,
  ),
);

const panelId = useId();
const recentName = `${panelId}-recent`;

/** Dark swatch border for the selected gradient chip (Figma Content/Primary). */
const ACTIVE_SWATCH_STYLE = { '--cmp-swatch-border': '#2a2a2a' };
</script>

<template>
  <div :class="rootClass">
    <!-- ── Section 1 — Fancy header OR Basic type-selector ─────────────── -->
    <div v-if="isFancy" :class="[styles.section, styles.header]">
      <div :class="styles.headerInner">
        <div :class="styles.tabs" role="tablist" aria-label="Colour source">
          <HorizontalTabItem
            v-bind="tabProps('custom')"
            :id="`${panelId}-tab-custom`"
            :aria-controls="`${panelId}-panel-custom`"
            :active="activeTab === 'custom'"
            :class="styles.tab"
            :left-icon="false"
            :right-icon="false"
            @click="activeTab = 'custom'"
            @keydown="tabNav.onKeyDown"
          >
            Custom
          </HorizontalTabItem>
          <HorizontalTabItem
            v-bind="tabProps('libraries')"
            :id="`${panelId}-tab-libraries`"
            :aria-controls="`${panelId}-panel-libraries`"
            :active="activeTab === 'libraries'"
            :class="styles.tab"
            :left-icon="false"
            :right-icon="false"
            @click="activeTab = 'libraries'"
            @keydown="tabNav.onKeyDown"
          >
            Libraries
          </HorizontalTabItem>
        </div>
        <FlatButton
          variant="tertiary"
          intent="neutral"
          size="2xs"
          icon-only
          :class="styles.headerButton"
          aria-label="Pick colour from screen"
          :disabled="!canPick"
          :title="pickTitle"
          @click="pickFromScreen"
        >
          <template #swapSoloIcon><IconBase :icon="iconDroplet" :size="24" aria-hidden="true" v-bind="iconProps ?? {}" /></template>
        </FlatButton>
        <FlatButton
          variant="tertiary"
          intent="neutral"
          size="2xs"
          icon-only
          :class="clsx(styles.headerButton, styles.headerClose)"
          aria-label="Close"
          @click="emit('close')"
        >
          <template #swapSoloIcon><IconBase :icon="iconClose" :size="20" aria-hidden="true" v-bind="iconProps ?? {}" /></template>
        </FlatButton>
      </div>
    </div>
    <div v-else :class="[styles.section, styles.collectionSection]">
      <div :class="styles.collection" role="group" aria-label="Fill type">
        <span
          v-for="type in TYPES"
          :key="type"
          :class="[styles.typeItem, type === activeType && styles.typeItemActive]"
        >
          <ColorFillTypeIcon
            :color-type="type"
            :pill="!!pill"
            :aria-pressed="type === activeType"
            :style="type === activeType ? ACTIVE_SWATCH_STYLE : undefined"
            v-bind="colorTypeIconProps ?? {}"
            @click="selectType(type)"
          />
        </span>
      </div>
    </div>

    <div
      :id="isFancy ? `${panelId}-panel-custom` : undefined"
      :class="styles.panel"
      :role="isFancy ? 'tabpanel' : undefined"
      :aria-labelledby="isFancy ? `${panelId}-tab-custom` : undefined"
      :hidden="isFancy && activeTab !== 'custom'"
    >
    <!-- ── Section 2 — main controls ──────────────────────────────────── -->
    <div :class="[styles.section, styles.mainSection]">
      <div :class="styles.mainInner">
        <div
          v-if="isFancy"
          :class="styles.collection"
          role="group"
          aria-label="Fill type"
        >
          <span
            v-for="type in TYPES"
            :key="type"
            :class="[styles.typeItem, type === activeType && styles.typeItemActive]"
          >
            <ColorFillTypeIcon
              :color-type="type"
              :pill="!!pill"
              :aria-pressed="type === activeType"
              :style="type === activeType ? ACTIVE_SWATCH_STYLE : undefined"
              v-bind="colorTypeIconProps ?? {}"
              @click="selectType(type)"
            />
          </span>
        </div>

        <div v-if="activeType !== 'solid'" ref="stopsEl" :class="styles.stops">
          <div :class="styles.stopsHeader">
            <p :class="styles.stopsLabel">Stops</p>
            <!-- Figma: 12px outline glyph at a 0.8px stroke (1.6 × 12/24) in both Pill modes. -->
            <FlatButton
              variant="secondary"
              intent="neutral"
              size="xs"
              :pill="pill"
              icon-only
              :class="styles.iconButton"
              aria-label="Add stop"
              :disabled="stops.length >= MAX_STOPS"
              @click="addStop"
            >
              <template #swapSoloIcon><IconBase :icon="iconPlus" :size="12" :stroke-width="1.6" aria-hidden="true" v-bind="iconProps ?? {}" /></template>
            </FlatButton>
            <FlatButton
              variant="secondary"
              intent="neutral"
              size="xs"
              :pill="pill"
              icon-only
              :class="styles.iconButton"
              aria-label="Reset"
              @click="resetStops"
            >
              <template #swapSoloIcon><IconBase :icon="iconRefresh" :size="12" :stroke-width="1.6" aria-hidden="true" v-bind="iconProps ?? {}" /></template>
            </FlatButton>
          </div>
          <ColorSlider
            type="gradient"
            :class="styles.gradientSlider"
            :model-value="stops.map((s) => s.position)"
            :colors="stops.map(stopCss)"
            :active-stop="activeStop"
            v-bind="colorSliderProps ?? {}"
            @update:model-value="onStops"
            @active-stop-change="loadStop($event)"
            @remove-stop="removeStop"
          />
        </div>

        <ColorSpectrum
          :border="!isFancy"
          :class="styles.spectrum"
          :hue="color.h"
          :handle-color="hex6"
          :model-value="{ x: color.s, y: 1 - color.v }"
          v-bind="colorSpectrumProps ?? {}"
          @update:model-value="onSpectrum"
        />

        <div :class="styles.colorsRow">
          <FlatButton
            variant="secondary"
            intent="neutral"
            size="md"
            :pill="pill"
            icon-only
            :class="styles.eyedropperButton"
            aria-label="Pick colour from screen"
            :disabled="!canPick"
            :title="pickTitle"
            @click="pickFromScreen"
          >
            <template #swapSoloIcon><IconBase :icon="iconColorPicker" :size="isFancy ? 28 : 20" aria-hidden="true" v-bind="iconProps ?? {}" /></template>
          </FlatButton>
          <div :class="styles.sliderGroup">
            <ColorSlider
              type="hue"
              :class="styles.slider"
              aria-label="Hue"
              :aria-valuetext="`Hue ${Math.round(color.h)}°`"
              :model-value="color.h / 360"
              v-bind="colorSliderProps ?? {}"
              @update:model-value="onHue"
            />
            <ColorSlider
              type="opacity"
              :class="styles.slider"
              aria-label="Opacity"
              :aria-valuetext="`Opacity ${Math.round(color.a * 100)}%`"
              :color="hex6"
              :model-value="color.a"
              v-bind="colorSliderProps ?? {}"
              @update:model-value="onOpacity"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- ── Section 3 — input + recently used ──────────────────────────── -->
    <div :class="[styles.section, styles.bottomSection]">
      <div :class="styles.bottomInner">
        <ColorValueInput
          :type="format"
          :model-value="inputText"
          :invalid="invalid"
          :class="[styles.input, pill && styles.inputPill]"
          v-bind="colorInputTypeProps ?? {}"
          @update:type="onFormatChange"
          @update:model-value="onDraft"
          @keydown="onInputKeyDown"
          @focusout="onInputFocusOut"
        />
        <div :class="styles.lists">
          <div :class="styles.recentHeader">
            <p :class="styles.recentLabel">Recently used</p>
            <Badge
              v-if="showContrast"
              :intent="contrast.level === 'Fail' ? 'error' : 'success'"
              appearance="soft"
              size="xs"
              pill
              :class="styles.contrastBadge"
              :title="`${contrast.ratio}:1 against ${contrast.on}`"
            >
              <span :class="styles.contrastChip">
                <span>{{ contrast.level }}</span>
                <span aria-hidden="true">·</span>
                <span>{{ `${contrast.ratio}:1 on ${contrast.on}` }}</span>
              </span>
            </Badge>
          </div>
          <div :class="styles.dots" role="radiogroup" aria-label="Recently used colours">
            <ColorSwatch
              v-for="(swatch, index) in recentColors"
              :key="`${swatch}-${index}`"
              :color="swatch"
              :name="recentName"
              :checked="hex6 === SWATCH_HEX[swatch]"
              size="lg"
              v-bind="colorDotsProps ?? {}"
              @change="onSwatch(swatch)"
            />
          </div>
        </div>
      </div>
    </div>
    </div>

    <!-- Fancy "Libraries" tab — pick a library swatch (applies like a Recently Used dot). -->
    <div
      v-if="isFancy"
      :id="`${panelId}-panel-libraries`"
      :class="styles.panel"
      role="tabpanel"
      :aria-labelledby="`${panelId}-tab-libraries`"
      :hidden="activeTab !== 'libraries'"
    >
      <div :class="[styles.section, styles.bottomSection]">
        <div :class="styles.bottomInner">
          <div :class="styles.lists">
            <p :class="styles.recentLabel">Library colours</p>
            <div :class="styles.dots" role="radiogroup" aria-label="Library colours">
              <ColorSwatch
                v-for="swatch in props.libraryColors"
                :key="swatch"
                :color="swatch"
                :name="`${panelId}-library`"
                :checked="hex6 === SWATCH_HEX[swatch]"
                size="lg"
                @change="onSwatch(swatch)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
