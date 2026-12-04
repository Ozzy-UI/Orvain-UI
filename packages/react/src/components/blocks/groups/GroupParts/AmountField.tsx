import { useId, useRef, type ChangeEvent } from 'react';
import { clsx } from 'clsx';
import { Input } from '../../../Input';
import { FlatButton } from '../../../FlatButton';
import {
  BG_CURRENCIES,
  BG_PERIODS,
  bgFormatNumber,
  bgGroupAmount,
  bgParseAmount,
  enButtonGroups,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { FieldFlag } from '../../../../internal/FieldFlag';
import { GGlyph, InfoTip, groupDd as dd, groupStyles as styles, useSelectPop } from './GroupParts';
import { type AmountFieldProps } from './FieldPartsKit';
import { VisuallyHidden } from '../../../VisuallyHidden';

export function AmountField({
  state,
  label,
  tip,
  hint,
  foot,
  note,
  axis,
  capsule,
  onChange,
  say,
}: AmountFieldProps) {
  const t = useMessages(enButtonGroups);
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const hints = { move: t('groups.move'), pick: t('groups.pick'), close: t('groups.close') };
  const cur = useSelectPop({
    title: t('groups.currency'),
    anchorRef: anchor,
    labels: BG_CURRENCIES.map((c) => `${c.name} ${c.code}`),
    selected: BG_CURRENCIES.indexOf(state.currency),
    wide: true,
    width: 260,
    say,
    hints,
    row: (i) => {
      const c = BG_CURRENCIES[i]!;
      return (
        <>
          <span className={styles.flag}>
            <FieldFlag code={c.flag} />
          </span>
          <span className={dd.tx}>
            <b>{c.name}</b>
          </span>
          <span className={styles.code}>{c.code}</span>
        </>
      );
    },
    onPick: (i) => {
      const c = BG_CURRENCIES[i]!;
      if (c === state.currency) return;
      state.setCurrency(c);
      onChange?.();
      say?.(t('groups.currencySays', { name: c.name }));
    },
  });
  const per = useSelectPop({
    title: t('groups.billingPeriod'),
    anchorRef: anchor,
    labels: BG_PERIODS.map((p) => p.text),
    selected: BG_PERIODS.indexOf(state.period),
    width: 260,
    end: true,
    say,
    hints,
    row: (i) => {
      const p = BG_PERIODS[i]!;
      return (
        <>
          <span />
          <span className={dd.tx}>
            <b>{p.text}</b>
            <span className={dd.desc}>{p.description}</span>
          </span>
        </>
      );
    },
    onPick: (i) => {
      state.setPeriod(BG_PERIODS[i]!);
      onChange?.();
      say?.(t('groups.billedSays', { text: BG_PERIODS[i]!.text }));
    },
  });
  // Input's `format` groups the thousands as it is typed and keeps the caret on its digit
  // (the decimal point counts as one, so typing after it stays after it).
  const amountFormat = {
    format: (v: string) => bgGroupAmount(v, state.currency.decimals),
    significant: /[\d.]/,
  };
  const onInput = (e: ChangeEvent<HTMLInputElement>) => {
    state.setText(e.target.value);
    onChange?.();
  };
  const fid = `${id}-f`;
  const hid = `${id}-h`;
  return (
    <div className={styles.fld}>
      <div className={styles.fTop}>
        <label className={styles.fLab} htmlFor={`${id}-i`}>
          {label ?? t('groups.invoiceAmount')}
          <span className={dd.req} aria-hidden="true">
            *
          </span>
        </label>
        <InfoTip label={t('groups.aboutAmount')}>
          {tip ?? t('groups.renewalTip')}
        </InfoTip>
        {axis ? <span className={clsx(dd.dt, styles.fAxis)}>{axis}</span> : null}
      </div>
      {hint ? (
        <p className={dd.fHint} id={hid}>
          {hint}
        </p>
      ) : null}
      <div ref={anchor} className={dd.anchor}>
        <Input
          id={`${id}-i`}
          size={44}
          className={styles.amtIn}
          value={state.text}
          format={amountFormat}
          inputMode="decimal"
          autoComplete="off"
          aria-required="true"
          aria-describedby={`${hint ? `${hid} ` : ''}${fid}`}
          onChange={onInput}
          onBlur={() => {
            if (state.text)
              state.setText(bgFormatNumber(bgParseAmount(state.text), state.currency.decimals));
            onChange?.();
          }}
          startSegment={
            <FlatButton
              variant="tertiary" intent="neutral" size="sm" leftIcon={false} rightIcon={false}
              className={clsx(styles.seg, styles.segL)}
              aria-label={t('groups.currencyIs', { name: state.currency.name })}
              {...cur.trigger}
            >
              <span className={styles.flag}>
                <FieldFlag code={state.currency.flag} />
              </span>
              <span>{state.currency.code}</span>
              <GGlyph name="chev" className={styles.segChev} />
            </FlatButton>
          }
          leadingIcon={<span className={styles.pre}>{state.currency.symbol}</span>}
          endSegment={
            capsule ? undefined : (
              <FlatButton
                variant="tertiary" intent="neutral" size="sm" leftIcon={false} rightIcon={false}
                className={styles.seg}
                aria-label={t('groups.periodIs', { text: state.period.text })}
                {...per.trigger}
              >
                <span key={state.period.key} className={styles.swap}>
                  <span className={styles.longL}>{state.period.text}</span>
                  <span className={styles.shortL}>{state.period.short}</span>
                </span>
                <GGlyph name="chev" className={styles.segChev} />
              </FlatButton>
            )
          }
          endAdornment={capsule}
        />
        {cur.panel}
        {per.panel}
      </div>
      {foot != null || note ? (
        <div className={dd.fFoot} id={fid}>
          {foot != null ? (
            <span className={dd.fm}>
              <GGlyph name="info" />
              <span>{foot}</span>
            </span>
          ) : null}
          {note ? <span className={clsx(dd.fn, styles.tn)}>{note}</span> : null}
        </div>
      ) : (
        <VisuallyHidden as="div" id={fid} />
      )}
    </div>
  );
}
