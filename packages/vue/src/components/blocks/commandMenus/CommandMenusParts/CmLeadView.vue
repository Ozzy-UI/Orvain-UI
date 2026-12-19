<script setup lang="ts">
import { computed } from 'vue';
import { CM_APPS, type CmLead, type CmTone } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import Avatar from '../../../Avatar/Avatar.vue';
import FileTypeIcon from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconTile, { type IconTileIntent } from '../../../IconTile/IconTile.vue';
import CmGl from './CmGl.vue';
import { cmFace } from './faces';

/** What a row leads with, at `px`: an app tile, a face, a file icon or an icon square (32). */
const props = withDefaults(
  defineProps<{
    lead: CmLead;
    px?: 16 | 20 | 28 | 32 | 40 | 48 | 64;
    /** A class for the square (it alone takes one). */
    className?: string;
  }>(),
  { px: 32, className: undefined },
);

/** A square's tone as an IconTile intent; `quiet` is the soft neutral plate, the rest are tone squares. */
const TONE: Record<Exclude<CmTone, 'quiet'>, IconTileIntent> = {
  ink: 'neutral',
  blue: 'brand',
  green: 'success',
  orange: 'warning',
};

const app = computed(() => (props.lead.tile ? CM_APPS[props.lead.tile] : undefined));
const appStyle = computed(() => {
  const a = app.value;
  if (!a) return undefined;
  return {
    ...(a.from ? { '--icon-tile-tone-bg': a.from } : null),
    ...(a.fg ? { '--icon-tile-tone-fg': a.fg } : null),
  };
});
const tileSize = computed(() => (props.px === 64 ? 48 : props.px));
/* no 16px face: faces never lead a 16px chip */
const faceSize = computed(() => (props.px === 16 ? 20 : props.px));
const face = computed(() => (props.lead.face ? cmFace(props.lead.face) : undefined));
const presence = computed(() => (props.lead.pres ? (props.lead.pres === 'away' ? 'away' : 'online') : undefined));
</script>

<template>
  <IconTile
    v-if="app"
    :appearance="app.white ? 'outline' : 'tone'"
    :size="tileSize"
    :class="styles.appTile"
    :style="appStyle"
  >
    <svg viewBox="0 0 24 24" aria-hidden="true"><path :d="app.path" /></svg>
  </IconTile>
  <Avatar v-else-if="face" v-bind="face" :size="faceSize" :presence="presence" />
  <span v-else-if="lead.file" :class="styles.fiw" aria-hidden="true"><FileTypeIcon :type="lead.file" :size="px" /></span>
  <IconTile
    v-else-if="lead.sq"
    :appearance="lead.tone === 'quiet' ? 'soft' : 'tone'"
    :intent="lead.tone === 'quiet' ? 'neutral' : TONE[lead.tone ?? 'ink']"
    :size="px === 28 ? 28 : 32"
    :icon-size="16"
    :class="className"
  >
    <CmGl :name="lead.sq" :class-name="styles.ic" />
  </IconTile>
</template>
