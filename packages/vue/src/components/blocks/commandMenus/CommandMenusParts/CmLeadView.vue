<script setup lang="ts">
import { computed, inject } from 'vue';
import { CM_APPS, type CmLead, type CmTone } from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/commandMenus/CommandMenus/CommandMenus.module.css';
import Avatar from '../../../Avatar/Avatar.vue';
import FileTypeIcon from '../../../FileTypeIcon/FileTypeIcon.vue';
import IconTile, { type IconTileIntent } from '../../../IconTile/IconTile.vue';
import CmGl from './CmGl.vue';
import { CM_FACES_KEY, cmFace } from './faces';

/** What a row leads with, at `px`: an app tile, a face, a file icon or a flat icon square (32). */
const props = withDefaults(
  defineProps<{
    lead: CmLead;
    px?: 16 | 20 | 28 | 32 | 40 | 48 | 64;
    /** A class for the flat square (it alone takes one). */
    className?: string;
  }>(),
  { px: 32, className: undefined },
);
const faces = inject(CM_FACES_KEY, {});

/** A flat square's tone as an IconTile intent. */
const TONE: Record<CmTone, IconTileIntent> = {
  ink: 'black',
  blue: 'brand',
  green: 'green',
  orange: 'orange',
  quiet: 'neutral',
};

const app = computed(() => (props.lead.tile ? CM_APPS[props.lead.tile] : undefined));
const appStyle = computed(() => {
  const a = app.value;
  if (!a) return undefined;
  return {
    ...(a.from ? { '--icon-tile-app-bg': `linear-gradient(160deg, ${a.from}, ${a.to} 70%)` } : null),
    ...(a.fg ? { '--icon-tile-app-fg': a.fg } : null),
  };
});
const tileSize = computed(() => (props.px === 64 ? 48 : props.px));
/* no 16px face: faces never lead a 16px chip */
const faceSize = computed(() => (props.px === 16 ? 20 : props.px));
const face = computed(() => (props.lead.face ? cmFace(props.lead.face, faces[props.lead.face]) : undefined));
const presence = computed(() => (props.lead.pres ? (props.lead.pres === 'away' ? 'away' : 'online') : undefined));
</script>

<template>
  <IconTile
    v-if="app"
    appearance="app"
    :intent="app.white ? 'light' : 'gray'"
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
    appearance="flat"
    :intent="TONE[lead.tone ?? 'ink']"
    :size="32"
    :icon-size="16"
    :class="className"
  >
    <CmGl :name="lead.sq" :class-name="styles.ic" />
  </IconTile>
</template>
