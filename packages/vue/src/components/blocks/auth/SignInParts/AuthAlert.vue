<script setup lang="ts">
import Alert from '../../../Alert/Alert.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import type { AuthTone } from './glyphs';

/** The sign-in status message: the DS Alert (soft look, status intent) with its status icon. Errors are announced; the rest are polite. */
const props = defineProps<{ tone: AuthTone; title: string; /** One link action under the text. */ action?: { label: string; onClick: () => void } }>();
defineSlots<{ default?(): unknown }>();
</script>

<template>
  <Alert
    look="wash"
    :intent="props.tone"
    :role="props.tone === 'error' ? 'alert' : 'status'"
    tabindex="-1"
    :dismiss-icon="false"
    :title="props.title"
  >
    <slot />
    <template v-if="props.action" #actions>
      <FlatButton variant="soft" intent="neutral" size="xs" pill :left-icon="false" :right-icon="false" @click="props.action.onClick()">{{ props.action.label }}</FlatButton>
    </template>
  </Alert>
</template>
