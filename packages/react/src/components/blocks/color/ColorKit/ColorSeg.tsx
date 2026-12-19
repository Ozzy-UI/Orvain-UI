import type { CSSProperties, FocusEvent, PointerEvent, ReactNode } from 'react';
import type { IconSource } from '@orvain/icons';
import { SegmentedControl } from '../../../SegmentedControl';
import { useColorRoot } from './ColorRoot';

/* ── segmented capsule ────────────────────────────────────────────────── */

export interface SegItem {
  k: string;
  label?: string | undefined;
  /** A glyph before the label (a registry icon, a definition, or any node such as a paint swatch). */
  icon?: IconSource | ReactNode | undefined;
  /** Accessible name when the item shows no text. */
  aria?: string | undefined;
  tip?: string | undefined;
}

export interface ColorSegProps { label: string; items: SegItem[]; value: string; onChange: (k: string) => void; className?: string; style?: CSSProperties }

/**
 * A segmented capsule (APG radio group) with a thumb that slides: the library's
 * SegmentedControl (36px) spanning its row, items sharing the width equally, with the kit's tip
 * layer shown on hover and keyboard focus for the items that carry one.
 */
export function ColorSeg({ label, items, value, onChange, className, style }: ColorSegProps) {
  const { showTip, hideTip } = useColorRoot();
  const tipOf = (target: EventTarget) => {
    const btn = (target as HTMLElement).closest<HTMLElement>('[data-value]');
    const text = btn ? items.find((it) => it.k === btn.dataset.value)?.tip : undefined;
    return btn && text ? { btn, text } : null;
  };
  return (
    <SegmentedControl
      size="36"
      fullWidth
      pill
      aria-label={label}
      {...(className ? { className } : {})}
      {...(style ? { style } : {})}
      items={items.map((it) => ({ value: it.k, ...(it.label ? { label: it.label } : {}), ...(it.icon ? { icon: it.icon } : {}), ...(it.aria ? { 'aria-label': it.aria } : {}) }))}
      value={value}
      onValueChange={onChange}
      onPointerOver={(e: PointerEvent<HTMLDivElement>) => {
        const hit = tipOf(e.target);
        if (hit) showTip(hit.btn, 450, hit.text);
      }}
      onPointerOut={() => hideTip()}
      onFocus={(e: FocusEvent<HTMLDivElement>) => {
        const hit = tipOf(e.target);
        if (hit && (e.target as HTMLElement).matches(':focus-visible')) showTip(hit.btn, 250, hit.text);
      }}
      onBlur={() => hideTip()}
    />
  );
}
