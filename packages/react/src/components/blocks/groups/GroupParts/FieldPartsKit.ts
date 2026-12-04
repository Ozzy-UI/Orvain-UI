import { useState, type ReactNode } from 'react';
import {
  BG_CURRENCIES,
  BG_PERIODS,
  bgFormatNumber,
  bgParseAmount,
  type BgCurrency,
  type BgPeriod,
} from '@orvain/utils';
import { type GroupGlyph } from './GroupParts';

/* ── the amount: currency segment, the number, then a period segment or a capsule ── */

export interface AmountState {
  text: string;
  currency: BgCurrency;
  period: BgPeriod;
  amount: number;
  setText: (text: string) => void;
  setCurrency: (c: BgCurrency) => void;
  setPeriod: (p: BgPeriod) => void;
  /** Replaces all three at once (a revert). */
  reset: (v: { amount: number; currency: string; period: string }) => void;
}

/** The amount field's state: the typed text, the currency and the period. */
export function useAmount(initial: {
  amount: number;
  currency?: string;
  period?: string;
}): AmountState {
  const cur0 = BG_CURRENCIES.find((c) => c.code === initial.currency) ?? BG_CURRENCIES[0]!;
  const [currency, setCur] = useState<BgCurrency>(cur0);
  const [period, setPeriod] = useState<BgPeriod>(
    BG_PERIODS.find((p) => p.key === initial.period) ?? BG_PERIODS[0]!,
  );
  const [text, setText] = useState(bgFormatNumber(initial.amount, cur0.decimals));
  return {
    text,
    currency,
    period,
    amount: bgParseAmount(text),
    setText,
    setCurrency: (c) => {
      setText((tx) => bgFormatNumber(bgParseAmount(tx), c.decimals));
      setCur(c);
    },
    setPeriod,
    reset: (v) => {
      const c = BG_CURRENCIES.find((x) => x.code === v.currency) ?? BG_CURRENCIES[0]!;
      setCur(c);
      setPeriod(BG_PERIODS.find((p) => p.key === v.period) ?? BG_PERIODS[0]!);
      setText(bgFormatNumber(v.amount, c.decimals));
    },
  };
}

export interface AmountFieldProps {
  state: AmountState;
  label?: string;
  tip?: string;
  hint?: string;
  /** The line under the field. */
  foot?: ReactNode;
  /** Right of the footer ("Seat 12 of 25"). */
  note?: string;
  /** The "Both sides · connected" chip beside the label. */
  axis?: string;
  /** A capsule in place of the period segment (the period direction). */
  capsule?: ReactNode;
  /** Called for each change, with the next amount in the field's units. */
  onChange?: () => void;
  say?: ((message: string) => void) | undefined;
}

/* ── the domain: a copy segment and a menu, or save and cancel while it is edited ── */

export type DomainStatus = 'idle' | 'checking' | 'ok' | 'taken' | 'invalid' | 'saved';

export interface DomainFieldProps {
  defaultValue: string;
  /** The welded action follows what is in the field: Copy steps aside for Save and Cancel. */
  follows?: boolean;
  axis?: string;
  onSave?: ((domain: string) => void) | undefined;
  say: (message: string) => void;
}

export type { GroupGlyph };
