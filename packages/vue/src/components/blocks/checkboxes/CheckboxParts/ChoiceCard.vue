<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import type { IconSource } from '@orvain/icons';
import type { ChoiceItem } from '@orvain/utils';
import AppTile from './AppTile.vue';
import CheckboxCard from '../../../CheckboxCard/CheckboxCard.vue';
import IconSquare from './IconSquare.vue';
import { styles } from './styles';

/** A Checkbox Card (the real CheckboxCard): the leading logo or icon square in its logo slot, the item's tag as the
 *  sub-label and its badge (or the read-only / disabled tag) as the badge. `extra` sits under the description,
 *  `trailing` beside the title and `body` under the row, past a hairline. A read-only card stays focusable and says why when someone tries it. */
const props = withDefaults(
  defineProps<{
    item: ChoiceItem<IconSource>;
    /** The current state of an ordinary card (read-only and disabled cards ignore it). */
    checked: boolean | 'mixed';
    logoSize?: 36 | 40;
    tags?: boolean;
    /** `aria-controls` of the card: the id of what it opens. */
    ariaControls?: string | undefined;
  }>(),
  { logoSize: 40, tags: true, ariaControls: undefined },
);
const emit = defineEmits<{
  toggle: [];
  /** Said when someone tries a read-only card. */
  blocked: [reason: string];
}>();
defineSlots<{ lead?(): unknown; extra?(): unknown; trailing?(): unknown; body?(): unknown }>();
const slots = useSlots();
const mark = computed(() => (props.item.readOnly ? true : props.item.disabled ? false : props.checked));
const hasLead = computed(() => !!slots.lead || !!props.item.app || !!props.item.logoSrc || !!props.item.icon);
const badge = computed(() => (props.tags ? (props.item.badge ?? (props.item.readOnly ? props.item.readOnlyTag : props.item.disabled ? props.item.disabledTag : undefined)) : undefined));
const optional = computed(() => {
  const bag: Record<string, unknown> = {};
  if (props.tags && props.item.tag) bag.subLabel = props.item.tag;
  if (badge.value) bag.badge = badge.value;
  return bag;
});
// CheckboxCard keeps its attributes to itself: the card's input gets `aria-controls` here.
const wrap = ref<HTMLElement | null>(null);
const syncControls = () => {
  const input = wrap.value?.querySelector('input');
  if (!input) return;
  if (props.ariaControls) input.setAttribute('aria-controls', props.ariaControls);
  else input.removeAttribute('aria-controls');
};
onMounted(() => {
  syncControls();
  wrap.value?.addEventListener('click', onClick);
});
onBeforeUnmount(() => wrap.value?.removeEventListener('click', onClick));
watch(() => props.ariaControls, syncControls);
const onClick = (e: MouseEvent) => {
  // The card passes a click on its text on to its input: answer the input's click only.
  if ((e.target as Element | null)?.tagName !== 'INPUT') return;
  if (props.item.readOnly) emit('blocked', props.item.reason ?? '');
};
</script>

<template>
  <div ref="wrap" :class="styles.choiceWrap">
  <CheckboxCard
    :type="hasLead ? 'logos' : 'basic'"
    intent="brand"
    appearance="soft"
    :class="styles.choice"
    :label="item.label"
    :checked="mark === true"
    :indeterminate="mark === 'mixed'"
    :read-only="!!item.readOnly"
    :disabled="!!item.disabled"
    v-bind="optional"
    @checked-change="emit('toggle')"
  >
    <template v-if="hasLead" #logo>
      <slot name="lead">
        <AppTile v-if="item.app || item.logoSrc" :app="item.app" :src="item.logoSrc" :size="logoSize" />
        <IconSquare v-else-if="item.icon" :icon="item.icon" :tone="item.tone" size="md" />
      </slot>
    </template>
    <template #description>{{ item.description }}<slot name="extra" /></template>
    <template v-if="slots.trailing" #trailing><span :class="styles.trail"><slot name="trailing" /></span></template>
    <template v-if="slots.body" #body><slot name="body" /></template>
  </CheckboxCard>
  </div>
</template>
