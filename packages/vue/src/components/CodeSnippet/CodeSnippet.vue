<script setup lang="ts">
import { Comment, Fragment, Text, computed, h, onBeforeUnmount, ref, useSlots, type FunctionalComponent, type VNode } from 'vue';
import { clsx } from 'clsx';
import {
  inferCodeLanguage,
  tokenizeCode,
  type CodeLanguage,
  type CodeToken,
  enCommon,
  enEditorCodeSnippet,
} from '@orvain/utils';
import IconBase from '../Icon/IconBase.vue';
import { iconCheck, iconCopySquares } from '@orvain/icons';
import { FlatButton } from '../FlatButton';
import { useMessages } from '../../internal/useMessages';
import CodeLine from '../../internal/CodeLine.vue';
import styles from '@orvain/styles/components/CodeSnippet/CodeSnippet.module.css';

export type CodeSnippetTheme = 'light' | 'dark';
export type CodeSnippetRadius = 'rounded' | 'minimal';
/** `framed`: the Figma card (default). `flush`: small monospace rows with no frame, for code inside a block. */
export type CodeSnippetAppearance = 'framed' | 'flush';
/** A row's role in a diff: unchanged, added, removed, or a hunk header (`@@ … @@`). */
export type CodeSnippetLineKind = 'context' | 'add' | 'del' | 'hunk';
export type CodeSnippetLanguage = CodeLanguage;
export type CodeSnippetToken = CodeToken;

/** One row of `lines`. Custom content goes in the `line` slot, a lead control in the `lead` slot. */
export interface CodeSnippetLine {
  /** The line's text (no newline). Tokenized with the snippet's language, except a hunk header. */
  text: string;
  /** Diff role: `add` / `del` rows take a wash and a +/− sign (with `diff`), a `hunk` row a muted wash. Default `context`. */
  kind?: CodeSnippetLineKind;
  /** The number in the number column. Unset: counted from `startLineNumber` (hunk headers skipped); `null` leaves the cell empty. */
  number?: number | string | null;
  /** The old file's number, shown in a second column before `number` with `showOldLineNumbers`. */
  oldNumber?: number | string | null;
  /** Pre-tokenized text (skips the tokenizer for this line). */
  tokens?: CodeToken[];
}

/** Attributes a host binds on an element of the snippet (a class, listeners as `onX`, roles, data attributes). */
export type CodeSnippetElementProps = Record<string, unknown>;

export interface CodeSnippetProps {
  /** Source code shown in the snippet and written to the clipboard by Copy. Optional with `lines` (their text joined by newlines). */
  code?: string;
  /** `framed` (default): the Figma card. `flush`: no frame, small monospace rows (13 / 22) that take a block's own sizes and colours from the `--cs-*` variables. */
  appearance?: CodeSnippetAppearance;
  /** Structured rows instead of `code`: per-line diff kind and numbers. */
  lines?: CodeSnippetLine[];
  /** Diff lines: a +/− sign column, and the add / delete washes from each line's `kind`. */
  diff?: boolean;
  /** A second number column with each line's `oldNumber` (a diff's old and new numbers). */
  showOldLineNumbers?: boolean;
  /** Attributes for a line's row (a class, listeners, data attributes, a role). */
  lineProps?: ((index: number, line: CodeSnippetLine) => CodeSnippetElementProps | undefined) | undefined;
  /** Attributes for the scrolling code region (role, label, tab stop, listeners, a class); they win over the defaults. */
  regionProps?: CodeSnippetElementProps;
  /** Attributes for the element that holds the rows (e.g. a listbox role and its keys). */
  linesProps?: CodeSnippetElementProps;
  /** Expose the rows as a table (row / cell roles), for a diff read line by line. Give the region `role: 'table'` and a label. */
  table?: boolean;
  /** Language for the built-in tokenizer. Inferred from `fileName` when omitted. */
  language?: CodeLanguage;
  /** File name shown in the header (Figma "Counter.tsx"). */
  fileName?: string;
  /** Figma "🎨 Theme" axis. Unset (default): follows the page theme (light page = Theme=Light, dark page = Figma's Theme=Dark values); `light` / `dark` fix the look whatever the page theme. */
  theme?: CodeSnippetTheme;
  /** Figma "🧩 Radius" axis — Rounded card with an inset code box, or Minimal full-bleed. */
  radius?: CodeSnippetRadius;
  /** Figma `header` toggle — file name + Copy row. */
  showHeader?: boolean;
  /** Figma `button` toggle — the Copy button. */
  showCopyButton?: boolean;
  /** Pre-tokenized lines (e.g. from Shiki `codeToTokensBase`). Skips the built-in tokenizer. */
  tokens?: CodeToken[][];
  /** Custom highlighter: return token lines for `code` (Shiki, Prism…). Ignored when `tokens` is set. */
  highlight?: (code: string, language: CodeLanguage) => CodeToken[][];
  /** Copy button label. Default `common.copy` ("Copy"). */
  copyLabel?: string;
  /** Copy button label while the "copied" feedback shows. Default `common.copied` ("Copied"). */
  copiedLabel?: string;
  /** Text announced to screen readers after a successful copy. Default `editor.codeSnippet.copiedAnnouncement` ("Code copied to clipboard"). */
  copiedAnnouncement?: string;
  /** How long the "Copied" feedback stays, in ms. */
  copiedDuration?: number;
  /** Accessible name of the scrollable code region. Default `editor.codeSnippet.fileCode` ("`fileName` code"), or `editor.codeSnippet.code` ("Code") without a file name. */
  codeLabel?: string;
  /** Fixed-width (monospace) code font so indents line up. Figma's Satoshi stays the default. */
  monospace?: boolean;
  /** Show the line-number column. */
  showLineNumbers?: boolean;
  /** Number of the first line. */
  startLineNumber?: number;
  /** Wrap long lines inside the box instead of scrolling horizontally. */
  wrapLines?: boolean;
  /** The drop shadows Figma draws on the light Copy button and the file dot.
   *  `false` keeps them flat (the Copy button keeps its ring), for pages
   *  without shadows. Default `true`. */
  shadow?: boolean;
}

const t = useMessages(enCommon, enEditorCodeSnippet);
const props = withDefaults(defineProps<CodeSnippetProps>(), {
  code: undefined,
  appearance: 'framed',
  lines: undefined,
  diff: false,
  showOldLineNumbers: false,
  lineProps: undefined,
  regionProps: undefined,
  linesProps: undefined,
  table: false,
  language: undefined,
  fileName: undefined,
  theme: undefined,
  radius: 'rounded',
  showHeader: true,
  showCopyButton: true,
  tokens: undefined,
  highlight: undefined,
  copyLabel: undefined,
  copiedLabel: undefined,
  copiedAnnouncement: undefined,
  copiedDuration: 2000,
  codeLabel: undefined,
  monospace: false,
  showLineNumbers: true,
  startLineNumber: 1,
  wrapLines: false,
  shadow: true,
});

const emit = defineEmits<{
  /** Fired after the code was written to the clipboard. */
  copyCode: [code: string];
}>();

const slots = defineSlots<{
  /** Render one line's content (line numbers stay built in). `line` is the row of `lines`. */
  line?(props: { tokens: CodeToken[]; index: number; line: CodeSnippetLine }): unknown;
  /** Custom header in place of the file name + Copy row (rendered as given, above the code). */
  header?(): unknown;
  /** Extra controls in the built-in header, before Copy. */
  headerActions?(): unknown;
  /** A control at a row's start (e.g. a "comment on this line" button), positioned by the host. */
  lead?(props: { index: number; line: CodeSnippetLine }): unknown;
  /** An annotation row under a line (a review comment, a composer); render nothing for no row. */
  annotation?(props: { index: number; line: CodeSnippetLine }): unknown;
}>();
const allSlots = useSlots();

const lang = computed<CodeLanguage>(() => props.language ?? inferCodeLanguage(props.fileName));
const code = computed(() => props.code ?? (props.lines ? props.lines.map((l) => l.text).join('\n') : ''));
const flush = computed(() => props.appearance === 'flush');
const rowsLayout = computed(() => flush.value || !!props.lines || props.diff || !!allSlots.annotation);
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
const rows = computed<Row[]>(() => {
  let counted = props.startLineNumber - 1;
  return lines.value.map((lineTokens, index) => {
    const item: CodeSnippetLine = props.lines?.[index] ?? { text: lineTokens.map((tk) => tk.content).join('') };
    const kind = item.kind ?? 'context';
    if (kind !== 'hunk') counted += 1;
    const extra = props.lineProps?.(index, item) ?? {};
    const { class: extraClass, ...attrs } = extra as { class?: unknown };
    return {
      item,
      kind,
      number: item.number !== undefined ? item.number : kind === 'hunk' ? null : counted,
      attrs: { role: props.table ? 'row' : undefined, 'data-kind': kind, ...attrs, class: clsx(styles.row, extraClass as string) },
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
/** Wraps the header's controls in a group only when there are extra actions. */
const HeaderActions: FunctionalComponent<{ wrap: boolean }> = (p, ctx) =>
  p.wrap ? h('div', { class: styles.headerActions }, ctx.slots.default?.()) : (ctx.slots.default?.() ?? null);
const builtInHeader = computed(() => !slots.header && props.showHeader);
const copyShown = computed(() => builtInHeader.value && props.showCopyButton);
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

const copied = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

async function writeClipboard(text: string): Promise<boolean> {
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  if (typeof document === 'undefined') return false;
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok: boolean;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  area.remove();
  return ok;
}

async function handleCopy() {
  const ok = await writeClipboard(code.value);
  if (!ok) return;
  emit('copyCode', code.value);
  copied.value = true;
  clearTimeout(timer);
  timer = setTimeout(() => {
    copied.value = false;
  }, props.copiedDuration);
}

const rootClass = computed(() =>
  clsx(
    styles.root,
    flush.value && styles.flush,
    rowsLayout.value && styles.rows,
    props.theme === 'dark' && styles.dark,
    props.radius === 'minimal' && styles.minimal,
    !props.showHeader && !slots.header && styles.headless,
    props.monospace && styles.monospace,
    props.wrapLines && styles.wrap,
    !props.shadow && styles.flat,
  ),
);
const rootStyle = computed(() => ({
  '--cs-digits': String(
    Math.max(2, String(props.startLineNumber + lines.value.length - 1).length),
  ),
}));
const regionLabel = computed(
  () => props.codeLabel ?? (props.fileName ? t('editor.codeSnippet.fileCode', { fileName: props.fileName }) : t('editor.codeSnippet.code')),
);
const buttonLabel = computed(() =>
  copied.value ? (props.copiedLabel ?? t('common.copied')) : (props.copyLabel ?? t('common.copy')),
);
const announcement = computed(() => props.copiedAnnouncement ?? t('editor.codeSnippet.copiedAnnouncement'));
const buttonAriaLabel = computed(() =>
  props.fileName ? t('editor.codeSnippet.labelWithFile', { label: buttonLabel.value, fileName: props.fileName }) : undefined,
);
</script>

<template>
  <div :class="rootClass" :style="rootStyle" :data-theme="theme" :data-radius="radius" :data-appearance="appearance">
    <slot name="header" />
    <div v-if="builtInHeader" :class="styles.header">
      <div :class="styles.title">
        <span :class="styles.dot" aria-hidden="true" />
        <p v-if="fileName" :class="styles.fileName">{{ fileName }}</p>
      </div>
      <HeaderActions :wrap="!!slots.headerActions">
        <slot name="headerActions" />
        <FlatButton
          v-if="showCopyButton"
          depth="raised"
          :class="styles.copyButton"
          :variant="theme === 'dark' ? 'secondary' : 'primary'"
          :intent="theme === 'dark' ? 'inverseOnDark' : 'neutral'"
          pill
          :right-icon="false"
          :aria-label="buttonAriaLabel"
          @click="handleCopy"
        >
          <template #swapLeftIcon>
            <IconBase
              :icon="copied ? iconCheck : iconCopySquares"
              :size="14"
              :stroke-width="1.6"
              :class="clsx(styles.copyIcon, copied && styles.copyIconDone)"
            />
          </template>
          {{ buttonLabel }}
        </FlatButton>
      </HeaderActions>
    </div>

    <div :class="styles.body">
      <div :class="styles.codeBox">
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
          /><span :class="styles.lineContent"><slot name="line" :tokens="line" :index="index" :line="rows[index]!.item"><CodeLine :tokens="line" /></slot></span></span>{{ index < lines.length - 1 ? '\n' : '' }}</template></code></pre>
          <pre v-else :class="styles.pre" :role="table ? 'none' : undefined"><code ref="linesEl" v-bind="linesBind"><template v-for="(row, index) in rows" :key="index"><span v-bind="row.attrs"><RowLead v-if="slots.lead" :index="index" :line="row.item" /><span
            v-if="showLineNumbers && showOldLineNumbers"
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
          >{{ row.kind === 'add' ? '+' : row.kind === 'del' ? '−' : '' }}</span><span :class="styles.text" :role="cellRole"><template v-if="row.kind === 'hunk' && !slots.line">{{ row.item.text }}</template><slot v-else name="line" :tokens="lines[index]!" :index="index" :line="row.item"><CodeLine v-if="row.item.text" :tokens="lines[index]!" /><template v-else>{{ ' ' }}</template></slot></span></span><RowAnnotation v-if="slots.annotation" :index="index" :line="row.item" /></template></code></pre>
        </div>
      </div>
    </div>

    <span v-if="copyShown" :class="styles.srOnly" role="status" aria-live="polite">{{
      copied ? announcement : ''
    }}</span>
  </div>
</template>
