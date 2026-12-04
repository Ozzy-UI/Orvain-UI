<script setup lang="ts">
// One line of code tokens, one span per token with its syntax class
// (`@orvain/styles/internal/CodeLine.module.css`); a token's own `color`
// (from an external highlighter) is set inline and wins. Renders the spans
// only, so the host keeps its own line element; the host sets the palette
// with the `--code-*` variables. CodeSnippet, SnippetCodeBlock, DiffView,
// AiCodeReview and AgentAttempts use it.
import type { CodeToken } from '@orvain/utils';
import styles from '@orvain/styles/internal/CodeLine.module.css';

defineProps<{ tokens: readonly CodeToken[] }>();
/** The class of a token's syntax role (unknown types draw as plain). */
const tokenClass = (token: CodeToken) => (styles as Record<string, string | undefined>)[token.type ?? 'plain'] ?? styles.plain;
</script>

<template>
  <span v-for="(token, i) in tokens" :key="i" :class="tokenClass(token)" :style="token.color ? { color: token.color } : undefined">{{ token.content }}</span>
</template>
