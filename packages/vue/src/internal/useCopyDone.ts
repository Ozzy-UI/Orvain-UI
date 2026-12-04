import { onBeforeUnmount, ref, type Ref } from 'vue';
import { COPY_DONE_MS, writeClipboard } from '@orvain/utils';

/**
 * Copies text and holds `done` for the library's one copy time (1.6s), for
 * IconButton / FlatButton `copy` and the blocks that confirm a copy their own
 * way (a row that says "Copied"). `value` is the last text copied.
 */
export function useCopyDone(ms: number = COPY_DONE_MS): { done: Ref<boolean>; value: Ref<string>; copy: (text: string) => void } {
  const done = ref(false);
  const value = ref('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  onBeforeUnmount(() => clearTimeout(timer));
  const copy = (text: string) => {
    writeClipboard(text);
    done.value = true;
    value.value = text;
    clearTimeout(timer);
    timer = setTimeout(() => {
      done.value = false;
    }, ms);
  };
  return { done, value, copy };
}
