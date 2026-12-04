<script setup lang="ts">
import { nextTick, onBeforeUnmount, onMounted, ref, useId, watch } from 'vue';
import { clsx } from 'clsx';
import { focusDialogInitial, trapFocus, type OverlayOpenChangeDetails } from '@orvain/utils';
import CloseButton from '../../../../internal/CloseButton.vue';
import DialogFooter from '../../../../internal/DialogFooter.vue';
import ModalStatusIcon from '../ModalStatusIcon/ModalStatusIcon.vue';
import Scrim from '../../../Scrim/Scrim.vue';
import styles from '@orvain/styles/components/blocks/overlay/Modal/Modal.module.css';
import { useNativeClose } from './nativeClose';
import { useBackdropDismiss } from './backdropDismiss';
import { playExit } from '../../../../internal/exitAnimation';
import { useOverlayOpen } from '../../../../internal/useOverlayOpen';


/** Figma "Status Modals" Type axis — drives the 40×40 icon tile in the header. */
export type ModalTone = 'error' | 'warning' | 'success' | 'info';


/** Figma "Status Modals" Alignment axis — Left Content / Centered Content. */
export type ModalAlign = 'left' | 'center';

/** Figma "Modal Header [1.0]" Size axis — Medium (80) / Small (56). */
export type ModalHeaderSize = 'md' | 'sm';

/** Figma "Modal Footer [1.0]" Basic Fit (buttons hug their label) / Basic Stretch (buttons share the width). */
export type ModalFooterLayout = 'fit' | 'stretch';

/** Card width: sm 400 · md 480 · lg 640 · xl 880 (two-column record). Omitted: Figma's 440. */
export type ModalSize = 'sm' | 'md' | 'lg' | 'xl';

/** 'default' (Figma Status Modals: white card, 20px padding, ruled 72px footer that sizes its
 *  buttons) or 'status' (the blocks' status dialog: lifted card, 24px padding, 17/700 title,
 *  44px status tile, auto-height footer that leaves its buttons as they are). */
export type ModalLook = 'default' | 'status';

/** Where a dialog puts focus when it opens: an element (a template ref), or a CSS selector inside the dialog. */
export type InitialFocus = HTMLElement | string | null;

export interface ModalProps {
  /** Controlled open state (`v-model:open`) — uses HTMLDialogElement.showModal() / close(). */
  open?: boolean;
  /** Initial open state for uncontrolled use. Ignored when `open` is provided. */
  defaultOpen?: boolean;
  /** Title shown in the header. Required for a11y. */
  title: string;
  /** Optional description below the title. Linked to the dialog via aria-describedby. */
  description?: string;
  /** Status tone — renders Figma's 40×40 icon tile before the title. No tile when omitted. */
  tone?: ModalTone;
  /** Card width: 'sm' 400px, 'md' 480px, 'lg' 640px, 'xl' 880px (two-column record),
   *  always capped at the viewport minus 32px. Omitted: Figma's 440px. Set the width
   *  here, not through `class`. */
  size?: ModalSize;
  /** Small muted line above the title for breadcrumb or status context ("Project / In review").
   *  The `headerContext` slot overrides it. */
  headerContext?: string;
  /** Header layout — 'left' (Figma Left Content, default) or 'center' (Centered Content). */
  align?: ModalAlign;
  /** Opts into the Figma "Modal Header [1.0]" layout: 'md' (title + description, 40px
   *  circle icon) or 'sm' (title only, bare 24px icon), with a bottom rule. Omit for the
   *  Status Modals layout (default). */
  headerSize?: ModalHeaderSize;
  /** Figma Modal Footer Type=Information — short note with an info-circle glyph at the footer start. */
  footerNote?: string;
  /** Figma Modal Footer Basic Fit ('fit', default) or Basic Stretch ('stretch': actions share the footer width). */
  footerLayout?: ModalFooterLayout;
  /** ARIA role. Use 'alertdialog' for questions that need an explicit answer. Defaults to 'dialog'. */
  role?: 'dialog' | 'alertdialog';
  /** Show a close (×) button in the header. Defaults to true. */
  showCloseButton?: boolean;
  /** Allow backdrop-click to close. Defaults to true. */
  dismissOnBackdrop?: boolean;
  /** Where focus goes on open: an element (a template ref) or a CSS selector inside the dialog.
   *  Defaults to the first form field, else the first control other than the ×, else
   *  the dialog itself (WAI-ARIA APG dialog pattern). */
  initialFocus?: InitialFocus;
  /** Shows the dialog inside its nearest positioned parent (a block's screen, a phone stage)
   *  instead of over the window: the Scrim and the card fill and size by that box. Focus is
   *  kept inside, Escape and a press on the scrim still ask to close. */
  contained?: boolean;
  /** Card look: 'default' (Figma Status Modals) or 'status' (the blocks' status dialog). */
  look?: ModalLook;
  /** With `contained`: under 520px of its container the card becomes a floating bottom sheet
   *  (8px from the edges, full width). */
  sheet?: boolean;
}

const props = withDefaults(defineProps<ModalProps>(), {
  open: undefined,
  defaultOpen: false,
  align: 'left',
  footerLayout: 'fit',
  role: 'dialog',
  showCloseButton: true,
  dismissOnBackdrop: true,
  contained: false,
  look: 'default',
  sheet: false,
});

const emit = defineEmits<{
  /** The dialog asks to close, with why: `'close'` (×), `'escape'` or `'outside'`
   *  (backdrop). Wrappers with a Cancel button report `'cancel'`. */
  (e: 'update:open', open: boolean): void;
  (e: 'openChange', open: boolean, details: OverlayOpenChangeDetails): void;
}>();

const slots = defineSlots<{
  /** Footer slot — typically action buttons (right-aligned) — mirrors the React `footer` prop. */
  footer?(): unknown;
  /** Footer start slot — e.g. a "Don't show it again" Checkbox — mirrors the React `footerStart` prop. */
  footerStart?(): unknown;
  /** Replaces the tone's default glyph inside the icon tile (20px) — mirrors the React `icon` prop.
   *  Without `tone` it renders Figma's neutral Left Icon (Modal Icons Type=Default). */
  icon?(): unknown;
  /** Body content — mirrors the React `children` prop. */
  default?(): unknown;
  /** Rich title content; replaces the `title` text inside the same labelled heading. */
  title?(): unknown;
  /** Rich description content; replaces the `description` text (still the aria-describedby target). */
  description?(): unknown;
  /** Rich footer note; replaces the `footerNote` text next to the info glyph. */
  footerNote?(): unknown;
  /** Icon buttons shown in the header just before the × — mirrors the React `headerActions` prop.
   *  They take the ×'s box; give each an accessible name. */
  headerActions?(): unknown;
  /** Context line above the title — mirrors the React `headerContext` prop. */
  headerContext?(): unknown;
  /** Content drawn above the header inside the card — mirrors the React `lead` prop. */
  lead?(): unknown;
}>();

// A slot's presence isn't reactive, so this is read at render time.
const hasFooterNote = () => Boolean(props.footerNote) || Boolean(slots.footerNote);
const hasHeaderContext = () => Boolean(props.headerContext) || Boolean(slots.headerContext);

const dialogRef = ref<HTMLDialogElement | null>(null);

// A per-instance id — a hardcoded id collided across every dialog on the
// page (dialogs stay mounted while closed under v-show), so aria-labelledby
// resolved to whichever <h2 id="ods-dialog-title"> was first in document order.
const uid = useId();
const titleId = `ods-dialog-title-${uid}`;
const descId = `ods-dialog-desc-${uid}`;

const [isOpen, requestClose] = useOverlayOpen({
  open: () => props.open,
  defaultOpen: props.defaultOpen,
  onOpenChange: (open, details) => {
    emit('update:open', open);
    emit('openChange', open, details);
  },
  name: 'Modal',
});
const { close: closeOwn, onNativeClose } = useNativeClose(() => requestClose('close'));

// `visible` drives <Transition>. Opening synchronously calls showModal so the
// dialog gets its native modal layer immediately; closing waits for the leave
// animation to end (via @after-leave) before calling el.close(). Previously
// close() was called synchronously in the watcher, which dropped the [open]
// attribute and hid the element instantly — the leave styles never ran.
const visible = ref(isOpen.value);

// showModal() runs while v-show still has the dialog at display:none, so its
// own initial focus can miss (and would land on the × anyway): place it once
// the dialog is displayed.
function focusInitial() {
  const el = dialogRef.value;
  if (!el || !el.open) return;
  focusDialogInitial(el, props.initialFocus);
}

function openNative() {
  const el = dialogRef.value;
  if (!el || el.open) return;
  try {
    // Contained: shown in place (not the top layer), so it lays out in its parent.
    if (props.contained) el.show();
    else el.showModal();
  } catch {
    el.setAttribute('open', '');
  }
  nextTick(focusInitial);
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

watch(isOpen, (open) => {
  if (open) {
    openNative();
    visible.value = true;
  } else {
    visible.value = false; // triggers Transition leave; onAfterLeave closes
  }
});

onMounted(() => {
  if (isOpen.value) {
    openNative();
    visible.value = true;
  }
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
      ref="dialogRef"
      :role="role"
      :aria-modal="contained ? true : undefined"
      :class="clsx(
        styles.root,
        contained && styles.contained,
        look === 'status' && styles.status,
        contained && sheet && styles.sheet,
        align === 'center' && styles.centered,
        headerSize === 'md' && styles.headerMedium,
        headerSize === 'sm' && styles.headerSmall,
        size && styles[`size-${size}` as keyof typeof styles],
      )"
      :aria-labelledby="titleId"
      :aria-describedby="description || $slots.description ? descId : undefined"
      @close="onNativeClose"
      @cancel="handleCancel"
      @keydown="handleKeydown"
    >
      <Scrim v-if="contained" :class="styles.scrim" />
      <!-- Contained: .place centres the card in the container; otherwise it takes no box. -->
      <div :class="contained ? styles.place : styles.placeInline">
      <div :class="styles.surface" data-part="surface">
        <div v-if="$slots.lead" :class="styles.lead" data-part="lead"><slot name="lead" /></div>
        <header :class="styles.header" data-part="header">
          <!-- Modal Header [1.0]: Modal Icons — 40px circle (Medium) or bare 24px glyph (Small). -->
          <ModalStatusIcon
            v-if="headerSize && (tone || $slots.icon)"
            :type="tone ?? 'default'"
            :container="headerSize === 'md'"
          >
            <template v-if="$slots.icon" #icon><slot name="icon" /></template>
          </ModalStatusIcon>
          <!-- Status Modals tone tile (40px r12, or the status look's 44px r13). -->
          <ModalStatusIcon v-else-if="tone" :type="tone" container shape="tile" :look="look" data-part="icon">
            <template v-if="$slots.icon" #icon><slot name="icon" /></template>
          </ModalStatusIcon>
          <!-- Neutral Left Icon (Modal Icons Type=Default, Container=Yes). -->
          <ModalStatusIcon v-else-if="$slots.icon" type="default" container>
            <template #icon><slot name="icon" /></template>
          </ModalStatusIcon>
          <div :class="styles.text">
            <p v-if="hasHeaderContext()" :class="styles.context"><slot name="headerContext">{{ headerContext }}</slot></p>
            <h2 :id="titleId" :class="styles.title" data-part="title"><slot name="title">{{ title }}</slot></h2>
            <p v-if="description || $slots.description" :id="descId" :class="styles.desc" data-part="description">
              <slot name="description">{{ description }}</slot>
            </p>
          </div>
          <div v-if="$slots.headerActions" :class="styles.headerActions">
            <slot name="headerActions" />
            <CloseButton
              v-if="showCloseButton"
              :class="styles.closeBtn"
              :size="headerSize ? '2xs' : 'xs'"
              :glyph="16"
              data-dialog-close=""
              @click="requestClose('close')"
            />
          </div>
          <CloseButton
            v-else-if="showCloseButton"
            :class="styles.closeBtn"
            :size="headerSize ? '2xs' : 'xs'"
            :glyph="16"
            data-dialog-close=""
            @click="requestClose('close')"
          />
        </header>
        <div v-if="$slots.default" :class="styles.body" data-part="body"><slot /></div>
        <DialogFooter
          v-if="$slots.footer || $slots.footerStart || hasFooterNote()"
          :typed="Boolean($slots.footerStart) || hasFooterNote()"
          :has-note="hasFooterNote()"
          :has-actions="Boolean($slots.footer)"
          :layout="footerLayout"
          rule
          stack
          :look="look"
          :sheet="contained && sheet"
        >
          <template #note><slot name="footerNote">{{ footerNote }}</slot></template>
          <template #start><slot name="footerStart" /></template>
          <template #actions><slot name="footer" /></template>
        </DialogFooter>
      </div>
      </div>
    </dialog>
  </Transition>
</template>
