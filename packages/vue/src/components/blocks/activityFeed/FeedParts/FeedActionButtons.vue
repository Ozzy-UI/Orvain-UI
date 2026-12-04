<script setup lang="ts">
import { clsx } from 'clsx';
import { iconArrowUpRight, iconCheckStraight, iconEditorLink } from '@orvain/icons';
import { enDataActivityFeed } from '@orvain/utils';
import IconButton from '../../../IconButton/IconButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import ListTip from '../../lists/ListParts/ListTip.vue';
import type { FeedEventData } from './types';
import styles from '@orvain/styles/components/blocks/activityFeed/FeedParts/FeedParts.module.css';

/** A row's quiet actions (Open in the channel, Copy link): the buttons of the tray. They are reached by the right arrow, not by Tab. */
const props = defineProps<{ event: FeedEventData; copied: boolean }>();
const emit = defineEmits<{ openChannel: [event: FeedEventData]; copy: [event: FeedEventData] }>();
const t = useMessages(enDataActivityFeed);
</script>

<template>
  <ListTip v-if="props.event.channel" :label="t('data.activityFeed.openIn', { channel: props.event.channel })">
    <IconButton :size="28" shape="round" :icon="iconArrowUpRight" data-act="" :tabindex="-1" :aria-label="t('data.activityFeed.openIn', { channel: props.event.channel })" @click.stop="emit('openChannel', props.event)" />
  </ListTip>
  <ListTip :label="t('data.activityFeed.copyLink')">
    <IconButton :size="28" shape="round" :icon="props.copied ? iconCheckStraight : iconEditorLink" :class="clsx(props.copied && styles.copyDone)" data-act="" :tabindex="-1" :aria-label="props.copied ? t('data.activityFeed.linkCopied') : t('data.activityFeed.copyLink')" @click.stop="emit('copy', props.event)" />
  </ListTip>
</template>
