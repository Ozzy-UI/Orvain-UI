<script setup lang="ts">
import { computed, ref, useSlots } from 'vue';
import OrvainRadioCard from '../../../RadioCard/RadioCard.vue';
import type { RadioCardItem } from './useRadioGroup';
import { rs } from './styles';

/** A choice card of the radio blocks: the public RadioCard (`appearance="soft"`), its radio a real input. `item`
 *  comes from `useRadioCards`. An unavailable card is disabled; pressing it shakes the card and says why. */
defineOptions({ inheritAttrs: false });
const props = withDefaults(
  defineProps<{
    item: RadioCardItem;
    label: string;
    /** The media slot: a 40px logo tile (default) or a 48px avatar. */
    leadType?: 'logos' | 'avatars';
    /** Muted words after the label on the same line (before the tags). */
    meta?: string | undefined;
    /** The muted second line (a role, an email, "Connected"). */
    detail?: string | undefined;
    /** A longer description under the label. */
    description?: string | undefined;
    radio?: 'start' | 'end';
    /** Centre the content vertically. */
    mid?: boolean;
  }>(),
  { leadType: 'logos', meta: undefined, detail: undefined, description: undefined, radio: 'start', mid: false },
);
defineSlots<{ label?(): unknown; lead?(): unknown; tags?(): unknown; description?(): unknown; extra?(): unknown; trailing?(): unknown }>();
const slots = useSlots();
const wrap = ref<HTMLElement | null>(null);
const hasText = computed(() => props.detail != null || props.description != null || !!slots.description);
const blocked = () => {
  const card = wrap.value?.firstElementChild;
  if (card) {
    card.classList.remove(...rs.nudge!.split(" "));
    void (card as HTMLElement).offsetWidth;
    card.classList.add(...rs.nudge!.split(" "));
  }
  props.item.onBlocked();
};
const onPointerUp = () => {
  if (props.item.disabled) blocked();
};
const onAnimationEnd = (e: AnimationEvent) => (e.target as Element).classList.remove(...rs.nudge!.split(" "));
const setInput = (c: unknown) => props.item.ref(((c as { $el?: Element } | null)?.$el?.querySelector?.('input') as HTMLInputElement | null) ?? null);
</script>

<template>
  <span ref="wrap" :class="rs.cardWrap" @pointerup="onPointerUp" @animationend="onAnimationEnd">
    <OrvainRadioCard
      :ref="setInput"
      :type="$slots.lead ? leadType : 'basic'"
      appearance="soft"
      intent="brand"
      :radio-placement="radio"
      :class="[rs.card, mid && rs.mid, $attrs.class]"
      :label="label"
      :name="item.name"
      :value="item.value"
      :checked="item.checked"
      :disabled="item.disabled"
      :data-v="item.value"
      @change="item.onSelect()"
    >
      <template v-if="$slots.lead && leadType === 'logos'" #logo><slot name="lead" /></template>
      <template v-if="$slots.lead && leadType === 'avatars'" #avatar><slot name="lead" /></template>
      <template #label><slot name="label">{{ label }}</slot><span v-if="meta" :class="rs.meta">· {{ meta }}</span><span v-if="$slots.tags" :class="rs.tags"><slot name="tags" /></span></template>
      <template v-if="hasText" #description
        ><span v-if="detail != null" :class="rs.mt">{{ detail }}</span
        ><span v-if="description != null" :class="rs.cd">{{ description }}</span
        ><span v-if="$slots.description" :class="rs.cd"><slot name="description" /></span
      ></template>
      <template v-if="$slots.trailing" #trailing><slot name="trailing" /></template>
      <slot name="extra" />
    </OrvainRadioCard>
  </span>
</template>
