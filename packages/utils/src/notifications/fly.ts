import { taReducedMotion } from '../textAreas/store';

/** A motion token read off the element ("420ms" or ".42s" become milliseconds). */
function motionMs(el: Element, token: string, fallback: number): number {
  const raw = getComputedStyle(el).getPropertyValue(token).trim();
  const n = parseFloat(raw);
  if (!Number.isFinite(n)) return fallback;
  return raw.endsWith('ms') ? n : raw.endsWith('s') ? n * 1000 : fallback;
}

/** The standard easing token, so the flight and the flip keep the system's curve. */
const standardEase = (el: Element) => getComputedStyle(el).getPropertyValue('--orvain-motion-easing-standard').trim() || 'ease-out';

/**
 * A snoozed row's face flies into the tab it went to (Later), so you can see
 * where it is now. A copy of the row's lead travels over the page; reduced
 * motion skips the flight. Browser-only: it clones a node that is already
 * drawn and builds no markup.
 */
export function nfFly(root: Element | null, id: string, tab: string) {
  if (!root || taReducedMotion()) return;
  const from = root.querySelector(`[data-nf-row][data-id="${CSS.escape(id)}"] :is([data-nf-lead], [data-feed-lead])`);
  const to = root.querySelector(`[data-nf-tab="${CSS.escape(tab)}"]`);
  if (!from || !to || typeof (from as HTMLElement).animate !== 'function') return;
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width) return;
  const ghost = from.cloneNode(true) as HTMLElement;
  ghost.setAttribute('aria-hidden', 'true');
  ghost.removeAttribute('data-nf-lead');
  ghost.removeAttribute('data-feed-lead');
  ghost.style.cssText = `position:fixed;left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px;z-index:50;pointer-events:none;margin:0`;
  document.body.append(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  const anim = ghost.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${dx}px, ${dy}px)`, opacity: 0 }], { duration: motionMs(root, '--orvain-motion-duration-slowest', 600), easing: standardEase(root), fill: 'forwards' });
  const done = () => ghost.remove();
  anim.onfinish = done;
  anim.oncancel = done;
}

/** Moves each row from where it was to where it is (a row that was read travels down into Earlier). */
export function nfFlip(host: Element, before: ReadonlyMap<string, number>): Map<string, number> {
  const rows = [...host.querySelectorAll<HTMLElement>('[data-nf-row]')];
  const next = new Map<string, number>();
  const reduced = taReducedMotion();
  rows.forEach((r) => {
    const id = r.dataset.id ?? '';
    const top = r.getBoundingClientRect().top;
    next.set(id, top);
    const was = before.get(id);
    if (was == null || reduced || typeof r.animate !== 'function') return;
    const dy = was - top;
    if (Math.abs(dy) > 1) r.animate([{ transform: `translateY(${dy}px)` }, { transform: 'none' }], { duration: motionMs(host, '--orvain-motion-duration-slower', 420), easing: standardEase(host) });
  });
  return next;
}

/** The rows of a feed that can take focus, top to bottom. */
const nfRows = (host: Element) => [...host.querySelectorAll<HTMLElement>('[data-nf-row]')].filter((r) => r.tabIndex >= 0 && !r.closest('[inert]'));

/**
 * The keys of a feed: arrows move between rows, Right steps into a row's own
 * controls, Left and Escape step back; Enter opens, U toggles read, E or
 * Delete archives, H snoozes. Returns true when it handled the key.
 */
export function nfFeedKey(e: { key: string; target: EventTarget | null; metaKey: boolean; ctrlKey: boolean; altKey: boolean; preventDefault: () => void }, host: Element, on: { open: (id: string, row: HTMLElement) => void; read: (id: string) => void; archive: (id: string) => void; escape?: (id: string, row: HTMLElement) => boolean }): boolean {
  const el = e.target as HTMLElement | null;
  if (!el || !host.contains(el)) return false;
  if (el.matches('input, textarea')) return false;
  // A row's open menu (Snooze) has its own keys; they must not move the feed.
  if (el.closest('[role="menu"]')) return false;
  const row = el.closest<HTMLElement>('[data-nf-row]');
  if (!row) return false;
  const onRow = el === row;
  const rows = nfRows(host);
  const ctl = [...row.querySelectorAll<HTMLElement>('button, input')].filter((b) => b.tabIndex === -1 && !b.closest('[inert]') && b.closest('[data-nf-row]') === row);
  const go = (n: HTMLElement | undefined) => {
    e.preventDefault();
    n?.focus({ preventScroll: false });
  };
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    const i = rows.indexOf(row);
    go(rows[Math.max(0, Math.min(rows.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)))]);
    return true;
  }
  if (e.key === 'Home' || e.key === 'End') {
    if (!onRow) return false;
    go(rows[e.key === 'Home' ? 0 : rows.length - 1]);
    return true;
  }
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
    if (!ctl.length) return false;
    const j = ctl.indexOf(el);
    const n = e.key === 'ArrowRight' ? (j < 0 ? 0 : Math.min(j + 1, ctl.length - 1)) : j <= 0 ? -1 : j - 1;
    go(n < 0 ? row : ctl[n]);
    return true;
  }
  const id = row.dataset.id ?? '';
  if (e.key === 'Escape') {
    if (on.escape?.(id, row)) {
      e.preventDefault();
      return true;
    }
    if (!onRow) {
      go(row);
      return true;
    }
    return false;
  }
  if (!onRow || e.metaKey || e.ctrlKey || e.altKey) return false;
  const k = e.key.toLowerCase();
  if (e.key === 'Enter') {
    e.preventDefault();
    on.open(id, row);
    return true;
  }
  if (k === 'u') {
    e.preventDefault();
    on.read(id);
    return true;
  }
  if ((k === 'e' || e.key === 'Delete') && row.querySelector('[data-act="arch"]')) {
    e.preventDefault();
    on.archive(id);
    return true;
  }
  if (k === 'h') {
    const b = row.querySelector<HTMLElement>('[data-act="snz"]');
    if (!b) return false;
    e.preventDefault();
    b.click();
    return true;
  }
  return false;
}
