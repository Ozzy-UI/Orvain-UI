<script setup lang="ts">
import { TooltipTrigger } from '@orvain/vue';
import { iconInfoCircle } from '@orvain/icons';
import Glyph from './Glyph.vue';

// Card title row: the title, an optional info tooltip, and trailing actions.
defineProps<{ title: string; sub?: string; info?: string }>();
</script>

<template>
  <div class="card-head">
    <div class="card-title">
      <div class="title-row">
        <h2>{{ title }}</h2>
        <TooltipTrigger v-if="info" :content="info" size="xs" side="top" wrapper-class="info-wrap">
          <button type="button" class="info" :aria-label="`About ${title}`">
            <Glyph :icon="iconInfoCircle" :size="18" />
          </button>
        </TooltipTrigger>
      </div>
      <p v-if="sub" class="sub">{{ sub }}</p>
    </div>
    <div v-if="$slots.default" class="card-actions"><slot /></div>
  </div>
</template>
