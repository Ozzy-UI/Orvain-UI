<script setup lang="ts">
import { nextTick, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { sheetRows } from '@orvain/utils';
import BrandMark from './BrandMark.vue';
import GlideBox from './GlideBox.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import { iconCancel01 } from '@orvain/icons';
import PanelFooter from './PanelFooter.vue';
import Row2 from './Row2.vue';
import { useIsClient } from '../../../../internal/useIsClient';
import { useNavbarEnv } from './context';
import { useLeave } from './hooks';
import Drawer from '../../overlay/Drawer/Drawer.vue';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import Fold from '../../../Fold/Fold.vue';
import DisclosureRow from '../../../DisclosureRow/DisclosureRow.vue';
import ListRow from '../../../ListRow/ListRow.vue';
import Text from '../../../Text/Text.vue';

export type SheetEntry = { type: 'link'; label: string } | { type: 'section'; key: string; label: string; open?: boolean };

/**
 * The phone layout of a bar: a full-height floating Drawer, contained in the block
 * root, with the same rows in accordion sections, the call to action, then the footer
 * strip. A dialog: focus moves in and is kept in, Escape or the scrim closes it and
 * focus returns to the menu button.
 */
const props = defineProps<{
  open: boolean;
  entries: SheetEntry[];
  sheetId: string;
}>();
const emit = defineEmits<{
  /** Closed; `restoreFocus` is true when focus should go back to the menu button. */
  close: [restoreFocus: boolean];
  go: [label: string];
  /** Clicks inside the sheet that the block handles itself (sign in). */
  click: [e: MouseEvent];
}>();
defineSlots<{ /** The call-to-action strip above the footer. */ cta?(): unknown }>();

const focusable = (root: HTMLElement) => [...root.querySelectorAll<HTMLElement>('button, input, a[href]')].filter((b) => b.offsetParent !== null && b.tabIndex !== -1 && !b.hasAttribute('disabled'));

const env = useNavbarEnv();
const isClient = useIsClient();
const { mounted, leaving } = useLeave(() => props.open, 180);
const el = ref<HTMLElement | null>(null);
const expanded = ref<Record<string, boolean>>({});
const uid = useId();

// Each time the sheet opens, its sections start as the entries say.
watch(
  () => props.open,
  async (open) => {
    if (!open) return;
    expanded.value = Object.fromEntries(props.entries.flatMap((e) => (e.type === 'section' ? [[e.key, !!e.open]] : [])));
    await nextTick();
    requestAnimationFrame(() => el.value?.querySelector<HTMLElement>(`.${styles.secH}`)?.focus());
  },
);

const onKeydown = (e: KeyboardEvent) => {
  if (e.key === 'Escape') {
    e.preventDefault();
    emit('close', true);
  } else if (e.key === 'Tab' && el.value) {
    const f = focusable(el.value);
    const a = f[0];
    const z = f[f.length - 1];
    if (a && z && e.shiftKey && document.activeElement === a) {
      e.preventDefault();
      z.focus();
    } else if (a && z && !e.shiftKey && document.activeElement === z) {
      e.preventDefault();
      a.focus();
    }
  }
};
function onSheetDown(e: PointerEvent) {
  if (!(e.target as HTMLElement).hasAttribute('data-scrim')) return;
  e.preventDefault();
  emit('close', true);
}
const onClick = (e: MouseEvent) => {
  const target = e.target as Element;
  if (target.closest('[data-close]')) return emit('close', true);
  const go = target.closest<HTMLElement>('[data-go]');
  if (go) {
    emit('go', go.dataset.go!);
    return emit('close', true);
  }
  emit('click', e);
};
</script>

<template>
  <!-- The sheet is the real Drawer, shown inside the block root: its Scrim and the sheet fill that box. -->
  <Teleport v-if="isClient && mounted && env.root" :to="env.root">
    <Drawer
      :id="sheetId"
      contained
      side="bottom"
      appearance="floating"
      :show-close-button="false"
      :dismiss-on-backdrop="false"
      :initial-focus="`.${styles.secH}`"
      :open="!leaving"
      :aria-label="env.t('data.navbar.menu')"
      :class="styles.fsDrawer"
      @open-change="(o: boolean) => { if (!o) emit('close', true); }"
      @pointerdown="onSheetDown"
    >
      <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -->
      <div ref="el" data-nav-sheet="" :class="styles.fs" @keydown="onKeydown" @click="onClick">
        <div :class="styles.fsH">
          <BrandMark />
          <b>{{ env.content.brand.name }}</b>
          <span :class="styles.sp" />
          <IconButton :size="40" shape="round" :icon="iconCancel01" :class="clsx(styles.nbIb, styles.nf)" data-close :aria-label="env.t('data.navbar.closeMenu')" />
        </div>
        <div :class="styles.fsB">
          <template v-for="e in entries" :key="e.type === 'link' ? e.label : e.key">
            <ListRow v-if="e.type === 'link'" :class="styles.secH" :data-go="e.label">
              <template #title>
                <Text as="span" :size="16" weight="semiBold" tone="inherit">{{ e.label }}</Text>
              </template>
            </ListRow>
            <div v-else>
              <DisclosureRow size="lg" :class="styles.secH" :title="e.label" :open="!!expanded[e.key]" :controls="`${uid}-${e.key}`" @update:open="(next: boolean) => (expanded = { ...expanded, [e.key]: next })" />
              <Fold :id="`${uid}-${e.key}`" :open="!!expanded[e.key]" :class="styles.xp">
                <GlideBox :class="clsx(styles.rows, styles.hlh)">
                  <Row2 v-for="r in sheetRows(env.content, e.key)" :key="r.title" :row="r" :tabbable="!!expanded[e.key]" />
                </GlideBox>
              </Fold>
            </div>
          </template>
        </div>
        <div v-if="$slots.cta" :class="styles.fsCta"><slot name="cta" /></div>
        <PanelFooter />
      </div>
    </Drawer>
  </Teleport>
</template>
