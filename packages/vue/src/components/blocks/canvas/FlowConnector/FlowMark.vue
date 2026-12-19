<script setup lang="ts">
import type { LogoName } from '@orvain/assets';
import AiMark from '../../../AiMark/AiMark.vue';
import type { AiMarkState } from '../../../AiMark/AiMark.vue';
import Logo from '../../../Asset/Logo.vue';
import StatusIcon from '../../../StatusIcon/StatusIcon.vue';
import parts from '@orvain/styles/components/blocks/canvas/FlowConnector/FlowConnectorParts.module.css';

/** A node's mark: a round AiMark or an app tile, with the waiting badge on its corner while it will ask first. Internal. */
withDefaults(
  defineProps<{
    /** The Rising star (round) instead of an app tile. */
    agent?: boolean;
    /** The star's state while `agent`. */
    state?: AiMarkState;
    /** The app tile. */
    logo?: LogoName;
    /** It asks before it acts: the waiting badge on the mark's corner. */
    asks?: boolean;
    /** Star size and tile size. Default `sm` and `md`. */
    aiSize?: 'xs' | 'sm' | 'md';
    tileSize?: 'sm' | 'md' | 'lg';
  }>(),
  { agent: false, state: 'idle', logo: undefined, asks: false, aiSize: 'sm', tileSize: 'md' },
);
</script>

<template>
  <span :class="parts.mark" :data-asks="asks ? '' : undefined">
    <AiMark v-if="agent" appearance="star" :size="aiSize" shape="round" :state="state" />
    <Logo v-else-if="logo" :name="logo" appearance="tile" :tile-size="tileSize" />
    <StatusIcon v-if="asks" :class="parts.askBadge" status="waiting" appearance="badge" aria-hidden="true" />
  </span>
</template>
