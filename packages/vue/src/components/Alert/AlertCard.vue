<script setup lang="ts">
import IconButton from '../IconButton/IconButton.vue';
import { computed, useId, useSlots } from 'vue';
import { clsx } from 'clsx';
import { enCommon } from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import SpinnerInline from '../Spinner/SpinnerInline.vue';
import Fold from '../Fold/Fold.vue';
import DisclosureRow from '../DisclosureRow/DisclosureRow.vue';
import { useMessages } from '../../internal/useMessages';
import { ALERT_CARD_GLYPHS, type AlertCardGlyphName } from './glyphs';
import styles from '@orvain/styles/components/Alert/AlertCard.module.css';
import IconTile from '../IconTile/IconTile.vue';

export type AlertCardStatus = 'success' | 'info' | 'warning' | 'error';
export type AlertActionsPlacement = 'below' | 'footer' | 'inline';
export type AlertExpandable = 'toggle' | 'header';

/** Internal: the `card` and `wash` looks of Alert. Alert maps its public props onto these. */
export interface AlertCardProps {
  look: 'card' | 'wash';
  status: AlertCardStatus;
  title?: string | undefined;
  clampBody?: boolean | undefined;
  actionsPlacement?: AlertActionsPlacement | undefined;
  busy?: boolean | undefined;
  showDismiss?: boolean | undefined;
  dismissAriaLabel?: string | undefined;
  dismissClassName?: string | undefined;
  expandable?: AlertExpandable | undefined;
  open?: boolean | undefined;
  showDetailsLabel?: string | undefined;
  hideDetailsLabel?: string | undefined;
  contentKey?: string | number | undefined;
}

const props = withDefaults(defineProps<AlertCardProps>(), {
  clampBody: false,
  actionsPlacement: 'below',
  busy: false,
  showDismiss: true,
  open: false,
});

const emit = defineEmits<{ (e: 'dismiss'): void; (e: 'toggle'): void }>();
defineSlots<{
  default?(): unknown;
  title?(): unknown;
  icon?(): unknown;
  meta?(): unknown;
  extra?(): unknown;
  actions?(): unknown;
  details?(): unknown;
  titleAddon?(): unknown;
  dismissAdornment?(): unknown;
  before?(): unknown;
  after?(): unknown;
}>();
const slots = useSlots();

const GLYPH: Record<AlertCardStatus, AlertCardGlyphName> = {
  success: 'check-circle-01',
  info: 'info-circle',
  warning: 'warning',
  error: 'warning-octagon',
};

const t = useMessages(enCommon);
const id = useId();
const rid = computed(() => `${id}-r`);
const wash = computed(() => props.look === 'wash');
const glyph = computed(() => ALERT_CARD_GLYPHS[props.busy ? 'refresh' : GLYPH[props.status]]);
const bodyClass = computed(() => clsx(styles.bd, props.clampBody && !props.open && styles.clamp));
const inline = computed(() => props.actionsPlacement === 'inline' && !props.expandable);
const rootClass = computed(() =>
  clsx(styles.root, wash.value && styles.wash, styles[`st-${props.status}`], inline.value && styles.inline, props.open && styles.open),
);
</script>

<template>
  <div :class="rootClass" :aria-labelledby="id" tabindex="-1">
    <slot name="before" />
    <template v-for="g in [contentKey]" :key="g">
      <IconTile appearance="tone" :size="32" :class="wash ? styles.sq : styles.tile">
        <slot name="icon">
          <SpinnerInline v-if="busy && wash" type="icon" :size="18" aria-hidden="true">
            <template #swapIcon><IconBase :icon="ALERT_CARD_GLYPHS.refresh" :size="18" :stroke-width="1.6" /></template>
          </SpinnerInline>
          <IconBase v-else :icon="glyph" :size="18" :stroke-width="1.6" />
        </slot>
      </IconTile>

      <!-- the whole header is the disclosure -->
      <template v-if="expandable === 'header'">
        <DisclosureRow
          :class="styles.hd"
          size="md"
          align="start"
          look="plain"
          :open="open"
          :controls="rid"
          @update:open="emit('toggle')"
        >
          <template #title>
            <span :id="id" :class="styles.ttl"><slot name="title">{{ title }}</slot> <slot name="titleAddon" /></span>
            <span v-if="slots.default" :class="bodyClass"><slot /></span>
          </template>
        </DisclosureRow>
        <IconButton v-if="showDismiss"
          unstyled
          :class="clsx(styles.x, dismissClassName)"
          type="button"
          :aria-label="dismissAriaLabel ?? t('common.dismiss')"
          data-alert-dismiss=""
          @click="emit('dismiss')"
        >
          <slot name="dismissAdornment" />
          <IconBase :icon="ALERT_CARD_GLYPHS['cancel-01']" :size="16" :stroke-width="1.6" :class="styles.gx" />
        </IconButton>
        <Fold :id="rid" :open="open" :class="styles.more" role="region" :aria-labelledby="id">
          <div :class="styles.in">
            <slot name="details" />
            <div v-if="slots.actions" :class="styles.acts"><slot name="actions" /></div>
          </div>
        </Fold>
        <slot name="extra" />
      </template>

      <template v-else>
        <div :class="styles.txt">
          <p :id="id" :class="styles.ttl"><slot name="title">{{ title }}</slot><slot name="titleAddon" /></p>
          <p v-if="slots.default" :class="bodyClass"><slot /></p>
          <slot v-if="actionsPlacement !== 'footer'" name="meta" />
          <slot name="extra" />
          <div v-if="!expandable && actionsPlacement === 'below' && slots.actions" :class="styles.acts"><slot name="actions" /></div>
          <div v-if="!expandable && actionsPlacement === 'footer' && (slots.actions || slots.meta)" :class="styles.foot">
            <div v-if="slots.actions" :class="styles.acts"><slot name="actions" /></div>
            <slot name="meta" />
          </div>
        </div>
        <template v-if="expandable === 'toggle'">
          <div>
            <IconButton unstyled
              :class="clsx(styles.x, styles.chev)"
              type="button"
              :aria-expanded="open"
              :aria-controls="rid"
              :aria-label="open ? hideDetailsLabel : showDetailsLabel"
              @click="emit('toggle')"
            >
              <IconBase :icon="ALERT_CARD_GLYPHS['arrow-down']" :size="16" :stroke-width="1.6" :class="styles.gx" />
            </IconButton>
            <IconButton v-if="showDismiss"
              unstyled
              :class="clsx(styles.x, dismissClassName)"
              type="button"
              :aria-label="dismissAriaLabel ?? t('common.dismiss')"
              data-alert-dismiss=""
              @click="emit('dismiss')"
            >
              <slot name="dismissAdornment" />
              <IconBase :icon="ALERT_CARD_GLYPHS['cancel-01']" :size="16" :stroke-width="1.6" :class="styles.gx" />
            </IconButton>
          </div>
          <Fold :id="rid" :open="open" :class="styles.more">
            <div :class="styles.in">
              <slot name="details" />
              <div v-if="slots.actions" :class="styles.acts"><slot name="actions" /></div>
            </div>
          </Fold>
        </template>
        <template v-else>
          <div v-if="actionsPlacement === 'inline' && slots.actions" :class="styles.acts"><slot name="actions" /></div>
          <IconButton v-if="showDismiss"
            unstyled
            :class="clsx(styles.x, dismissClassName)"
            type="button"
            :aria-label="dismissAriaLabel ?? t('common.dismiss')"
            data-alert-dismiss=""
            @click="emit('dismiss')"
          >
            <slot name="dismissAdornment" />
            <IconBase :icon="ALERT_CARD_GLYPHS['cancel-01']" :size="16" :stroke-width="1.6" :class="styles.gx" />
          </IconButton>
        </template>
      </template>

      <slot name="after" />
    </template>
  </div>
</template>
