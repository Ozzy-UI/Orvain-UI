<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { AiToolCalls } from '@orvain/vue';

// An assistant refunding a double charge through Zendesk and Stripe. Each call shows
// what it sent and got back; the refund waits for your OK, and a busy Stripe is retried.
type ToolCallsPhase = 'fill' | 'ask' | 'call' | 'retry' | 'done' | 'answer' | 'json' | 'failed';

const toolAnswer = 'Done. I refunded the duplicate $240.00 charge from May 3 and replied to Cara on ticket #4821. Stripe was busy on the first try, so I waited two seconds and tried again with the same key: she is refunded once, and the money reaches her card in 5–10 business days.';

const refundSent = [
  { key: 'charge', label: 'Charge', value: 'ch_3QH7…r8Kd', mono: true, aside: 'May 3 · 9:13' },
  { key: 'amount', label: 'Amount', value: '$240.00' },
  { key: 'reason', label: 'Reason', value: 'Duplicate' },
  { key: 'customer', label: 'Customer', value: 'Cara Brook', persona: 'caraBrook' as const },
  { key: 'key', label: 'Key', value: 'rf_4821_may', mono: true, aside: 'Same on every try' },
];

const refundGot = [
  { key: 'refund', label: 'Refund', value: 're_3QH7…2Lm', mono: true },
  { key: 'status', label: 'Status', value: 'Succeeded', dot: 'ok' as const },
  { key: 'arrives', label: 'Arrives', value: 'In 5–10 business days' },
  { key: 'balance', label: 'Balance', value: '−$240.00' },
];

const refundRequest = { title: 'POST /v1/refunds', code: JSON.stringify({ charge: 'ch_3QH7Lw2eZvKYlo2C1r8Kd', amount: 24000, reason: 'duplicate', metadata: { ticket: '4821' } }, null, 2) };

const refundResponse = { title: '200 OK · 0.9s · 412 B', code: JSON.stringify({ id: 're_3QH7Mx2eZvKYlo2C02Lm', object: 'refund', amount: 24000, currency: 'usd', status: 'succeeded', charge: 'ch_3QH7Lw2eZvKYlo2C1r8Kd' }, null, 2) };

const try429 = { key: 't1', code: 429, codeLabel: 'Too many requests', time: '0.3s' };

/** The tool call card at each step of the refund (story content only). */
function toolCallsAt(phase: ToolCallsPhase) {
  const read = { key: 'read', app: 'zendesk' as const, appName: 'Zendesk', method: 'tickets.show', title: 'Read ticket', receipt: '#4821', receiptTone: 'code' as const, status: 'done' as const, time: '0.4s',
    sent: [{ key: 'ticket', label: 'Ticket', value: '#4821', mono: true }],
    got: [{ key: 'from', label: 'From', value: 'Cara Brook', persona: 'caraBrook' as const }, { key: 'subject', label: 'Subject', value: 'Charged twice for May' }, { key: 'status', label: 'Status', value: 'Open', dot: 'open' as const }] };
  const find = { key: 'find', app: 'stripe' as const, appName: 'Stripe', method: 'charges.list', title: 'Found 2 charges', receipt: '$240.00 × 2', status: 'done' as const, time: '0.6s',
    sent: [{ key: 'customer', label: 'Customer', value: 'cus_Q8fT…a2Lx', mono: true }, { key: 'created', label: 'Created', value: 'May 1 – 31' }],
    got: [{ key: 'charges', label: 'Charges', value: '2 · $240.00 each' }, { key: 'dates', label: 'Dates', value: 'May 3 · 9:12 and 9:13' }] };
  const refund = { key: 'refund', app: 'stripe' as const, appName: 'Stripe', method: 'refunds.create', title: 'Refund a payment', asksFirst: true, sent: refundSent, request: refundRequest, response: refundResponse, href: '#stripe' };
  const reply = { key: 'reply', app: 'zendesk' as const, appName: 'Zendesk', method: 'tickets.update', title: 'Reply to Cara',
    sent: [{ key: 'ticket', label: 'Ticket', value: '#4821', mono: true }, { key: 'reply', label: 'Reply', value: 'Hi Cara, I refunded the duplicate May charge…' }],
    got: [{ key: 'status', label: 'Status', value: 'Pending', dot: 'wait' as const }, { key: 'updated', label: 'Updated', value: 'Just now' }] };
  const replied = { ...reply, title: 'Replied on #4821', receipt: 'Public reply', status: 'done' as const, time: '0.5s' };
  const refunded = { ...refund, title: 'Refunded $240.00', receipt: 're_3QH7…2Lm', receiptTone: 'code' as const, status: 'done' as const, time: '1.6s', timeNote: '2 tries', got: refundGot, gotFrom: 'Try 2',
    tries: [try429, { key: 'w1', kind: 'wait' as const, seconds: 2 }, { key: 't2', code: 200, codeLabel: 'OK', time: '0.9s' }] };
  const base = { ask: { text: 'Cara Brook was charged twice for May. Refund the duplicate and let her know.', name: 'Noah Reed', persona: 'noahReed' as const }, summary: '4 tools · 2.9s' };
  switch (phase) {
    case 'fill':
      return { ...base, status: 'working' as const, phase: 'Preparing the refund', seconds: 3, calls: [read, find, { ...refund, status: 'running' as const, progress: 0.24, sentCount: 3 }, reply] };
    case 'ask':
      return { ...base, status: 'waiting' as const, phase: 'Needs your OK to refund', calls: [read, find, { ...refund, status: 'waiting' as const, approval: { text: 'Refund $240.00 to Cara Brook on the card ending 4242. Stripe can’t take a refund back.', allowLabel: 'Refund $240.00' } }, reply] };
    case 'call':
      return { ...base, status: 'working' as const, phase: 'Calling Stripe', seconds: 6, calls: [read, find, { ...refund, status: 'running' as const, progress: 0.62, time: '0.2s', tries: [] }, reply] };
    case 'retry':
      return { ...base, status: 'working' as const, phase: 'Stripe is busy, trying again', seconds: 7, calls: [read, find, { ...refund, status: 'running' as const, progress: 0.7, time: '0.9s', tries: [try429, { key: 'w1', kind: 'wait' as const, status: 'running' as const, seconds: 2, remaining: 1 }],
        error: { code: 429, label: 'Too many requests', name: 'rate_limit', message: 'Too many requests hit the API too quickly. Retry after 2 seconds.' } }, reply] };
    case 'done':
      return { ...base, status: 'working' as const, phase: 'Refunded, replying to Cara next', seconds: 9, openCall: 'refund', calls: [read, find, refunded, { ...reply, status: 'running' as const, progress: 0.4 }] };
    case 'answer':
      return { ...base, status: 'done' as const, answer: toolAnswer, calls: [read, find, refunded, replied] };
    case 'json':
      return { ...base, status: 'done' as const, answer: toolAnswer, defaultOpenCall: 'refund', calls: [read, find, { ...refunded, defaultView: 'json' as const }, replied] };
    case 'failed':
      return { ...base, status: 'failed' as const, phase: 'Stopped at the refund', calls: [read, find, { ...refund, status: 'failed' as const, timeNote: '3 tries', gotFrom: 'Try 3',
        tries: [try429, { key: 'w1', kind: 'wait' as const, seconds: 2 }, { key: 't2', code: 503, codeLabel: 'Unavailable', time: '4.0s' }, { key: 'w2', kind: 'wait' as const, seconds: 4 }, { key: 't3', code: 503, codeLabel: 'Unavailable', time: '4.0s' }],
        error: { code: 503, label: 'Unavailable', name: 'api_unavailable', message: 'Stripe could not be reached. No refund was created.' },
        failure: { text: 'No refund was made. Stripe didn’t answer after 3 tries over 14 seconds. Cara’s ticket is unchanged.', skipLabel: 'Skip and tell Cara' } }, reply] };
  }
}

// Steps that move on by themselves, and after how long.
const NEXT: Partial<Record<ToolCallsPhase, [ToolCallsPhase, number]>> = { fill: ['ask', 2400], call: ['retry', 1800], retry: ['done', 2200], done: ['answer', 2200] };

const phase = ref<ToolCallsPhase>('fill');
const run = computed(() => toolCallsAt(phase.value));

watch(
  phase,
  (p, _, onCleanup) => {
    const to = NEXT[p];
    if (!to) return;
    const id = setTimeout(() => (phase.value = to[0]), to[1]);
    onCleanup(() => clearTimeout(id));
  },
  { immediate: true },
);
</script>

<template>
  <div class="frame">
    <AiToolCalls :key="phase"
      v-bind="run"
      @allow="phase = 'call'"
      @decline="phase = 'failed'"
      @retry="phase = 'call'"
      @skip="phase = 'answer'"
    />
  </div>
</template>

<style scoped>
.frame { width: 100%; }
</style>
