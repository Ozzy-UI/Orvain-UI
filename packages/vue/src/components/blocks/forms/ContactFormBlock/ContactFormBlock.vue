<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { enDataFormBlocks, formClock, formEmailCheck, formMaxCheck, formNextWorkday, formTextCheck, TaAttachments, type FormFieldDef } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import Avatar from '../../../Avatar/Avatar.vue';
import Badge from '../../../Badge/Badge.vue';
import Input from '../../../Input/Input.vue';
import Text from '../../../Text/Text.vue';
import taStyles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { ConfirmView, ErrorSummary, MessageField, NextRail, SendButton, useFormEngine } from '../FormParts';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface ContactFormTeamMember {
  name: string;
  /** A face for the avatar; initials draw when it is missing. */
  src?: string | undefined;
}
export interface ContactFormValues {
  first: string;
  last: string;
  email: string;
  message: string;
  files: readonly string[];
}
export interface ContactFormBlockProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  /** Who answers: three faces and a line under the panel. */
  team?: readonly ContactFormTeamMember[];
  teamLine?: string;
  replyTime?: string;
  /** The person who replies, in the "what happens next" rail. */
  replyName?: string;
  replyFrom?: string;
  sendLabel?: string;
  maxMessage?: number;
  initialValues?: Partial<Record<'first' | 'last' | 'email' | 'message', string>>;
  /** How long the demo "sends" for, in ms. */
  sendMs?: number;
}

/**
 * Contact form, refined: a quiet panel says who reads it and what happens next; the fields check at
 * the right time (after you leave one you typed in, or on Send) and a summary links to each; Send
 * works in place, then the column becomes the confirmation and the rail ticks "Received".
 */
const emit = defineEmits<{ send: [values: ContactFormValues] }>();
const props = withDefaults(defineProps<ContactFormBlockProps>(), {
  eyebrow: 'Contact',
  heading: 'Got a project in mind?',
  lede: 'Tell us what you are working on. We read every message and reply within one working day.',
  team: () => [],
  teamLine: 'Ana, Tom and Mei answer these',
  replyTime: 'Usually within 2 hours',
  replyName: 'Ana',
  replyFrom: 'hello@orvain.dev',
  maxMessage: 1000,
  sendMs: 1400,
});

const t = useMessages(enDataFormBlocks);
const labels = { first: t('data.formBlocks.firstName'), last: t('data.formBlocks.lastName'), email: t('data.formBlocks.email'), message: t('data.formBlocks.message') };
const fields: FormFieldDef[] = [
  { key: 'first', label: labels.first, check: formTextCheck(labels.first, true) },
  { key: 'last', label: labels.last, check: formTextCheck(labels.last, true) },
  { key: 'email', label: labels.email, check: (v) => formEmailCheck(v, true, labels.email) },
  { key: 'message', label: labels.message, check: formMaxCheck(props.maxMessage) },
];
const { engine, snap } = useFormEngine(fields, props.initialValues);
const attachments = new TaAttachments();
onBeforeUnmount(() => attachments.dispose());

const base = useId();
const fieldId = (k: string) => (k === 'message' ? `${base}-message-i` : `${base}-${k}`);
const root = ref<HTMLElement | null>(null);
const summaryRef = ref<InstanceType<typeof ErrorSummary> | null>(null);
const confirmRef = ref<InstanceType<typeof ConfirmView> | null>(null);
const sentAt = ref<Date | null>(null);
const live = ref('');

watch(
  () => snap.value.failedSubmits,
  async (n) => {
    if (!n) return;
    await nextTick();
    summaryRef.value?.focus();
  },
);
watch(
  () => snap.value.status,
  async (s) => {
    if (s !== 'sent') return;
    await nextTick();
    confirmRef.value?.focus();
  },
);

function jump(key: string) {
  const el = root.value?.querySelector<HTMLElement>(`[id="${fieldId(key)}"]`);
  el?.focus();
  el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}
async function submit() {
  if (snap.value.status !== 'idle') return;
  if (!engine.submit()) return;
  live.value = 'Sending your message';
  const v = engine.getSnapshot().values;
  emit('send', { first: v.first ?? '', last: v.last ?? '', email: v.email ?? '', message: v.message ?? '', files: attachments.items.map((f) => f.name) });
  await engine.send(props.sendMs);
  sentAt.value = new Date();
  live.value = 'Message sent. A copy is on its way to your inbox.';
}
function again() {
  engine.reset();
  attachments.items.forEach((f) => attachments.remove(f.id));
  sentAt.value = null;
  live.value = '';
  requestAnimationFrame(() => root.value?.querySelector<HTMLElement>(`[id="${fieldId('first')}"]`)?.focus());
}

const sent = computed(() => snap.value.status === 'sent');
const next = computed(() => formNextWorkday(sentAt.value ?? new Date()));
const steps = computed(() => [
  { title: sent.value ? 'Received' : 'We read it today', note: sent.value && sentAt.value ? `Today, ${formClock(sentAt.value)}` : 'Every message, by a person', done: sent.value },
  { title: `${props.replyName} replies within 24 hours`, note: sent.value && sentAt.value ? `By ${next.value}, ${formClock(sentAt.value)}` : `From ${props.replyFrom}`, current: sent.value },
  { title: 'A 30-minute call, if it helps', note: 'Only if you want one' },
]);
const first = computed(() => (snap.value.values.first ?? '').trim() || 'there');
const err = (k: string) => snap.value.errors[k];
const val = (k: string) => snap.value.values[k] ?? '';
const rootClass = clsx(taStyles.root, styles.root);
</script>

<template>
  <div ref="root" :class="rootClass" @focusout="(e: FocusEvent) => { const t = e.target as HTMLElement | null; const k = (['first', 'last', 'email'] as const).find((n) => t?.id === fieldId(n)); if (k) engine.blur(k); }">
    <div :class="styles.card">
      <aside :class="styles.panel" aria-labelledby="fm-contact-h">
        <Text :size="12" weight="bold" tone="mutedOnFill" :leading="14" :class="styles.overline">{{ eyebrow }}</Text>
        <h3 id="fm-contact-h">{{ heading }}</h3>
        <Text :size="14" weight="medium" tone="secondary" :leading="1.55" :class="styles.lede">{{ lede }}</Text>
        <NextRail :steps="steps" />
        <span :class="styles.grow" />
        <div v-if="team.length" :class="styles.who">
          <span :class="styles.whoFaces">
            <Avatar v-for="p in team" :key="p.name" :size="24" :variant="p.src ? 'image' : 'text'" :name="p.name" v-bind="p.src ? { src: p.src } : {}" />
          </span>
          <span :class="styles.whoText">
            <b>{{ teamLine }}</b>
            <Badge appearance="soft" size="xs" intent="success" pill :class="styles.live">{{ replyTime }}</Badge>
          </span>
        </div>
      </aside>
      <div :class="styles.col">
        <ConfirmView v-if="sent" ref="confirmRef" :title="`Message sent, ${first}`">
          A copy is on its way to <b>{{ val('email') }}</b
          >. {{ replyName }} reads it today and replies by {{ next }}.
          <template #action>
            <div>
              <SendButton type="button" secondary @click="again">{{ t('data.formBlocks.sendAnother') }}</SendButton>
            </div>
          </template>
        </ConfirmView>
        <form v-else :class="styles.form" novalidate aria-labelledby="fm-contact-h" @submit.prevent="submit">
          <ErrorSummary v-if="snap.summary" ref="summaryRef" :summary="snap.summary" :errors="snap.errors" @jump="jump" />
          <Input :id="fieldId('first')" pill :label="labels.first" :placeholder="t('data.formBlocks.firstPlaceholder')" autocomplete="given-name" :optional="false" required :class="styles.input" :model-value="val('first')" :state="err('first') ? 'error' : 'default'" :error-text="err('first')" @update:model-value="(v: string) => engine.setValue('first', v)" />
          <Input :id="fieldId('last')" pill :label="labels.last" :placeholder="t('data.formBlocks.lastPlaceholder')" autocomplete="family-name" :optional="false" required :class="styles.input" :model-value="val('last')" :state="err('last') ? 'error' : 'default'" :error-text="err('last')" @update:model-value="(v: string) => engine.setValue('last', v)" />
          <Input :id="fieldId('email')" pill :label="labels.email" type="email" :placeholder="t('data.formBlocks.emailPlaceholder')" autocomplete="email" :optional="false" required :class="styles.input" :model-value="val('email')" :state="err('email') ? 'error' : 'default'" :error-text="err('email')" @update:model-value="(v: string) => engine.setValue('email', v)" />
          <MessageField
            :id="`${base}-message`"
            :label="labels.message"
            :placeholder="t('data.formBlocks.messagePlaceholder')"
            :model-value="val('message')"
            :max="maxMessage"
            :error="err('message')"
            :attachments="attachments"
            @update:model-value="(v: string) => engine.setValue('message', v)"
            @blur="engine.blur('message')"
          />
          <SendButton :busy="snap.status === 'sending'">{{ sendLabel ?? t('data.formBlocks.sendMessage') }}</SendButton>
          <VisuallyHidden as="span" live>{{ live }}</VisuallyHidden>
        </form>
      </div>
    </div>
  </div>
</template>
