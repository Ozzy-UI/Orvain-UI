<script setup lang="ts">
import { computed, useSlots } from 'vue';
import type { LogoName } from '@orvain/assets';
import { enGeneralAiToolCall } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import AiShimmerText from '../AiShimmerText/AiShimmerText.vue';
import { Logo } from '../Asset';
import Avatar from '../Avatar/Avatar.vue';
import type { PersonaId } from '../Avatar/personas';
import Badge from '../Badge/Badge.vue';
import CodeSnippet from '../CodeSnippet/CodeSnippet.vue';
import Link from '../Link/Link.vue';
import ProgressRing from '../ProgressRing/ProgressRing.vue';
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue';
import StatusIcon from '../StatusIcon/StatusIcon.vue';
import StepRow from '../StepRow/StepRow.vue';
import Text from '../Text/Text.vue';
import styles from '@orvain/styles/components/AiToolCall/AiToolCall.module.css';

/** Where the call is: queued (`pending`), at work, asking you (`waiting`), done or failed. */
export type AiToolCallStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed';
/** `fields` reads what was sent and what came back; `json` shows the exact request and response. */
export type AiToolCallView = 'fields' | 'json';

/** One line of Sent or Got back. */
export interface AiToolCallField {
  key: string;
  label: string;
  value: string;
  /** Sets the value in mono (an id, a key). */
  mono?: boolean;
  /** Quieter, after the value ("May 3 · 9:13", "Same on every try"). */
  aside?: string;
  /** A person: their DS Avatar before the name. */
  persona?: PersonaId;
  avatar?: string;
  /** A status dot before the value. */
  dot?: 'ok' | 'open' | 'wait' | 'bad';
}

/** One try, or the wait before the next one. */
export interface AiToolCallTry {
  key: string;
  /** Default `try`. */
  kind?: 'try' | 'wait';
  /** `try`: `running` while it calls; a code once answered. `wait`: `running` while it counts down. Default `done`. */
  status?: 'running' | 'done' | 'failed';
  /** `try`: the HTTP status it got (429, 503, 200). */
  code?: number;
  /** `try`: the status words ("Too many requests"). */
  codeLabel?: string;
  /** `try`: how long it took ("0.3s"). */
  time?: string;
  /** `wait`: the whole wait, in seconds. */
  seconds?: number;
  /** `wait`, running: seconds left (the ring empties). */
  remaining?: number;
}

/** What the app said when the call failed. */
export interface AiToolCallError {
  code: number | string;
  label: string;
  /** The error's name, in mono ("rate_limit"). */
  name?: string;
  message: string;
}

/** The exact request or response, for the JSON view. */
export interface AiToolCallPayload {
  /** Its first line ("POST /v1/refunds", "200 OK · 0.9s"). */
  title: string;
  code: string;
}

export interface AiToolCallProps {
  /** The app called, as a Logo tile. */
  app: LogoName;
  /** Its name ("Stripe"). */
  appName: string;
  /** The method, in mono after the app ("refunds.create"). */
  method?: string;
  /** Present tense while it works ("Refund a payment"), what it did once done ("Refunded $240.00"). */
  title: string;
  /** Once done, a receipt after the title ("re_3QH7…2Lm", "$240.00 × 2"). */
  receipt?: string;
  /** `code` sets the receipt in mono. */
  receiptTone?: 'default' | 'code';
  /** Default `pending`. */
  status?: AiToolCallStatus;
  /** While running: how far along, 0 to 1 (the tile's outline traces it). */
  progress?: number;
  /** On the right: its time ("1.6s"), or the live clock. */
  time?: string;
  /** Before the time, quieter ("2 tries"). */
  timeNote?: string;
  /** Moves money or writes for good: a dashed warm ring while it is ahead. */
  asksFirst?: boolean;
  /** The well under the row (`v-model:open`). A finished call opens on click. */
  open?: boolean;
  defaultOpen?: boolean;
  /** What it sent. */
  sent?: AiToolCallField[];
  /** While preparing: how many of `sent` are written; the next one shimmers. Default all. */
  sentCount?: number;
  /** Retries: each try with its code, and the waits between them. Shown from the first retry. */
  tries?: AiToolCallTry[];
  /** What came back. Without it (and without `error`), a quiet "Waiting for Stripe". */
  got?: AiToolCallField[];
  /** After Got back, which try it came from ("Try 3"). */
  gotFrom?: string;
  /** What the app said when it refused. */
  error?: AiToolCallError;
  /** The JSON view: the exact request and response. */
  request?: AiToolCallPayload;
  response?: AiToolCallPayload;
  /** Fields or JSON (`v-model:view`). */
  view?: AiToolCallView;
  defaultView?: AiToolCallView;
  /** "Open in Stripe" in the footer. */
  href?: string;
  /** BranchRail: the tile's node id. `null` keeps the row off the rail. */
  railNode?: string | null;
}

const props = withDefaults(defineProps<AiToolCallProps>(), {
  method: undefined,
  receipt: undefined,
  receiptTone: 'default',
  status: 'pending',
  progress: undefined,
  time: undefined,
  timeNote: undefined,
  open: undefined,
  defaultOpen: false,
  sent: () => [],
  sentCount: undefined,
  tries: () => [],
  got: undefined,
  gotFrom: undefined,
  error: undefined,
  request: undefined,
  response: undefined,
  view: undefined,
  defaultView: 'fields',
  href: undefined,
  railNode: undefined,
});

const emit = defineEmits<{
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
  (e: 'update:view', view: AiToolCallView): void;
  (e: 'viewChange', view: AiToolCallView): void;
}>();

defineSlots<{
  /** Under the well: an ApprovalPanel while it asks, the failure once it failed. */
  panel?(): unknown;
}>();

const slots = useSlots();
const t = useMessages(enGeneralAiToolCall);
const [open, setOpen] = useControllableState<boolean>({
  value: () => props.open,
  defaultValue: props.defaultOpen,
  onChange: (v) => {
    emit('update:open', v);
    emit('openChange', v);
  },
  name: 'AiToolCall open',
});
const [view, setView] = useControllableState<AiToolCallView>({
  value: () => props.view,
  defaultValue: props.defaultView,
  onChange: (v) => {
    emit('update:view', v);
    emit('viewChange', v);
  },
  name: 'AiToolCall view',
});

const OK = (code?: number) => code != null && code >= 200 && code < 300;
const ended = computed(() => props.status === 'done' || props.status === 'failed');
const json = computed(() => view.value === 'json' && (props.request != null || props.response != null));
const filled = computed(() => props.sentCount ?? props.sent.length);
const writingSent = computed(() => props.status === 'running' && filled.value < props.sent.length);
const showWell = computed(() => open.value && (props.sent.length > 0 || props.tries.length > 0 || props.got != null || props.error != null));
const hasPanel = computed(() => !!slots.panel);
const showMeta = computed(
  () => open.value || ['running', 'waiting', 'failed'].includes(props.status) || (props.status === 'pending' && !props.asksFirst),
);
const asksNow = computed(() => !!props.asksFirst && ['pending', 'running', 'waiting'].includes(props.status));
const showAside = computed(() => props.time != null || props.timeNote != null || props.status === 'waiting');

const tryRows = computed(() => {
  let n = 0;
  return props.tries.map((x) => {
    const wait = x.kind === 'wait';
    if (!wait) n += 1;
    const st = x.status ?? 'done';
    const running = st === 'running';
    const left = x.remaining ?? x.seconds ?? 0;
    const label = wait
      ? running
        ? t('general.aiToolCall.tryingIn', { seconds: left })
        : t('general.aiToolCall.waited', { seconds: x.seconds ?? 0 })
      : t('general.aiToolCall.try', { n });
    return { x, wait, st, running, label, cd: running && x.seconds ? left / x.seconds : 0, icon: (running ? 'running' : OK(x.code) ? 'done' : 'failed') as 'running' | 'done' | 'failed', ok: OK(x.code) };
  });
});
const toggle = { toggle: () => setOpen(!open.value) };
</script>

<template>
  <StepRow
    :class="styles.root"
    :data-asks="asksNow ? '' : undefined"
    :data-one="!showMeta && !(status === 'pending' && asksFirst) ? '' : undefined"
    tile-size="sm"
    :title="title"
    :status="status"
    :progress="progress"
    :time="time"
    :open="showWell || hasPanel"
    :rail-node="railNode"
    v-on="ended ? toggle : {}"
  >
    <template #tile><Logo :name="app" appearance="tile" tile-size="sm" /></template>
    <template #title>
      {{ title }}<Badge v-if="receipt != null && status === 'done'" :class="styles.receipt" size="2xs" intent="neutral" appearance="tint" :data-tone="receiptTone">{{ receipt }}</Badge>
    </template>
    <template v-if="showMeta" #meta>
      {{ appName }}<template v-if="method != null"><span :class="styles.sep" aria-hidden="true">·</span><code :class="styles.method">{{ method }}</code></template>
    </template>
    <template v-else-if="status === 'pending' && asksFirst" #meta>{{ t('general.aiToolCall.asksFirst') }}</template>
    <template v-if="showAside" #aside>
      <span :class="styles.timeNote">{{ status === 'waiting' ? t('general.aiToolCall.asks') : timeNote }}</span>
    </template>
    <template v-if="showWell || hasPanel" #default>
      <div v-if="showWell" :class="styles.well">
        <div v-if="json" :class="styles.json">
          <CodeSnippet v-if="request" :class="styles.snippet" :code="request.code" language="js" :file-name="request.title" :code-label="t('general.aiToolCall.request')" radius="minimal" monospace :show-line-numbers="false" wrap-lines :shadow="false" />
          <CodeSnippet v-if="response" :class="styles.snippet" :code="response.code" language="js" :file-name="response.title" :code-label="t('general.aiToolCall.response')" radius="minimal" monospace :show-line-numbers="false" wrap-lines :shadow="false" />
        </div>
        <template v-else>
          <section v-if="sent.length > 0" :class="styles.section" :aria-label="t('general.aiToolCall.sent')">
            <Text as="h4" :size="12" weight="medium" :leading="16" tone="muted" :class="styles.heading">{{ t('general.aiToolCall.sent') }}</Text>
            <dl :class="styles.fields">
              <template v-for="(f, i) in sent" :key="f.key">
                <div v-if="i < filled || (writingSent && i === filled)" :class="styles.field" :data-writing="i === filled ? '' : undefined">
                  <dt>{{ f.label }}</dt>
                  <dd>
                    <AiShimmerText v-if="i === filled" :class="styles.writing">{{ t('general.aiToolCall.writing') }}</AiShimmerText>
                    <template v-else>
                      <span v-if="f.dot" :class="styles.dot" :data-dot="f.dot" aria-hidden="true" />
                      <Avatar v-if="f.persona || f.avatar" :class="styles.avatar" :size="24" variant="imageWithBg" alt="" :persona="f.persona" :src="f.avatar" />
                      <span :class="styles.value" :data-mono="f.mono ? '' : undefined">{{ f.value }}</span>
                      <span v-if="f.aside != null" :class="styles.aside">{{ f.aside }}</span>
                    </template>
                  </dd>
                </div>
              </template>
            </dl>
          </section>
          <section v-if="tries.length > 0" :class="styles.section" :aria-label="t('general.aiToolCall.tries')">
            <Text as="h4" :size="12" weight="medium" :leading="16" tone="muted" :class="styles.heading">{{ t('general.aiToolCall.tries') }}</Text>
            <ol :class="styles.tries">
              <li v-for="r in tryRows" :key="r.x.key" :class="styles.try" :data-kind="r.wait ? 'wait' : 'try'" :data-status="r.st">
                <span :class="styles.tryNode" aria-hidden="true">
                  <ProgressRing v-if="r.wait" :class="styles.countdown" :value="r.cd" :max="1" :size="16" :radius="6.25" :stroke-width="1.5" />
                  <StatusIcon v-else :status="r.icon" aria-hidden="true" />
                </span>
                <span :class="styles.tryLabel">{{ r.label }}</span>
                <template v-if="!r.wait">
                  <AiShimmerText v-if="r.running" :class="styles.calling">{{ t('general.aiToolCall.calling') }}</AiShimmerText>
                  <Badge v-else-if="r.x.code != null" :class="styles.code" size="2xs" :intent="r.ok ? 'success' : 'error'" appearance="tint"><b>{{ r.x.code }}</b>{{ r.x.codeLabel }}</Badge>
                  <span v-if="!r.running && r.x.time != null" :class="styles.tryTime">{{ r.x.time }}</span>
                </template>
              </li>
            </ol>
          </section>
          <section v-if="ended || status === 'running'" :class="styles.section" :aria-label="t('general.aiToolCall.got')" :data-error="error ? '' : undefined">
            <Text as="h4" :size="12" weight="medium" :leading="16" tone="muted" :class="styles.heading">
              {{ t('general.aiToolCall.got') }}<span v-if="gotFrom != null" :class="styles.from">{{ gotFrom }}</span>
            </Text>
            <div v-if="error" :class="styles.error">
              <span :class="styles.errorHead">
                <Badge :class="styles.code" size="2xs" intent="error" appearance="tint"><b>{{ error.code }}</b>{{ error.label }}</Badge>
                <code v-if="error.name != null" :class="styles.errorName">{{ error.name }}</code>
              </span>
              <p>{{ error.message }}</p>
            </div>
            <dl v-else-if="got && got.length" :class="styles.fields">
              <div v-for="f in got" :key="f.key" :class="styles.field">
                <dt>{{ f.label }}</dt>
                <dd>
                  <span v-if="f.dot" :class="styles.dot" :data-dot="f.dot" aria-hidden="true" />
                  <Avatar v-if="f.persona || f.avatar" :class="styles.avatar" :size="24" variant="imageWithBg" alt="" :persona="f.persona" :src="f.avatar" />
                  <span :class="styles.value" :data-mono="f.mono ? '' : undefined">{{ f.value }}</span>
                  <span v-if="f.aside != null" :class="styles.aside">{{ f.aside }}</span>
                </dd>
              </div>
            </dl>
            <p v-else :class="styles.waiting">{{ t('general.aiToolCall.waitingFor', { app: appName }) }}</p>
          </section>
        </template>
        <div v-if="ended && (request != null || response != null || href != null)" :class="styles.foot">
          <SegmentedControl
            v-if="request != null || response != null"
            :class="styles.views"
            size="2xs"
            :full-width="false"
            :aria-label="t('general.aiToolCall.view')"
            :items="[
              { value: 'fields', label: t('general.aiToolCall.fields') },
              { value: 'json', label: t('general.aiToolCall.json') },
            ]"
            :model-value="view"
            @update:model-value="(v: string) => setView(v as AiToolCallView)"
          />
          <Link v-if="href != null" :class="styles.open" :href="href" external tone="muted" :size="12" underline="hover">{{ t('general.aiToolCall.openIn', { app: appName }) }}</Link>
        </div>
      </div>
      <div v-if="hasPanel" :class="styles.panel"><slot name="panel" /></div>
    </template>
  </StepRow>
</template>
