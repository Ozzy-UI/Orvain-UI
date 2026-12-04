import { useEffect, useRef, useState } from 'react';
import { snapSliderValue } from '@orvain/utils';
import styles from '@orvain/styles/components/Slider/SliderTrack.module.css';


export interface SliderFieldsProps {
  values: readonly number[];
  /** Accessible name of each field (the thumb it is bound to). */
  labels: readonly string[];
  min: number;
  max: number;
  step: number;
  disabled?: boolean | undefined;
  /** Fields show the value but cannot be edited (read-only inputs, still focusable). */
  readOnly?: boolean | undefined;
  /** A typed value, snapped to the step and clamped to min / max; the owner clamps it to its partner. */
  onCommit: (index: number, value: number) => void;
}

/** One number field per thumb (`editable`): commits on Enter or blur, Escape puts the value back. */
export function SliderFields({ values, labels, min, max, step, disabled, readOnly, onCommit }: SliderFieldsProps) {
  return (
    <div className={styles.fields}>
      {values.map((v, i) => (
        <SliderField key={i} value={v} label={labels[i] ?? ''} min={min} max={max} step={step} disabled={disabled} readOnly={readOnly} onCommit={(n) => onCommit(i, n)} />
      ))}
    </div>
  );
}

function SliderField({ value, label, min, max, step, disabled, readOnly, onCommit }: { value: number; label: string; min: number; max: number; step: number; disabled?: boolean | undefined; readOnly?: boolean | undefined; onCommit: (n: number) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const cancelled = useRef(false);
  const [text, setText] = useState(String(value));
  useEffect(() => {
    if (document.activeElement !== input.current) setText(String(value));
  }, [value]);
  const done = () => {
    if (cancelled.current) {
      cancelled.current = false;
      setText(String(value));
      return;
    }
    if (readOnly) {
      setText(String(value));
      return;
    }
    const raw = Number(text.replace(/[^\d.-]/g, ''));
    if (text.trim() === '' || !Number.isFinite(raw)) {
      setText(String(value));
      return;
    }
    const n = snapSliderValue(raw, min, max, step);
    if (n !== value) onCommit(n);
    setText(String(n));
  };
  return (
    <label className={styles.fld}>
      <input
        ref={input}
        inputMode="decimal"
        aria-label={label}
        value={text}
        disabled={disabled}
        readOnly={readOnly && !disabled}
        aria-readonly={readOnly && !disabled ? true : undefined}
        onChange={(e) => setText(e.target.value)}
        onBlur={done}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            done();
          } else if (e.key === 'Escape') {
            cancelled.current = true;
            setText(String(value));
            input.current?.blur();
          }
        }}
      />
    </label>
  );
}
