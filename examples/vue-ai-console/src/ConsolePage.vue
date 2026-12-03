<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watchEffect } from 'vue';
import {
  Avatar,
  Badge,
  Breadcrumbs,
  CommandMenuBlock,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuSearch,
  FlatButton,
  GaugeTrack,
  HorizontalTabMenu,
  InlineAlert,
  PaginationGroup,
  ProgressTrack,
  RatingBar,
  SegmentedControl,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  TextArea,
  useToast,
} from '@orvain/vue';
import AreaChart from './AreaChart.vue';
import { cannedReply, commandGroups, fmt, kpiBars, models, polyline, runs, sparkline, statusIntent, total, type RangeKey } from './data';

type Message = { id: number; from: 'user' | 'assistant'; text: string };

const { toast } = useToast();
const theme = ref('dark');
const tab = ref(0);
const range = ref<RangeKey>('30d');
const menuOpen = ref(false);
const prompt = ref('');
const busy = ref(false);
const thread = ref<HTMLElement | null>(null);
let nextId = 3;
const messages = ref<Message[]>([
  { id: 1, from: 'user', text: 'Which refund requests from last week are still open?' },
  { id: 2, from: 'assistant', text: 'Of 214 refund requests last week, 171 were approved automatically and 43 are still open. Most of them are waiting on proof of purchase.' },
]);

// Orvain themes are switched with a data-theme attribute on <html>.
watchEffect(() => {
  document.documentElement.dataset.theme = theme.value;
});

function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    menuOpen.value = !menuOpen.value;
  } else if (e.key === 'Escape') {
    menuOpen.value = false;
  }
}
// Capture phase: the menu clears its query on the first Esc, we want Esc to close.
onMounted(() => window.addEventListener('keydown', onKey, true));
onUnmounted(() => window.removeEventListener('keydown', onKey, true));

function scrollThread() {
  nextTick(() => {
    if (thread.value) thread.value.scrollTop = thread.value.scrollHeight;
  });
}

function send() {
  const text = prompt.value.trim();
  if (!text || busy.value) return;
  messages.value.push({ id: nextId++, from: 'user', text });
  prompt.value = '';
  busy.value = true;
  scrollThread();
  window.setTimeout(() => {
    messages.value.push({ id: nextId++, from: 'assistant', text: cannedReply });
    busy.value = false;
    scrollThread();
    toast({ title: 'Reply ready', description: 'Northwind Copilot answered in 0.7s.', intent: 'success' });
  }, 700);
}

function pick(it: { tab?: number }) {
  if (it.tab !== undefined) tab.value = it.tab;
  menuOpen.value = false;
}

const rangeLabel = computed(() => ({ '7d': '7 days', '30d': '30 days', '90d': '90 days' })[range.value]);
const barMax = Math.max(...kpiBars);
const hints = [
  { keys: ['↑', '↓'], label: 'Move' },
  { keys: ['↵'], label: 'Select' },
  { keys: ['Esc'], label: 'Close' },
];
</script>

<template>
  <div class="shell">
    <main class="page">
      <header class="top">
        <div class="brand">
          <h1>Northwind Copilot</h1>
          <Breadcrumbs :items="[{ label: 'Workspace', href: '#' }, { label: 'Copilot' }]" />
        </div>
        <div class="tools">
          <FlatButton
            variant="secondary"
            intent="neutral"
            size="sm"
            label="Search ⌘K"
            :left-icon="false"
            :right-icon="false"
            aria-haspopup="dialog"
            @click="menuOpen = true"
          />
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

      <div class="tabs">
        <HorizontalTabMenu v-model="tab" aria-label="Sections" :items="['Overview', 'Conversations', 'Evaluations', 'Settings']" />
      </div>

      <section class="grid kpis" aria-label="Key numbers">
        <article class="card kpi">
          <span class="label">Conversations</span>
          <div class="kpi-value">
            <span class="num">12,480</span>
            <Badge label="+8.2%" intent="success" appearance="lighter" size="sm" pill />
          </div>
          <div class="kpi-visual">
            <svg viewBox="0 0 240 56" preserveAspectRatio="none" class="bars" role="img" aria-label="Conversations per day, last 24 days">
              <rect v-for="(v, i) in kpiBars" :key="i" :x="i * 10" :y="56 - (v / barMax) * 56" width="7" :height="(v / barMax) * 56">
                <title>{{ fmt(v) }} conversations</title>
              </rect>
            </svg>
          </div>
        </article>

        <article class="card kpi">
          <span class="label">Resolved without a human</span>
          <div class="kpi-value">
            <span class="num">71%</span>
            <Badge label="+3.1 pts" intent="success" appearance="lighter" size="sm" pill />
          </div>
          <div class="kpi-visual">
            <ProgressTrack variant="marker" :value="71" aria-label="71% resolved without a human" style="width: 100%" />
          </div>
        </article>

        <article class="card kpi">
          <span class="label">Median answer time</span>
          <div class="kpi-value">
            <span class="num">1.8s</span>
            <Badge label="-0.3s" intent="success" appearance="lighter" size="sm" pill />
          </div>
          <div class="kpi-visual">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Median answer time, last 24 days">
              <polyline class="spark" :points="polyline(sparkline)" />
            </svg>
          </div>
        </article>

        <article class="card kpi">
          <span class="label">Token budget</span>
          <div class="kpi-value">
            <span class="num">62%</span>
            <span class="unit">used</span>
          </div>
          <div class="kpi-visual gauge-wrap">
            <GaugeTrack
              type="wave"
              state="half"
              class="gauge"
              style="--rbi-fill-color: var(--orvain-color-brand-content-default)"
              aria-label="62% of the token budget used"
            />
            <Badge label="3.1M of 5M" intent="neutral" appearance="lighter" size="sm" pill />
          </div>
        </article>
      </section>

      <section class="grid split-2-1">
        <article class="card">
          <div class="card-head">
            <div>
              <h2>Conversations</h2>
              <p class="sub">{{ fmt(total(range)) }} in the last {{ rangeLabel }}</p>
            </div>
            <div class="range">
              <SegmentedControl
                v-model="range"
                size="sm"
                aria-label="Range"
                :items="[
                  { value: '7d', label: '7d' },
                  { value: '30d', label: '30d' },
                  { value: '90d', label: '90d' },
                ]"
              />
            </div>
          </div>
          <AreaChart :range="range" />
        </article>

        <article class="card">
          <h2>Models</h2>
          <div class="models">
            <div v-for="m in models" :key="m.name" class="model">
              <div class="model-row">
                <span>{{ m.name }}</span>
                <span>{{ m.share }}%</span>
              </div>
              <ProgressTrack variant="marker" :value="m.share" :aria-label="`${m.name} handles ${m.share}% of answers`" />
            </div>
          </div>
          <div class="rating">
            <span class="label">Answer rating</span>
            <RatingBar class="rating-bar" type="star" :model-value="4.6" read-only aria-label="Rated 4.6 out of 5" />
            <span class="sub">4.6 from 1,204 ratings</span>
          </div>
        </article>
      </section>

      <section class="grid split-1-1">
        <article class="card">
          <h2>Try the assistant</h2>
          <div ref="thread" class="thread" aria-live="polite">
            <div v-for="m in messages" :key="m.id" class="msg">
              <Avatar v-if="m.from === 'user'" variant="text" :size="32" name="Maya Okafor" />
              <span v-else class="mark" aria-hidden="true">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
                  <path d="M8 1.5c.4 3.3 1.7 5.1 6.5 6.5-4.8 1.4-6.1 3.2-6.5 6.5C7.6 11.2 6.3 9.4 1.5 8 6.3 6.6 7.6 4.8 8 1.5Z" />
                </svg>
              </span>
              <div>
                <span class="who">{{ m.from === 'user' ? 'You' : 'Northwind Copilot' }}</span>
                <p>{{ m.text }}</p>
              </div>
            </div>
          </div>
          <InlineAlert class="alert" intent="info">
            <template #icon>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true">
                <circle cx="10" cy="10" r="7.25" />
                <path d="M10 9v4.5M10 6.5v.01" />
              </svg>
            </template>
            Context is 82% full. Older turns will be summarised.
          </InlineAlert>
          <form class="composer" @submit.prevent="send">
            <TextArea
              v-model="prompt"
              variant="v1"
              hide-counter
              :optional="false"
              aria-label="Prompt"
              placeholder="Ask about tickets, refunds or usage"
            />
            <div class="composer-actions">
              <FlatButton type="submit" label="Send" size="md" :left-icon="false" :right-icon="false" :disabled="busy" />
            </div>
          </form>
        </article>

        <article class="card">
          <h2>Recent runs</h2>
          <Table mobile-layout="cards" class="runs-table">
            <TableRow header>
              <TableHeaderCell label="Run" :show-checkbox="false" :sorting="false" />
              <TableHeaderCell label="Model" :show-checkbox="false" :sorting="false" />
              <TableHeaderCell label="Status" :show-checkbox="false" :sorting="false" />
              <TableHeaderCell label="Time" :show-checkbox="false" :sorting="false" />
            </TableRow>
            <TableRow v-for="r in runs" :key="r.title">
              <TableCell column-label="Run" :title="r.title" :description="r.description" />
              <TableCell column-label="Model" :body-text="r.model" />
              <TableCell column-label="Status">
                <template #bodyText>
                  <Badge :label="r.status" :intent="statusIntent[r.status]" appearance="lighter" size="sm" pill />
                </template>
              </TableCell>
              <TableCell column-label="Time" :body-text="r.time" />
            </TableRow>
          </Table>
          <div class="pager">
            <PaginationGroup class="runs-pager" :page-count="3" :default-page="1" aria-label="Runs pages" />
          </div>
        </article>
      </section>

      <footer class="footer">
        <div>
          Built with the free Orvain UI components ·
          <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·
          <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
        </div>
        <div>Want the AI blocks too? <a href="https://orvain.dev/blocks">See the free blocks</a></div>
      </footer>
    </main>

    <div v-if="menuOpen" class="overlay">
      <button type="button" class="backdrop" aria-label="Close search" @click="menuOpen = false" />
      <div class="overlay-menu">
        <CommandMenuBlock :open="true" label="Search Northwind Copilot" @update:open="(o: boolean) => !o && (menuOpen = false)">
          <template #header>
            <CommandMenuSearch placeholder="Search or run a command" label="Search" />
          </template>
          <CommandMenuGroup v-for="g in commandGroups" :key="g.label" :label="g.label">
            <CommandMenuItem
              v-for="it in g.items"
              :key="it.id"
              :title="it.title"
              :sub-label="it.subLabel"
              :keywords="'keywords' in it ? [...it.keywords] : undefined"
              @click="pick(it as { tab?: number })"
            />
          </CommandMenuGroup>
          <template #footer>
            <CommandMenuFooter :hints="hints" />
          </template>
        </CommandMenuBlock>
      </div>
    </div>
  </div>
</template>
