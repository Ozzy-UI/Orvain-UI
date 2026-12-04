<script setup lang="ts">
import { computed, useAttrs } from 'vue';
import Card from '../../../Card/Card.vue';
import { styles } from './styles';

/** The block's one white panel (a Card): no outer stroke, a top highlight and a quiet lift. */
defineOptions({ inheritAttrs: false });
const props = defineProps<{ width: 400 | 420 | 440 | 460 | 480 | 524 | 540 | 560 | 580 | 600 | 620 | 683 | 760 | 776 | 780 }>();
defineSlots<{ default?(): unknown }>();
const attrs = useAttrs();
const widthClass = computed(() => ({ 400: styles.w400, 440: styles.w440, 460: styles.w460, 480: styles.w480, 540: styles.w540, 560: styles.w560, 580: styles.w580, 760: styles.w760, 776: styles.w776, 420: styles.w420, 524: styles.w524, 600: styles.w600, 620: styles.w620, 683: styles.w683, 780: styles.w780 })[props.width]);
const rest = computed(() => {
  const { class: _c, ...r } = attrs;
  return r;
});
</script>

<template>
  <div :class="[styles.root, attrs.class]">
    <Card as="section" variant="flat" padding="none" :class="[styles.panel, widthClass]" v-bind="rest"><slot /></Card>
  </div>
</template>
