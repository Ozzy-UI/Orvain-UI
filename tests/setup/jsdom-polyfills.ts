/**
 * Browser APIs that jsdom does not implement but components call at runtime.
 * Shared by the React and Vue test setups so both run against the same DOM.
 * Each stub is the smallest no-op that lets the component mount; behaviour
 * that depends on real layout (positions, sizes) is out of scope for unit tests.
 */
// No imports: this file lives outside the packages, so it can't resolve their node_modules.
const noop = () => {};

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}
class IntersectionObserverStub {
  root = null;
  rootMargin = '';
  thresholds = [];
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return [];
  }
}

const g = globalThis as unknown as Record<string, unknown>;
if (!g.ResizeObserver) g.ResizeObserver = ResizeObserverStub;
if (!g.IntersectionObserver) g.IntersectionObserver = IntersectionObserverStub;

// Tests run as a user with `prefers-reduced-motion: reduce` (so components skip
// exit animations instead of waiting on animationend); every other query is false.
if (!window.matchMedia) {
  window.matchMedia = ((query: string) => ({
    matches: /prefers-reduced-motion:\s*reduce/.test(query),
    media: query,
    onchange: null,
    addListener: noop,
    removeListener: noop,
    addEventListener: noop,
    removeEventListener: noop,
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

// axe-core probes canvas for icon-font ligatures; jsdom only logs "Not implemented".
HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext'];

if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = function scrollIntoView() {};
if (!Element.prototype.scrollTo) Element.prototype.scrollTo = function scrollTo() {};
// No layout in jsdom: everything that isn't under [hidden] counts as rendered.
if (!Element.prototype.checkVisibility)
  Element.prototype.checkVisibility = function checkVisibility(this: Element) {
    return !this.closest('[hidden]');
  };
if (!Element.prototype.hasPointerCapture) Element.prototype.hasPointerCapture = () => false;
if (!Element.prototype.setPointerCapture) Element.prototype.setPointerCapture = function setPointerCapture() {};
if (!Element.prototype.releasePointerCapture)
  Element.prototype.releasePointerCapture = function releasePointerCapture() {};

/*
 * jsdom ships HTMLDialogElement without showModal()/show()/close(). This is a
 * minimal model of what browsers do, and only that, so dialog tests exercise
 * the component's own logic:
 * - showModal() opens and remembers the previously focused element;
 * - Escape on an open modal fires a cancelable `cancel`, then closes unless prevented;
 * - close() closes, fires `close`, and returns focus to the remembered element.
 */
const dialogProto = (globalThis as { HTMLDialogElement?: { prototype: HTMLDialogElement } }).HTMLDialogElement
  ?.prototype;
if (dialogProto && !dialogProto.showModal) {
  type Polyfilled = HTMLDialogElement & { __opener?: HTMLElement | null; __onKey?: (e: KeyboardEvent) => void };
  if (!Object.getOwnPropertyDescriptor(dialogProto, 'open')) {
    Object.defineProperty(dialogProto, 'open', {
      configurable: true,
      get(this: HTMLDialogElement) {
        return this.hasAttribute('open');
      },
      set(this: HTMLDialogElement, v: boolean) {
        if (v) this.setAttribute('open', '');
        else this.removeAttribute('open');
      },
    });
  }
  dialogProto.show = function show(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  dialogProto.showModal = function showModal(this: Polyfilled) {
    if (this.hasAttribute('open')) return;
    this.__opener = document.activeElement as HTMLElement | null;
    this.setAttribute('open', '');
    this.__onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || !this.hasAttribute('open')) return;
      const cancel = new Event('cancel', { cancelable: true });
      if (this.dispatchEvent(cancel)) this.close();
    };
    document.addEventListener('keydown', this.__onKey);
  };
  dialogProto.close = function close(this: Polyfilled) {
    if (!this.hasAttribute('open')) return;
    this.removeAttribute('open');
    if (this.__onKey) document.removeEventListener('keydown', this.__onKey);
    const opener = this.__opener;
    this.__opener = null;
    if (opener?.isConnected) opener.focus();
    this.dispatchEvent(new Event('close'));
  };
}

/*
 * jsdom has no Popover API. Minimal model of the top layer: showPopover() /
 * hidePopover() put an element with a `popover` attribute in and out of it
 * (both throw without the attribute, as browsers do), `:popover-open` matches
 * while it is shown and connected. Positions are not modelled.
 */
const htmlProto = HTMLElement.prototype;
if (typeof htmlProto.showPopover !== 'function') {
  const shown = new WeakSet<Element>();
  const requirePopover = (el: HTMLElement) => {
    if (!el.hasAttribute('popover')) throw new DOMException('Not a popover', 'NotSupportedError');
  };
  htmlProto.showPopover = function showPopover(this: HTMLElement) {
    requirePopover(this);
    shown.add(this);
  };
  htmlProto.hidePopover = function hidePopover(this: HTMLElement) {
    requirePopover(this);
    shown.delete(this);
  };
  const matches = Element.prototype.matches;
  Element.prototype.matches = function matchesWithPopover(this: Element, selectors: string) {
    if (selectors === ':popover-open') return shown.has(this) && this.isConnected;
    return matches.call(this, selectors);
  };
}
