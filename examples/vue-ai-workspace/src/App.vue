<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, watch, watchEffect } from 'vue';
import {
  AreaTrendBlock,
  Breadcrumbs,
  CommandMenusSuggestedBlock,
  FlatButton,
  KpiCardRowMetric,
  ModelPickerBlock,
  SegmentedControl,
} from '@orvain/vue';
import AgentPanels from './AgentPanels.vue';
import AiContextPanel from './AiContextPanel.vue';
import AiToolCallsPanel from './AiToolCallsPanel.vue';

const theme = ref('dark');
const menuOpen = ref(false);
const modelOpen = ref(false);
const box = ref<HTMLElement | null>(null);

// Orvain themes are switched with a data-theme attribute on <html>.
watchEffect(() => {
  document.documentElement.dataset.theme = theme.value;
});

const close = () => {
  menuOpen.value = false;
  modelOpen.value = false;
};

// ⌘K / Ctrl K toggles the command menu; Esc closes it (captured before the menu's own handler).
function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    e.stopPropagation();
    menuOpen.value = !menuOpen.value;
  } else if (e.key === 'Escape') {
    close();
  }
}
onMounted(() => window.addEventListener('keydown', onKey, true));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey, true));

// A block narrower than 560px starts closed; open it so the overlay never needs a second click.
let timer: ReturnType<typeof setTimeout> | undefined;
watch([menuOpen, modelOpen], async ([m, d]) => {
  clearTimeout(timer);
  if (!m && !d) return;
  await nextTick();
  timer = setTimeout(() => {
    const el = box.value;
    if (el && !el.querySelector('[role="dialog"],[role="listbox"]')) {
      const btn = el.querySelector<HTMLElement>('button');
      btn?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      btn?.click();
    }
  }, 400);
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <main class="page">
    <div class="wrap">
      <header class="top">
        <div class="title-group">
          <h1>Northwind AI</h1>
          <Breadcrumbs
            :items="[
              { id: 'workspace', label: 'Workspace', href: '#workspace' },
              { id: 'agent', label: 'Support agent' },
            ]"
          />
        </div>
        <div class="controls">
          <FlatButton variant="secondary" intent="neutral" size="xsm" :left-icon="false" :right-icon="false" label="Model" aria-haspopup="dialog" @click="modelOpen = true" />
          <FlatButton
            variant="secondary"
            intent="neutral"
            size="xsm"
            :left-icon="false"
            :right-icon="false"
            label="Search"
            aria-keyshortcuts="Meta+K Control+K"
            aria-haspopup="dialog"
            @click="menuOpen = true"
          >
            <template #trailing><span aria-hidden="true">⌘K</span></template>
          </FlatButton>
          <div class="theme">
            <SegmentedControl
              v-model="theme"
              size="sm"
              aria-label="Theme"
              :items="[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]"
            />
          </div>
        </div>
      </header>

      <KpiCardRowMetric />

      <div class="row row-trend">
        <AreaTrendBlock @link-click="() => undefined" />
        <AgentPanels />
      </div>

      <div class="row row-calls">
        <AiToolCallsPanel />
        <AiContextPanel />
      </div>

      <footer class="footer">
        <p>
          Built with the free Orvain UI components and blocks ·
          <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·
          <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
        </p>
        <p>
          <a href="https://orvain.dev/pricing">600+ more blocks in the full library</a>
        </p>
      </footer>
    </div>

    <div v-if="menuOpen || modelOpen" class="overlay" @click.self="close">
      <div ref="box" class="overlay-box">
        <CommandMenusSuggestedBlock v-if="menuOpen" direction="refined" :global-shortcut="false" @run="close" />
        <ModelPickerBlock v-else />
      </div>
    </div>
  </main>
</template>
