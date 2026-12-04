<script setup lang="ts">
import type { IconSource } from '@orvain/icons';
import Badge from '../../../Badge/Badge.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { styles } from './styles';

/** A dot-tag; `icon` swaps the dot for an icon. A Badge, kept as a name the checkbox and switch blocks already use. */
const props = withDefaults(defineProps<{ tone?: 'new' | 'ent' | 'ok' | 'err' | 'plain' | 'changed'; icon?: IconSource | undefined; pop?: boolean }>(), { tone: 'plain', icon: undefined });
defineSlots<{ default?(): unknown }>();
const INTENT = { new: 'brand', ent: 'purple', ok: 'success', err: 'error', plain: 'neutral', changed: 'neutral' } as const;
</script>

<template>
  <!-- "New" is the library's light blue badge (the one a card's badge slot draws): no dot. -->
  <Badge v-if="tone === 'new' && !icon" size="2xs" pill appearance="lighter" intent="brand" :class="pop && styles.dtPop">
    <slot />
  </Badge>
  <Badge v-else-if="icon" size="2xs" pill appearance="soft" :intent="INTENT[props.tone]" type="leftIcon" :class="pop && styles.dtPop">
    <template #leadingIcon><IconBase :icon="icon" :size="12" /></template>
    <slot />
  </Badge>
  <Badge v-else size="2xs" pill appearance="soft" :intent="INTENT[props.tone]" status-dot :dot-color="props.tone === 'changed' ? 'brand' : undefined" :class="pop && styles.dtPop">
    <slot />
  </Badge>
</template>
