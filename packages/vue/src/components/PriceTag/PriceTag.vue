<script setup lang="ts">
/**
 * PriceTag — a price as a figure: the currency raised, the amount counting to
 * its value, the unit beside it on one or two lines. `quantity` makes it a
 * total for the team ("£96 a month for 8 editors"); 0 reads as Free.
 */
import { computed } from 'vue';
import { currencySymbol, enGeneralPriceTag, formatBillingMoney, formatBillingNumber } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import AnimatedNumber from '../AnimatedNumber/AnimatedNumber.vue';
import styles from '@orvain/styles/components/PriceTag/PriceTag.module.css';

/** `xl` 56px, `lg` 48px, `md` 40px, `sm` 32px, `xs` 24px figures (the type tokens). */
export type PriceTagSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs';

export interface PriceTagProps {
  /** The price. With `quantity`, the price of one (an editor), and the tag shows the total. */
  amount: number;
  /** Turns the tag into a total: `amount × quantity`, with "for 8 editors" under the unit. */
  quantity?: number;
  /** ISO currency code. Default `GBP`. */
  currency?: string;
  /** The sign to draw instead of the one `currency` gives ("€" for data that carries the sign, not the code). */
  symbol?: string;
  /** Locale for the figure. Default `en-GB`. */
  locale?: string;
  /** Beside the figure, first line ("a month"). */
  unit?: string;
  /** Beside the figure, second line. Default with `quantity`: "for 8 editors". */
  unitDetail?: string;
  /** Places after the point. Default: none for whole amounts, else 2. */
  decimals?: number;
  /** 0 reads as the word Free. Default true. */
  freeWord?: boolean;
  size?: PriceTagSize;
  /** The tag counts to a new amount. Default true. */
  animate?: boolean;
  /** Light figure for a dark surface or a photo (the currency and unit step back to the secondary light). */
  onDark?: boolean;
}

const props = withDefaults(defineProps<PriceTagProps>(), {
  quantity: undefined,
  currency: 'GBP',
  symbol: undefined,
  locale: 'en-GB',
  unit: undefined,
  unitDetail: undefined,
  decimals: undefined,
  freeWord: true,
  size: 'lg',
  animate: true,
  onDark: false,
});
const t = useMessages(enGeneralPriceTag);
const total = computed(() => (props.quantity == null ? props.amount : props.amount * props.quantity));
const dp = computed(() => props.decimals ?? (Math.abs(total.value - Math.round(total.value)) < 0.005 ? 0 : 2));
const detail = computed(() =>
  props.unitDetail ?? (props.quantity == null ? undefined : t(props.quantity === 1 ? 'general.priceTag.forOne' : 'general.priceTag.forMany', { count: props.quantity })),
);
const free = computed(() => props.freeWord && total.value === 0);
const spoken = computed(() =>
  free.value ? t('general.priceTag.free') : [props.symbol ? `${props.symbol}${formatBillingNumber(total.value, props.locale, dp.value)}` : formatBillingMoney(total.value, props.currency, props.locale, dp.value), props.unit, detail.value].filter(Boolean).join(' '),
);
const format = (v: number) => formatBillingNumber(v, props.locale, dp.value);
</script>

<template>
  <span :class="styles.root" :data-size="size" :data-on-dark="onDark || undefined">
    <span :class="styles.sr">{{ spoken }}</span>
    <span v-if="free" :class="styles.figure" aria-hidden="true">{{ t('general.priceTag.free') }}</span>
    <template v-else>
      <span :class="styles.currency" aria-hidden="true">{{ symbol ?? currencySymbol(currency, locale) }}</span>
      <AnimatedNumber :class="styles.figure" aria-hidden="true" :value="total" :duration="animate ? 700 : 0" :format="format" />
      <span v-if="unit || detail" :class="styles.unit" aria-hidden="true">
        <span v-if="unit" :key="unit" :class="styles.line">{{ unit }}</span>
        <span v-if="detail" :key="detail" :class="styles.line">{{ detail }}</span>
      </span>
    </template>
  </span>
</template>
