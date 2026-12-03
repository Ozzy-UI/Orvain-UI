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
  GaugeTrack,
  HorizontalTabMenu,
  InlineAlert,
  Input,
  KbdKey,
  SegmentedControl,
  Table,
  TableCell,
  TableRow,
  Tag,
  TextArea,
  VerticalTabMenu,
  useToast,
} from '@orvain/vue';
import {
  iconAdd,
  iconAlertTriangle,
  iconArrowRight,
  iconBook,
  iconBriefcase,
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
  iconKanbanProgress20,
  iconKanbanProgress50,
  iconKanbanProgress75,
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
} from '@orvain/icons';
import CountUp from './CountUp.vue';
import Glyph from './Glyph.vue';
import Track from './Track.vue';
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
  resolvedByAgent,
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
const ranges: { value: RangeKey; label: string; days: string }[] = [
  { value: '7d', label: '7 days', days: '7 days' },
  { value: '30d', label: '30 days', days: '30 days' },
  { value: '90d', label: '90 days', days: '90 days' },
];
const agentIcon = { receipt: iconReceipt, card: iconCreditCard, rocket: iconRocket, document: iconBriefcase };
const stateIcon = { new: iconKanbanProgress20, open: iconKanbanProgress50, waiting: iconKanbanProgress75 };
const channelIcon = { chat: iconChat, mail: iconMail, voice: iconHeadphones };
const QUEUE_OPEN = sum(queueStates.map((q) => q.value));
const share = (v: number) => Math.round((v / QUEUE_OPEN) * 100);
const escalation = queue.find((q) => q.escalated)!;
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
const current = computed(() => ranges.find((r) => r.value === range.value)!);
const resolved = computed(() => sum(series[range.value].resolved));
const growth = computed(() => {
  const before = previousResolved(range.value);
  return before ? ((resolved.value - before) / before) * 100 : null;
});
const byAgent = computed(() => resolvedByAgent(range.value));
const topAgent = computed(() => Math.max(...byAgent.value.map((a) => a.value)));
const gaugeState = satisfaction.value >= 75 ? 'completed' : satisfaction.value >= 25 ? 'half' : 'empty';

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
    chatOpen.value = false;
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

function openSearchKey(e: KeyboardEvent) {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    menuOpen.value = true;
  }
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
const trackLabel = (a: { name: string; value: number }) => `${a.name}: ${fmt(a.value)} resolved`;
const kpiFormat = (digits: number) => (n: number) => (digits ? n.toFixed(digits) : fmt(Math.round(n)));
const whole = (n: number) => fmt(Math.round(n));
const oneDecimal = (n: number) => n.toFixed(1);
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-inner">
        <div class="brand">
          <Avatar variant="icon" class="mark" :size="32" aria-hidden="true">
            <template #icon><Glyph :icon="iconSparkle" :size="16" /></template>
          </Avatar>
          <span class="brand-name">
            <b>Northwind Copilot</b>
            <span>Northwind support</span>
          </span>
        </div>

        <Input
          class="search"
          pill
          read-only
          aria-label="Search"
          aria-haspopup="dialog"
          aria-keyshortcuts="Meta+K"
          placeholder="Search"
          @click="menuOpen = true"
          @keydown="openSearchKey"
        >
          <template #leadingIcon><Glyph :icon="iconSearch" :size="18" /></template>
          <template #endAdornment><KbdKey label="⌘K" aria-hidden="true" /></template>
        </Input>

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
          <Avatar variant="text" :size="32" name="Maya Okafor" />
          <span class="me-name">
            <b>Maya Okafor</b>
            <span>maya@northwind.example</span>
          </span>
          <FlatButton variant="tertiary" intent="neutral" size="xs" icon-only label="Account menu" @click="showAccount">
            <template #swapSoloIcon><Glyph :icon="iconMoreHorizontal" :size="18" /></template>
          </FlatButton>
        </div>
      </div>
    </aside>

    <div class="main">
      <div class="mobile-top">
        <div class="mobile-bar">
          <Avatar variant="icon" class="mark" :size="32" aria-hidden="true">
            <template #icon><Glyph :icon="iconSparkle" :size="16" /></template>
          </Avatar>
          <b>Northwind Copilot</b>
          <FlatButton variant="tertiary" intent="neutral" size="xs" icon-only label="Search" @click="menuOpen = true">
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
            <SegmentedControl v-model="range" size="2xs" pill :full-width="false" aria-label="Date range" :items="ranges" />
            <FlatButton class="date" variant="secondary" intent="neutral" size="xs" pill label="Nov 3 – Dec 2, 2026" left-icon :right-icon="false" @click="showDate">
              <template #swapLeftIcon><Glyph :icon="iconCalendar" :size="14" /></template>
            </FlatButton>
            <FlatButton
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
            <FlatButton variant="primary" intent="neutral" size="xs" pill label="New agent" left-icon :right-icon="false" @click="newAgent">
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
                <span class="big">
                  <CountUp :value="k.value" :format="kpiFormat(k.digits)" />
                  <small v-if="k.unit">{{ k.unit }}</small>
                </span>
                <div class="track-row">
                  <Track class="track mono" :value="k.track" :aria-label="`${k.label}: ${k.track}% ${k.trackNote}`" />
                  <span class="muted">{{ k.track }}% {{ k.trackNote }}</span>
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
              <Table class="breakdown" :aria-label="`Resolved by agent, last ${current.days}`">
                <TableRow v-for="a in byAgent" :key="a.name">
                  <TableCell size="xl" :title="a.name" :description="`${a.model} model${a.live ? '' : ' · paused'}`">
                    <template #leading>
                      <Avatar variant="icon" class="mark" :size="32" aria-hidden="true">
                        <template #icon><Glyph :icon="agentIcon[a.icon]" :size="16" /></template>
                      </Avatar>
                    </template>
                  </TableCell>
                  <TableCell size="xl" class="bar-cell">
                    <template #bodyText><Track class="track track-thin mono" :value="(a.value / topAgent) * 100" :aria-label="trackLabel(a)" /></template>
                  </TableCell>
                  <TableCell size="xl" align="end" :title="fmt(a.value)" :description="`${a.rate}% resolved`" />
                </TableRow>
              </Table>
            </section>
          </div>

          <div class="col-side">
            <section class="cell gauge-cell">
              <h3>
                Satisfaction <span class="muted">{{ fmt(satisfaction.ratings) }} ratings</span>
              </h3>
              <div class="gauge">
                <GaugeTrack class="mono" type="wave" :state="gaugeState" aria-hidden="true" />
                <span class="big">
                  <CountUp :value="satisfaction.value" :format="oneDecimal" />
                  <small>%</small>
                </span>
                <span class="muted">of ratings are 4 or 5 stars · promoters {{ satisfaction.promoters }}%</span>
              </div>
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
                <Track class="track mono" :value="agentsLive.rate" :aria-label="`Live agents resolve ${agentsLive.rate}% of their conversations`" />
              </div>
            </section>
          </div>
        </div>

        <div class="grid-bottom">
          <section class="cell insight">
            <div class="cell-head">
              <h3>
                <Avatar variant="icon" class="mark" :size="24" aria-hidden="true">
                  <template #icon><Glyph :icon="iconSparkle" :size="12" /></template>
                </Avatar>
                Insight
              </h3>
              <FlatButton variant="tertiary" intent="neutral" size="xs" label="Ask Copilot" left-icon :right-icon="false" aria-haspopup="dialog" @click="chatOpen = true">
                <template #swapLeftIcon><Glyph :icon="iconChat" :size="14" /></template>
              </FlatButton>
            </div>
            <p class="insight-text">First answers got <b>0.3 seconds faster</b> since the Refunds agent moved to the Fast model.</p>
            <dl class="bars">
              <div>
                <dt>Before</dt>
                <dd>
                  <Track class="track track-thin mono-dim" :value="100" aria-label="Before: 2.1 seconds" />
                  <span>2.1s</span>
                </dd>
              </div>
              <div>
                <dt>Now</dt>
                <dd>
                  <Track class="track track-thin mono" :value="(1.8 / 2.1) * 100" aria-label="Now: 1.8 seconds" />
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
              <FlatButton variant="tertiary" intent="neutral" size="xs" label="Rebalance" left-icon :right-icon="false" @click="rebalance">
                <template #swapLeftIcon><Glyph :icon="iconRefresh" :size="14" /></template>
              </FlatButton>
            </div>
            <span class="big">
              <CountUp :value="QUEUE_OPEN" :format="whole" />
              <small>conversations</small>
            </span>
            <dl class="bars">
              <div v-for="q in queueStates" :key="q.key">
                <dt>{{ q.label }}</dt>
                <dd>
                  <Track class="track track-thin mono" :value="share(q.value)" :aria-label="`${q.label}: ${q.value}, ${share(q.value)}%`" />
                  <span>{{ share(q.value) }}%</span>
                </dd>
              </div>
            </dl>
          </section>

          <section class="cell escalation">
            <div class="cell-head">
              <h3>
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
                <dd>
                  <Badge label="18 min" type="leftIcon" intent="warning" appearance="lighter" size="xs" pill>
                    <template #leadingIcon><Glyph :icon="iconTimer" :size="12" /></template>
                  </Badge>
                </dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>
                  <Badge label="Handed off" type="withDot" intent="error" appearance="lighterOutline" size="xs" pill />
                </dd>
              </div>
            </dl>
            <FlatButton class="block-btn" variant="primary" intent="neutral" size="sm" pill label="Open conversation" :left-icon="false" right-icon @click="openEscalation">
              <template #swapRightIcon><Glyph :icon="iconArrowRight" :size="16" /></template>
            </FlatButton>
          </section>
        </div>

        <section class="cell queue">
          <div class="cell-head">
            <h3>
              Your queue <span class="muted">{{ queue.length }} conversations · sorted by due time</span>
            </h3>
            <FlatButton variant="tertiary" intent="neutral" size="xs" label="View all" :left-icon="false" :right-icon="false" @click="section = 1" />
          </div>
          <Table class="queue-table" mobile-layout="cards" aria-label="Your queue">
            <TableRow v-for="q in queue" :key="q.id">
              <TableCell size="lg" priority="passive" :title="q.id">
                <template #leading>
                  <span class="icons" role="img" :aria-label="`${stateLabel[q.state]}, ${q.channel}`">
                    <Glyph :icon="q.escalated ? iconAlertTriangle : stateIcon[q.state]" :size="16" />
                    <Glyph :icon="channelIcon[q.channel]" :size="16" />
                  </span>
                </template>
              </TableCell>
              <TableCell size="lg" :title="q.title" />
              <TableCell size="lg" column-label="Agent">
                <template #bodyText><Tag variant="v1" appearance="stroke" pill>{{ q.tag }}</Tag></template>
              </TableCell>
              <TableCell size="lg" column-label="Customer" :body-text="q.customer" />
              <TableCell size="lg" column-label="Due in">
                <template #bodyText>
                  <Badge
                    :label="q.sla"
                    type="leftIcon"
                    :intent="q.urgent ? 'warning' : 'black'"
                    :appearance="q.urgent ? 'lighter' : 'lighterOutline'"
                    size="xs"
                    pill
                  >
                    <template #leadingIcon><Glyph :icon="iconTimer" :size="12" /></template>
                  </Badge>
                </template>
              </TableCell>
              <TableCell size="lg" align="end" column-label="Owner">
                <template #leading>
                  <Avatar variant="text" :size="24" :name="q.owner" :initials="initials(q.owner)" :aria-label="`Assigned to ${q.owner}`" />
                </template>
              </TableCell>
            </TableRow>
          </Table>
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
            <Avatar variant="icon" class="mark" :size="24" aria-hidden="true">
              <template #icon><Glyph :icon="iconSparkle" :size="12" /></template>
            </Avatar>
            Ask Copilot
          </h3>
          <FlatButton variant="tertiary" intent="neutral" size="xs" icon-only label="Close" @click="chatOpen = false">
            <template #swapSoloIcon><Glyph :icon="iconClose" :size="18" /></template>
          </FlatButton>
        </div>
        <div ref="thread" class="thread" aria-live="polite">
          <div v-for="m in messages" :key="m.id" :class="`msg msg-${m.from}`">
            <span class="who">{{ m.from === 'user' ? 'You' : 'Northwind Copilot' }}</span>
            <p>{{ m.text }}</p>
          </div>
        </div>
        <InlineAlert intent="info">
          <template #icon><Glyph :icon="iconInfoCircle" :size="18" /></template>
          Context is 82% full. Older turns will be summarised.
        </InlineAlert>
        <form class="composer" @submit.prevent="send">
          <TextArea v-model="prompt" variant="v1" hide-counter :optional="false" aria-label="Prompt" placeholder="Ask about tickets, refunds or usage" />
          <div class="composer-actions">
            <span class="muted">Copilot can make mistakes.</span>
            <FlatButton variant="primary" intent="neutral" type="submit" label="Send" size="xs" pill :left-icon="false" :right-icon="false" :disabled="busy" />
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
