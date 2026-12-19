<script setup lang="ts">
import { ref } from 'vue';
import { iconArrowUpRight, iconCheck, iconDownload, iconMessage, iconSend } from '@orvain/icons';
import { enDataNotifications, type NfItem, type NotificationsStore } from '@orvain/utils';
import ChatMessage from '../../../ChatMessage/ChatMessage.vue';
import Input from '../../../Input/Input.vue';
import Text from '../../../Text/Text.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import { useMessages } from '../../../../internal/useMessages';
import FeedFace from '../../activityFeed/FeedParts/FeedFace.vue';
import ListCardRows from '../../activityFeed/FeedParts/ListCardRows.vue';
import ListTip from '../../lists/ListParts/ListTip.vue';
import { RollText } from '../../../RollText';
import { listRollClass } from '../../lists/ListParts/rollClass';
import NfEmoji from './NfEmoji.vue';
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
  <ListCardRows v-if="props.item.kind === 'rx'" :class="styles.panelCard" :label="t('data.notifications.whoReacted')" :rows="(props.item.reactors ?? []).map(([f, e]) => ({ key: `${f}${e}` }))">
    <template v-for="[f, e] in props.item.reactors ?? []" :key="`${f}${e}`" #[`lead-${f}${e}`]><FeedFace :src="f" :size="24" /></template>
    <template v-for="[f, e, name] in props.item.reactors ?? []" :key="`${f}${e}`" #[`row-${f}${e}`]><Text as="b" weight="semiBold" tone="primary">{{ name }}</Text></template>
    <template v-for="[f, e] in props.item.reactors ?? []" :key="`${f}${e}`" #[`end-${f}${e}`]><VisuallyHidden>{{ rx(e) }}</VisuallyHidden><NfEmoji :id="e" :size="18" /></template>
  </ListCardRows>
  <template v-else-if="props.item.kind === 'men' && props.item.full">
    <ChatMessage size="sm" surface="light"><Text as="div" :size="12" weight="regular" leading="snug" tone="mutedOnFill">{{ props.item.where }}</Text>{{ props.item.full }}</ChatMessage>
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
    <ListCardRows :class="styles.panelCard" :rows="[{ key: 'who' }, { key: 'a', text: props.item.profile?.[0] }, { key: 'b', text: props.item.profile?.[1] }]">
      <template #row-who><Text as="b" weight="semiBold" tone="primary">{{ props.item.who }}</Text></template>
    </ListCardRows>
    <div :class="[styles.ctl, styles.ctlFlat]">
      <NfFollow :store="props.store" :item="props.item" />
      <FlatButton variant="white" size="xs" pill :right-icon="false" data-act="msg" :tabindex="-1" @click="props.store.opening(props.item.id, first())"><template #swapLeftIcon><IconBase :icon="iconMessage" :size="14" /></template>{{ t('data.notifications.message') }}</FlatButton>
    </div>
  </template>
  <template v-else-if="props.item.kind === 'dig'">
    <ListCardRows :class="styles.panelCard" :rows="(props.item.stats ?? []).map((_, i) => ({ key: String(i), text: t(i === 0 ? 'data.notifications.statComments' : i === 1 ? 'data.notifications.statFiles' : 'data.notifications.statMentions') }))">
      <template v-for="(n, i) in props.item.stats ?? []" :key="i" #[`end-${i}`]>
        <Text as="b" :size="14" weight="semiBold" tone="primary" numeric><RollText look="digits" :class="listRollClass" :value="String(props.open ? n : 0)" /></Text>
      </template>
    </ListCardRows>
    <div :class="[styles.ctl, styles.ctlFlat]">
      <FlatButton variant="primary" intent="neutral" size="xs" pill :right-icon="false" data-act="digest" :tabindex="-1" @click="props.store.opening(props.item.id, props.item.who)"><template #swapLeftIcon><IconBase :icon="iconArrowUpRight" :size="14" /></template>{{ t('data.notifications.openDigest') }}</FlatButton>
    </div>
  </template>
  <div v-else-if="props.item.kind === 'file' && props.item.file" :class="[styles.ctl, styles.ctlFlat]">
    <FlatButton variant="primary" intent="neutral" size="xs" pill :right-icon="false" data-act="openf" :tabindex="-1" @click="props.store.opening(props.item.id, props.item.file!.name)"><template #swapLeftIcon><IconBase :icon="iconArrowUpRight" :size="14" /></template>{{ t('data.notifications.openInFigma') }}</FlatButton>
    <FlatButton variant="white" size="xs" pill :left-icon="false" :right-icon="false" data-act="save" :tabindex="-1" @click="saved = true">
      <span :key="String(saved)" :class="styles.sw"><IconBase :icon="saved ? iconCheck : iconDownload" :size="14" :stroke-width="saved ? 2 : 1.6" />{{ saved ? t('data.notifications.saved') : t('data.notifications.save') }}</span>
    </FlatButton>
  </div>
</template>
