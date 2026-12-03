import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TooltipTrigger } from '@orvain/react';
import { iconInfoCircle, type IconDefinition } from '@orvain/icons';

export const EASE = 'cubic-bezier(.22,1,.36,1)';
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Draws an Orvain icon definition inline, at the size of the surrounding text. */
export function Glyph({ icon, size = 20 }: { icon: IconDefinition; size?: number }) {
  return (
    <svg
      className="glyph"
      width={size}
      height={size}
      viewBox={icon.viewBox}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: icon.body }}
    />
  );
}

/** True once the element has scrolled into view (and stays true). */
export function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [seen]);
  return [ref, seen] as const;
}

/** A number that counts up to its value once it is on screen (800ms). */
export function CountUp({ value, format, duration = 800 }: { value: number; format: (n: number) => string; duration?: number }) {
  const [ref, seen] = useInView<HTMLSpanElement>();
  const [shown, setShown] = useState(() => (reducedMotion() ? value : 0));
  useEffect(() => {
    if (!seen) return;
    if (reducedMotion()) {
      setShown(value);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(value * easeOut(t));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, value, duration]);
  return (
    <span ref={ref} aria-label={format(value)}>
      <span aria-hidden="true">{format(shown)}</span>
    </span>
  );
}

/** Card title row: the title, an optional info tooltip, and trailing actions. */
export function CardHead({ title, sub, info, children }: { title: string; sub?: ReactNode; info?: string; children?: ReactNode }) {
  return (
    <div className="card-head">
      <div className="card-title">
        <div className="title-row">
          <h2>{title}</h2>
          {info && <InfoTip text={info} label={`About ${title}`} />}
        </div>
        {sub && <p className="sub">{sub}</p>}
      </div>
      {children && <div className="card-actions">{children}</div>}
    </div>
  );
}

export function InfoTip({ text, label }: { text: string; label: string }) {
  return (
    <TooltipTrigger content={text} size="xs" side="top" wrapperClassName="info-wrap">
      <button type="button" className="info" aria-label={label}>
        <Glyph icon={iconInfoCircle} size={18} />
      </button>
    </TooltipTrigger>
  );
}
