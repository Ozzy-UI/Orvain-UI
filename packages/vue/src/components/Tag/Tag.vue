<script lang="ts">
import type { TagSoftSelectionMode, TagSoftShape, TagSoftSize, TagSoftState, TagSoftTone } from './variants/TagSoft.vue';

export interface TagProps {
  /** `soft` is the only look (the pill chip); accepted so existing code keeps compiling. */
  variant?: 'soft';
  state?: TagSoftState;
  dismissible?: boolean;
  dismissAriaLabel?: string;
  /** `soft`: one tab stop for a removable tag. The × leaves the tab order; Backspace or Delete on the focused tag removes it. */
  dismissKeys?: boolean;
  /** Makes the tag a toggle (`<button aria-pressed>`). Supports `v-model:selected`. */
  selected?: boolean;
  /** `soft`: height of the pill, `sm` 24, `md` 28 (default), `30` or `lg` 32. */
  size?: TagSoftSize;
  /** `soft`: corner of the chip, `pill` (default) or `rounded` (10px radius). */
  shape?: TagSoftShape;
  /** `soft`: colour of the chip, `neutral` (default), `brand`, `success`, `warning`, `error` or `ink`. */
  tone?: TagSoftTone;
  /** `soft`: a free colour for the chip, as a hex: a tint of it and a readable text colour in the same hue (light and dark). Replaces `tone`. */
  customColor?: string;
  /** `soft`: what a `selected` tag is, a `toggle` (default, `aria-pressed`) or a `radio` / `menuitemradio` choice (`aria-checked`). */
  selectionMode?: TagSoftSelectionMode;
  /** `soft`: a ring around the tag that marks it as the one picked out in a strip (armed for removal, the current one). */
  marked?: boolean;
  /** `soft`: plays the arrival once, the tag pops in when it is added to a row. */
  entering?: boolean;
  /** `soft`: the owner plays the exit. While `true` the tag fades and shrinks; when passed, the × and the keys report at once. */
  leaving?: boolean;
  /** Disables the tag and its remove button. */
  disabled?: boolean;
  /** `soft`: a tick in the leading slot while `selected`. */
  showCheck?: boolean;
  /** `soft`: leading dot in the label colour. */
  dot?: boolean;
  /** `soft`: colour of the dot when it is not the label colour (a status colour). */
  dotColor?: string;
  /** `soft`: leading colour swatch, a 12px dot filled with this colour (any CSS colour or colour token). */
  swatch?: string;
  /** `soft`: shape of the `swatch`, `round` (default) or a small `square`. */
  swatchShape?: 'round' | 'square';
  /** `soft`: trailing count in muted text. */
  count?: string | number;
  /** `soft`: trailing chevron for a tag that opens a menu (makes it a button). */
  menu?: boolean;
  /** `soft`: an "add" chip, a dashed hairline and no fill (use with `action`). */
  dashed?: boolean;
  /** `soft`: a filter chip on a tray, a hairline and no fill; selected, the page surface with an ink hairline. */
  outlined?: boolean;
  /** `soft`: a white chip that sits above its surface (card fill, hairline ring, light shadow). */
  raised?: boolean;
  /** `soft`: renders the tag as a plain `<button>` for a one-shot action, handled with `@click`. */
  action?: boolean;
  /** `soft`: `brand` (default) or `inverse` fill while selected. */
  selectedTone?: 'brand' | 'inverse' | 'neutral';
  /** `soft`: a filter token (field, operator, value): 36px, 10px corner, body and × as two halves. */
  token?: boolean;
  /** `soft`: attributes for the body button of an interactive tag (`aria-haspopup`, `aria-expanded`, a key handler). */
  mainProps?: Record<string, unknown>;
}
</script>

<script setup lang="ts">
import { computed, getCurrentInstance } from 'vue';
import TagSoft from './variants/TagSoft.vue';

// Absent booleans stay `undefined` so each variant applies its own default.
const props = withDefaults(defineProps<TagProps>(), {
  variant: 'soft',
  dismissible: undefined,
  dismissKeys: undefined,
  selected: undefined,
  action: undefined,
  disabled: undefined,
  showCheck: undefined,
  dot: undefined,
  menu: undefined,
  dashed: undefined,
  outlined: undefined,
  token: undefined,
  mainProps: undefined,
  raised: undefined,
  marked: undefined,
  entering: undefined,
  leaving: undefined,
});

// Forwarded to the variant; each slot belongs to the variants named in its doc.
const slots = defineSlots<{
  /** Tag content; overrides `label`. */
  default?(): unknown;
  /** The leading icon. */
  leading?(): unknown;
  /** `soft`: trailing count; overrides `count`. */
  count?(): unknown;
  /** `soft`: trailing mark after the label and count (a small arrow). Decorative. */
  trailing?(): unknown;
  /** `soft`: leading avatar (an `<img>`, an `<Avatar>` or a short initial). */
  avatar?(): unknown;
  /** `soft`: the field name of a `token`, before the label. */
  tokenKey?(): unknown;
}>();
// Forward the slots the caller passes, typed by the declaration above.
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

const emit = defineEmits<{
  (e: 'dismiss', event: MouseEvent | KeyboardEvent): void;
  (e: 'update:selected', value: boolean): void;
  (e: 'selectedChange', value: boolean): void;
}>();

// Forward the selection listeners only when the parent listens. Declared
// emits leave $attrs, so read the raw vnode props.
const instance = getCurrentInstance();
function selectionListeners(): Record<string, (value: boolean) => void> {
  const parent = instance?.vnode.props ?? {};
  const out: Record<string, (value: boolean) => void> = {};
  if (parent['onUpdate:selected'] != null) out['onUpdate:selected'] = (v) => emit('update:selected', v);
  if (parent.onSelectedChange != null) out.onSelectedChange = (v) => emit('selectedChange', v);
  return out;
}

// Props the Tag understands; anything else would fall through onto the root as a DOM attribute.
const TAG_PROPS: readonly string[] = ['size', 'shape', 'state', 'tone', 'customColor', 'selectionMode', 'selectedTone', 'selected', 'disabled', 'showCheck', 'dot', 'dotColor', 'swatch', 'swatchShape', 'count', 'menu', 'dashed', 'outlined', 'raised', 'marked', 'entering', 'leaving', 'action', 'dismissible', 'dismissKeys', 'dismissAriaLabel', 'token', 'mainProps'];

const passthrough = computed(() => {
  const { variant: _v, ...rest } = props;
  const entries = Object.entries(rest).filter(([k, v]) => v !== undefined && TAG_PROPS.includes(k));
  return Object.fromEntries(entries);
});
</script>

<template>
  <component
    :is="TagSoft"
    v-bind="{ ...passthrough, ...selectionListeners() }"
    @dismiss="emit('dismiss', $event)"
  >
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </component>
</template>
