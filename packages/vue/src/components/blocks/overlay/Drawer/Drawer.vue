<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { focusDialogInitial, trapFocus, type OverlayOpenChangeDetails } from '@orvain/utils';
import CloseButton from '../../../../internal/CloseButton.vue';
import DialogFooter from '../../../../internal/DialogFooter.vue';
import IconTile from '../../../IconTile/IconTile.vue';
import Scrim from '../../../Scrim/Scrim.vue';
import styles from '@orvain/styles/components/blocks/overlay/Drawer/Drawer.module.css';
import { useNativeClose } from '../Modal/nativeClose';
import { useBackdropDismiss } from '../Modal/backdropDismiss';
import { playExit } from '../../../../internal/exitAnimation';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';
import type { InitialFocus } from '../Modal/Modal.vue';

export type DrawerSide = 'right' | 'left' | 'top' | 'bottom';
/** Figma "Drawer Header [1.0]" Size axis — Small (title only, 64px) / Large (title + description). */
export type DrawerHeaderSize = 'sm' | 'lg';
/** Figma "Drawer Footer [1.0]" Basic Fit (buttons hug their label) / Basic Stretch (buttons share the width). */
export type DrawerFooterLayout = 'fit' | 'stretch';
/** Panel width for left/right drawers: sm 400 (forms) · md 480 · lg 560 (records) · xl 720 (record with activity). */
export type DrawerSize = 'sm' | 'md' | 'lg' | 'xl';
/** 'docked' (flush to its edge, default) or 'floating' (inset rounded card; docked under 768px).
 *  With side="bottom", 'floating' is the bottom sheet at every width: 8px inset, radius 20,
 *  as tall as its content. */
export type DrawerAppearance = 'docked' | 'floating';

export interface DrawerProps {
  /** Controlled open state (`v-model:open`). */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  title?: string;
  /** Shown under the title (Figma Size=Large). Linked to the drawer via aria-describedby. */
  description?: string;
  /** Figma Drawer Header Size. Defaults to 'lg' when a description is given, else 'sm'. */
  headerSize?: DrawerHeaderSize;
  /** Figma Fancy=Yes — adds the soft drop shadow to the Large Left Icon circle. */
  fancy?: boolean;
  /** Figma Drawer Footer Type=Information — short note with an info-circle glyph at the footer start. */
  footerNote?: string;
  /** Figma Drawer Footer Basic Fit ('fit', default) or Basic Stretch ('stretch': actions share the footer width). */
  footerLayout?: DrawerFooterLayout;
  side?: DrawerSide;
  /** Panel width for left/right drawers: 'sm' 400px, 'md' 480px, 'lg' 560px, 'xl' 720px,
   *  always capped at the viewport and full width under 768px. Omitted: 420px on tablets,
   *  560px on desktop. Set the width here, not through `class`. */
  size?: DrawerSize;
  /** 'docked' (default) sits flush to its edge; 'floating' sits 12px (16px from 1024px)
   *  from the top, bottom and its edge as a rounded, bordered card. Docked under 768px. */
  appearance?: DrawerAppearance;
  /** Small muted line above the title for breadcrumb or status context ("Project / In review").
   *  The `headerContext` slot overrides it. */
  headerContext?: string;
  showCloseButton?: boolean;
  dismissOnBackdrop?: boolean;
  /** Where focus goes on open: an element (a template ref) or a CSS selector inside the drawer.
   *  Defaults to the first form field, else the first control other than the ×, else
   *  the drawer itself (WAI-ARIA APG dialog pattern). */
  initialFocus?: InitialFocus;
  /** Shows the drawer inside its nearest positioned parent (a block's screen, a phone stage)
   *  instead of over the window: the Scrim and the panel fill and size by that box. Focus is
   *  kept inside, Escape and a press on the scrim still ask to close. */
  contained?: boolean;
  /** A 36×4 grabber at the top of the panel (bottom sheets). Decorative. */
  handle?: boolean;
}

// The root is a <Transition>, which does not pass attributes on: the <dialog> takes them
// (class, aria-label, listeners), as the React Drawer spreads its rest props.
defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<DrawerProps>(), {
  open: undefined,
  defaultOpen: false,
  fancy: false,
  footerLayout: 'fit',
  side: 'right',
  appearance: 'docked',
  showCloseButton: true,
  dismissOnBackdrop: true,
  contained: false,
  handle: false,
});

const emit = defineEmits<{
  /** The drawer asks to close, with why: `'close'` (×), `'escape'` or `'outside'` (backdrop). */
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean, details: OverlayOpenChangeDetails): void;
}>();

const slots = defineSlots<{
  /** Footer slot — typically action buttons — mirrors the React `footer` prop. */
  footer?(): unknown;
  /** Footer start slot — Checkbox / Toggle / Stepper / Link Button content — mirrors the React `footerStart` prop. */
  footerStart?(): unknown;
  /** Figma Type=Left Icon glyph (24px, decorative) — mirrors the React `icon` prop. */
  icon?(): unknown;
  /** Body content — mirrors the React `children` prop. */
  default?(): unknown;
  /** Overrides `title` inside the labelled heading. */
  title?(): unknown;
  /** Overrides `description` (still the aria-describedby target). */
  description?(): unknown;
  /** Overrides `footerNote` next to the info glyph. */
  footerNote?(): unknown;
  /** Icon buttons shown in the header just before the × — mirrors the React `headerActions` prop.
   *  They take the ×'s 24px box; give each an accessible name. */
  headerActions?(): unknown;
  /** Context line above the title — mirrors the React `headerContext` prop. */
  headerContext?(): unknown;
}>();

const dialogRef = ref<HTMLDialogElement | null>(null);
const uid = useId();
const titleId = `ods-drawer-title-${uid}`;
const descId = `ods-drawer-desc-${uid}`;
// Slot presence isn't reactive, so these are read at render time.
const hasTitle = () => Boolean(props.title) || Boolean(slots.title);
const hasDescription = () => Boolean(props.description) || Boolean(slots.description);
const hasFooterNote = () => Boolean(props.footerNote) || Boolean(slots.footerNote);
const hasHeaderContext = () => Boolean(props.headerContext) || Boolean(slots.headerContext);
const size = (): DrawerHeaderSize => props.headerSize ?? (hasDescription() ? 'lg' : 'sm');
// Fall back to a static description when no title is supplied so the drawer
// always has an accessible name.
const ariaLabel = () => (hasTitle() ? undefined : (props.description || 'Drawer'));

const rootClass = computed(() =>
  clsx(
    styles.root,
    props.contained && styles.contained,
    styles[`side-${props.side}` as keyof typeof styles],
    props.size && styles[`size-${props.size}` as keyof typeof styles],
    props.appearance === 'floating' && styles.floating,
  ),
);

const [isOpen, requestClose] = useOverlayOpen({
  open: () => props.open,
  defaultOpen: props.defaultOpen,
  onOpenChange: (open, details) => {
    emit('update:open', open);
    emit('openChange', open, details);
  },
  name: 'Drawer',
});
const { close: closeOwn, onNativeClose } = useNativeClose(() => requestClose('close'));

// Two-phase open/close so the slide-out Transition actually gets to play; see
// Dialog.vue for the same pattern. Previously el.close() ran synchronously in
// the watcher and dropped [open], hiding the drawer before the leave styles ran.
const visible = ref(isOpen.value);
// Contained: the dialog renders [open] from the patch that opens it until its exit ends,
// so its content is laid out (and can measure or take focus) when it mounts.
const shownInPlace = ref(props.contained && isOpen.value);
function openNative() {
  const el = dialogRef.value;
  if (!el) return;
  if (props.contained) {
    // Shown in place (not the top layer), so it lays out in its parent. Content that
    // already put focus inside keeps it.
    if (!el.open) el.setAttribute('open', '');
    if (!el.contains(document.activeElement)) focusDialogInitial(el, props.initialFocus);
    return;
  }
  if (el.open) return;
  try { el.showModal(); } catch { el.setAttribute('open', ''); }
  focusDialogInitial(el, props.initialFocus);
}

// Contained: not a top-layer modal, so keep Tab inside it here.
let releaseTrap: (() => void) | null = null;
watch(
  () => [isOpen.value, props.contained, dialogRef.value] as const,
  ([open, contained, el]) => {
    releaseTrap?.();
    releaseTrap = open && contained && el ? trapFocus(el) : null;
  },
  { immediate: true },
);
onBeforeUnmount(() => releaseTrap?.());

// A dialog shown in place gets no cancel event from Escape.
function handleKeydown(event: KeyboardEvent) {
  if (!props.contained || event.key !== 'Escape' || event.defaultPrevented) return;
  event.preventDefault();
  event.stopPropagation();
  requestClose('escape');
}
function closeNative() {
  const el = dialogRef.value;
  if (!el || !el.open) return;
  closeOwn(el);
}
// Render the content first, then showModal(): calling it while v-show still
// hides the dialog leaves keyboard focus on <body>.
async function show() {
  visible.value = true;
  if (props.contained) shownInPlace.value = true;
  await nextTick();
  openNative();
}
watch(isOpen, (open) => {
  if (open) show();
  else { visible.value = false; }
});
onMounted(() => {
  if (isOpen.value) show();
});
// Exit: [data-closing] plays the module CSS exit (panel + backdrop) before
// v-show hides the dialog; the entrance is the module CSS animation alone.
let cancelExit: (() => void) | null = null;
function onLeave(el: Element, done: () => void) {
  const dialog = el as HTMLElement;
  cancelExit = playExit(dialog, 'data-closing', done, dialog.querySelector('[data-part="surface"]'));
}
function onLeaveCancelled() {
  cancelExit?.();
  cancelExit = null;
}
function onAfterLeave() {
  closeNative();
  shownInPlace.value = false;
}

// A press that starts and ends on the backdrop closes (Escape is the keyboard way).
useBackdropDismiss(dialogRef, () => requestClose('outside'), { enabled: () => props.dismissOnBackdrop });

function handleCancel(event: Event) {
  event.preventDefault();
  requestClose('escape');
}
</script>

<template>
  <Transition :css="false" @leave="onLeave" @leave-cancelled="onLeaveCancelled" @after-leave="onAfterLeave">
    <!-- eslint-disable-next-line vuejs-accessibility/no-static-element-interactions -- a native dialog; Escape is handled here when contained -->
    <dialog
      v-show="visible"
      v-bind="$attrs"
      ref="dialogRef"
      :open="shownInPlace ? true : undefined"
      :class="rootClass"
      :aria-labelledby="hasTitle() ? titleId : undefined"
      :aria-describedby="hasTitle() && hasDescription() ? descId : undefined"
      :aria-label="($attrs['aria-label'] as string | undefined) ?? ariaLabel()"
      :aria-modal="contained ? true : undefined"
      @close="onNativeClose"
      @cancel="handleCancel"
      @keydown="handleKeydown"
    >
      <Scrim v-if="contained" :class="styles.scrim" />
      <div :class="styles.surface" data-part="surface">
        <span v-if="handle" :class="styles.handle" aria-hidden="true" data-part="handle" />
        <header
          v-if="hasTitle() || showCloseButton || $slots.headerActions || hasHeaderContext()"
          :class="clsx(styles.header, size() === 'lg' && styles.headerLarge)"
          data-part="header"
        >
          <!-- Figma Key Icons [1.0] through IconTile: Small = bare 24px glyph,
               Large = Stroke × Large (48px circle); Fancy=No drops the shadow. -->
          <IconTile
            v-if="$slots.icon"
            :appearance="size() === 'lg' ? 'outline' : 'bare'"
            size="lg"
            :class="clsx(styles.leadIcon, size() === 'lg' && !fancy && styles.leadIconFlat)"
          ><slot name="icon" /></IconTile>
          <div :class="styles.text">
            <p v-if="hasHeaderContext()" :class="styles.context"><slot name="headerContext">{{ headerContext }}</slot></p>
            <h2 v-if="hasTitle()" :id="titleId" :class="styles.title"><slot name="title">{{ title }}</slot></h2>
            <p v-if="hasDescription()" :id="descId" :class="styles.desc"><slot name="description">{{ description }}</slot></p>
          </div>
          <div v-if="$slots.headerActions" :class="styles.headerActions">
            <slot name="headerActions" />
            <CloseButton
              v-if="showCloseButton"
              size="2xs"
              :glyph="16"
              data-dialog-close=""
              @click="requestClose('close')"
            />
          </div>
          <CloseButton
            v-else-if="showCloseButton"
            size="2xs"
            :glyph="16"
            data-dialog-close=""
            @click="requestClose('close')"
          />
        </header>
        <div :class="styles.body" data-part="body"><slot /></div>
        <DialogFooter
          v-if="$slots.footer || $slots.footerStart || hasFooterNote()"
          :typed="Boolean($slots.footerStart) || hasFooterNote()"
          :has-note="hasFooterNote()"
          :has-actions="Boolean($slots.footer)"
          :layout="footerLayout"
        >
          <template #note><slot name="footerNote">{{ footerNote }}</slot></template>
          <template #start><slot name="footerStart" /></template>
          <template #actions><slot name="footer" /></template>
        </DialogFooter>
      </div>
    </dialog>
  </Transition>
</template>
