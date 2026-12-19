<script setup lang="ts">
import { computed } from 'vue';
import { enCommon, enEditorCodeSnippet } from '@orvain/utils';
import { iconCopySquares } from '@orvain/icons';
import { Badge } from '../Badge';
import { DiffStat } from '../DiffStat';
import { FileTypeIcon } from '../FileTypeIcon';
import { FlatButton } from '../FlatButton';
import IconBase from '../Icon/IconBase.vue';
import { SegmentedControl } from '../SegmentedControl';
import Text from '../Text/Text.vue';
import { useMessages } from '../../internal/useMessages';
import styles from '@orvain/styles/components/CodeHeader/CodeHeader.module.css';

/** One option of the header's switch (Code / Diff). */
export interface CodeHeaderView {
  value: string;
  label: string;
}

export interface CodeHeaderProps {
  /** File name beside the icon ("Counter.tsx"). The icon follows its extension. */
  fileName?: string | undefined;
  /** Language shown as a soft pill badge ("TypeScript"), in normal case. */
  language?: string | undefined;
  /** With `deletions`: the diff stat (`+N −M`) after the name. Give either or both. */
  additions?: number | undefined;
  /** With `additions`: lines removed. */
  deletions?: number | undefined;
  /** Hides the file icon. */
  hideIcon?: boolean | undefined;
  /** Options of a pill switch at the end of the bar (Code / Diff). Fewer than two draws no switch. */
  views?: CodeHeaderView[] | undefined;
  /** The selected view (v-model). */
  view?: string | undefined;
  /** The view selected at first when uncontrolled. Defaults to the first. */
  defaultView?: string | undefined;
  /** Accessible name of the switch. Default `editor.codeSnippet.view` ("View"). */
  viewsLabel?: string | undefined;
  /** Text the Copy button puts on the clipboard (a function is read at click time). Unset: no Copy button. */
  copy?: string | (() => string) | undefined;
  /** Copy button label. Default `common.copy` ("Copy"). */
  copyLabel?: string | undefined;
  /** Accessible name of the Copy button, when the label alone is not enough ("Copy Counter.tsx"). Default: the label, with the file name when there is one. */
  copyAriaLabel?: string | undefined;
  /** Copy button label while the copy shows. Default `common.copied` ("Copied"). */
  copiedLabel?: string | undefined;
}

const t = useMessages(enCommon, enEditorCodeSnippet);
const props = withDefaults(defineProps<CodeHeaderProps>(), {
  fileName: undefined,
  language: undefined,
  additions: undefined,
  deletions: undefined,
  hideIcon: false,
  views: undefined,
  view: undefined,
  defaultView: undefined,
  viewsLabel: undefined,
  copy: undefined,
  copyLabel: undefined,
  copyAriaLabel: undefined,
  copiedLabel: undefined,
});

const emit = defineEmits<{
  /** The reader picked another view. */
  viewChange: [value: string];
  /** v-model:view. */
  'update:view': [value: string];
  /** After the text went to the clipboard. */
  copied: [value: string];
}>();

defineSlots<{
  /** Extra controls, after the switch and before Copy. */
  actions?(): unknown;
}>();

/**
 * CodeHeader — the bar on top of a code view: file icon, file name, language
 * badge, diff stat, then a Code / Diff pill switch, extra actions and the Copy
 * button. Used by CodeSnippet and the Snippet code block. Sizes, padding and
 * ink can be set through the `--code-header-*` variables on `class`.
 */
const label = computed(() => props.copyLabel ?? t('common.copy'));
const doneLabel = computed(() => props.copiedLabel ?? t('common.copied'));
const hasStat = computed(() => props.additions !== undefined || props.deletions !== undefined);
const hasViews = computed(() => !!props.views && props.views.length > 1);
const viewItems = computed(() => (props.views ?? []).map((v) => ({ value: v.value, label: v.label })));
const copyAria = computed(() =>
  props.copyAriaLabel ? props.copyAriaLabel : props.fileName ? t('editor.codeSnippet.labelWithFile', { label: label.value, fileName: props.fileName }) : undefined,
);
function onView(next: string) {
  emit('viewChange', next);
  emit('update:view', next);
}
</script>

<template>
  <div :class="styles.root">
    <div :class="styles.title">
      <FileTypeIcon v-if="fileName && !hideIcon" :class="styles.icon" :type="fileName" :size="20" />
      <Text v-if="fileName" as="p" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate full-text-on-hover :class="styles.fileName">{{ fileName }}</Text>
      <Badge v-if="language" :class="styles.language" appearance="soft" intent="neutral" pill size="2xs" :label="language" />
      <DiffStat v-if="hasStat" :class="styles.stat" :additions="additions ?? 0" :deletions="deletions ?? 0" />
    </div>
    <div v-if="hasViews || $slots.actions || copy !== undefined" :class="styles.actions">
      <SegmentedControl
        v-if="hasViews"
        size="2xs"
        pill
        fit="content"
        :full-width="false"
        :aria-label="viewsLabel ?? t('editor.codeSnippet.view')"
        :items="viewItems"
        :model-value="view"
        :default-value="defaultView"
        @value-change="onView"
      />
      <slot name="actions" />
      <FlatButton
        v-if="copy !== undefined"
        :class="styles.copy"
        variant="secondary"
        intent="neutral"
        size="xs"
        pill
        :left-icon="false"
        :right-icon="false"
        :copy="copy"
        :done-label="doneLabel"
        :aria-label="copyAria"
        @copied="(value: string) => emit('copied', value)"
      >
        <template #swapLeftIcon>
          <IconBase :icon="iconCopySquares" :size="14" />
        </template>
        {{ label }}
      </FlatButton>
    </div>
  </div>
</template>
