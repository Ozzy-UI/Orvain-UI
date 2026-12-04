import { forwardRef, useImperativeHandle, useRef, type KeyboardEvent } from 'react';
import { OtpInput } from '../../../OtpInput';
import { styles, useT } from './shell';

export type CodeState = 'idle' | 'err' | 'ok' | 'chk';
export interface CodeCellsHandle {
  focus: (i?: number) => void;
}
export interface CodeCellsProps {
  /** Six cells: a digit or ''. */
  cells: readonly string[];
  onCells: (next: string[]) => void;
  /** Fired when the sixth digit lands (typed, pasted or filled). */
  onComplete?: (code: string) => void;
  /** Enter with fewer than six. */
  onShort?: () => void;
  /** Typing after an error. */
  onEdit?: () => void;
  state?: CodeState;
  /** Bumps to play the one shake. */
  shake?: number;
  label: string;
  describedBy?: string | undefined;
}

/** Six code cells (the approved Code direction), built on OtpInput: auto-advance, Backspace steps back, arrows/Home/End move, paste fills all six, it submits by itself on the sixth digit. */
export const CodeCells = forwardRef<CodeCellsHandle, CodeCellsProps>(function CodeCells({ cells, onCells, onComplete, onShort, onEdit, state = 'idle', shake = 0, label, describedBy }, ref) {
  const t = useT();
  const group = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => ({
    focus: (i) => {
      const els = group.current?.querySelectorAll('input');
      if (!els?.length) return;
      const k = i ?? [...els].findIndex((el) => !el.value);
      els[k < 0 ? els.length - 1 : k]?.focus();
    },
  }));
  const value = cells.join('');
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'Enter') return;
    e.preventDefault();
    if (value.length === cells.length) onComplete?.(value);
    else onShort?.();
  };
  return (
    <div ref={group} className={styles.otp}>
      <OtpInput
        size={48}
        cellLabel={(n) => t('data.signIn.digitN', { n })}
        separatorAfter={3}
        length={cells.length}
        showFooter={false}
        value={value}
        error={state === 'err'}
        valid={state === 'ok'}
        busy={state === 'chk'}
        shake={shake}
        aria-label={label}
        {...(describedBy ? { 'aria-describedby': describedBy } : {})}
        onKeyDown={onKeyDown}
        onValueChange={(v) => {
          if (state === 'err') onEdit?.();
          onCells(cellsOf(v));
        }}
        {...(onComplete ? { onComplete } : {})}
      />
    </div>
  );
});

export const EMPTY_CELLS = ['', '', '', '', '', ''] as const;
export const cellsOf = (code: string) => [...code].slice(0, 6).concat(['', '', '', '', '', '']).slice(0, 6);
