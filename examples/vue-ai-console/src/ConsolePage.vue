<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch, watchEffect } from 'vue';
import {
  Avatar,
  Badge,
  CommandMenuBlock,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuSearch,
  FlatButton,
  HorizontalTabMenu,
  InlineAlert,
  KbdKey,
  Tag,
  TextArea,
  VerticalTabMenu,
  useToast,
} from '@orvain/vue';
import {
  iconAdd,
  iconArrowRight,
  iconBook,
  iconCalendar,
  iconChat,
  iconChatDots,
  iconCheckBadge,
  iconChevronDown,
  iconChevronUp,
  iconClose,
  iconCreditCard,
  iconDashboard,
  iconHeadphones,
  iconInfoCircle,
  iconMail,
  iconMoon,
  iconMoreHorizontal,
  iconReceipt,
  iconRefresh,
  iconRocket,
  iconSearch,
  iconSettings,
  iconSparkle,
  iconSun,
  iconTimer,
  iconUser,
} from '@orvain/icons';
import CountUp from './CountUp.vue';
import Glyph from './Glyph.vue';
import Barcode from './charts/Barcode.vue';
import ResolvedChart from './charts/ResolvedChart.vue';
import TickGauge from './charts/TickGauge.vue';
import TickMeter from './charts/TickMeter.vue';
import {
  agentsLive,
  cannedReply,
  commandGroups,
  fmt,
  initials,
  kpis,
  previousResolved,
  queue,
  queueStates,
  satisfaction,
  series,
  sum,
  type RangeKey,
} from './data';

type Message = { id: number; from: 'user' | 'assistant'; text: string };

const nav = [
  { label: 'Overview', icon: iconDashboard },
  { label: 'Conversations', icon: iconChatDots, count: 12 },
  { label: 'Agents', icon: iconSparkle },
  { label: 'Evaluations', icon: iconCheckBadge },
  { label: 'Knowledge', icon: iconBook },
  { label: 'Settings', icon: iconSettings },
];
const agentNav = [
  { label: 'Refunds', icon: iconReceipt },
  { label: 'Billing', icon: iconCreditCard },
  { label: 'Onboarding', icon: iconRocket },
];
const ranges: { key: RangeKey; label: string; days: string }[] = [
  { key: '7d', label: 'Last 7 days', days: '7 days' },
  { key: '30d', label: 'Last 30 days', days: '30 days' },
  { key: '90d', label: 'Last 90 days', days: '90 days' },
];
const channelIcon = { chat: iconChat, mail: iconMail, voice: iconHeadphones };
const QUEUE_OPEN = sum(queueStates.map((q) => q.value));
const queueLabel = queueStates.map((q) => `${q.label} ${Math.round((q.value / QUEUE_OPEN) * 100)}%`).join(', ');
const share = (v: number) => `${Math.round((v / QUEUE_OPEN) * 100)}%`;
const escalation = queue.find((q) => q.escalated)!;
const prioLabel = ['Low', 'Medium', 'High'];
const stateLabel = { new: 'New', open: 'Open', waiting: 'Waiting on customer' };
const hints = [
  { keys: ['↑', '↓'], label: 'Move' },
  { keys: ['↵'], label: 'Select' },
  { keys: ['Esc'], label: 'Close' },
];

const { toast } = useToast();
const theme = ref<'light' | 'dark'>('dark');
const section = ref(0);
const range = ref<RangeKey>('30d');
const rangeOpen = ref(false);
const rangeEl = ref<HTMLElement | null>(null);
const menuOpen = ref(false);
const chatOpen = ref(false);
const prompt = ref('');
const busy = ref(false);
const thread = ref<HTMLElement | null>(null);
let nextId = 3;
const messages = ref<Message[]>([
  { id: 1, from: 'user', text: 'Which refund requests from last week are still open?' },
  { id: 2, from: 'assistant', text: 'Of 214 refund requests last week, 171 were approved automatically and 43 are still open. Most of them are waiting on proof of purchase.' },
]);
const mobileTab = computed({
  get: () => Math.min(section.value, 3),
  set: (v: number) => (section.value = v),
});
const current = computed(() => ranges.find((r) => r.key === range.value)!);
const resolved = computed(() => sum(series[range.value].resolved));
const growth = computed(() => {
  const before = previousResolved(range.value);
  return before ? ((resolved.value - before) / before) * 100 : null;
});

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
    rangeOpen.value = false;
    chatOpen.value = false;
  }
}
function onDown(e: PointerEvent) {
  if (rangeOpen.value && !rangeEl.value?.contains(e.target as Node)) rangeOpen.value = false;
}
// Capture phase: the menu clears its query on the first Esc, we want Esc to close.
onMounted(() => {
  window.addEventListener('keydown', onKey, true);
  document.addEventListener('pointerdown', onDown);
});
onUnmounted(() => {
  window.removeEventListener('keydown', onKey, true);
  document.removeEventListener('pointerdown', onDown);
});

function scrollThread() {
  nextTick(() => {
    if (thread.value) thread.value.scrollTop = thread.value.scrollHeight;
  });
}
watch(chatOpen, (o) => o && scrollThread());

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

function pickRange(key: RangeKey) {
  range.value = key;
  rangeOpen.value = false;
}

function pick(it: { nav?: number }) {
  if (it.nav !== undefined) section.value = it.nav;
  menuOpen.value = false;
}

const showAccount = () => toast({ title: 'Maya Okafor', description: 'Support lead, Northwind support.', intent: 'info' });
const showDate = () => toast({ title: 'Nov 3 – Dec 2, 2026', description: 'Every number on this page covers the last 30 days, in UTC.', intent: 'info' });
const newAgent = () => toast({ title: 'Agent drafted', description: 'A blank agent was added to Agents as a draft.', intent: 'success' });
const rebalance = () => toast({ title: 'Queue rebalanced', description: '12 conversations moved from Billing to Refunds.', intent: 'success' });
const openEscalation = () =>
  toast({ title: 'Conversation opened', description: `${escalation.id} is assigned to you. Copilot drafted a reply for review.`, intent: 'success' });
const kpiFormat = (digits: number) => (n: number) => (digits ? n.toFixed(digits) : fmt(Math.round(n)));
const whole = (n: number) => fmt(Math.round(n));
const oneDecimal = (n: number) => n.toFixed(1);
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-inner">
        <div class="brand">
          <span class="mark" aria-hidden="true"><Glyph :icon="iconSparkle" :size="18" /></span>
          <span class="brand-name">
            <b>Northwind Copilot</b>
            <span>Northwind support</span>
          </span>
        </div>

        <button type="button" class="search-field" aria-haspopup="dialog" aria-keyshortcuts="Meta+K" @click="menuOpen = true">
          <Glyph :icon="iconSearch" :size="18" />
          <span>Search</span>
          <KbdKey label="⌘K" class="kbd" aria-hidden="true" />
        </button>

        <VerticalTabMenu v-model="section" class="side-nav" type="list" as="nav" :divider="false" aria-label="Sections" :items="nav" />

        <div class="nav-group">
          <span id="nav-agents" class="nav-label">Your agents</span>
          <VerticalTabMenu
            class="side-nav"
            type="list"
            as="nav"
            :divider="false"
            aria-labelledby="nav-agents"
            :items="agentNav"
            :model-value="-1"
            @update:model-value="section = 2"
          />
        </div>

        <div class="me">
          <Avatar variant="text" :size="32" name="Maya Okafor" class="me-avatar" />
          <span class="me-name">
            <b>Maya Okafor</b>
            <span>maya@northwind.example</span>
          </span>
          <FlatButton class="icon-btn" variant="tertiary" intent="neutral" size="xs" icon-only label="Account menu" @click="showAccount">
            <template #swapSoloIcon><Glyph :icon="iconMoreHorizontal" :size="18" /></template>
          </FlatButton>
        </div>
      </div>
    </aside>

    <div class="main">
      <div class="mobile-top">
        <div class="mobile-bar">
          <span class="mark" aria-hidden="true"><Glyph :icon="iconSparkle" :size="16" /></span>
          <b>Northwind Copilot</b>
          <FlatButton class="icon-btn" variant="tertiary" intent="neutral" size="xs" icon-only label="Search" @click="menuOpen = true">
            <template #swapSoloIcon><Glyph :icon="iconSearch" :size="18" /></template>
          </FlatButton>
        </div>
        <div class="mobile-tabs">
          <HorizontalTabMenu v-model="mobileTab" aria-label="Sections" :items="nav.slice(0, 4).map((n) => n.label)" />
        </div>
      </div>

      <main class="panel">
        <header class="topbar">
          <h1>Overview</h1>
          <div class="topbar-tools">
            <div ref="rangeEl" class="range">
              <FlatButton
                class="tool"
                variant="secondary"
                intent="neutral"
                size="xs"
                pill
                :label="current.label"
                aria-haspopup="menu"
                :aria-expanded="rangeOpen"
                :left-icon="false"
                right-icon
                @click="rangeOpen = !rangeOpen"
              >
                <template #swapRightIcon><Glyph :icon="iconChevronDown" :size="14" /></template>
              </FlatButton>
              <div v-if="rangeOpen" class="range-menu" role="menu" aria-label="Date range">
                <button
                  v-for="r in ranges"
                  :key="r.key"
                  type="button"
                  role="menuitemradio"
                  :aria-checked="r.key === range"
                  @click="pickRange(r.key)"
                >
                  {{ r.label }}
                </button>
              </div>
            </div>
            <FlatButton
              class="tool date"
              variant="secondary"
              intent="neutral"
              size="xs"
              pill
              label="Nov 3 – Dec 2, 2026"
              left-icon
              :right-icon="false"
              @click="showDate"
            >
              <template #swapLeftIcon><Glyph :icon="iconCalendar" :size="14" /></template>
            </FlatButton>
            <FlatButton
              class="tool icon-btn theme-btn"
              variant="secondary"
              intent="neutral"
              size="xs"
              pill
              icon-only
              :label="theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'"
              @click="theme = theme === 'dark' ? 'light' : 'dark'"
            >
              <template #swapSoloIcon><Glyph :icon="theme === 'dark' ? iconSun : iconMoon" :size="16" /></template>
            </FlatButton>
            <FlatButton class="cta" size="xs" pill label="New agent" left-icon :right-icon="false" @click="newAgent">
              <template #swapLeftIcon><Glyph :icon="iconAdd" :size="14" /></template>
            </FlatButton>
          </div>
        </header>

        <section class="greet">
          <h2>Good afternoon, Maya</h2>
          <p>Copilot resolved 71% of conversations this month. One escalation is due in 18 minutes.</p>
        </section>

        <div class="grid-top">
          <div class="col-main">
            <section class="kpis" aria-label="Key numbers">
              <div v-for="k in kpis" :key="k.key" class="cell kpi">
                <span class="label">{{ k.label }}</span>
                <div class="kpi-main">
                  <span class="big">
                    <CountUp :value="k.value" :format="kpiFormat(k.digits)" />
                    <small v-if="k.unit">{{ k.unit }}</small>
                  </span>
                  <Barcode :values="k.ticks" :label="`${k.label}, last 18 days`" />
                </div>
                <span :class="k.good ? 'delta good' : 'delta bad'">
                  <Glyph :icon="k.up ? iconChevronUp : iconChevronDown" :size="14" />
                  <b>{{ k.delta }}</b>
                  <span>{{ k.note }}</span>
                </span>
              </div>
            </section>

            <section class="cell chart-cell">
              <div class="chart-head">
                <div>
                  <h3>Conversations resolved, last {{ current.days }}</h3>
                  <span class="huge"><CountUp :key="range" :value="resolved" :format="whole" /></span>
                </div>
                <span v-if="growth !== null" class="delta good">
                  <Glyph :icon="iconChevronUp" :size="14" />
                  <b>{{ growth.toFixed(1) }}%</b>
                  <span>over the {{ current.days }} before</span>
                </span>
              </div>
              <ResolvedChart :range="range" />
            </section>
          </div>

          <div class="col-side">
            <section class="cell gauge-cell">
              <h3>
                Satisfaction <span class="muted">{{ fmt(satisfaction.ratings) }} ratings</span>
              </h3>
              <TickGauge :value="satisfaction.value" :label="`${satisfaction.value}% of ratings are 4 or 5 stars`">
                <span class="gauge-num">
                  <CountUp :value="satisfaction.value" :format="oneDecimal" />
                  <small>%</small>
                </span>
                <span class="muted">Promoters {{ satisfaction.promoters }}%</span>
              </TickGauge>
            </section>

            <section class="cell live-cell">
              <h3>
                Agents live <span class="muted">{{ agentsLive.total - agentsLive.live }} paused</span>
              </h3>
              <span class="big">
                {{ agentsLive.live }}
                <small>of {{ agentsLive.total }}</small>
              </span>
              <div class="meter">
                <div class="meter-row">
                  <span>Resolved by live agents</span>
                  <span class="muted">{{ agentsLive.rate }}%</span>
                </div>
                <TickMeter :value="agentsLive.rate" :label="`Live agents resolve ${agentsLive.rate}% of their conversations`" />
              </div>
            </section>
          </div>
        </div>

        <div class="grid-bottom">
          <section class="cell insight">
            <div class="cell-head">
              <h3>
                <Avatar variant="icon" :size="24" class="tile tile-sm" aria-hidden="true">
                  <template #icon><Glyph :icon="iconSparkle" :size="14" /></template>
                </Avatar>
                Insight
              </h3>
              <FlatButton
                class="link-btn"
                variant="tertiary"
                intent="neutral"
                size="xs"
                label="Ask Copilot"
                left-icon
                :right-icon="false"
                aria-haspopup="dialog"
                @click="chatOpen = true"
              >
                <template #swapLeftIcon><Glyph :icon="iconChat" :size="14" /></template>
              </FlatButton>
            </div>
            <p class="insight-text">First answers got <b>0.3 seconds faster</b> since the Refunds agent moved to the Fast model.</p>
            <dl class="compare">
              <div>
                <dt>Before</dt>
                <dd>
                  <i :style="{ width: '100%' }" />
                  <span>2.1s</span>
                </dd>
              </div>
              <div class="now">
                <dt>Now</dt>
                <dd>
                  <i :style="{ width: `${(1.8 / 2.1) * 100}%` }" />
                  <span>1.8s</span>
                </dd>
              </div>
            </dl>
          </section>

          <section class="cell states">
            <div class="cell-head">
              <h3>
                Open queue <span class="muted">by state</span>
              </h3>
              <FlatButton class="link-btn" variant="tertiary" intent="neutral" size="xs" label="Rebalance" left-icon :right-icon="false" @click="rebalance">
                <template #swapLeftIcon><Glyph :icon="iconRefresh" :size="14" /></template>
              </FlatButton>
            </div>
            <span class="big">
              <CountUp :value="QUEUE_OPEN" :format="whole" />
              <small>conversations</small>
            </span>
            <div class="split" role="img" :aria-label="queueLabel">
              <div v-for="q in queueStates" :key="q.key" :class="`split-part s-${q.key}`" :style="{ flexGrow: q.value }">
                <span>{{ share(q.value) }}</span>
                <i />
              </div>
            </div>
            <ul class="split-legend">
              <li v-for="q in queueStates" :key="q.key" :class="`s-${q.key}`">
                <i />
                {{ q.label }}
              </li>
            </ul>
          </section>

          <section class="cell escalation">
            <div class="cell-head">
              <h3>
                <i class="alert-dot" aria-hidden="true" />
                Escalation needs you <span class="muted">{{ escalation.id }}</span>
              </h3>
            </div>
            <dl class="kv">
              <div>
                <dt>Customer</dt>
                <dd>{{ escalation.customer }}</dd>
              </div>
              <div>
                <dt>Agent</dt>
                <dd>{{ escalation.tag }}</dd>
              </div>
              <div>
                <dt>Answer due in</dt>
                <dd class="warm">18 min</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <Badge label="Handed off" type="withDot" intent="error" appearance="lighterOutline" size="sm" pill class="status-pill" />
                </dd>
              </div>
            </dl>
            <FlatButton class="cta cta-block" size="sm" pill label="Open conversation" :left-icon="false" right-icon @click="openEscalation">
              <template #swapRightIcon><Glyph :icon="iconArrowRight" :size="16" /></template>
            </FlatButton>
          </section>
        </div>

        <section class="cell queue">
          <div class="cell-head">
            <h3>
              Your queue <span class="muted">{{ queue.length }} conversations · sorted by due time</span>
            </h3>
            <FlatButton class="link-btn" variant="tertiary" intent="neutral" size="xs" label="View all" :left-icon="false" :right-icon="false" @click="section = 1" />
          </div>
          <ul class="rows" aria-label="Your queue">
            <li v-for="q in queue" :key="q.id" class="qrow">
              <span class="q-meta">
                <svg class="prio" width="14" height="14" viewBox="0 0 14 14" role="img" :aria-label="`${prioLabel[q.priority - 1]} priority`">
                  <rect v-for="i in 3" :key="i" :x="1 + (i - 1) * 4.5" :y="10 - (i - 1) * 3.5" width="3" :height="3 + (i - 1) * 3.5" rx="1" :class="i - 1 < q.priority ? 'on' : ''" />
                </svg>
                <span class="q-id">{{ q.id }}</span>
                <svg :class="`state state-${q.state}`" width="14" height="14" viewBox="0 0 14 14" role="img" :aria-label="stateLabel[q.state]">
                  <circle cx="7" cy="7" r="5.5" />
                  <path v-if="q.state === 'open'" d="M7 1.5a5.5 5.5 0 0 1 0 11z" />
                  <path v-if="q.state === 'waiting'" d="M7 1.5a5.5 5.5 0 0 1 5.5 5.5H7z" />
                </svg>
                <span class="q-channel" :aria-label="q.channel"><Glyph :icon="channelIcon[q.channel]" :size="14" /></span>
              </span>
              <span class="q-title">{{ q.title }}</span>
              <span class="q-tag">
                <Tag variant="v1" appearance="stroke" pill :leading-type="q.escalated ? 'icon' : undefined">
                  <template v-if="q.escalated" #leading><i class="alert-dot" /></template>
                  {{ q.tag }}
                </Tag>
              </span>
              <span class="q-customer">
                <Glyph :icon="iconUser" :size="14" />
                {{ q.customer }}
              </span>
              <span :class="q.urgent ? 'q-sla warm' : 'q-sla'">
                <Glyph :icon="iconTimer" :size="14" />
                {{ q.sla }}
              </span>
              <Avatar variant="text" :size="24" :name="q.owner" :initials="initials(q.owner)" class="q-owner" :aria-label="`Assigned to ${q.owner}`" />
            </li>
          </ul>
        </section>
      </main>

      <footer class="footer">
        <div>
          Built with the free Orvain UI components · <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·
          <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
        </div>
        <div>Want the AI blocks too? <a href="https://orvain.dev/blocks">See the free blocks</a></div>
      </footer>
    </div>

    <div v-if="chatOpen" class="overlay overlay-side">
      <button type="button" class="backdrop" aria-label="Close Ask Copilot" @click="chatOpen = false" />
      <section class="drawer" role="dialog" aria-modal="true" aria-labelledby="chat-title">
        <div class="drawer-head">
          <h3 id="chat-title">
            <Avatar variant="icon" :size="24" class="tile tile-sm" aria-hidden="true">
              <template #icon><Glyph :icon="iconSparkle" :size="14" /></template>
            </Avatar>
            Ask Copilot
          </h3>
          <FlatButton class="icon-btn" variant="tertiary" intent="neutral" size="xs" icon-only label="Close" @click="chatOpen = false">
            <template #swapSoloIcon><Glyph :icon="iconClose" :size="18" /></template>
          </FlatButton>
        </div>
        <div ref="thread" class="thread" aria-live="polite">
          <div v-for="m in messages" :key="m.id" :class="`msg msg-${m.from}`">
            <span class="who">{{ m.from === 'user' ? 'You' : 'Northwind Copilot' }}</span>
            <p>{{ m.text }}</p>
          </div>
        </div>
        <InlineAlert class="alert" intent="info">
          <template #icon><Glyph :icon="iconInfoCircle" :size="18" /></template>
          Context is 82% full. Older turns will be summarised.
        </InlineAlert>
        <form class="composer" @submit.prevent="send">
          <TextArea v-model="prompt" variant="v1" hide-counter :optional="false" aria-label="Prompt" placeholder="Ask about tickets, refunds or usage" />
          <div class="composer-actions">
            <span class="muted">Copilot can make mistakes.</span>
            <FlatButton class="cta" type="submit" label="Send" size="xs" pill :left-icon="false" :right-icon="false" :disabled="busy" />
          </div>
        </form>
      </section>
    </div>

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
              @click="pick(it as { nav?: number })"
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
