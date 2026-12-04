<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useId } from 'vue';
import { clsx } from 'clsx';
import Badge from '../../../Badge/Badge.vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import IconBase from '../../../Icon/IconBase.vue';
import InlineCode from '../../../InlineCode/InlineCode.vue';
import CodeSnippet from '../../../CodeSnippet/CodeSnippet.vue';
import Input from '../../../Input/Input.vue';
import { iconCopy, iconInfoCircle, iconLock, iconMailSoft } from '@orvain/icons';
import Accordion from '../../../Accordion/Accordion.vue';
import AccordionSection from '../../../Accordion/AccordionSection.vue';
import IndexNumber from '../../../IndexNumber/IndexNumber.vue';
import {
  accordionJoin,
  accordionNumber,
  accordionTextParts,
  enDataAccordionItems,
  type AccordionItemsDress,
  type AccordionItemsMark,
  type AccordionItemsVariant,
} from '@orvain/utils';
import Wrap from './AccordionItemsWrap';
import { useMessages } from '../../../../internal/useMessages';
import { useCopyDone } from '../../../../internal/useCopyDone';
import styles from '@orvain/styles/components/blocks/data/AccordionItemsParts/AccordionItemsParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import Image from '../../../Image/Image.vue';
import type { AccordionItemsItem } from './types';

/**
 * Internal: one accordion item system in five variants and three dresses, built on the base
 * Accordion: every item is an AccordionSection (the header is the only button, a real
 * `h3 > button` with `aria-expanded`; the answer is a region below it), and the Accordion
 * holds the open state and the Arrow Up / Down, Home and End keys. Disabled items stay
 * closed, say why, and keep their tab stop.
 */
const props = withDefaults(
  defineProps<{
    items: AccordionItemsItem[];
    variant?: AccordionItemsVariant;
    dress: AccordionItemsDress;
    type?: 'single' | 'multiple';
    mark?: AccordionItemsMark;
    defaultOpen?: string[];
    /** Controlled: the ids that are open. Pair it with `change`. */
    open?: string[];
    sheet?: boolean;
  }>(),
  { variant: 'bordered', type: 'multiple', mark: 'chevron', defaultOpen: () => [], open: undefined, sheet: true },
);
const emit = defineEmits<{
  /** Fires with the ids that are open after an item toggles. */
  change: [open: string[]];
  /** Fires with the value after Badge's copy button copied it. */
  copy: [value: string];
}>();

const slots = defineSlots<{
  /** Content at the end of an item's header, before the mark (a price). Keep it non-interactive: it sits inside the header button. */
  trailing?(props: { item: AccordionItemsItem; index: number; open: boolean }): unknown;
  /** Free-form body under an item's answer paragraphs (a photo, a rating, a button). */
  content?(props: { item: AccordionItemsItem; index: number; open: boolean }): unknown;
}>();

const t = useMessages(enDataAccordionItems);
const uid = useId();
const openState = ref<string[]>([...props.defaultOpen]);
const open = computed(() => props.open ?? openState.value);
// The copy button opens from an icon into a "Copied" pill for the copy time; the block's live region says the value.
const valueCopy = useCopyDone();
const copied = computed(() => (valueCopy.done.value ? valueCopy.value.value : null));
const announcement = ref('');
let announceTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => {
  clearTimeout(announceTimer);
});

const rail = computed(() => props.dress === 'rail');
const joins = computed(() => (props.dress === 'part' ? accordionJoin(props.items.map((i) => i.id), open.value) : []));
const sheeted = computed(() => (props.variant === 'numbered' || props.variant === 'minimal') && props.sheet);
const rootClass = computed(() => clsx(styles.root, styles[props.dress], styles[props.variant]));

const numbered = computed(() => props.variant === 'numbered' || props.variant === 'split');
// The mark sits at the start (in the lead's place) in the minimal look and, on the rail, wherever the node is not a number.
const markAtStart = computed(() => (rail.value ? !numbered.value : props.variant === 'minimal'));
/** What the lead slot holds besides a media thumbnail: the node's number, a row number, an icon, or nothing. */
const leadKind = (item: AccordionItemsItem): 'node' | 'number' | 'info' | 'mail' | null => {
  if (rail.value) return numbered.value ? 'node' : null;
  if (numbered.value) return 'number';
  if (props.variant === 'bordered') return item.info ? 'info' : null;
  return props.variant === 'badge' ? 'mail' : null;
};

const tagIntent = (tone: string | undefined) => (tone === 'success' ? 'success' : tone === 'ink' ? 'black' : 'neutral');

function change(next: string[]) {
  if (props.open === undefined) openState.value = next;
  emit('change', next);
}

function copy(value: string) {
  valueCopy.copy(value);
  announcement.value = '';
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => (announcement.value = t('data.accordionItems.copiedValue', { value })), 30);
  emit('copy', value);
}
</script>

<template>
  <div :class="rootClass">
    <Wrap :on="sheeted" :cls="styles.sheet">
      <Accordion :class="styles.list" :type="props.type" :open="open" :dividers="false" :rail="rail" align="start" @change="change">
        <AccordionSection
          v-for="(item, i) in props.items"
          :key="item.id"
          :value="item.id"
          :header-id="`${uid}-h${i}`"
          :panel-id="`${uid}-p${i}`"
          :disabled="item.disabled === true"
          :class="
            clsx(
              styles.item,
              open.includes(item.id) && styles.open,
              item.disabled && styles.off,
              props.variant === 'bordered' && !rail && leadKind(item) === null && styles.noLead,
              slots.trailing && styles.withAside,
              joins[i]?.top && styles.top,
              joins[i]?.bottom && styles.bottom,
            )
          "
          :align="item.media ? 'center' : 'start'"
          :mark="markAtStart || (props.variant === 'bordered' && props.mark === 'plus') ? 'plusMinus' : rail ? 'none' : 'chevron'"
          :mark-position="markAtStart ? 'start' : 'end'"
          :mark-face="props.variant === 'badge' && !rail ? 'soft' : 'plain'"
          :mark-icon="item.disabled && (markAtStart || props.variant === 'bordered') ? iconLock : undefined"
          :mark-size="rail ? (props.variant === 'minimal' ? 20 : 14) : props.variant === 'badge' ? 18 : 20"
          :subtitle="item.subtitle"
          :note="item.note"
          :heading-class-name="props.variant === 'split' ? styles.splitHead : undefined"
          :panel-wrapper-class-name="props.variant === 'split' ? styles.bodyCard : undefined"
          :content-class-name="styles.content"
        >
          <template v-if="leadKind(item) !== null || item.media" #lead>
            <template v-if="leadKind(item) === 'node'">{{ accordionNumber(i) }}</template>
            <IndexNumber
              v-else-if="leadKind(item) === 'number'"
              :value="accordionNumber(i)"
              :size="props.variant === 'numbered' ? 'xl' : 'lg'"
              :active="open.includes(item.id)"
              :class="styles.num"
            />
            <IconBase v-else-if="leadKind(item) === 'info'" :icon="iconInfoCircle" :size="20" :stroke-width="1.6" />
            <IconBase v-else-if="leadKind(item) === 'mail'" :icon="iconMailSoft" :size="20" :stroke-width="1.6" />
            <span v-if="item.media" :class="styles.media">
              <Image fill :src="item.media.src" :alt="item.media.alt ?? ''" :position="item.media.position" />
            </span>
          </template>
          <template #title>
            {{ item.title }}
            <span v-if="props.variant === 'badge' && item.tag" :class="styles.textTag">
              <Badge :class="styles.tag" appearance="plain" status-dot size="xs" :intent="tagIntent(item.tag.tone)">{{ item.tag.label }}</Badge>
            </span>
          </template>
          <template v-if="slots.trailing || (props.variant === 'badge' && item.tag)" #trailing>
            <slot name="trailing" :item="item" :index="i" :open="open.includes(item.id)" />
            <Badge v-if="props.variant === 'badge' && item.tag" :class="styles.tag" appearance="plain" status-dot size="xs" :intent="tagIntent(item.tag.tone)">{{ item.tag.label }}</Badge>
          </template>
          <Wrap :on="props.variant === 'minimal'" :cls="styles.quote">
            <p v-for="(text, k) in item.body" :key="k" :class="styles.para">
              <template v-for="(part, pi) in accordionTextParts(text)" :key="pi">
                <InlineCode v-if="part.code" :class="styles.inlineCode">{{ part.text }}</InlineCode>
                <template v-else>{{ part.text }}</template>
              </template>
            </p>
            <slot name="content" :item="item" :index="i" :open="open.includes(item.id)" />
            <CodeSnippet
              v-if="item.command != null"
              appearance="flush"
              wrap-lines
              :show-line-numbers="false"
              :show-header="false"
              :class="styles.command"
              :code="item.command"
              :tokens="[[{ content: '$ ', type: 'comment' }, { content: item.command }]]"
            />
            <Input
              v-if="item.value != null"
              read-only
              appearance="filled"
              :size="44"
              :class="styles.keyField"
              :model-value="item.value"
              :aria-labelledby="`${uid}-h${i}`"
            >
              <template #leadingIcon><IconBase :icon="iconMailSoft" :size="18" :stroke-width="1.6" /></template>
              <template #endAdornment>
                <FlatButton
                  variant="tertiary"
                  intent="neutral"
                  size="xsm"
                  :icon-only="copied !== item.value"
                  :right-icon="false"
                  :done="copied === item.value"
                  :done-label="t('data.accordionItems.copied')"
                  :aria-label="t(copied === item.value ? 'data.accordionItems.copiedValue' : 'data.accordionItems.copy', { value: item.value })"
                  @click="copy(item.value)"
                >
                  <template #swapLeftIcon><IconBase :icon="iconCopy" :size="18" :stroke-width="1.6" /></template>
                  <template #swapSoloIcon><IconBase :icon="iconCopy" :size="18" :stroke-width="1.6" /></template>
                </FlatButton>
              </template>
            </Input>
          </Wrap>
        </AccordionSection>
      </Accordion>
    </Wrap>
    <VisuallyHidden as="span" live>{{ announcement }}</VisuallyHidden>
  </div>
</template>
