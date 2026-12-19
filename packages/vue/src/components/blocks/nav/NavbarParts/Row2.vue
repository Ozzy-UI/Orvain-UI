<script setup lang="ts">
import { computed } from 'vue';
import type { NavbarPreviewKey, NavbarRow, NavbarTone } from '@orvain/utils';
import MegaMenuLink from '../../../MegaMenuLink/MegaMenuLink.vue';
import type { MegaMenuLinkTile } from '../../../MegaMenuLink/MegaMenuLink.vue';
import NewTag from './NewTag.vue';
import { NAV_ICONS } from './icons';
import { useNavbarEnv } from './context';

/** A panel row: a compact MegaMenuLink whose hover highlight is the panel's glider. */
const props = withDefaults(defineProps<{ row: NavbarRow; tabbable?: boolean }>(), { tabbable: true });
const emit = defineEmits<{ preview: [key: NavbarPreviewKey] }>();
const env = useNavbarEnv();
const pick = () => {
  if (props.row.preview) emit('preview', props.row.preview);
};

/** The tile intents of the navbar tones (IconTile `tone` fills). */
const TILE_INTENT: Record<Exclude<NavbarTone, ''>, NonNullable<MegaMenuLinkTile['intent']>> = { brand: 'brand', violet: 'purple', success: 'success', warning: 'warning' };
const tile = computed<Partial<MegaMenuLinkTile>>(() => {
  const r = props.row;
  const icon = NAV_ICONS[r.icon];
  return {
    ...(icon && { icon }),
    ...(r.tone ? { intent: TILE_INTENT[r.tone] } : { color: 'var(--orvain-color-surface-inverse)' }),
    ...(r.color && { color: r.color }),
    ...(r.dark && { ring: true }),
  };
});
</script>

<template>
  <MegaMenuLink
    size="sm"
    as="button"
    shared-highlight
    :label="row.title"
    :description="row.description || undefined"
    :tile="tile"
    data-pl
    data-gi
    :data-go="row.title"
    :tabindex="tabbable ? undefined : -1"
    @pointerover="pick"
    @focus="pick"
  >
    <template v-if="row.isNew" #titleEnd><NewTag>{{ env.t('data.navbar.new') }}</NewTag></template>
  </MegaMenuLink>
</template>
