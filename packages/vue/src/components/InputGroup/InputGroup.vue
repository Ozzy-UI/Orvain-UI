<script setup lang="ts">
import { clsx } from 'clsx';
import styles from '@orvain/styles/components/InputGroup/InputGroup.module.css';

export type InputGroupLook = 'welded' | 'pill';

export interface InputGroupProps {
  /** ARIA role of the box. Default `group`; name it with `aria-label` or `aria-labelledby`. */
  role?: string;
  /** `welded` (default): the fields share one box. `pill`: a 56px pill holding one
   *  bare field (a `BareInput`, size 44) and its button (a pill `FlatButton`, size 44)
   *  inside, like an email box with Subscribe. */
  look?: InputGroupLook;
  /** `pill` only: on a dark band, a light glass pill (use an `inverseOnDark` button). */
  onDark?: boolean;
}

withDefaults(defineProps<InputGroupProps>(), { role: 'group', look: 'welded', onDark: false });

defineSlots<{
  /** The fields, triggers and segments to weld, in reading order: `Input`, `SearchField`,
   *  `FieldTrigger`, `FieldTrigger look="compact"` (e.g. a country code then the number). */
  default?(): unknown;
}>();
</script>

<template>
  <!--
    InputGroup — text fields and field triggers welded into one box (a country
    code and a number, a currency and an amount). The parts overlap by their
    border, their inner corners go square and the focused one draws on top.
    A segment (a FieldTrigger look="compact") is drawn as a box of the field's
    size, and a field's hint line goes under the whole group.
  -->
  <div
    :role="role"
    :class="clsx(look === 'pill' ? styles.pill : styles.root, look === 'pill' && onDark && styles.pillOnDark)"
    :data-look="look === 'pill' ? 'pill' : undefined"
  >
    <slot />
  </div>
</template>
