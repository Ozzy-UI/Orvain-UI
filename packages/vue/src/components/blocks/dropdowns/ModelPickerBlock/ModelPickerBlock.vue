<script lang="ts">
import ModelTile from '../../../ModelTile/ModelTile.vue';
import { dropdownDemo } from '@orvain/utils';

const DEMO = dropdownDemo(false).models;
</script>

<script setup lang="ts">
import Checkbox from '../../../Checkbox/Checkbox.vue';
import { computed, ref, useId, watch } from 'vue';
import {
  enDataDropdownBlocks,
  formatCredits,
  ModelPickerController,
  modelNames,
  type DDModel,
} from '@orvain/utils';
import RollText from '../../../RollText/RollText.vue';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { LiveRegion } from '../../../LiveRegion';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import FieldTrigger from '../../../FieldTrigger/FieldTrigger.vue';
import { useMessages } from '../../../../internal/useMessages';
import {
  DotTag,
  Gl,
  GlideHost,
  ModelMarks,
  Panel,
  useDemoOpen,
  useDismiss,
  useNarrow,
  usePresence,
  useStore,
  useTick,
} from '../DropdownParts';

export interface ModelPickerBlockProps {
  /** The models; the default is Auto, GPT, Opus and Gemini. */
  models?: DDModel[];
  /** The panel's title. */
  title?: string;
  /** The line under the title. */
  subtitle?: string;
  /** The keys that are on to start with. Default Auto. */
  defaultSelected?: string[];
  /** Credits are shown times this unit. Default 1. */
  creditUnit?: number;
  /** Starts with the panel open. Default `true`; a block narrower than 560px starts closed. */
  defaultOpen?: boolean;
}

/**
 * Model picker (refined): a chip with the marks of what is on opens a sheet that
 * says what it does. Auto is the other choice, not one of the ticks: ticking a
 * model clears Auto, and clearing the last model falls back to Auto. The footer
 * shows what a message costs, rolling as you tick, and an ink Done. A multi-select
 * listbox (WAI-ARIA APG): arrows, Home, End, Space toggles, letters jump, Escape
 * closes to the chip. In a block narrower than 560px the panel is a bottom sheet.
 */
const props = withDefaults(defineProps<ModelPickerBlockProps>(), {
  models: () => DEMO.models,
  title: undefined,
  subtitle: undefined,
  defaultSelected: undefined,
  creditUnit: 1,
  defaultOpen: true,
});
const emit = defineEmits<{ selectedChange: [keys: string[]] }>();

const t = useMessages(enDataDropdownBlocks);
const id = useId();
const rootEl = ref<HTMLElement | null>(null);
const anchorEl = ref<HTMLElement | null>(null);
const chipEl = ref<{ $el: HTMLElement } | null>(null);
const names = (ms: readonly DDModel[]) =>
  modelNames(ms, t('data.dropdownBlocks.models'), t('data.dropdownBlocks.and'));
const ctrl = new ModelPickerController(
  {
    models: () => props.models,
    on: (n, ns) => t('data.dropdownBlocks.modelOn', { name: n, names: ns }),
    off: (n, ns) => t('data.dropdownBlocks.modelOff', { name: n, names: ns }),
    names: (ms) => names(ms),
  },
  { sel: props.defaultSelected ?? ['auto'], open: props.defaultOpen },
);
const s = useStore(ctrl);
const narrow = useNarrow(rootEl);
const { mounted, leaving } = usePresence(() => s.value.open);
const sel = computed(() => props.models.filter((m) => s.value.sel.includes(m.key)));
const lead = computed(() => sel.value[0] ?? props.models[0]!);
const touch = useDemoOpen(
  props.defaultOpen,
  narrow,
  () => ctrl.open(false),
  () => ctrl.close(false),
);
watch(
  () => s.value.sel,
  (k) => emit('selectedChange', k),
);
watch(
  () => s.value.restore,
  () => chipEl.value?.$el?.focus({ preventScroll: true }),
);
useTick(
  () => s.value.focusTick,
  () => mounted.value,
  () => {
    anchorEl.value
      ?.querySelectorAll<HTMLElement>('[role=option]')
      .item(s.value.active)
      ?.focus({ preventScroll: true });
  },
);
useDismiss(
  () => s.value.open,
  [anchorEl],
  () => ctrl.close(false),
);

const onlyAuto = computed(() => s.value.sel.length === 1 && s.value.sel[0] === 'auto');
const autoModel = computed(() => props.models.find((m) => m.key === 'auto'));
const tid = `${id}-t`;
const addedIndex = computed(() => (s.value.added ? s.value.sel.indexOf(s.value.added) : -1));
function onListKey(e: KeyboardEvent) {
  const r = ctrl.key(e);
  if (r !== 'none') e.preventDefault();
  if (r === 'stop') e.stopPropagation();
}
function onPanelKey(e: KeyboardEvent) {
  if (e.key === 'Escape') {
    e.preventDefault();
    ctrl.close(true);
  }
}
function chipClick(e: MouseEvent) {
  if (s.value.open) ctrl.close(false);
  else ctrl.open(e.detail === 0 || narrow.value);
}
function chipKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    ctrl.open(true);
  }
}
</script>

<template>
  <!-- eslint-disable vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/interactive-supports-focus, vuejs-accessibility/no-static-element-interactions -->
  <!-- The options are not focusable on purpose: focus stays on the combobox (aria-activedescendant, WAI-ARIA APG), which owns the keyboard; clicks are the mouse path to the same pick. -->
  <div
    ref="rootEl"
    :class="styles.root"
    :style="{ '--dd-stage': '500px' }"
    @pointerdown.capture="touch"
    @keydown.capture="touch"
  >
    <div :class="styles.mp">
      <div ref="anchorEl" :class="styles.anch">
        <FieldTrigger
          ref="chipEl"
          size="xs"
          :class="styles.chipt"
          haspopup="listbox"
          :expanded="s.open"
          :aria-label="t('data.dropdownBlocks.modelsChip', { names: names(sel) })"
          @click="chipClick"
          @keydown="chipKey"
        >
          <ModelMarks :marks="(sel.length ? sel : [lead]).map((m) => m.mark)" :added="addedIndex" />
          <span :class="styles.lbl">{{ names(sel) }}</span>
          <Gl name="chev" :class="styles.chev" />
        </FieldTrigger>
        <Panel
          v-if="mounted"
          :leaving="leaving"
          floating
          :labelled-by="tid"
          @scrim="ctrl.close(true)"
          @key-down="onPanelKey"
        >
          <div :class="styles.mhead">
            <span :class="styles.tx">
              <b :id="tid">{{ title ?? DEMO.title }}</b>
              <span>{{ subtitle ?? DEMO.subtitle }}</span>
            </span>
          </div>
          <GlideHost
            item-selector="[role=option]"
            follow
            :class="styles.lst"
            role="listbox"
            aria-multiselectable="true"
            :aria-labelledby="tid"
            @keydown="onListKey"
          >
            <div
              v-for="(m, i) in models"
              :key="m.key"
              role="option"
              :tabindex="i === s.active ? 0 : -1"
              :data-key="m.key"
              :class="styles.mrow"
              :aria-selected="s.sel.includes(m.key)"
              @focus="ctrl.hover(i)"
              @click="
                ctrl.focusOption(i);
                ctrl.toggle(m.key);
              "
            >
              <ModelTile :model="m.mark" :class="styles.mt" />
              <span :class="styles.tx">
                <b
                  >{{ m.name }}<DotTag v-if="m.tag" :tint="m.tag[1]">{{ m.tag[0] }}</DotTag></b
                >
                <span :class="styles.m">{{ m.description }}</span>
              </span>
              <Checkbox decorative :size="18" brand :checked="s.sel.includes(m.key)" :class="styles.cbx" />
            </div>
          </GlideHost>
          <div :class="styles.mfoot">
            <span :class="styles.cost" aria-live="polite">
              <template v-if="onlyAuto">
                {{ autoModel?.name ?? t('data.dropdownBlocks.autoLabel') }} ·
                <b :class="styles.tn">{{
                  formatCredits(autoModel ?? { credits: [1, 4] }, creditUnit)
                }}</b>
                {{ t('data.dropdownBlocks.creditsAMessage') }}
              </template>
              <template v-else>
                <b :class="styles.tn">{{ s.sel.length }}</b>
                {{
                  s.sel.length === 1
                    ? t('data.dropdownBlocks.reply')
                    : t('data.dropdownBlocks.repliesSideBySide')
                }}
                ·
                <b
                  ><RollText look="chars" :value="formatCredits({ credits: s.cost }, creditUnit)" :class="styles.rollText"
                /></b>
                {{ t('data.dropdownBlocks.creditsAMessage') }}
              </template>
            </span>
            <FlatButton
              variant="primary"
              intent="neutral"
              size="xs"
              pill
              :left-icon="false"
              :right-icon="false"
              @click="ctrl.close(true)"
            >
              {{ t('data.dropdownBlocks.done') }}
            </FlatButton>
          </div>
        </Panel>
      </div>
    </div>
    <LiveRegion :key="s.announceN" role="status" :message="s.announce" />
  </div>
</template>
