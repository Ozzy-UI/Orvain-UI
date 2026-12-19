// The shared parts of the content popovers: PopoverHead, PopoverBody, PopoverFoot,
// the round close button, the pill footer button and the Data popovers' footer.
// React twin: popoverParts.tsx. Render functions, so the whole set is one file.
import { clsx } from 'clsx';
import { defineComponent, getCurrentInstance, h, type PropType } from 'vue';
import FlatButton from '../../../FlatButton/FlatButton.vue';
import Text from '../../../Text/Text.vue';
import CloseButton from '../../../../internal/CloseButton.vue';
import { usePopover } from './popoverContext';
import cp from '@orvain/styles/components/blocks/overlay/Popover/ContextPopover.module.css';
import parts from '@orvain/styles/components/blocks/overlay/Popover/PopoverParts.module.css';

/**
 * The close (×) button of the content popovers: a round 28 × 28 ghost button.
 * Closes the enclosing Popover and returns focus to the trigger; with `custom`
 * it emits `click` instead (a card that is not inside a Popover).
 */
export const PopoverCloseButton = defineComponent({
  name: 'PopoverCloseButton',
  props: {
    /** Accessible name. Default `common.close`. */
    label: { type: String as PropType<string | undefined>, default: undefined },
    /** Emit `click` instead of closing the enclosing Popover. */
    custom: { type: Boolean, default: false },
  },
  emits: ['click'],
  setup(props, { emit }) {
    const popover = usePopover();
    const onClick = () => (props.custom ? emit('click') : popover?.close(true));
    return () =>
      h(CloseButton, { class: parts.close, 'data-action': 'close', shape: 'round', glyph: 16, label: props.label, onClick });
  },
});

export interface PopoverHeadProps {
  /** The id the card is named by (`aria-labelledby` of the dialog). */
  id?: string;
  /** Title: 14px bold. The `title` slot overrides it. */
  title?: string;
  /** Line under the title: 12px muted, tabular figures. The `sub` slot overrides it. */
  sub?: string;
  /** Centre the content on the row (a head that carries a number). */
  centre?: boolean;
  /** Draw the round close button. Default true when the card sits in a Popover or has a `@close` listener. */
  dismissible?: boolean;
  /** Accessible name of the close button. Default `common.close`. */
  closeLabel?: string;
}

/** The head of a popover card: title over sub, and a round close button (or the `end` slot). */
export const PopoverHead = defineComponent({
  name: 'PopoverHead',
  props: {
    id: { type: String, default: undefined },
    title: { type: String, default: undefined },
    sub: { type: String, default: undefined },
    centre: { type: Boolean, default: false },
    dismissible: { type: Boolean as PropType<boolean | undefined>, default: undefined },
    closeLabel: { type: String, default: undefined },
  },
  emits: ['close'],
  setup(props, { slots, emit }) {
    const popover = usePopover();
    // Declared emits leave $attrs, so read the raw vnode props for the listener.
    const instance = getCurrentInstance();
    return () => {
      const listener = Boolean(instance?.vnode.props?.onClose);
      const showClose = props.dismissible ?? Boolean(popover || listener);
      const sub = slots.sub ? slots.sub() : props.sub;
      return h('div', { class: clsx(parts.head, props.centre && parts.headCentre) }, [
        slots.start ? slots.start() : null,
        h('div', { class: parts.title }, [
          h(Text, { id: props.id, as: 'span', size: 14, weight: 'bold', tone: 'inherit', leading: 1.3 }, () => (slots.title ? slots.title() : props.title)),
          slots.sub || props.sub
            ? h(Text, { as: 'span', size: 12, weight: 'medium', tone: 'muted', numeric: true }, () => sub)
            : null,
        ]),
        slots.end
          ? slots.end()
          : showClose
            ? h(PopoverCloseButton, { label: props.closeLabel, custom: listener, onClick: () => emit('close') })
            : null,
      ]);
    };
  },
});

/** The body of a popover card: the padded column the content sits in. */
export const PopoverBody = defineComponent({
  name: 'PopoverBody',
  setup(_, { slots }) {
    return () => h('div', { class: parts.body }, slots.default?.());
  },
});

/** The foot of a popover card: a hairline above, meta at the start, the buttons at the end. */
export const PopoverFoot = defineComponent({
  name: 'PopoverFoot',
  props: {
    /** Quiet text at the start ("Step 1 of 4"). The `meta` slot overrides it (a link, a menu button). */
    meta: { type: String, default: undefined },
    /** `data-footer` hook (the footer kind). */
    dataFooter: { type: String, default: undefined },
  },
  setup(props, { slots }) {
    return () =>
      h('div', { class: parts.foot, 'data-footer': props.dataFooter }, [
        slots.meta || props.meta ? h('span', { class: parts.meta }, slots.meta ? slots.meta() : props.meta) : null,
        h('span', { class: parts.spacer }),
        slots.default ? h('div', { class: parts.actions }, slots.default()) : null,
      ]);
  },
});

/** A Popover footer action: a pill Flat Button in the ink (neutral). Primary is the filled ink, secondary the quiet one. */
export const PopoverFooterButton = defineComponent({
  name: 'PopoverFooterButton',
  props: {
    variant: { type: String as PropType<'primary' | 'secondary'>, required: true },
    /** Neutral (the ink) unless set. */
    intent: { type: String as PropType<'brand' | 'neutral'>, default: 'neutral' },
    disabled: { type: Boolean, default: false },
    /** `data-action` hook. */
    action: { type: String, required: true },
  },
  setup(props, { slots }) {
    return () =>
      h(
        FlatButton,
        {
          class: cp.btn,
          variant: props.variant,
          intent: props.intent,
          size: 'xs',
          pill: true,
          leftIcon: false,
          rightIcon: false,
          disabled: props.disabled,
          'data-action': props.action,
        },
        () => slots.default?.(),
      );
  },
});

/** The Data popovers' footer: step text at the start, a secondary button that closes the popover and a primary action. */
export const PopoverInfoFooter = defineComponent({
  name: 'PopoverInfoFooter',
  props: { step: { type: String, default: undefined } },
  emits: ['action'],
  setup(props, { slots, emit }) {
    const popover = usePopover();
    return () =>
      h(
        PopoverFoot,
        { dataFooter: 'information', meta: props.step },
        {
          ...(slots.step ? { meta: () => slots.step?.() } : {}),
          default: () => [
            h(PopoverFooterButton, { variant: 'secondary', action: 'dismiss', onClick: () => popover?.close(true) }, () => slots.dismissLabel?.()),
            h(PopoverFooterButton, { variant: 'primary', action: 'action', onClick: () => emit('action') }, () => slots.actionLabel?.()),
          ],
        },
      );
  },
});
