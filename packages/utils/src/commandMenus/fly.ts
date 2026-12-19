/**
 * Flies a copy of `from` to `to` inside `host` (an app tile into the field as a scope token).
 * The copy lives in the block so the block's own colour variables still apply. Browser-only;
 * a no-op without layout. Calls `done` when it lands.
 */
export function cmFlyMark(
  from: HTMLElement,
  to: HTMLElement,
  host: HTMLElement,
  className: string,
  done?: () => void,
) {
  const a = from.getBoundingClientRect();
  const b = to.getBoundingClientRect();
  if (!a.width || !b.width) {
    done?.();
    return;
  }
  const fly = document.createElement('div');
  fly.className = className;
  fly.setAttribute('aria-hidden', 'true');
  const clone = from.cloneNode(true) as HTMLElement;
  clone.style.width = `${a.width}px`;
  clone.style.height = `${a.height}px`;
  fly.append(clone);
  fly.style.left = `${a.left}px`;
  fly.style.top = `${a.top}px`;
  host.append(fly);
  let landed = false;
  const land = () => {
    if (landed) return;
    landed = true;
    fly.remove();
    done?.();
  };
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      fly.style.transform = `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})`;
    }),
  );
  fly.addEventListener('transitionend', land, { once: true });
  // A safety net if transitionend never fires: the transition's own duration
  // (from the motion token in the sheet), plus one frame.
  const secs = parseFloat(getComputedStyle(fly).transitionDuration) || 0;
  setTimeout(land, secs * 1000 + 16);
}
