<script setup lang="ts">
import { computed, getCurrentInstance, h, onBeforeUnmount, onMounted, ref, useSlots, watch } from 'vue';
import { iconCheck, iconChevronRight } from '@orvain/icons';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import Avatar from '../Avatar/Avatar.vue';
import type { PersonaId } from '../Avatar/personas';
import CodeSnippet from '../CodeSnippet/CodeSnippet.vue';
import type { CodeSnippetLine } from '../CodeSnippet/CodeSnippet.vue';
import FlatButton from '../FlatButton/FlatButton.vue';
import IconBase from '../Icon/IconBase.vue';
import styles from '@orvain/styles/components/ApprovalPanel/ApprovalPanel.module.css';
import { KbdKey } from '../KbdKey';
import Link from '../Link/Link.vue';
import SegmentedProgress from '../SegmentedProgress/SegmentedProgress.vue';
import StatusIcon from '../StatusIcon/StatusIcon.vue';
import Text from '../Text/Text.vue';

/**
 * ApprovalPanel — the moment an agent asks before it acts: what it wants to
 * do in one sentence (default slot), the exact command, then Allow ↵ and
 * Decline Esc. Listening to `allow` / `decline` shows each button. It opens
 * inside the row that asks (a StepRow in Agent monitor, a lane in Agent
 * lanes) or stands alone as an approval card.
 */
/** `signed`: signed, with their note and time. `yours`: your turn ("Your turn" at the end; the face stays fill only).
 *  `waiting`: still to sign. `cleared`: signed an earlier version, signs again. */
export type ApprovalSignerStatus = 'signed' | 'yours' | 'waiting' | 'cleared';

/** One line of the sign-off: a person who signed, or a team that still has to. */
export interface ApprovalSigner {
  key: string;
  /** "Cara Brook", or "One from Engineering" for a team still to sign. */
  name: string;
  /** After the name ("Finance"). */
  team?: string;
  /** Their note, shown in quotes; or who can sign ("You or Sam Rivera"). */
  note?: string;
  /** When they signed ("9:21 AM"). */
  at?: string;
  src?: string;
  initials?: string;
  persona?: PersonaId;
  status: ApprovalSignerStatus;
  /** A Nudge button on a waiting line. */
  nudge?: boolean;
}

/** The sign-off section: who the rule needs and who has signed. */
export interface ApprovalSignoff {
  /** How many sign-offs the rule needs (one meter segment each). */
  needed: number;
  signed: number;
  signers: ApprovalSigner[];
  /** The rule's name, as a link at the end of the head ("Billing code rule"). */
  rule?: string;
  /** A line under the head, e.g. when no one has to sign. */
  note?: string;
}

export interface ApprovalPanelProps {
  /** The exact command or call it will run, shown on a code line after a `$`. */
  command?: string;
  /** Default "Allow". */
  allowLabel?: string;
  /** Default "Decline". */
  declineLabel?: string;
  /** ↵ and Esc answer while focus is inside the element marked `data-agent-block`
   *  around the panel (or the panel itself). Default true. */
  keyboard?: boolean;
  /** `failed`: the command line turns red (the call that failed and why). Default `ask`. */
  tone?: 'ask' | 'failed';
  /** A sign-off section above the actions: a meter, the count, the rule, and
   *  one line per signer, your turn marked by "Your turn". The actions then sit at the end
   *  (Approve last) with the `actions` slot at the start. */
  signoff?: ApprovalSignoff;
}

const props = withDefaults(defineProps<ApprovalPanelProps>(), { keyboard: true, tone: 'ask' });
const emit = defineEmits<{
  allow: [];
  decline: [];
  /** A signer's Nudge. */
  nudge: [key: string];
  /** The rule link. */
  ruleClick: [];
}>();
defineSlots<{
  /** What the agent wants to do, in one sentence. Bold the parts that matter. */
  default?(): unknown;
  /** The command, in place of `command`. */
  command?(): unknown;
  /** More actions after Decline, such as a tertiary "Edit the notes first". Hidden when the block is narrow. */
  actions?(): unknown;
}>();
const slots = useSlots();
/** Two letters for a name: the first letters of its first and last word ("Cara Brook" is CB; a label of more than three words takes its first two); one word gives its first two letters. */
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  // a long label (more than three words) is not a person's name: its first two words, never a word from its tail
  const last = words.length > 3 ? words[1] : words[words.length - 1];
  const letters = words.length > 1 ? `${words[0]![0]}${last![0]}` : (words[0] ?? '').slice(0, 2);
  return letters.toUpperCase();
};
/** The command as one code row: a `$` prompt, then the command (or the `command` slot). */
const commandLines = computed<CodeSnippetLine[]>(() => [
  {
    text: props.command ?? '',
    content: () => [
      h('span', { class: styles.prompt, 'aria-hidden': 'true' }, '$'),
      ' ',
      h('span', { class: styles.cmd }, slots.command ? slots.command() : props.command),
    ],
  },
]);
const t = useMessages(enGeneralAgent);
const instance = getCurrentInstance();
const has = (name: 'onAllow' | 'onDecline' | 'onNudge') => !!instance?.vnode.props?.[name];
const root = ref<HTMLDivElement | null>(null);

function onKey(e: KeyboardEvent) {
  const el = root.value;
  if (!el || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
  const scope = el.closest('[data-agent-block]') ?? el;
  const active = document.activeElement;
  if (!active || !scope.contains(active)) return;
  if (active instanceof HTMLElement && active.matches('input, textarea, select, [contenteditable="true"]')) return;
  if (e.key === 'Enter' && has('onAllow')) {
    if (active instanceof HTMLButtonElement && !el.contains(active)) return;
    e.preventDefault();
    emit('allow');
  } else if (e.key === 'Escape' && has('onDecline')) {
    e.preventDefault();
    emit('decline');
  }
}
function bind(on: boolean) {
  if (typeof document === 'undefined') return;
  document.removeEventListener('keydown', onKey);
  if (on) document.addEventListener('keydown', onKey);
}
onMounted(() => bind(props.keyboard));
watch(() => props.keyboard, bind);
onBeforeUnmount(() => bind(false));
</script>

<template>
  <div ref="root" :class="styles.root" :data-tone="tone" :data-signoff="signoff ? '' : undefined">
    <p v-if="slots.default" :class="styles.text"><slot /></p>
    <CodeSnippet
      v-if="command != null || slots.command"
      appearance="flush"
      size="sm"
      wrap-lines
      :show-header="false"
      :show-line-numbers="false"
      :class="styles.command"
      :lines="commandLines"
    />
    <div v-if="signoff" :class="styles.signoff">
      <div :class="styles.signoffHead">
        <span :class="styles.signoffLabel">{{ t('general.agent.signoff') }}</span>
        <template v-if="signoff.needed > 0">
          <SegmentedProgress
            :class="styles.meter"
            :style="{ '--ap-needed': signoff.needed }"
            :segments="Array.from({ length: signoff.needed }, (_, i) => ({ key: String(i), status: i < signoff!.signed ? ('done' as const) : ('pending' as const) }))"
            aria-hidden="true"
          />
          <span :class="styles.count">{{ t('general.agent.signoffCount', { signed: signoff.signed, needed: signoff.needed }) }}</span>
        </template>
        <Link v-if="signoff.rule != null" variant="standalone" tone="muted" :size="12" leading-icon="none" :class="styles.rule" @click="emit('ruleClick')">
          {{ signoff.rule }}
          <template #trailingIcon><IconBase :icon="iconChevronRight" :size="12" /></template>
        </Link>
      </div>
      <p v-if="signoff.note != null" :class="styles.signoffNote">{{ signoff.note }}</p>
      <ul v-if="signoff.signers.length > 0" :class="styles.signers">
        <li v-for="x in signoff.signers" :key="x.key" :class="styles.signer" :data-status="x.status">
          <span :class="styles.signerFace">
            <Avatar :size="32" :variant="x.src || x.persona ? 'image' : 'text'" :name="x.name" alt="" :src="x.src" :persona="x.persona" :initials="x.initials ?? initialsOf(x.name)" />
            <StatusIcon v-if="x.status === 'signed'" status="done" appearance="badge" :label="t('general.agent.signedCheck')" :class="styles.signerCheck" />
          </span>
          <span :class="styles.signerText">
            <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate full-text-on-hover :class="styles.signerName">{{ x.name }}<span v-if="x.team != null" :class="styles.signerTeam">{{ x.team }}</span></Text>
            <span v-if="x.note != null" :class="styles.signerNote">{{ x.status === 'signed' ? `“${x.note}”` : x.note }}</span>
          </span>
          <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate full-text-on-hover :class="styles.signerEnd">
            <template v-if="x.status === 'yours'">{{ t('general.agent.yourTurn') }}</template>
            <template v-else-if="x.status === 'cleared'">{{ t('general.agent.signsAgain') }}</template>
            <FlatButton v-else-if="x.nudge && has('onNudge')" variant="secondary" intent="neutral" surface="raised" size="2xs" pill :left-icon="false" :right-icon="false" @click="emit('nudge', x.key)">{{ t('general.agent.nudge') }}</FlatButton>
            <template v-else>{{ x.at }}</template>
          </Text>
        </li>
      </ul>
    </div>
    <div v-if="has('onAllow') || has('onDecline') || slots.actions" :class="styles.actions">
      <FlatButton v-if="has('onAllow')" :class="styles.allow" variant="primary" intent="neutral" size="xs" pill :right-icon="false" @click="emit('allow')">
        <template #swapLeftIcon><IconBase :icon="iconCheck" :size="14" aria-hidden="true" /></template>
        <template v-if="keyboard" #trailing><KbdKey size="2xs" quiet surface="ink" label="↵" aria-hidden="true" /></template>
        {{ allowLabel ?? t('general.agent.allow') }}
      </FlatButton>
      <FlatButton v-if="has('onDecline')" variant="secondary" intent="neutral" surface="raised" size="xs" pill :left-icon="false" :right-icon="false" @click="emit('decline')">
        <template v-if="keyboard" #trailing><KbdKey size="2xs" quiet label="esc" aria-hidden="true" /></template>
        {{ declineLabel ?? t('general.agent.decline') }}
      </FlatButton>
      <span v-if="slots.actions" :class="styles.extra"><slot name="actions" /></span>
    </div>
  </div>
</template>
