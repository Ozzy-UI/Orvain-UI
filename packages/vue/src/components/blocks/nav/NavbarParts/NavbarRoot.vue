<script setup lang="ts">
import { computed, onBeforeUnmount, provide, reactive, ref, shallowRef } from 'vue';
import { clsx } from 'clsx';
import { enDataNavbar, type FitState, type NavbarContent, type NavbarImages } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { navbarEnvKey, type NavbarEnv } from './context';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';

export type NavbarLook = 'm0' | 'm1' | 'm2' | 'c0' | 'c1' | 'c2' | 'a0' | 'a1' | 'a2';

/**
 * The container of a navbar block: a size container (`nb`) so the collapse levels
 * and the panels follow the room the block has, not the window; the shared
 * environment (words, announcements, pictures); and the polite live region.
 * Internal to the navbar blocks.
 */
const props = defineProps<{
  look: NavbarLook;
  content: NavbarContent;
  images: NavbarImages;
  /** The stage under the bar: room for the panels. */
  minHeight: number;
}>();
defineSlots<{ default?(): unknown }>();

const t = useMessages(enDataNavbar);
const root = shallowRef<HTMLDivElement | null>(null);
const message = ref('');
const fit = ref<FitState>({ level: '', width: 0, phone: false, sheet: false });
let timer: ReturnType<typeof setTimeout> | undefined;

const say = (m: string) => {
  message.value = '';
  clearTimeout(timer);
  timer = setTimeout(() => {
    message.value = m;
  }, 30);
};

onBeforeUnmount(() => clearTimeout(timer));

const env = reactive({
  t,
  say,
  content: computed(() => props.content),
  images: computed(() => props.images),
  src: (k: string | undefined) => (k ? props.images[k] : undefined),
  root,
  fit,
  setFit: (s: FitState) => {
    fit.value = s;
  },
}) as unknown as NavbarEnv;
provide(navbarEnvKey, env);
</script>

<template>
  <div ref="root" :class="clsx(styles.root, styles[look])" :style="{ '--nb-stage': `${minHeight}px` }">
    <slot />
    <VisuallyHidden live :role="null">{{ message }}</VisuallyHidden>
  </div>
</template>
