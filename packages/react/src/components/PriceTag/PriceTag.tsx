import { forwardRef, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { currencySymbol, enGeneralPriceTag, formatBillingMoney, formatBillingNumber } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { AnimatedNumber } from '../AnimatedNumber';
import styles from '@orvain/styles/components/PriceTag/PriceTag.module.css';

/** `xl` 56px, `lg` 48px, `md` 40px, `sm` 32px, `xs` 24px figures (the type tokens). */
export type PriceTagSize = 'xl' | 'lg' | 'md' | 'sm' | 'xs';

export interface PriceTagProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** The price. With `quantity`, the price of one (an editor), and the tag shows the total. */
  amount: number;
  /** Turns the tag into a total: `amount × quantity`, with "for 8 editors" under the unit. */
  quantity?: number | undefined;
  /** ISO currency code. Default `GBP`. */
  currency?: string | undefined;
  /** The sign to draw instead of the one `currency` gives ("€" for data that carries the sign, not the code). */
  symbol?: string | undefined;
  /** Locale for the figure. Default `en-GB`. */
  locale?: string | undefined;
  /** Beside the figure, first line ("a month"). */
  unit?: string | undefined;
  /** Beside the figure, second line. Default with `quantity`: "for 8 editors". */
  unitDetail?: string | undefined;
  /** Places after the point. Default: none for whole amounts, else 2. */
  decimals?: number | undefined;
  /** 0 reads as the word Free. Default true. */
  freeWord?: boolean | undefined;
  size?: PriceTagSize | undefined;
  /** The tag counts to a new amount. Default true. */
  animate?: boolean | undefined;
  /** Light figure for a dark surface or a photo (the currency and unit step back to the secondary light). */
  onDark?: boolean | undefined;
}

/**
 * PriceTag — a price as a figure: the currency raised, the amount counting to
 * its value, the unit beside it on one or two lines. `quantity` makes it a
 * total for the team ("£96 a month for 8 editors"); 0 reads as Free.
 */
export const PriceTag = forwardRef<HTMLSpanElement, PriceTagProps>(
  (
    { amount, quantity, currency = 'GBP', symbol, locale = 'en-GB', unit, unitDetail, decimals, freeWord = true, size = 'lg', animate = true, onDark = false, className, ...rest },
    ref,
  ) => {
    const t = useMessages(enGeneralPriceTag);
    const total = quantity == null ? amount : amount * quantity;
    const dp = decimals ?? (Math.abs(total - Math.round(total)) < 0.005 ? 0 : 2);
    const detail = unitDetail ?? (quantity == null ? undefined : t(quantity === 1 ? 'general.priceTag.forOne' : 'general.priceTag.forMany', { count: quantity }));
    const free = freeWord && total === 0;
    const spoken = free ? t('general.priceTag.free') : [symbol ? `${symbol}${formatBillingNumber(total, locale, dp)}` : formatBillingMoney(total, currency, locale, dp), unit, detail].filter(Boolean).join(' ');
    return (
      <span ref={ref} className={clsx(styles.root, className)} data-size={size} data-on-dark={onDark || undefined} {...rest}>
        <span className={styles.sr}>{spoken}</span>
        {free ? (
          <span className={styles.figure} aria-hidden="true">{t('general.priceTag.free')}</span>
        ) : (
          <>
            <span className={styles.currency} aria-hidden="true">{symbol ?? currencySymbol(currency, locale)}</span>
            <AnimatedNumber
              className={styles.figure}
              aria-hidden="true"
              value={total}
              duration={animate ? 700 : 0}
              format={(v) => formatBillingNumber(v, locale, dp)}
            />
            {unit || detail ? (
              <span className={styles.unit} aria-hidden="true">
                {unit ? <span key={unit} className={styles.line}>{unit}</span> : null}
                {detail ? <span key={detail} className={styles.line}>{detail}</span> : null}
              </span>
            ) : null}
          </>
        )}
      </span>
    );
  },
);
PriceTag.displayName = 'PriceTag';
