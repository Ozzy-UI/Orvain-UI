import { useCallback, useEffect, useRef, useState } from 'react';

/** The text of a polite live region and the function that writes to it (one sentence at a time, a beat after the last). Render it with the shared `<LiveRegion message={text} aria-atomic="true" />`. */
export function useUploadSay(): { say: (message: string) => void; text: string } {
  const [text, setText] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const say = useCallback((message: string) => {
    clearTimeout(timer.current);
    setText('');
    timer.current = setTimeout(() => setText(message), 60);
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);
  return { say, text };
}
