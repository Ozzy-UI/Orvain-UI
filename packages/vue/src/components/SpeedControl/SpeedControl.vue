<script setup lang="ts">
/**
 * SpeedControl — the playback speed chip: a pill FlatButton showing "1.5×"
 * (RollText). In `cycle` mode a press steps to the next rate; in `menu` mode it
 * opens the shared white Menu of rates (the same list as every menu), placed next to the chip.
 */
import { computed, nextTick, ref, watch } from 'vue';
import { enGeneralMedia, focusMenuItem, formatMediaRate, handleMenuKeydown, MEDIA_RATES, setMenuRovingItem } from '@orvain/utils';
import FlatButton from '../FlatButton/FlatButton.vue';
import Menu from '../Menu/Menu.vue';
import DropdownMenuItem from '../DropdownMenuItem/DropdownMenuItem.vue';
import RollText from '../RollText/RollText.vue';
import { floatingClass, useFloating } from '../../internal/useFloating';
import { useControllableState } from '../../internal/useControllableState';
import { useDismiss } from '../../internal/useDismiss';
import { useMessages } from '../../internal/useMessages';
import { usePresence } from '../../internal/usePresence';
import styles from '@orvain/styles/components/SpeedControl/SpeedControl.module.css';

/** `cycle` (default): a press steps to the next rate. `menu`: a press opens the list of rates. */
export type SpeedControlMode = 'cycle' | 'menu';

/** `card` (default): a pill FlatButton on a card. `onMedia`: the glass version for a film. */
export type SpeedControlTone = 'card' | 'onMedia';

export interface SpeedControlProps {
  /** Playback rate. Default 1. */
  rate?: number;
  /** The rates it steps through or lists. Default `MEDIA_RATES`. */
  rates?: readonly number[];
  /** Default `cycle`. */
  mode?: SpeedControlMode;
  /** Default `card`. */
  tone?: SpeedControlTone;
  /** Menu mode: the menu is open (controlled, for docs); leave undefined to let the chip run it. */
  open?: boolean;
}

const props = withDefaults(defineProps<SpeedControlProps>(), { rate: 1, rates: () => MEDIA_RATES, mode: 'cycle', tone: 'card', open: undefined });
const emit = defineEmits<{
  (e: 'update:rate', rate: number): void;
  (e: 'rateChange', rate: number): void;
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean): void;
}>();

const t = useMessages(enGeneralMedia);
const [open, setOpen] = useControllableState({
  value: () => props.open,
  defaultValue: false,
  onChange: (v) => (emit('update:open', v), emit('openChange', v)),
  name: 'SpeedControl open',
});
const isOpen = computed(() => props.mode === 'menu' && open.value);
const rootRef = ref<HTMLSpanElement | null>(null);
const menuRef = ref<{ $el?: unknown } | null>(null);
const menuEl = () => (menuRef.value?.$el instanceof HTMLElement ? menuRef.value.$el : null);
const { present } = usePresence(() => isOpen.value, menuRef as never);
useFloating({
  open: () => present.value,
  anchor: () => rootRef.value,
  floating: () => menuRef.value,
  options: () => ({ offset: 8, side: 'top', align: 'end' }),
});
useDismiss({ open: isOpen, ignore: [rootRef, menuRef], onDismiss: () => setOpen(false) });

// Focus lands on the chosen rate when the menu opens.
watch(
  () => isOpen.value && present.value,
  (on) => {
    if (!on) return;
    void nextTick(() => {
      const menu = menuEl();
      if (!menu) return;
      const items = [...menu.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
      const at = items.findIndex((el) => el.getAttribute('aria-checked') === 'true');
      focusMenuItem(menu, at >= 0 ? at : 'first');
      setMenuRovingItem(menu);
    });
  },
  { flush: 'post' },
);

/** The rate after `rate` in `rates`, wrapping round; the first one bigger when `rate` is not in the list. */
function nextRate(rate: number, rates: readonly number[]): number {
  if (!rates.length) return rate;
  const at = rates.indexOf(rate);
  if (at >= 0) return rates[(at + 1) % rates.length]!;
  return rates.find((r) => r > rate) ?? rates[0]!;
}
const word = (r: number) => (r === 1 ? t('general.media.normal') : formatMediaRate(r));
const pick = (r: number) => {
  emit('update:rate', r);
  emit('rateChange', r);
};
const press = () => {
  if (props.mode === 'cycle') pick(nextRate(props.rate, props.rates));
  else setOpen(!isOpen.value);
};
const menuKey = (e: KeyboardEvent) => {
  const menu = menuEl();
  if (menu) handleMenuKeydown(e, menu);
};
</script>

<template>
  <span ref="rootRef" :class="[tone === 'onMedia' && styles.onMedia, styles.root]" :data-tone="tone">
    <FlatButton
      :variant="tone === 'onMedia' ? 'tertiary' : 'secondary'"
      size="3xs"
      pill
      :left-icon="false"
      :right-icon="false"
      :intent="tone === 'onMedia' ? 'inverseOnDark' : 'neutral'"
      :aria-label="t('general.media.speedValue', { rate: formatMediaRate(rate) })"
      :aria-haspopup="mode === 'menu' ? 'menu' : undefined"
      :aria-expanded="mode === 'menu' ? isOpen : undefined"
      @click="press"
    >
      <RollText :value="formatMediaRate(rate)" />
    </FlatButton>
    <Menu v-if="present" ref="menuRef" :aria-label="t('general.media.speed')" :class="[floatingClass, styles.menu]" @keydown="menuKey">
      <DropdownMenuItem
        v-for="r in rates"
        :key="r"
        selection="single"
        :checked="r === rate"
        :label="word(r)"
        @click="(pick(r), setOpen(false))"
      />
    </Menu>
  </span>
</template>
