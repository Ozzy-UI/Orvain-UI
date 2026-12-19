<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useAttrs, watch, type Component } from 'vue';
import { clsx } from 'clsx';
import { iconHome01, type IconSource } from '@orvain/icons';
import IconBase from '../../Icon/IconBase.vue';
import TooltipTrigger from '../../Tooltip/TooltipTrigger.vue';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemTrail.module.css';

export interface BreadcrumbItemTrailProps {
  /** The crumb's name. */
  label?: string;
  /** Draw the leading 16px glyph (the house unless `iconName` says otherwise). Defaults to
   *  `true` when `iconName` is given, else `false`. */
  icon?: boolean;
  /** Leading glyph: giving one draws it (unless `:icon="false"`). */
  iconName?: IconSource;
  /** The current page: ink text of 14/600 with `aria-current="page"`. */
  active?: boolean;
  /** `capsule` is the glide look (pill, padding 0/12, no hover wash). */
  shape?: 'default' | 'capsule';
  /** The home crumb: it keeps its lead and hides its label while the trail is narrow. */
  compact?: boolean;
  /** Show the full name in the library tooltip when the label is cut short. Default `true`. */
  truncationTooltip?: boolean;
  /** Attributes for the label element (a test hook, a data attribute…). */
  labelProps?: Record<string, unknown>;
  /** A link, a button, or plain text (`span`, the current page). */
  as?: 'button' | 'a' | 'span';
  /** Destination when rendered as an anchor. */
  href?: string;
  /** Draw the link with your own component (a router link) instead of `<a>`; pass its
   *  props (`to`…) as attributes. */
  linkAs?: Component;
  type?: 'button' | 'submit' | 'reset';
}

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<BreadcrumbItemTrailProps>(), {
  icon: undefined,
  active: false,
  shape: 'default',
  compact: false,
  truncationTooltip: true,
  as: 'button',
  type: 'button',
});

const slots = defineSlots<{
  /** What leads the crumb: an avatar, a file icon, a symbol… Wins over `icon`. */
  lead?(): unknown;
  /** Label content; overrides `label`. */
  default?(): unknown;
}>();

const attrs = useAttrs();

// The tooltip (and its hidden bubble) is mounted only once the label is really cut,
// so a label that fits adds nothing to the DOM.
const labelEl = ref<HTMLSpanElement | null>(null);
const cut = ref(false);
// The tooltip also opens while the crumb itself has keyboard focus (focus lands on the link, not on the label inside).
const hoverTip = ref(false);
const focusTip = ref(false);
function onTipOpen(next: boolean) {
  hoverTip.value = next;
  if (!next) focusTip.value = false;
}
function onFocus(e: FocusEvent) {
  const el = e.currentTarget as HTMLElement | null;
  let visible = true;
  try {
    visible = !!el?.matches(':focus-visible');
  } catch {
    /* old engines: treat all focus as keyboard focus */
  }
  if (visible && e.target === el) focusTip.value = true;
}
function onBlur() {
  focusTip.value = false;
}
const withTip = computed(() => props.truncationTooltip && !slots.default && props.label != null && props.label !== '');
let ro: ResizeObserver | undefined;
function measure() {
  const el = labelEl.value;
  cut.value = !!el && withTip.value && el.scrollWidth > el.clientWidth + 1;
}
function watchLabel() {
  ro?.disconnect();
  ro = undefined;
  measure();
  if (labelEl.value && typeof ResizeObserver !== 'undefined') {
    ro = new ResizeObserver(measure);
    ro.observe(labelEl.value);
  }
}
onMounted(watchLabel);
// The label element is replaced when the tooltip wraps it: observe the new one.
watch([cut, () => props.label, withTip], () => nextTick(watchLabel), { flush: 'post' });
onBeforeUnmount(() => ro?.disconnect());

const glyph = computed<IconSource>(() => props.iconName ?? iconHome01);
const showGlyph = computed(() => props.icon ?? props.iconName !== undefined);
const rootClass = computed(() =>
  clsx(
    styles.root,
    props.active && styles.current,
    props.shape === 'capsule' && styles.capsule,
    props.compact && styles.compact,
  ),
);
const tag = computed(() => (props.as === 'a' && props.linkAs ? props.linkAs : props.as));
// The class is merged with the root's own; everything else (handlers, data-*) passes through.
// `type` and `href` only where they belong: an undefined `href` would overwrite the one a
// router link component draws from its own props (a link component gets a given `href`).
const passAttrs = computed(() => {
  const { class: _class, ...rest } = attrs;
  return {
    ...rest,
    ...(tag.value === 'button' && { type: props.type }),
    ...(tag.value !== 'button' && tag.value !== 'span' && props.href !== undefined && { href: props.href }),
  };
});
</script>

<template>
  <component
    :is="tag"
    v-bind="passAttrs"
    :class="[rootClass, attrs.class]"
    :aria-current="active ? 'page' : undefined"
    @focus="onFocus"
    @blur="onBlur"
  >
    <slot name="lead">
      <IconBase v-if="showGlyph" :icon="glyph" :size="16" :stroke-width="1.6" />
    </slot>
    <TooltipTrigger
      v-if="withTip && cut"
      only-when-cut
      :content="label"
      :wrapper-class="styles.labelTip"
      :open="hoverTip || focusTip"
      @update:open="onTipOpen"
    >
      <span ref="labelEl" v-bind="labelProps ?? {}" :class="[styles.label, labelProps?.class]">{{ label }}</span>
    </TooltipTrigger>
    <span
      v-else-if="$slots.default || (label != null && label !== '')"
      ref="labelEl"
      v-bind="labelProps ?? {}"
      :class="[styles.label, labelProps?.class]"
    >
      <slot>{{ label }}</slot>
    </span>
  </component>
</template>
