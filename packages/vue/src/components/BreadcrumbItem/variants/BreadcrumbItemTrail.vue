<script setup lang="ts">
import { computed, onBeforeUnmount, ref, useAttrs, useId, type Component } from 'vue';
import { clsx } from 'clsx';
import { iconHome01, type IconSource } from '@orvain/icons';
import IconBase from '../../Icon/IconBase.vue';
import type { IconProps } from '../../Icon/Icon.vue';
import styles from '@orvain/styles/components/BreadcrumbItem/variants/BreadcrumbItemTrail.module.css';

/** How long the pointer or focus rests on a cut label before its full name shows. */
const TIP_DELAY = 500;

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
  /** `capsule` is the glide look (radius 16, padding 0/12, no hover wash). */
  shape?: 'default' | 'capsule';
  /** The home crumb: it keeps its lead and hides its label while the trail is narrow. */
  compact?: boolean;
  /** Show the full name in a delayed tooltip when the label is cut short. Default `true`. */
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
  /** Overrides forwarded to the leading `<Icon>`. */
  iconProps?: Partial<IconProps>;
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

defineSlots<{
  /** What leads the crumb: an avatar, a file icon, a symbol… Wins over `icon`. */
  lead?(): unknown;
  /** Label content; overrides `label`. */
  default?(): unknown;
}>();

const attrs = useAttrs();
const tipId = useId();
const labelEl = ref<HTMLSpanElement | null>(null);
const tip = ref(false);
let timer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(timer));

function arm() {
  if (!props.truncationTooltip) return;
  const el = labelEl.value;
  if (!el || el.scrollWidth <= el.clientWidth) return;
  clearTimeout(timer);
  timer = setTimeout(() => {
    tip.value = true;
  }, TIP_DELAY);
}
function disarm() {
  clearTimeout(timer);
  tip.value = false;
}
function onFocus(e: FocusEvent) {
  if ((e.currentTarget as HTMLElement).matches(':focus-visible')) arm();
}
function onKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape') disarm();
}

const glyph = computed<IconSource>(() => props.iconName ?? iconHome01);
const showGlyph = computed(() => props.icon ?? props.iconName !== undefined);
const rootClass = computed(() =>
  clsx(
    styles.root,
    props.active && styles.current,
    props.shape === 'capsule' && styles.capsule,
    props.compact && styles.compact,
    tip.value && styles.tipOn,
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
    :aria-describedby="tip ? tipId : (attrs['aria-describedby'] as string | undefined)"
    @mouseenter="arm"
    @mouseleave="disarm"
    @focus="onFocus"
    @blur="disarm"
    @keydown="onKeydown"
    @pointerdown="disarm"
  >
    <slot name="lead">
      <IconBase v-if="showGlyph" :icon="glyph" :size="16" :stroke-width="1.6" v-bind="iconProps ?? {}" />
    </slot>
    <span
      v-if="$slots.default || (label != null && label !== '')"
      ref="labelEl"
      v-bind="labelProps ?? {}"
      :class="[styles.label, labelProps?.class]"
    >
      <slot>{{ label }}</slot>
    </span>
    <!-- Inside the crumb so it never remounts it (focus stays); hidden from the
         accessible name, it is the crumb's description while shown. -->
    <span v-if="tip" :id="tipId" :class="styles.tip" aria-hidden="true">{{ label ?? labelEl?.textContent }}</span>
  </component>
</template>
