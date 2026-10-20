/**
 * Light-dismiss for open surfaces (menus, popovers, listboxes, dialogs):
 * a pointer press outside, Escape, or focus moving outside closes them.
 *
 * Open surfaces form a stack in the order they open. Escape only closes the
 * top one, so a menu inside a dialog closes before the dialog. A press or
 * focus inside a surface that opened later (a submenu, or a popover portalled
 * out of its parent) counts as inside every surface below it, so it never
 * closes the parent.
 *
 * Containment uses `composedPath()`, so presses inside shadow roots count
 * as inside the host that owns them.
 */

export type DismissReason = 'outside' | 'escape' | 'focusout';

/**
 * Why an overlay (modal, drawer, sheet, popover, lightbox) asked to close:
 * its Cancel button, Escape, a press outside it, or its × / other close action.
 */
export type OverlayCloseReason = 'cancel' | 'escape' | 'outside' | 'close';

/** Second argument of an overlay's `onOpenChange` / `openChange`. */
export interface OverlayOpenChangeDetails {
  reason: OverlayCloseReason;
}

export interface DismissLayerOptions {
  /** Elements that count as inside: the surface, its trigger, portalled parts. Read on every event. */
  getElements: () => Iterable<Element | null | undefined>;
  /** Asks the owner to close. The layer stays registered until its remove function runs. */
  onDismiss: (reason: DismissReason, event: Event) => void;
  /** Close on a pointer press outside. Default `true`. */
  outsidePress?: boolean | undefined;
  /** Close on Escape while this is the top layer. Default `true`. */
  escapeKey?: boolean | undefined;
  /** Close when focus moves outside. Default `false` (menus and listboxes keep focus on their trigger). */
  focusOut?: boolean | undefined;
}

interface Layer {
  options: DismissLayerOptions;
}

const layers: Layer[] = [];

function layerContains(layer: Layer, path: readonly unknown[]): boolean {
  for (const el of layer.options.getElements()) {
    if (el && path.includes(el)) return true;
  }
  return false;
}

/** Inside this layer or inside any layer stacked above it. */
function isInside(index: number, path: readonly unknown[]): boolean {
  for (let i = index; i < layers.length; i += 1) {
    if (layerContains(layers[i]!, path)) return true;
  }
  return false;
}

function dismissOutside(event: Event, reason: 'outside' | 'focusout') {
  const path = event.composedPath();
  // Top down, on a snapshot: a dismissed layer may remove itself synchronously.
  const snapshot = layers.slice();
  for (let i = snapshot.length - 1; i >= 0; i -= 1) {
    const layer = snapshot[i]!;
    const enabled = reason === 'outside' ? layer.options.outsidePress !== false : layer.options.focusOut === true;
    if (!enabled) continue;
    const index = layers.indexOf(layer);
    if (index === -1 || isInside(index, path)) continue;
    layer.options.onDismiss(reason, event);
  }
}

function onPointerDown(event: Event) {
  dismissOutside(event, 'outside');
}

function onFocusIn(event: Event) {
  dismissOutside(event, 'focusout');
}

function onKeyDown(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.defaultPrevented || event.isComposing) return;
  const top = layers[layers.length - 1];
  if (!top || top.options.escapeKey === false) return;
  // Keeps a native <dialog> underneath from also treating it as cancel.
  event.preventDefault();
  top.options.onDismiss('escape', event);
}

function listen() {
  document.addEventListener('pointerdown', onPointerDown, true);
  document.addEventListener('focusin', onFocusIn, true);
  document.addEventListener('keydown', onKeyDown);
}

function unlisten() {
  document.removeEventListener('pointerdown', onPointerDown, true);
  document.removeEventListener('focusin', onFocusIn, true);
  document.removeEventListener('keydown', onKeyDown);
}

/**
 * Registers an open surface on the dismiss stack; returns the function that
 * removes it (call it when the surface closes or unmounts).
 */
export function addDismissLayer(options: DismissLayerOptions): () => void {
  if (typeof document === 'undefined') return () => {};
  const layer: Layer = { options };
  layers.push(layer);
  if (layers.length === 1) listen();
  return () => {
    const index = layers.indexOf(layer);
    if (index === -1) return;
    layers.splice(index, 1);
    if (layers.length === 0) unlisten();
  };
}
