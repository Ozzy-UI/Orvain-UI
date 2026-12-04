import { useCallback, useEffect, useRef, useState } from 'react';
import { COPY_DONE_MS, writeClipboard } from '@orvain/utils';

/**
 * Copies text and holds `done` for the library's one copy time (1.6s), for
 * IconButton / FlatButton `copy` and the blocks that confirm a copy their own
 * way (a row that says "Copied"). `value` is the last text copied.
 */
export function useCopyDone(ms: number = COPY_DONE_MS): { done: boolean; value: string; copy: (text: string) => void } {
  const [state, setState] = useState({ done: false, value: '' });
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const copy = useCallback(
    (text: string) => {
      writeClipboard(text);
      setState({ done: true, value: text });
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setState((s) => ({ ...s, done: false })), ms);
    },
    [ms],
  );
  return { done: state.done, value: state.value, copy };
}
