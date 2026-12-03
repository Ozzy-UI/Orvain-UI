<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watchEffect } from 'vue';
import {
  Avatar,
  Badge,
  ButtonGroup,
  ButtonGroupItem,
  CommandMenuBlock,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuSearch,
  CompactAvatarGroup,
  FlatButton,
  HorizontalTabMenu,
  InlineAlert,
  KbdShortcutGroup,
  Navbar,
  PaginationGroup,
  ProgressTrack,
  SegmentedControl,
  SkeuomorphicButton,
  StepIndicator,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Tag,
  TextArea,
  VerticalTabMenu,
  useToast,
} from '@orvain/vue';
import {
  iconAdd,
  iconCalendar,
  iconChevronDown,
  iconBook,
  iconBriefcase,
  iconChatDots,
  iconCheckBadge,
  iconCreditCard,
  iconDashboard,
  iconInfoCircle,
  iconMoon,
  iconReceipt,
  iconRocket,
  iconSearch,
  iconSettings,
  iconSparkle,
  iconStar,
  iconSun,
  iconUnfoldVertical,
} from '@orvain/icons';
import CardHead from './CardHead.vue';
import CountUp from './CountUp.vue';
import Glyph from './Glyph.vue';
import ChannelsDonut from './charts/ChannelsDonut.vue';
import Heatmap from './charts/Heatmap.vue';
import MiniBars from './charts/MiniBars.vue';
import OutcomeBar from './charts/OutcomeBar.vue';
import Sparkline from './charts/Sparkline.vue';
import TrendChart from './charts/TrendChart.vue';
import {
  agents,
  answerTimes,
  cannedReply,
  commandGroups,
  conversations,
  conversationsDelta,
  fmt,
  kpiBars,
  PREV_30,
  RESOLVED,
  resolutionDelta,
  rolloutSteps,
  series,
  statusIntent,
  sum,
  team,
  TOTAL,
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
const agentIcons = { receipt: iconReceipt, card: iconCreditCard, rocket: iconRocket, document: iconBriefcase };
const rangeLabel: Record<RangeKey, string> = { '7d': '7 days', '30d': '30 days', '90d': '90 days' };
const ranges: RangeKey[] = ['7d', '30d', '90d'];
const themeItems = [
  { value: 'light', icon: iconSun, 'aria-label': 'Light theme' },
  { value: 'dark', icon: iconMoon, 'aria-label': 'Dark theme' },
];
const teamAvatars = team.map((t) => ({ variant: 'text' as const, name: t.name }));
const teamLabel = `${team.length} teammates: ${team.map((t) => t.name).join(', ')}`;
const checks = [
  ['Answer accuracy', '96.2%'],
  ['Policy checks passed', '412 of 412'],
  ['Handoff rate', '21.8%'],
];
const hints = [
  { keys: ['↑', '↓'], label: 'Move' },
  { keys: ['↵'], label: 'Select' },
  { keys: ['Esc'], label: 'Close' },
];

const { toast } = useToast();
const theme = ref('dark');
const section = ref(0);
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
const trend = computed(() => series[range.value]);
const mobileTab = computed({
  get: () => Math.min(section.value, 3),
  set: (v: number) => (section.value = v),
});
const account = {
  label: 'Maya',
  menu: [
    { label: 'Profile', href: '#' },
    { label: 'Workspace settings', onSelect: () => (section.value = 5) },
    { label: 'Sign out', href: '#' },
  ],
};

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

function showRange() {
  toast({ title: 'Last 30 days', description: 'Nov 3 – Dec 2, 2026, in UTC. Every card on this page uses this range.', intent: 'info' });
}

function newAgent() {
  toast({ title: 'Agent drafted', description: 'A blank agent was added to Agents as a draft.', intent: 'success' });
}

function pick(it: { nav?: number }) {
  if (it.nav !== undefined) section.value = it.nav;
  menuOpen.value = false;
}
</script>

<template>
  <div class="app">
    <aside class="sidebar">
      <div class="sidebar-inner">
        <button type="button" class="workspace" aria-label="Switch workspace, current: Northwind">
          <Avatar variant="text" :size="32" initials="NW" name="Northwind" class="ws-mark" />
          <span class="ws-name">
            <b>Northwind</b>
            <span>Support workspace</span>
          </span>
          <Glyph :icon="iconUnfoldVertical" :size="18" />
        </button>

        <div class="nav-group">
          <span id="nav-workspace" class="nav-label">Workspace</span>
          <VerticalTabMenu
            class="side-nav"
            type="list"
            as="nav"
            :divider="false"
            aria-labelledby="nav-workspace"
            :items="nav.slice(0, 3)"
            :model-value="section < 3 ? section : -1"
            @update:model-value="(i: number) => (section = i)"
          />
        </div>
        <div class="nav-group">
          <span id="nav-build" class="nav-label">Build</span>
          <VerticalTabMenu
            class="side-nav"
            type="list"
            as="nav"
            :divider="false"
            aria-labelledby="nav-build"
            :items="nav.slice(3)"
            :model-value="section >= 3 ? section - 3 : -1"
            @update:model-value="(i: number) => (section = i + 3)"
          />
        </div>

        <div class="usage">
          <div class="usage-row">
            <span class="usage-title">Usage</span>
            <span class="usage-num">62%</span>
          </div>
          <ProgressTrack class="slim" variant="stripes" :value="62" aria-label="62% of monthly tokens used" />
          <span class="usage-note">3.1M of 5M monthly tokens</span>
        </div>

        <div class="me">
          <Avatar variant="text" :size="32" name="Maya Okafor" />
          <span class="me-name">
            <b>Maya Okafor</b>
            <span>Support lead · Online</span>
          </span>
        </div>
      </div>
    </aside>

    <div class="main">
      <div class="mobile-top">
        <Navbar class="mobile-nav" brand-name="Northwind" :items="[]" :account="account" />
        <div class="mobile-tabs">
          <HorizontalTabMenu v-model="mobileTab" aria-label="Sections" :items="nav.slice(0, 4).map((n) => n.label)" />
        </div>
      </div>

      <main class="page">
        <header class="page-head">
          <div class="page-title">
            <h1>Overview</h1>
            <p>Support copilot · all channels</p>
          </div>
          <div class="tools">
            <div class="tools-group">
              <FlatButton
                class="date"
                variant="secondary"
                intent="neutral"
                size="sm"
                label="Nov 3 – Dec 2"
                aria-label="Date range: Nov 3 to Dec 2, 2026, last 30 days"
                left-icon
                right-icon
                @click="showRange"
              >
                <template #swapLeftIcon><Glyph :icon="iconCalendar" :size="18" /></template>
                <template #swapRightIcon><Glyph :icon="iconChevronDown" :size="16" /></template>
              </FlatButton>
            </div>
            <div class="tools-group">
              <CompactAvatarGroup class="team" :size="32" :max="3" :total="team.length" :avatars="teamAvatars" :aria-label="teamLabel" />
              <FlatButton
                class="search"
                variant="secondary"
                intent="neutral"
                size="sm"
                aria-haspopup="dialog"
                aria-keyshortcuts="Meta+K"
                label="Search"
                left-icon
                right-icon
                @click="menuOpen = true"
              >
                <template #swapLeftIcon><Glyph :icon="iconSearch" :size="18" /></template>
                <template #swapRightIcon><KbdShortcutGroup class="search-kbd" :items="[{ keys: ['⌘', 'K'], label: '' }]" /></template>
              </FlatButton>
            </div>
            <div class="tools-group">
              <SegmentedControl v-model="theme" class="theme" size="xs" aria-label="Theme" :items="themeItems">
                <template #icon="{ item }"><Glyph :icon="item.value === 'light' ? iconSun : iconMoon" :size="18" /></template>
              </SegmentedControl>
              <SkeuomorphicButton variant="primary" intent="brand" size="sm" label="New agent" left-icon :right-icon="false" @click="newAgent">
                <template #swapLeftIcon><Glyph :icon="iconAdd" :size="18" /></template>
              </SkeuomorphicButton>
            </div>
          </div>
        </header>

        <!-- Row 1: hero metric + two KPIs -->
        <section class="row row-kpis" aria-label="Key numbers">
          <article class="card hero">
            <CardHead title="Resolved by Copilot" info="Share of conversations Copilot closed without handing off to a person." />
            <div class="figure">
              <span class="num num-xl"><CountUp :value="71" :format="(n) => `${Math.round(n)}%`" /></span>
              <Badge :label="resolutionDelta" intent="success" appearance="lighter" size="sm" pill />
              <span class="figure-note">{{ fmt(RESOLVED) }} of {{ fmt(TOTAL) }} conversations</span>
            </div>
            <OutcomeBar />
          </article>

          <article class="card kpi">
            <CardHead title="Conversations" info="Every thread Copilot answered, across chat, email and voice." />
            <div class="figure">
              <span class="num"><CountUp :value="TOTAL" :format="(n) => fmt(Math.round(n))" /></span>
              <Badge :label="conversationsDelta" intent="success" appearance="lighter" size="sm" pill />
              <span class="figure-note">vs {{ fmt(PREV_30) }} last period</span>
            </div>
            <MiniBars :values="kpiBars" label="Conversations per day, last 14 days" />
          </article>

          <article class="card kpi">
            <CardHead title="Median answer" info="Time from a customer's message to Copilot's first reply. Half of all answers are faster." />
            <div class="figure">
              <span class="num"><CountUp :value="1.8" :format="(n) => `${n.toFixed(1)}s`" /></span>
              <Badge label="−0.3s" intent="success" appearance="lighter" size="sm" pill />
              <span class="figure-note">p90 4.2s · was 2.1s two weeks ago</span>
            </div>
            <Sparkline :values="answerTimes" label="Median answer time, last 14 days, down from 2.1s to 1.8s" />
          </article>
        </section>

        <!-- Row 2: trend + channels -->
        <section class="row row-trend">
          <article class="card">
            <CardHead title="Conversations" :sub="`${fmt(sum(trend.total))} in the last ${rangeLabel[range]}`">
              <ButtonGroup size="xs" aria-label="Range">
                <ButtonGroupItem v-for="r in ranges" :key="r" :selected="range === r" @click="range = r">{{ r }}</ButtonGroupItem>
              </ButtonGroup>
            </CardHead>
            <div class="chips" aria-hidden="true">
              <span class="chip"><i class="key key-total" />Total<b>{{ fmt(sum(trend.total)) }}</b></span>
              <span class="chip"><i class="key key-resolved" />Resolved by Copilot<b>{{ fmt(sum(trend.resolved)) }}</b></span>
            </div>
            <TrendChart :range="range" />
          </article>

          <article class="card">
            <CardHead title="Channels" sub="Where conversations start" />
            <ChannelsDonut />
          </article>
        </section>

        <!-- Row 3: busy hours + agents -->
        <section class="row row-split">
          <article class="card">
            <CardHead title="Busy hours" sub="Conversations by weekday and time" />
            <Heatmap />
          </article>

          <article class="card">
            <CardHead title="Agents" sub="Resolution rate, last 30 days">
              <FlatButton variant="tertiary" intent="neutral" size="xs" label="Manage" :left-icon="false" :right-icon="false" @click="section = 2" />
            </CardHead>
            <ul class="agents">
              <li v-for="a in agents" :key="a.name" class="agent">
                <Avatar variant="icon" :size="40" class="tile agent-icon" :aria-label="a.name">
                  <template #icon><Glyph :icon="agentIcons[a.icon]" :size="18" /></template>
                </Avatar>
                <span class="agent-name">
                  <b>{{ a.name }}</b>
                  <span>{{ fmt(a.conversations) }} conversations</span>
                </span>
                <Tag variant="v1" appearance="gray" pill class="model-tag">{{ a.model }}</Tag>
                <span class="agent-rate">
                  <ProgressTrack
                    class="slim"
                    variant="stripes"
                    :value="Math.round((a.resolved / a.conversations) * 100)"
                    :aria-label="`${a.name} resolves ${Math.round((a.resolved / a.conversations) * 100)}%`"
                  />
                  <span class="agent-pct">{{ Math.round((a.resolved / a.conversations) * 100) }}%</span>
                </span>
                <Badge
                  :label="a.live ? 'Live' : 'Paused'"
                  :intent="a.live ? 'success' : 'neutral'"
                  :appearance="a.live ? 'lighter' : 'soft'"
                  size="sm"
                  pill
                  class="agent-status"
                />
              </li>
            </ul>
            <div class="agents-foot">
              <span>All agents</span>
              <span class="agents-foot-num">{{ fmt(RESOLVED) }} of {{ fmt(TOTAL) }} resolved <b>71%</b></span>
            </div>
          </article>
        </section>

        <!-- Row 4: recent conversations -->
        <section class="row">
          <article class="card">
            <CardHead title="Recent conversations" sub="Newest first">
              <FlatButton variant="tertiary" intent="neutral" size="xs" label="View all" :left-icon="false" :right-icon="false" @click="section = 1" />
            </CardHead>
            <Table mobile-layout="cards" class="convos" aria-label="Recent conversations">
              <TableRow header>
                <TableHeaderCell label="Customer" :show-checkbox="false" :sorting="false" />
                <TableHeaderCell label="Topic" :show-checkbox="false" :sorting="false" />
                <TableHeaderCell label="Agent" :show-checkbox="false" :sorting="false" />
                <TableHeaderCell label="Status" :show-checkbox="false" :sorting="false" />
                <TableHeaderCell label="Rating" :show-checkbox="false" :sorting="false" />
                <TableHeaderCell label="Time" :show-checkbox="false" :sorting="false" align="end" />
              </TableRow>
              <TableRow v-for="c in conversations" :key="c.email">
                <TableCell :title="c.name" :description="c.email">
                  <template #leading><Avatar variant="text" :size="32" :name="c.name" /></template>
                </TableCell>
                <TableCell column-label="Topic" :body-text="c.topic" />
                <TableCell column-label="Agent">
                  <template #bodyText><Tag variant="v1" appearance="gray" pill class="model-tag">{{ c.agent }}</Tag></template>
                </TableCell>
                <TableCell column-label="Status">
                  <template #bodyText><Badge :label="c.status" :intent="statusIntent[c.status]" appearance="lighter" size="sm" pill /></template>
                </TableCell>
                <TableCell column-label="Rating">
                  <template #bodyText>
                    <span v-if="c.rating === null" class="rating none">No rating</span>
                    <span v-else class="rating" :aria-label="`${c.rating} out of 5`"><Glyph :icon="iconStar" :size="14" />{{ c.rating.toFixed(1) }}</span>
                  </template>
                </TableCell>
                <TableCell column-label="Time" :body-text="c.time" align="end" />
              </TableRow>
            </Table>
            <div class="pager">
              <span class="pager-note">Showing 5 of 214 today</span>
              <PaginationGroup class="convos-pager" :page-count="43" :default-page="1" aria-label="Conversation pages" />
            </div>
          </article>
        </section>

        <!-- Row 5: rollout + chat -->
        <section class="row row-split">
          <article class="card rollout">
            <CardHead title="Prompt rollout" sub="Refunds agent · prompt v14" />
            <StepIndicator class="steps" variant="numbered" :steps="rolloutSteps" :active-step="2" :completed-steps="[0, 1]" size="sm" />
            <p class="note">
              Prompt v14 answers 10% of chat traffic. After {{ fmt(TOTAL / 10) }} conversations it resolves 2.4 pts more than v13, with no rise in
              handoffs.
            </p>
            <dl class="facts">
              <div>
                <dt>Resolution</dt>
                <dd>73.4% <Badge label="+2.4 pts" intent="success" appearance="lighter" size="sm" pill /></dd>
              </div>
              <div>
                <dt>Median answer</dt>
                <dd>1.7s <Badge label="−0.1s" intent="success" appearance="lighter" size="sm" pill /></dd>
              </div>
            </dl>
            <ul class="checks" aria-label="Guardrails">
              <li v-for="[k, v] in checks" :key="k">
                <span>{{ k }}</span>
                <b>{{ v }}</b>
              </li>
            </ul>
            <div class="rollout-actions">
              <FlatButton variant="secondary" intent="neutral" size="sm" label="View evaluation" :left-icon="false" :right-icon="false" @click="section = 3" />
            </div>
          </article>

          <article class="card chat">
            <CardHead title="Ask Copilot" sub="Answers from your support data" />
            <div ref="thread" class="thread" aria-live="polite">
              <div v-for="m in messages" :key="m.id" :class="`msg msg-${m.from}`">
                <Avatar v-if="m.from === 'user'" variant="text" :size="32" name="Maya Okafor" />
                <Avatar v-else variant="icon" :size="32" class="tile copilot-mark" aria-label="Northwind Copilot">
                  <template #icon><Glyph :icon="iconSparkle" :size="16" /></template>
                </Avatar>
                <div>
                  <span class="who">{{ m.from === 'user' ? 'You' : 'Northwind Copilot' }}</span>
                  <p>{{ m.text }}</p>
                </div>
              </div>
            </div>
            <InlineAlert class="alert" intent="info">
              <template #icon><Glyph :icon="iconInfoCircle" :size="20" /></template>
              Context is 82% full. Older turns will be summarised.
            </InlineAlert>
            <form class="composer" @submit.prevent="send">
              <TextArea v-model="prompt" variant="v1" hide-counter :optional="false" aria-label="Prompt" placeholder="Ask about tickets, refunds or usage" />
              <div class="composer-actions">
                <span class="composer-hint">Copilot can make mistakes. Check important answers.</span>
                <FlatButton type="submit" label="Send" size="sm" :left-icon="false" :right-icon="false" :disabled="busy" />
              </div>
            </form>
          </article>
        </section>

        <footer class="footer">
          <div>
            Built with the free Orvain UI components · <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·
            <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
          </div>
          <div>Want the AI blocks too? <a href="https://orvain.dev/blocks">See the free blocks</a></div>
        </footer>
      </main>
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
