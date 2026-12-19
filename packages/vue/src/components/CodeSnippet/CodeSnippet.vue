<script setup lang="ts">
import { Comment, Fragment, Text, computed, getCurrentInstance, h, ref, useSlots, type FunctionalComponent, type VNode, type VNodeChild } from 'vue';
import { clsx } from 'clsx';
import {
  inferCodeLanguage,
  tokenizeCode,
  type CodeLanguage,
  type CodeToken,
  enCommon,
  enEditorCodeSnippet,
} from '@orvain/utils';
import ChartState from '../Chart/ChartState.vue';
import Skeleton from '../Skeleton/Skeleton.vue';
import { VisuallyHidden } from '../VisuallyHidden';
import { CodeHeader, type CodeHeaderProps } from '../CodeHeader';
import { useMessages } from '../../internal/useMessages';
import CodeLine from '../../internal/CodeLine.vue';
import styles from '@orvain/styles/components/CodeSnippet/CodeSnippet.module.css';

export type CodeSnippetTheme = 'light' | 'dark';
/** Code size for every appearance: `sm` 12px on 20px rows, `md` 13px on 22px rows. */
export type CodeSnippetSize = 'sm' | 'md';
/** `framed`: one white card (default). `flush`: rows with no frame and no fill, for code inside a block. */
export type CodeSnippetAppearance = 'framed' | 'flush';
/** A row's role in a diff: unchanged, added, removed, or a hunk header (`@@ … @@`). */
export type CodeSnippetLineKind = 'context' | 'add' | 'del' | 'hunk';
/** A row's state (`data-state`): `hover` is the hover wash held on (the keyboard-active row), `selected` and `highlighted` add the soft wash, a 2px ink bar in the gutter and the number in ink. */
export type CodeSnippetLineState = 'hover' | 'selected' | 'highlighted';
export type CodeSnippetLanguage = CodeLanguage;
export type CodeSnippetToken = CodeToken;

/** One row of `lines`. Custom text content goes in `content`, a lead control in the `lead` slot. */
export interface CodeSnippetLine {
  /** The line's text (no newline). Tokenized with the snippet's language, except a hunk header. */
  text: string;
  /** Diff role: `add` / `del` rows take a wash and a +/− sign (with `diff`), a `hunk` row a muted wash. Default `context`. */
  kind?: CodeSnippetLineKind;
  /** The number in the number column. Unset: counted from `startLineNumber` (hunk headers skipped); `null` leaves the cell empty. */
  number?: number | string | null;
  /** The old file's number: with `diff`, a line that has one adds a second column before `number`. */
  oldNumber?: number | string | null;
  /** Pre-tokenized text (skips the tokenizer for this line). */
  tokens?: CodeToken[];
  /** Custom content for the text cell (e.g. changed words marked): a vnode, text, or a function returning one. Wins over `tokens`. */
  content?: VNodeChild | (() => VNodeChild);
}

/** Attributes a host binds on an element of the snippet (a class, listeners as `onX`, roles, data attributes). */
export type CodeSnippetElementProps = Record<string, unknown>;

/** Parts of the built-in header: language badge, diff stat, Code / Diff switch (`view`, `viewChange` event). See {@link CodeHeaderProps}. */
export type CodeSnippetHeaderProps = Pick<
  CodeHeaderProps,
  'language' | 'additions' | 'deletions' | 'hideIcon' | 'views' | 'view' | 'defaultView' | 'viewsLabel'
>;

export interface CodeSnippetProps {
  /** Source code shown in the snippet and written to the clipboard by Copy. Optional with `lines` (their text joined by newlines). */
  code?: string;
  /** `framed` (default): one white card, a hairline, the code on a soft area. `flush`: no frame and no fill, for code inside a block; it takes a block's own sizes and colours from the `--cs-*` variables. */
  appearance?: CodeSnippetAppearance;
  /** Code size for every appearance: `sm` 12px on 20px rows, `md` 13px on 22px rows (default). The font is always the mono face. */
  size?: CodeSnippetSize;
  /** Structured rows instead of `code`: per-line diff kind and numbers. */
  lines?: CodeSnippetLine[];
  /** Diff lines: a +/− sign column, and the add / delete washes from each line's `kind`. Lines with an `oldNumber` also get the old number column. */
  diff?: boolean;
  /** Lines react to the pointer (hover wash) and can take a `selected` / `highlighted` state. Draws the rows layout. */
  selectable?: boolean;
  /** Numbers (as shown in the number column) of the selected lines: wash, a 2px ink bar in the gutter and the number in ink. A `data-state` from `lineProps` wins. */
  selectedLines?: number[];
  /** Numbers of the highlighted lines (same look as selected). */
  highlightedLines?: number[];
  /** Parts of the built-in header: language badge, diff stat, Code / Diff switch. Extra controls go in the `actions` slot. */
  headerProps?: CodeSnippetHeaderProps;
  /** Attributes for a line's row (a class, listeners, data attributes, a role). `data-state` sets the row's state. */
  lineProps?: ((index: number, line: CodeSnippetLine) => CodeSnippetElementProps | undefined) | undefined;
  /** Attributes for the scrolling code region (role, label, tab stop, listeners, a class); they win over the defaults. */
  regionProps?: CodeSnippetElementProps;
  /** Attributes for the element that holds the rows (e.g. a listbox role and its keys). */
  linesProps?: CodeSnippetElementProps;
  /** Expose the rows as a table (row / cell roles), for a diff read line by line. Give the region `role: 'table'` and a label. */
  table?: boolean;
  /** Language for the built-in tokenizer. Inferred from `fileName` when omitted. */
  language?: CodeLanguage;
  /** File name shown in the header ("Counter.tsx"). */
  fileName?: string;
  /** Unset (default): follows the page theme. `light` / `dark` fix the look whatever the page theme (`data-theme` on the root). */
  theme?: CodeSnippetTheme;
  /** The built-in header (CodeHeader: file icon, name, Copy). */
  showHeader?: boolean;
  /** The Copy button of the built-in header. */
  showCopyButton?: boolean;
  /** Pre-tokenized lines (e.g. from Shiki `codeToTokensBase`). Skips the built-in tokenizer. */
  tokens?: CodeToken[][];
  /** Custom highlighter: return token lines for `code` (Shiki, Prism…). Ignored when `tokens` is set. */
  highlight?: (code: string, language: CodeLanguage) => CodeToken[][];
  /** Copy button label. Default `common.copy` ("Copy"). */
  copyLabel?: string;
  /** Accessible name of the Copy button (default: the label with the file name). */
  copyAriaLabel?: string;
  /** Copy button label while the "copied" feedback shows. Default `common.copied` ("Copied"). */
  copiedLabel?: string;
  /** Accessible name of the scrollable code region. Default `editor.codeSnippet.fileCode` ("`fileName` code"), or `editor.codeSnippet.code` ("Code") without a file name. */
  codeLabel?: string;
  /** Show the line-number column. */
  showLineNumbers?: boolean;
  /** Number of the first line. */
  startLineNumber?: number;
  /** Wrap long lines inside the box instead of scrolling horizontally. */
  wrapLines?: boolean;
  /** `ready` (default), or `loading`, `empty` and `error`: the shared in-block state in place of the code, under the header. */
  state?: 'ready' | 'loading' | 'empty' | 'error';
}

const t = useMessages(enCommon, enEditorCodeSnippet);
const props = withDefaults(defineProps<CodeSnippetProps>(), {
  code: undefined,
  appearance: 'framed',
  size: 'md',
  lines: undefined,
  diff: false,
  selectable: false,
  selectedLines: undefined,
  highlightedLines: undefined,
  headerProps: undefined,
  lineProps: undefined,
  regionProps: undefined,
  linesProps: undefined,
  table: false,
  language: undefined,
  fileName: undefined,
  theme: undefined,
  showHeader: true,
  showCopyButton: true,
  tokens: undefined,
  highlight: undefined,
  copyLabel: undefined,
  copyAriaLabel: undefined,
  copiedLabel: undefined,
  codeLabel: undefined,
  showLineNumbers: true,
  startLineNumber: 1,
  wrapLines: false,
  state: 'ready',
});

const emit = defineEmits<{
  /** Fired after the code was written to the clipboard. */
  copyCode: [code: string];
  /** The reader picked another view in the header's Code / Diff switch. */
  viewChange: [value: string];
  /** A listener shows Retry in the `error` and `empty` states. */
  retry: [];
}>();
const instance = getCurrentInstance();

const slots = defineSlots<{
  /** Custom header in place of the built-in CodeHeader (rendered as given, above the code). */
  header?(): unknown;
  /** Extra controls in the built-in header, after the switch and before Copy. */
  actions?(): unknown;
  /** A control at a row's start (e.g. a "comment on this line" button), positioned by the host. */
  lead?(props: { index: number; line: CodeSnippetLine }): unknown;
  /** An annotation row under a line (a review comment, a composer); render nothing for no row. */
  annotation?(props: { index: number; line: CodeSnippetLine }): unknown;
}>();
const allSlots = useSlots();

const lang = computed<CodeLanguage>(() => props.language ?? inferCodeLanguage(props.fileName));
const code = computed(() => props.code ?? (props.lines ? props.lines.map((l) => l.text).join('\n') : ''));
const flush = computed(() => props.appearance === 'flush');
const rowsLayout = computed(
  () => flush.value || !!props.lines || props.diff || !!allSlots.annotation || props.selectable || !!props.selectedLines || !!props.highlightedLines,
);
const showOld = computed(() => props.diff && !!props.lines?.some((l) => l.oldNumber !== undefined && l.oldNumber !== null));
const lines = computed<CodeToken[][]>(() => {
  if (props.lines) return props.lines.map((l) => l.tokens ?? (l.kind === 'hunk' ? [{ content: l.text }] : (tokenizeCode(l.text, lang.value)[0] ?? [])));
  return props.tokens ?? (props.highlight ? props.highlight(code.value, lang.value) : tokenizeCode(code.value, lang.value));
});
interface Row {
  item: CodeSnippetLine;
  kind: CodeSnippetLineKind;
  number: number | string | null;
  attrs: CodeSnippetElementProps;
}
function stateOf(number: number | string | null): CodeSnippetLineState | undefined {
  if (number === null) return undefined;
  const n = Number(number);
  if (props.selectedLines?.includes(n)) return 'selected';
  if (props.highlightedLines?.includes(n)) return 'highlighted';
  return undefined;
}
const rows = computed<Row[]>(() => {
  let counted = props.startLineNumber - 1;
  return lines.value.map((lineTokens, index) => {
    const item: CodeSnippetLine = props.lines?.[index] ?? { text: lineTokens.map((tk) => tk.content).join('') };
    const kind = item.kind ?? 'context';
    if (kind !== 'hunk') counted += 1;
    const extra = props.lineProps?.(index, item) ?? {};
    const { class: extraClass, ...attrs } = extra as { class?: unknown };
    const number = item.number !== undefined ? item.number : kind === 'hunk' ? null : counted;
    return {
      item,
      kind,
      number,
      attrs: { role: props.table ? 'row' : undefined, 'data-kind': kind, 'data-state': stateOf(number), ...attrs, class: clsx(styles.row, extraClass as string) },
    };
  });
});
/** Whether a rendered node draws anything (not a comment, blank text or an empty fragment). */
function hasContent(n: VNode): boolean {
  if (n.type === Comment) return false;
  if (n.type === Text) return typeof n.children === 'string' && n.children.trim() !== '';
  if (n.type === Fragment) return Array.isArray(n.children) && (n.children as VNode[]).some(hasContent);
  return true;
}
/** Rendered slot nodes, or null when the slot renders nothing (no lead, no annotation row). */
function slotNodes(name: 'annotation' | 'lead', index: number, line: CodeSnippetLine): VNode[] | null {
  const nodes = (slots[name]?.({ index, line }) ?? []) as VNode[];
  return nodes.some(hasContent) ? nodes : null;
}
/** A row's lead control, as the slot renders it. */
const RowLead: FunctionalComponent<{ index: number; line: CodeSnippetLine }> = (p) => slotNodes('lead', p.index, p.line);
/** The annotation row under a line, only when the slot renders something. */
const RowAnnotation: FunctionalComponent<{ index: number; line: CodeSnippetLine }> = (p) => {
  const nodes = slotNodes('annotation', p.index, p.line);
  return nodes ? h('span', { class: styles.annotation }, nodes) : null;
};
/** A line's custom content, as a vnode child or a function returning one. */
const LineContent: FunctionalComponent<{ content: VNodeChild | (() => VNodeChild) }> = (p) => (typeof p.content === 'function' ? p.content() : p.content) as VNodeChild;
const builtInHeader = computed(() => !slots.header && props.showHeader);
/* A flush snippet that wraps has nothing to scroll: no extra tab stop. */
const scrollable = computed(() => !(flush.value && props.wrapLines));
const cellRole = computed(() => (props.table ? 'cell' : undefined));
const regionBind = computed(() => {
  const { class: extraClass, ...attrs } = (props.regionProps ?? {}) as { class?: unknown };
  return {
    ...(scrollable.value ? { role: 'region', 'aria-label': regionLabel.value, tabindex: 0 } : {}),
    ...attrs,
    class: clsx(styles.scroll, extraClass as string),
  };
});
const linesBind = computed(() => {
  const { class: extraClass, ...attrs } = (props.linesProps ?? {}) as { class?: unknown };
  return { role: props.table ? 'none' : undefined, ...attrs, class: clsx(styles.code, extraClass as string) };
});
const regionEl = ref<HTMLDivElement | null>(null);
const linesEl = ref<HTMLElement | null>(null);
defineExpose({
  /** The scrolling code region. */
  region: regionEl,
  /** The element that holds the rows. */
  linesEl,
});

function onCopied(value: string) {
  emit('copyCode', value);
}

const rootClass = computed(() =>
  clsx(
    styles.root,
    flush.value && styles.flush,
    rowsLayout.value && styles.rows,
    props.selectable && styles.selectable,
    !props.showHeader && !slots.header && styles.headless,
    props.wrapLines && styles.wrap,
  ),
);
const digits = computed(() => {
  let widest = String(props.startLineNumber + lines.value.length - 1).length;
  for (const l of props.lines ?? []) widest = Math.max(widest, String(l.number ?? '').length, String(l.oldNumber ?? '').length);
  return Math.max(2, widest);
});
const rootStyle = computed(() => ({ '--cs-digits': String(digits.value) }));
const regionLabel = computed(
  () => props.codeLabel ?? (props.fileName ? t('editor.codeSnippet.fileCode', { fileName: props.fileName }) : t('editor.codeSnippet.code')),
);
</script>

<template>
  <div :class="rootClass" :style="rootStyle" :data-theme="theme" :data-appearance="appearance" :data-size="size">
    <slot name="header" />
    <CodeHeader
      v-if="builtInHeader"
      :file-name="fileName"
      v-bind="headerProps"
      :copy="showCopyButton && state === 'ready' ? code : undefined"
      :copy-label="copyLabel"
      :copy-aria-label="copyAriaLabel"
      :copied-label="copiedLabel"
      @copied="onCopied"
      @view-change="(value: string) => emit('viewChange', value)"
    >
      <template v-if="slots.actions" #actions><slot name="actions" /></template>
    </CodeHeader>

    <div v-if="state !== 'ready'" :class="styles.body">
      <div v-if="state === 'loading'" :class="[styles.state, styles.loading]" role="status" aria-busy="true">
        <VisuallyHidden>{{ t('common.loading') }}</VisuallyHidden>
        <Skeleton shape="text" :lines="6" />
      </div>
      <ChartState v-else illustration="files-filled-floor" :class="styles.state" :state="state" family="lines" :name="fileName" :retry="!!instance?.vnode.props?.onRetry" @retry="emit('retry')" />
    </div>
    <div v-else :class="styles.body">
      <div ref="regionEl" v-bind="regionBind">
          <!-- Lines are joined by a real "\n" so a manual selection copies the code verbatim. -->
          <pre v-if="!rowsLayout" :class="styles.pre"><code ref="linesEl" v-bind="linesBind"><template
            v-for="(line, index) in lines"
            :key="index"
          ><span :class="styles.line"><span
            v-if="showLineNumbers"
            :class="styles.lineNumber"
            :data-line="startLineNumber + index"
            aria-hidden="true"
          /><span :class="styles.lineContent"><LineContent v-if="rows[index]!.item.content !== undefined" :content="rows[index]!.item.content!" /><CodeLine v-else :tokens="line" /></span></span>{{ index < lines.length - 1 ? '\n' : '' }}</template></code></pre>
          <pre v-else :class="styles.pre" :role="table ? 'none' : undefined"><code ref="linesEl" v-bind="linesBind"><template v-for="(row, index) in rows" :key="index"><span v-bind="row.attrs"><RowLead v-if="slots.lead" :index="index" :line="row.item" /><span
            v-if="showLineNumbers && showOld"
            :class="styles.num"
            :role="cellRole"
            :aria-hidden="table ? undefined : 'true'"
          >{{ row.item.oldNumber ?? '' }}</span><span
            v-if="showLineNumbers"
            :class="styles.num"
            :role="cellRole"
            :aria-hidden="table ? undefined : 'true'"
          >{{ row.number ?? '' }}</span><span
            v-if="diff"
            :class="styles.sign"
            :role="cellRole"
            aria-hidden="true"
          >{{ row.kind === 'add' ? '+' : row.kind === 'del' ? '−' : '' }}</span><span :class="styles.text" :role="cellRole"><LineContent v-if="row.item.content !== undefined" :content="row.item.content" /><template v-else-if="row.kind === 'hunk'">{{ row.item.text }}</template><CodeLine v-else-if="row.item.text" :tokens="lines[index]!" /><template v-else>{{ ' ' }}</template></span></span><RowAnnotation v-if="slots.annotation" :index="index" :line="row.item" /></template></code></pre>
      </div>
    </div>
  </div>
</template>
