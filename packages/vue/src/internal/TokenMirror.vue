<script setup lang="ts">
import { computed, ref } from 'vue';
import { splitTokenRuns } from '@orvain/utils';

/**
 * Tints `@Name` tokens in a plain `<textarea>`: a mirror of the text, with the
 * tokens wrapped in `tokenClass`, sits behind the textarea (the default slot),
 * whose own glyphs the host makes transparent (caret and selection stay
 * visible). The mirror is `aria-hidden` and follows the textarea's scroll.
 * Used by MessageComposer (`mentions`); the
 * classes come from the host's stylesheet. Same API as the React internal.
 */
const props = defineProps<{
  /** The textarea's current text. */
  text: string;
  /** Names to tint when written as `@Name`. Empty or unset: the slot renders alone. */
  tokens?: readonly string[] | undefined;
  /** Wrapper around the mirror and the textarea (positioning context). */
  wrapClass?: string | undefined;
  /** The mirror layer. Give it the textarea's own typography class too. */
  mirrorClass?: string | undefined;
  /** Each tinted token run. */
  tokenClass?: string | undefined;
}>();

defineSlots<{
  /** The `<textarea>`; give it transparent glyphs while tokens are set. */
  default(): unknown;
}>();

const active = computed(() => (props.tokens?.length ?? 0) > 0);
const runs = computed(() => splitTokenRuns(props.text, props.tokens ?? []));
const mirrorRef = ref<HTMLSpanElement | null>(null);
// Scroll does not bubble; the capture listener sees the textarea's own.
function onScroll(event: Event) {
  if (mirrorRef.value && event.target !== mirrorRef.value) {
    mirrorRef.value.scrollTop = (event.target as HTMLElement).scrollTop;
  }
}
</script>

<template>
  <span v-if="active" :class="wrapClass" @scroll.capture="onScroll">
    <span ref="mirrorRef" :class="mirrorClass" aria-hidden="true"
      ><template v-for="(part, i) in runs" :key="i"
        ><span v-if="part.token" :class="tokenClass">{{ part.text }}</span
        ><template v-else>{{ part.text }}</template></template
      >{{ '\u200b' }}</span
    >
    <slot />
  </span>
  <slot v-else />
</template>
