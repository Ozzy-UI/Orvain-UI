<script lang="ts">
import type { IconProps } from '../Icon/Icon.vue';
import type { TagV1State } from './variants/TagV1.vue';
import type { TagV2State } from './variants/TagV2.vue';
import type { SkeuomorphicTagState } from '../SkeuomorphicTag/SkeuomorphicTag.vue';

export type TagVariant = 'v1' | 'v2' | 'skeuomorphic';

export interface TagProps {
  variant?: TagVariant;
  appearance?: 'stroke' | 'gray';
  state?: TagV1State | TagV2State | SkeuomorphicTagState;
  pill?: boolean;
  leadingType?: 'icon' | 'avatar' | 'country' | 'logo';
  subLabel?: string;
  dismissible?: boolean;
  dismissAriaLabel?: string;
  onlyIcon?: boolean;
  /** V1/V2: makes the tag a toggle (`<button aria-pressed>`). Supports `v-model:selected`. */
  selected?: boolean;
  /** `v2`: renders the tag as a plain `<button>` for a one-shot action, handled with `@click`. */
  action?: boolean;
  /** `v1` / `v2`: overrides forwarded to the inner `<Icon>`. */
  iconProps?: Partial<IconProps>;
  // SkeuomorphicTag-specific
  showLeftIcon?: boolean;
  showCancelIcon?: boolean;
  label?: string;
  /** `skeuomorphic`: initial selected state for uncontrolled use. */
  defaultSelected?: boolean;
  /** `skeuomorphic`: Active - Grey or Active - Brand while selected. */
  selectedTone?: 'grey' | 'brand';
}
</script>

<script setup lang="ts">
import { computed, getCurrentInstance, type Component } from 'vue';
import TagV1 from './variants/TagV1.vue';
import TagV2 from './variants/TagV2.vue';
import SkeuomorphicTag from '../SkeuomorphicTag/SkeuomorphicTag.vue';

// Absent booleans stay `undefined` so each variant applies its own default.
const props = withDefaults(defineProps<TagProps>(), {
  variant: 'v2',
  pill: undefined,
  dismissible: undefined,
  onlyIcon: undefined,
  selected: undefined,
  action: undefined,
  defaultSelected: undefined,
  showLeftIcon: undefined,
  showCancelIcon: undefined,
});

// Forwarded to the variant; each slot belongs to the variants named in its doc.
const slots = defineSlots<{
  /** Tag content; overrides `label`. */
  default?(): unknown;
  /** `v1` / `v2`: overrides the leading icon, avatar, flag or logo (`leading`). */
  leading?(): unknown;
  /** `v1` / `v2`: overrides `subLabel`. */
  subLabel?(): unknown;
  /** `skeuomorphic`: overrides the left icon (`swapIcon`). */
  swapIcon?(): unknown;
  /** `skeuomorphic`: overrides the cancel icon (`swapCancelIcon`). */
  swapCancelIcon?(): unknown;
}>();
// Forward the slots the caller passes, typed by the declaration above.
const slotNames = () => Object.keys(slots) as (keyof typeof slots)[];

const emit = defineEmits<{
  (e: 'dismiss', event: MouseEvent): void;
  (e: 'update:selected', value: boolean): void;
  (e: 'selectedChange', value: boolean): void;
}>();

// Forward the selection listeners only when the parent listens: a listener
// on SkeuomorphicTag turns it into a toggle, so binding one unconditionally
// would make every skeuomorphic Tag interactive. Declared emits leave $attrs,
// so read the raw vnode props.
const instance = getCurrentInstance();
function selectionListeners(): Record<string, (value: boolean) => void> {
  const parent = instance?.vnode.props ?? {};
  const out: Record<string, (value: boolean) => void> = {};
  if (parent['onUpdate:selected'] != null) out['onUpdate:selected'] = (v) => emit('update:selected', v);
  if (parent.onSelectedChange != null) out.onSelectedChange = (v) => emit('selectedChange', v);
  return out;
}

const VARIANTS = { v1: TagV1, v2: TagV2, skeuomorphic: SkeuomorphicTag } as const;
const Variant = computed<Component>(() => VARIANTS[props.variant]);

// Props V1/V2 understand — anything else would fall through onto the
// variant root as a DOM attribute (e.g. appearance="stroke" on a V2 span).
// SkeuomorphicTag still receives everything but `variant`.
const VARIANT_PROPS: Partial<Record<TagVariant, readonly string[]>> = {
  v1: ['appearance', 'state', 'pill', 'leadingType', 'subLabel', 'dismissible', 'dismissAriaLabel', 'selected', 'iconProps'],
  v2: ['state', 'pill', 'subLabel', 'dismissible', 'dismissAriaLabel', 'onlyIcon', 'selected', 'action', 'iconProps'],
};

const passthrough = computed(() => {
  const { variant: _v, ...rest } = props;
  const allowed = VARIANT_PROPS[props.variant];
  const entries = Object.entries(rest).filter(
    ([k, v]) => v !== undefined && (!allowed || allowed.includes(k)),
  );
  return Object.fromEntries(entries);
});
</script>

<template>
  <component
    :is="Variant"
    v-bind="{ ...passthrough, ...selectionListeners() }"
    @dismiss="emit('dismiss', $event)"
  >
    <template v-for="name in slotNames()" :key="name" #[name]><slot :name="name" /></template>
  </component>
</template>
