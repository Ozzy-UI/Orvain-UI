<script lang="ts">
import { dropdownDemo } from '@orvain/utils';

const DEMO = dropdownDemo(false).lists;
</script>

<script setup lang="ts">
import { computed, ref, useId, watch } from 'vue';
import {
  enDataDropdownBlocks,
  SelectOnlyController,
  type DDFieldContent,
  type DDOption,
} from '@orvain/utils';
import styles from '@orvain/styles/components/blocks/dropdowns/DropdownBlocks/DropdownBlocks.module.css';
import { LiveRegion } from '../../../LiveRegion';
import ScrollFade from '../../../ScrollFade/ScrollFade.vue';
import FieldTrigger from '../../../FieldTrigger/FieldTrigger.vue';
import DropdownMenuItem from '../../../DropdownMenuItem/DropdownMenuItem.vue';
import TooltipTrigger from '../../../Tooltip/TooltipTrigger.vue';
import IconButton from '../../../IconButton/IconButton.vue';
import { useMessages } from '../../../../internal/useMessages';
import {
  DD_GLYPHS,
  DotTag,
  Gl,
  GlideHost,
  Hint,
  KeyFoot,
  Panel,
  useDemoOpen,
  useDismiss,
  useNarrow,
  usePresence,
  useStore,
} from '../DropdownParts';

export interface DropdownFieldBlockProps {
  /** The words around the box (label, hint, tooltip, footer, error, placeholder). */
  content?: Partial<DDFieldContent>;
  /** The options; the default is the demo list. */
  options?: DDOption[];
  /** The picked option's key (controlled). */
  value?: string;
  /** The picked option's key to start with (uncontrolled). Nothing picked by default. */
  defaultValue?: string;
  /** Starts with the list open. Default `true`; a block narrower than 560px starts closed. */
  defaultOpen?: boolean;
}

/**
 * Dropdown field (refined): a labelled, required field that opens its list in a
 * popover card. A select-only combobox (WAI-ARIA APG): focus stays on the field,
 * the arrows, Home, End and type-ahead move, Enter or Tab picks, Escape closes.
 * Closing without a pick turns the footer and the box to the error tokens and sets
 * `aria-invalid`. In a block narrower than 560px the list is a bottom sheet.
 */
const props = withDefaults(defineProps<DropdownFieldBlockProps>(), {
  content: undefined,
  options: () => DEMO.options,
  value: undefined,
  defaultValue: undefined,
  defaultOpen: true,
});
const emit = defineEmits<{ change: [key: string] }>();

const t = useMessages(enDataDropdownBlocks);
const c = computed(() => ({ ...DEMO.field, ...props.content }));
const id = useId();
const rootEl = ref<HTMLElement | null>(null);
const anchorEl = ref<HTMLElement | null>(null);
const boxEl = ref<{ $el: HTMLElement } | null>(null);
const indexOf = (k: string | undefined) =>
  k == null ? -1 : props.options.findIndex((o) => o.key === k);
const ctrl = new SelectOnlyController(
  {
    labels: () => props.options.map((o) => o.title),
    onChange: (i) => emit('change', props.options[i]!.key),
  },
  { sel: indexOf(props.value ?? props.defaultValue), open: props.defaultOpen },
);
const s = useStore(ctrl);
const narrow = useNarrow(rootEl);
const { mounted, leaving } = usePresence(() => s.value.open);

watch(
  () => [props.value, props.options] as const,
  () => props.value !== undefined && ctrl.setSel(indexOf(props.value)),
);
const touch = useDemoOpen(
  props.defaultOpen,
  narrow,
  () => ctrl.open(null, false),
  () => ctrl.close(false, true),
);
watch(
  () => s.value.restore,
  () => boxEl.value?.$el?.focus({ preventScroll: true }),
);
useDismiss(
  () => s.value.open,
  [anchorEl],
  () => ctrl.close(false),
);

const sel = computed(() => (s.value.sel >= 0 ? props.options[s.value.sel] : undefined));
const err = computed(() => s.value.touched && s.value.sel < 0 && !s.value.open);
const lb = `${id}-lb`;
function onKey(e: KeyboardEvent) {
  const r = ctrl.key(e);
  if (r !== 'none') e.preventDefault();
  if (r === 'stop') e.stopPropagation();
}
</script>

<template>
  <!-- eslint-disable vuejs-accessibility/click-events-have-key-events, vuejs-accessibility/interactive-supports-focus, vuejs-accessibility/no-static-element-interactions -->
  <!-- The options are not focusable on purpose: focus stays on the combobox (aria-activedescendant, WAI-ARIA APG), which owns the keyboard; clicks are the mouse path to the same pick. -->
  <div
    ref="rootEl"
    :class="styles.root"
    :style="{ '--dd-stage': '580px', paddingTop: '44px' }"
    @pointerdown.capture="touch"
    @keydown.capture="touch"
  >
    <div :class="styles.col">
      <div :class="[styles.fld, err ? styles.fldErr : undefined]">
        <div :class="styles.fTop">
          <span :id="`${id}-l`" :class="styles.fLab"
            >{{ c.label }}<span :class="styles.req" aria-hidden="true">*</span></span
          >
          <TooltipTrigger :content="c.tip" theme="dark" placement="top-left">
            <IconButton
              :size="24"
              :icon="DD_GLYPHS.info"
              :aria-label="t('data.dropdownBlocks.aboutField')"
            />
          </TooltipTrigger>
        </div>
        <p :id="`${id}-h`" :class="styles.fHint">{{ c.hint }}</p>
        <div ref="anchorEl" :class="styles.anchor">
          <FieldTrigger
            ref="boxEl"
            size="xs"
            :class="styles.box"
            :state="err ? 'error' : 'default'"
            role="combobox"
            haspopup="listbox"
            :expanded="s.open"
            :controls="lb"
            :aria-labelledby="`${id}-l`"
            :aria-describedby="`${id}-h ${id}-f`"
            aria-required="true"
            :aria-invalid="err ? true : undefined"
            :aria-activedescendant="s.open && s.active >= 0 ? `${lb}-${s.active}` : undefined"
            @click="ctrl.toggle()"
            @keydown="onKey"
          >
            <span :class="styles.boxV">
              <template v-if="sel">
                <Gl :name="sel.glyph" />
                <span :class="styles.vt">{{ sel.title }}</span>
              </template>
              <span v-else :class="[styles.vt, styles.ph]">{{ c.placeholder }}</span>
            </span>
            <Gl name="chev" :class="styles.chev" />
          </FieldTrigger>
          <Panel
            v-if="mounted"
            :leaving="leaving"
            floating
            :sheet-title="c.label"
            @scrim="ctrl.close(true)"
            @pointer-down="
              (e: PointerEvent) =>
                (e.target as HTMLElement).closest('[role=option]') && e.preventDefault()
            "
          >
            <!-- the scroller is the listbox, so the popup scrolls with the keyboard through the active option -->
            <ScrollFade :id="lb" edges="end" :size="36" :class="styles.scr" role="listbox" :aria-labelledby="`${id}-l`">
              <GlideHost
                item-selector="[role=option]"
                :class="styles.lst"
                :active-index="s.open ? s.active : -1"
                :scroll="s.kb"
              >
                <DropdownMenuItem
                  v-for="(o, i) in options"
                  :id="`${lb}-${i}`"
                  :key="o.key"
                  :row-size="44"
                  roomy
                  wrap
                  bare
                  role="option"
                  :aria-selected="i === s.sel"
                  :tabindex="-1"
                  :show-sub-label="false"
                  :show-checkbox="false"
                  :class="[styles.act, s.kb && i === s.active ? styles.actKb : undefined]"
                  @mousedown.prevent
                  @pointermove="ctrl.setActive(i, false)"
                  @click="ctrl.commit(i, true)"
                >
                  <template #label
                    ><span :class="styles.t">{{ o.title }}</span></template
                  >
                  <template v-if="o.tag" #tag><DotTag>{{ o.tag }}</DotTag></template>
                  <template #secondLine>{{ o.description }}</template>
                  <template #leading><Gl :name="o.glyph" /></template>
                  <template v-if="i === s.sel" #trailing><Gl name="check" /></template>
                </DropdownMenuItem>
              </GlideHost>
            </ScrollFade>
            <KeyFoot>
              <Hint :keys="['↑', '↓']">{{ t('data.dropdownBlocks.move') }}</Hint>
              <Hint :keys="['↵']">{{ t('data.dropdownBlocks.pick') }}</Hint>
              <Hint :keys="['esc']">{{ t('data.dropdownBlocks.close') }}</Hint>
            </KeyFoot>
          </Panel>
        </div>
        <div
          :id="`${id}-f`"
          :class="[styles.fFoot, s.open && !narrow ? styles.fFootOpen : undefined]"
        >
          <span :class="styles.fm"
            ><Gl :name="err ? 'warn' : 'info'" /><span>{{ err ? c.error : c.footer }}</span></span
          >
          <span :class="[styles.fn, styles.tn]">{{
            err
              ? t('data.dropdownBlocks.required')
              : t('data.dropdownBlocks.actionCount', { n: options.length })
          }}</span>
        </div>
      </div>
    </div>
    <LiveRegion :key="s.announceN" role="status" :message="s.announce" />
  </div>
</template>
