<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import { clsx } from 'clsx';
import { AUTH_COUNTRIES, authDial } from '@orvain/utils';
import IconBase from '../../../Icon/IconBase.vue';
import { iconCheck, iconSearch } from './icons';
import { styles, useT } from './shell';
import PopFrame from './PopFrame.vue';
import CountryFlag from './CountryFlag.vue';
import Input from '../../../Input/Input.vue';
import { glideTo, useDismiss, whenShown } from './popParts';
import { KbdKey } from '../../../KbdKey';
import EmptyState from '../../state/EmptyState/EmptyState.vue';

/** The country card: a search field that owns the focus (combobox), a listbox of circle flags with dial codes, APG keys, a highlight that glides. */
const props = defineProps<{ selected: string; trigger: HTMLElement | null; anchor: HTMLElement | null; listId: string }>();
const emit = defineEmits<{ pick: [code: string]; close: [refocus: boolean] }>();
const t = useT();
const frame = ref<InstanceType<typeof PopFrame> | null>(null);
const list = ref<HTMLElement | null>(null);
const qC = ref<InstanceType<typeof Input> | null>(null);
const q = computed<HTMLInputElement | null>(() => qC.value?.input ?? null);
const term = ref('');
const kb = ref(false);
const { out, close } = useDismiss(() => props.trigger, () => props.anchor, () => frame.value?.pop ?? null, (r) => emit('close', r));
const rows = computed(() => {
  const s = term.value.trim().toLowerCase();
  return AUTH_COUNTRIES.filter((c) => !s || c.name.toLowerCase().includes(s) || `${authDial(c)} ${c.dial}`.toLowerCase().includes(s));
});
const act = ref(Math.max(0, AUTH_COUNTRIES.findIndex((c) => c.code === props.selected)));
const g = ref<{ y: number; h: number; snap: boolean } | null>(null);
let first = true;
watch(term, () => {
  act.value = term.value.trim() ? 0 : Math.max(0, rows.value.findIndex((r) => r.code === props.selected));
});
watch([act, rows], async () => {
  await nextTick();
  g.value = glideTo(list, props.listId, act.value, first);
  first = false;
  const el = list.value?.querySelector<HTMLElement>(`[id="${props.listId}-${act.value}"]`);
  if (el) q.value?.setAttribute('aria-activedescendant', el.id);
  else q.value?.removeAttribute('aria-activedescendant');
});
onMounted(() => {
  requestAnimationFrame(() => q.value?.focus({ preventScroll: true }));
  nextTick(() =>
    whenShown(list, () => {
      g.value = glideTo(list, props.listId, act.value, true);
      first = false;
    }),
  );
});
const move = (i: number) => {
  kb.value = true;
  act.value = rows.value.length ? Math.max(0, Math.min(rows.value.length - 1, i)) : 0;
};
const pick = (i: number) => {
  const c = rows.value[i];
  if (!c) return;
  emit('pick', c.code);
  close(true);
};
function onKey(e: KeyboardEvent) {
  const nav: Record<string, () => void> = { ArrowDown: () => move(act.value + 1), ArrowUp: () => move(act.value - 1), PageDown: () => move(act.value + 6), PageUp: () => move(act.value - 6) };
  if (nav[e.key]) {
    e.preventDefault();
    nav[e.key]!();
  } else if (e.key === 'Enter') {
    e.preventDefault();
    pick(act.value);
  } else if (e.key === 'Escape') {
    e.preventDefault();
    e.stopPropagation();
    close(true);
  } else if (e.key === 'Tab') {
    e.preventDefault();
    close(true);
  }
}
</script>

<template>
  <PopFrame ref="frame" :trigger="props.trigger" :anchor="props.anchor" :width="320" :title="t('data.signIn.countryCode')" :out="out" @scrim-down="close(true)">
    <Input ref="qC" v-model="term" :size="40" appearance="filled" :class="styles.popQ" role="combobox" aria-expanded="true" aria-autocomplete="list" :aria-controls="props.listId" :aria-label="t('data.signIn.searchCountries')" :placeholder="t('data.signIn.searchCountries')" autocomplete="off" spellcheck="false" @keydown="onKey" @update:model-value="kb = false">
      <template #leadingIcon><IconBase :icon="iconSearch" :size="16" /></template>
    </Input>
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- the options are the listbox; the keys live on the combobox that owns the focus -->
    <div :id="props.listId" ref="list" :class="styles.scr" role="listbox" :aria-label="t('data.signIn.countryCode')" tabindex="-1" @mousedown.prevent>
      <span :class="clsx(styles.gl, g && styles.glOn, g?.snap && styles.glSnap)" :style="g ? { transform: `translateY(${g.y}px)`, height: `${g.h}px` } : undefined" aria-hidden="true" />
      <template v-if="rows.length">
        <!-- eslint-disable-next-line vuejs-accessibility/click-events-have-key-events -- keys live on the combobox that owns the focus (aria-activedescendant) -->
        <div v-for="(c, i) in rows" :id="`${props.listId}-${i}`" :key="c.code" role="option" tabindex="-1" :aria-selected="c.code === props.selected" :class="clsx(styles.opt, kb && i === act && styles.optKb)" @pointermove="i !== act || kb ? ((kb = false), (act = i)) : undefined" @click="pick(i)">
          <CountryFlag :country="c" />
          <span :class="styles.optTx"><b>{{ c.name }}</b></span>
          <span :class="styles.optEnd">{{ authDial(c) }}</span>
          <IconBase :icon="iconCheck" :size="16" :stroke-width="2.2" :class="styles.optOk" />
        </div>
      </template>
      <div v-else :class="styles.none" role="presentation">
        <EmptyState compact illustration="search-filled-floor" :title="t('data.signIn.noMatch', { term: term.trim() })" />
      </div>
    </div>
    <div :class="styles.popFt">
      <span :class="styles.k"><KbdKey quiet size="2xs" label="↑" /><KbdKey quiet size="2xs" label="↓" /> {{ t('data.signIn.hintMove') }}</span>
      <span :class="styles.k"><KbdKey quiet size="2xs" label="↵" /> {{ t('data.signIn.hintPick') }}</span>
      <span :class="styles.k"><KbdKey quiet size="2xs" label="esc" /> {{ t('data.signIn.hintClose') }}</span>
    </div>
  </PopFrame>
</template>
