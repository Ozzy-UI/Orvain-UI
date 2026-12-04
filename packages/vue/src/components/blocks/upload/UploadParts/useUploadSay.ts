import { onBeforeUnmount, ref } from 'vue';

/** The text of a polite live region and the function that writes to it (one sentence at a time, a beat after the last). Render it with the shared `<LiveRegion :message="text" aria-atomic="true" />`. */
export function useUploadSay() {
  const text = ref('');
  let timer: ReturnType<typeof setTimeout> | undefined;
  const say = (message: string) => {
    clearTimeout(timer);
    text.value = '';
    timer = setTimeout(() => (text.value = message), 60);
  };
  onBeforeUnmount(() => clearTimeout(timer));
  return { say, text };
}
