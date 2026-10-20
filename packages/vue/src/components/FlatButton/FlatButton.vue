<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';

export type FlatButtonVariant = 'primary' | 'secondary' | 'tertiary';
export type FlatButtonIntent = 'brand' | 'neutral' | 'success' | 'warning' | 'error' | 'inverseOnDark';
export type FlatButtonState = 'default' | 'hover' | 'focused' | 'pressed';
/** Figma defines only `lg` (60px; Tertiary 52px; icon-only 60 / 42px). Other sizes are opt-in. */
export type FlatButtonSize = '2xs' | 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface FlatButtonProps {
    label?: string;
    variant?: FlatButtonVariant;
    intent?: FlatButtonIntent;
    pill?: boolean;
    /** Renders only the icon; the label becomes the accessible name (an explicit `aria-label` wins). */
    iconOnly?: boolean;
    loading?: boolean;
    disabled?: boolean;
    state?: FlatButtonState;
    /** Geometry scale. Defaults to `lg`, the Figma size. */
    size?: FlatButtonSize;
    leftIcon?: boolean;
    rightIcon?: boolean;
    type?: 'button' | 'submit' | 'reset';
    /** Renders the button as a link (`<a href>`) for actions that navigate. */
    href?: string;
}

const props = withDefaults(defineProps<FlatButtonProps>(), {
    variant: 'primary',
    intent: 'brand',
    pill: false,
    iconOnly: false,
    loading: false,
    disabled: false,
    state: 'default',
    size: 'lg',
    leftIcon: true,
    rightIcon: true,
    type: 'button',
});

const stateClassMap: Record<Exclude<FlatButtonState, 'default'>, string> = {
    hover: styles.stateHover ?? '',
    focused: styles.stateFocused ?? '',
    pressed: styles.statePressed ?? '',
};

defineSlots<{
    default?(): unknown;
    swapLeftIcon?(): unknown;
    swapRightIcon?(): unknown;
    swapSoloIcon?(): unknown;
}>();

const slots = useSlots();

/* Icon-only buttons have no visible text: the label (or the default slot's text) becomes the accessible name.
   A native `aria-label` needs no handling here: it falls through to the root and wins over this binding. */
const accessibleName = computed(() => {
    if (!props.iconOnly) return undefined;
    const slotText = slots.default?.()
        .map((vnode) => (typeof vnode.children === 'string' ? vnode.children : ''))
        .join('')
        .trim();
    return slotText || props.label;
});

/* `loading` must not use native `disabled` (it would drop keyboard focus): swallow clicks instead. */
function onClick(e: MouseEvent) {
    if (props.loading) {
        e.preventDefault();
        e.stopImmediatePropagation();
    }
}

const classes = computed(() =>
    clsx(
        styles.button,
        styles[`variant${props.variant.charAt(0).toUpperCase()}${props.variant.slice(1)}` as keyof typeof styles],
        styles[`intent${props.intent.charAt(0).toUpperCase()}${props.intent.slice(1)}` as keyof typeof styles],
        props.pill && styles.pill,
        props.iconOnly && styles.iconOnly,
        props.loading && styles.loading,
        props.disabled && styles.disabled,
        props.state !== 'default' && stateClassMap[props.state as Exclude<FlatButtonState, 'default'>],
    ),
);
</script>

<!-- A navigating button is a link; it keeps the button's look and states. -->
<template>
    <component
        :is="href != null ? 'a' : 'button'"
        :class="classes"
        :href="href != null && !disabled ? href : undefined"
        :type="href != null ? undefined : type"
        :disabled="href != null ? undefined : disabled || undefined"
        :data-size="size"
        :aria-busy="loading || undefined"
        :aria-disabled="loading || undefined"
        :aria-label="accessibleName"
        @click="onClick"
    >
        <span v-if="loading" :class="styles.spinner" aria-hidden="true">
            <span :class="styles.spinnerIcon" />
        </span>

        <!-- Figma Icons/arrow-down / arrow-left / arrow-right: 12-unit viewBox, 0.8 stroke,
             rounded tip; sized by the icon slot (--btn-icon-size, 28px at the Figma size). -->
        <span :class="styles.content">
            <span v-if="iconOnly" :class="styles.iconSlot" aria-hidden="true">
                <slot name="swapSoloIcon">
                    <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                        <path d="M3.5 5l2.146 2.146a.5.5 0 0 0 .708 0L8.5 5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                </slot>
            </span>
            <template v-else>
                <span v-if="leftIcon || $slots.swapLeftIcon" :class="styles.iconSlot" aria-hidden="true">
                    <slot name="swapLeftIcon">
                        <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M7 3.5L4.854 5.646a.5.5 0 0 0 0 .708L7 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </slot>
                </span>
                <span><slot>{{ label }}</slot></span>
                <span v-if="rightIcon || $slots.swapRightIcon" :class="styles.iconSlot" aria-hidden="true">
                    <slot name="swapRightIcon">
                        <svg width="100%" height="100%" viewBox="0 0 12 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                            <path d="M5 3.5l2.146 2.146a.5.5 0 0 1 0 .708L5 8.5" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" stroke-linejoin="round" />
                        </svg>
                    </slot>
                </span>
            </template>
        </span>
    </component>
</template>
