<script setup lang="ts">
import { ref } from 'vue';
import { iconArrowUpRight, iconCheck, iconDownload, iconMessage, iconSend } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import Input from '../../../Input/Input.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import ListTip from '../../lists/ListParts/ListTip.vue';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import NfEmoji from './NfEmoji.vue';
import NfFace from './NfFace.vue';
import NfFollow from './NfFollow.vue';
import { nfReactionLabel } from './nfBits';
import styles from '@orvain/styles/components/blocks/notifications/NotificationParts/NotificationParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

/** What a row opens into (open in place): the reactors, the whole message with quick reactions and a one-line reply, a small profile, three figures, or the file's buttons. Internal to the notifications blocks. */
const props = defineProps<{ open: boolean; store: NotificationsStore; item: NfItem }>();
const t = useMessages(enDataNotifications);
const draft = ref('');
const saved = ref(false);
const qrx = ref<Record<string, boolean>>({});
const first = () => props.item.who.split(' ')[0] ?? props.item.who;
const send = () => {
  if (!draft.value.trim()) return;
  props.store.reply(props.item.id, draft.value);
  draft.value = '';
};
const rx = (e: string) => t(`data.notifications.${nfReactionLabel(e)}`);
</script>

<template>
  <div v-if="props.item.kind === 'rx'" :class="styles.whoL" role="list" :aria-label="t('data.notifications.whoReacted')">
    <div v-for="[f, e, name] in props.item.reactors ?? []" :key="`${f}${e}`" :class="styles.wr" role="listitem">
      <NfFace :src="f" size="sm" /><b>{{ name }}</b><VisuallyHidden>{{ rx(e) }}</VisuallyHidden><NfEmoji :id="e" :size="18" />
    </div>
  </div>
  <template v-else-if="props.item.kind === 'men' && props.item.full">
    <div :class="styles.bubx"><span :class="styles.ctx">{{ props.item.where }}</span>{{ props.item.full }}</div>
    <div :class="styles.qrx" role="group" :aria-label="t('data.notifications.quickReactions')">
      <ListTip v-for="e in ['heart', 'grin', 'smile']" :key="e" :label="rx(e)">
        <IconButton :size="32" shape="round" look="secondary" :class="styles.pb" data-act="qrx" :tabindex="-1" :aria-pressed="!!qrx[e]" :aria-label="t('data.notifications.reactWith', { name: rx(e).toLowerCase() })" @click="qrx = { ...qrx, [e]: !qrx[e] }">
          <NfEmoji :id="e" :size="18" />
        </IconButton>
      </ListTip>
    </div>
    <Input
      v-model="draft"
      :size="40"
      pill
      :class="styles.rfld"
      data-act="rin"
      :tabindex="-1"
      autocomplete="off"
      :aria-label="t('data.notifications.replyLabel', { name: props.item.who })"
      :placeholder="t('data.notifications.replyTo', { name: first() })"
      @keydown="(e: KeyboardEvent) => { if (e.key === 'Enter' && (e.target as HTMLElement).tagName === 'INPUT') { e.preventDefault(); send(); } }"
    >
      <template #endAdornment>
        <ListTip :label="t('data.notifications.sendReply')" shortcut="↵">
          <IconButton :size="32" shape="round" look="primary" :icon="iconSend" :class="styles.send" data-act="send" :tabindex="-1" :aria-label="t('data.notifications.sendReply')" :aria-disabled="!draft.trim()" @click="send" />
        </ListTip>
      </template>
    </Input>
  </template>
  <template v-else-if="props.item.kind === 'fol'">
    <div :class="styles.prof"><b>{{ props.item.who }}</b><span>{{ props.item.profile?.[0] }}</span><span>{{ props.item.profile?.[1] }}</span></div>
    <div :class="styles.ctl" style="margin-top: 0">
      <NfFollow :store="props.store" :item="props.item" />
      <FlatButton variant="white" size="xs" pill :right-icon="false" data-act="msg" :tabindex="-1" @click="props.store.opening(props.item.id, first())"><template #swapLeftIcon><IconBase :icon="iconMessage" :size="14" /></template>{{ t('data.notifications.message') }}</FlatButton>
    </div>
  </template>
  <template v-else-if="props.item.kind === 'dig'">
    <div :class="styles.stats">
      <div v-for="(n, i) in props.item.stats ?? []" :key="i">
        <b><RollText look="digits" :class="listRollClass" :value="String(props.open ? n : 0)" /></b>
        <span>{{ t(i === 0 ? 'data.notifications.statComments' : i === 1 ? 'data.notifications.statFiles' : 'data.notifications.statMentions') }}</span>
      </div>
    </div>
    <div :class="styles.ctl" style="margin-top: 0">
      <FlatButton variant="primary" intent="neutral" size="xs" pill :right-icon="false" data-act="digest" :tabindex="-1" @click="props.store.opening(props.item.id, props.item.who)"><template #swapLeftIcon><IconBase :icon="iconArrowUpRight" :size="14" /></template>{{ t('data.notifications.openDigest') }}</FlatButton>
    </div>
  </template>
  <div v-else-if="props.item.kind === 'file' && props.item.file" :class="styles.ctl" style="margin-top: 0">
    <FlatButton variant="primary" intent="neutral" size="xs" pill :right-icon="false" data-act="openf" :tabindex="-1" @click="props.store.opening(props.item.id, props.item.file!.name)"><template #swapLeftIcon><IconBase :icon="iconArrowUpRight" :size="14" /></template>{{ t('data.notifications.openInFigma') }}</FlatButton>
    <FlatButton variant="white" size="xs" pill :left-icon="false" :right-icon="false" data-act="save" :tabindex="-1" @click="saved = true">
      <span :key="String(saved)" :class="styles.sw"><IconBase :icon="saved ? iconCheck : iconDownload" :size="14" :stroke-width="saved ? 2 : 1.6" />{{ saved ? t('data.notifications.saved') : t('data.notifications.save') }}</span>
    </FlatButton>
  </div>
</template>
