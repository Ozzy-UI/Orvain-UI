<script setup lang="ts">
import { computed, nextTick, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { STATUS_APP, type StatusModalLook } from '@orvain/utils';
import { iconComponent, iconDelete, iconUndo } from '@orvain/icons';
import IconBase from '../../../Icon/IconBase.vue';
import SpinnerInline from '../../../Spinner/SpinnerInline.vue';
import { FlatButton } from '../../../FlatButton';
import { Link } from '../../../Link';
import Avatar from '../../../Avatar/Avatar.vue';
import Breadcrumbs from '../../../Breadcrumbs/Breadcrumbs.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import ListRow from '../../../ListRow/ListRow.vue';
import Text from '../../../Text/Text.vue';
import ToastChip from '../Toast/ToastChip.vue';
import StatusDialog from './StatusDialog.vue';
import StatusSwitch from './StatusSwitch.vue';
import { SCENE_ICON } from './icons';
import { useStatusModal } from './useStatusModal';
import type { StatusModalBlockEmits, StatusModalBlockProps } from './types';
import styles from '@orvain/styles/components/blocks/overlay/StatusModalBlock/StatusModalBlock.module.css';
import Stack from '../../../Stack/Stack.vue';

/**
 * One notice: the page with its button, the dialog it opens, the toast that answers.
 * Internal to the status modal blocks (each is this view with a look).
 */
export interface StatusModalViewProps extends StatusModalBlockProps {
  look: StatusModalLook;
}

const props = withDefaults(defineProps<StatusModalViewProps>(), {
  status: undefined,
  defaultStatus: undefined,
  showStatusSwitch: undefined,
  content: undefined,
  noticeId: undefined,
});
const emit = defineEmits<StatusModalBlockEmits>();

const toastEl = ref<HTMLElement | null>(null);
const trigger = ref<{ $el: HTMLElement } | null>(null);
const { ctrl, state, translate: t, demo } = useStatusModal(
  props.look,
  props,
  {
    statusChange: (s) => {
      emit('update:status', s);
      emit('statusChange', s);
    },
    confirm: (s) => emit('confirm', s),
    cancel: (s) => emit('cancel', s),
    undo: (s) => emit('undo', s),
  },
  toastEl,
);

const scene = computed(() => demo.value.scene);
const showSwitch = computed(() => props.showStatusSwitch ?? props.look !== 'refined');
const dialogUp = computed(() => ['open', 'confirming', 'leaving'].includes(state.value.phase));
const preparing = computed(() => state.value.phase === 'preparing');
const strike = computed(() => state.value.status === 'warning' && state.value.deleted);
const muted = computed(() => state.value.muted[state.value.status] && !strike.value);
const trigLabel = computed(() => (strike.value ? t('data.statusModal.undo') : scene.value.trigger));
const trigIcon = computed(() => (strike.value ? iconUndo : scene.value.triggerIcon === 'delete' ? iconDelete : null));
const meta = computed(() =>
  strike.value
    ? t('data.statusModal.deletedJustNow')
    : state.value.status === 'success' && state.value.published
      ? `${t('data.statusModal.publishedJustNow')} · ${scene.value.meta}`
      : scene.value.meta,
);
const trigSoft = computed(() => strike.value || scene.value.triggerLook === 'secondary');

// Focus goes back to the page's button after the notice, the toast's Undo and "Turn on".
watch(
  () => state.value.returnFocus,
  async () => {
    await nextTick();
    trigger.value?.$el?.focus({ preventScroll: true });
  },
);
</script>

<template>
  <div :class="styles.root" :data-status="state.status">
    <div v-if="showSwitch" :class="styles.bar" :inert="dialogUp || preparing ? true : undefined">
      <StatusSwitch :status="state.status" :t="t" @pick="ctrl.setStatus($event)" />
      <Text :size="12" weight="medium" tone="muted" :class="styles.hint">{{ t('data.statusModal.hint') }}</Text>
    </div>
    <div :class="styles.screen">
      <div :class="styles.page" role="group" :aria-label="t('data.statusModal.page')" :inert="dialogUp ? true : undefined">
        <div :class="styles.appbar">
          <IconTile :icon="iconComponent" appearance="soft" intent="neutral" :size="24" shape="rounded" />
          <Breadcrumbs :class="styles.crumbs" :items="[{ label: STATUS_APP.workspace }, { label: scene.crumb }]" />
          <Avatar :class="styles.avatar" variant="text" :size="28" :name="STATUS_APP.person" :initials="STATUS_APP.initials" />
        </div>
        <div :class="styles.body">
          <div :key="state.status" :class="styles.sc">
            <div :class="styles.scTop">
              <div :class="styles.scId">
                <IconTile :icon="SCENE_ICON[scene.icon]" appearance="soft" intent="neutral" :size="40" shape="rounded" />
                <Stack :gap="2">
                  <Text as="b" :size="14" weight="semiBold" :leading="1.4" :class="styles.scTitle"><s v-if="strike">{{ scene.title }}</s><template v-else>{{ scene.title }}</template></Text>
                  <Text :size="12" weight="medium" tone="muted" numeric :class="styles.scMeta">{{ meta }}</Text>
                </Stack>
              </div>
              <div :class="styles.trigWrap">
                <FlatButton
                  ref="trigger"
                  :variant="trigSoft ? 'secondary' : 'primary'"
                  intent="neutral"
                  size="sm"
                  pill
                  :left-icon="false"
                  :right-icon="false"
                  :class="clsx(styles.btn, preparing && styles.isBusy)"
                  :aria-haspopup="strike || muted ? undefined : 'dialog'"
                  :aria-disabled="preparing ? true : undefined"
                  :aria-busy="preparing ? true : undefined"
                  @click="ctrl.press()"
                >
                  <template v-if="trigIcon" #swapLeftIcon><IconBase :icon="trigIcon" :size="16" /></template>
                  <span :class="styles.lbl">
                    <span :class="styles.idle">{{ trigLabel }}</span>
                    <span :class="styles.busy"><SpinnerInline type="ring" :size="14" aria-hidden="true" />{{ scene.pre ?? '' }}</span>
                  </span>
                </FlatButton>
                <span v-if="muted" :class="styles.mutedNote">
                  {{ t('data.statusModal.askingOff') }} ·
                  <Link variant="standalone" tone="muted" underline="always" leading-icon="none" trailing-icon="none" :class="styles.linkbtn" @click="ctrl.unmute()">{{ t('data.statusModal.turnOn') }}</Link>
                </span>
              </div>
            </div>
            <div>
              <Text :size="12" tone="muted" :leading="1.3" :class="styles.eyebrow">{{ scene.eyebrow }}</Text>
              <div :class="styles.rows">
                <ListRow v-for="r in scene.rows" :key="r.name" as="div" flush size="sm" :class="styles.row" :title="r.name" :meta="r.meta">
                  <template v-if="r.lead === 'initials'" #leading><Avatar variant="text" :size="24" :name="r.name" :initials="r.mark ?? ''" aria-hidden="true" /></template>
                </ListRow>
              </div>
            </div>
          </div>
        </div>
      </div>
      <StatusDialog
        v-if="dialogUp"
        :look="look"
        :status="state.status"
        :demo="demo"
        :state="state"
        :ctrl="ctrl"
        :t="t"
        :trigger="trigger?.$el ?? null"
        :toast-host="toastEl"
      />
      <div ref="toastEl" :class="styles.toastHost" role="status" aria-live="polite" :aria-label="t('data.statusModal.notifications')">
        <ToastChip
          v-if="state.toast"
          :key="state.toast.id"
          data-toast=""
          role="presentation"
          :class="clsx(styles.toast, state.toast.mode === 'measure' && styles.toastMeasure, state.toast.mode === 'still' && styles.toastStill)"
          :status="state.toast.tone === 'neutral' ? 'info' : 'success'"
          :title="state.toast.text"
          :action="state.toast.undo ? { label: t('data.statusModal.undo'), icon: iconUndo, onClick: () => ctrl.undo() } : undefined"
        />
      </div>
    </div>
  </div>
</template>
