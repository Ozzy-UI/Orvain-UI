import { useId, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { Input } from '../../../Input';
import { FlatButton } from '../../../FlatButton';
import {
  BG_RENEWAL_PICKS,
  bgCheckRenewal,
  enButtonGroups,
  type BgRenewalState,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { GGlyph, groupDd as dd, groupStyles as styles, useSelectPop } from './GroupParts';
export interface RenewalFieldProps {
  defaultValue?: string;
  quick?: boolean;
  axis?: string;
  say: (message: string) => void;
}


/* ── the renewal date: a field and a separated calendar button ── */

export function RenewalField({
  defaultValue = '14 September 2026',
  quick = false,
  axis,
  say,
}: RenewalFieldProps) {
  const t = useMessages(enButtonGroups);
  const id = useId();
  const anchor = useRef<HTMLDivElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [picked, setPicked] = useState(-1);
  /* nothing is judged until the date is left or a quick pick lands: the field starts calm,
     the message appears after the failing action and a valid edit clears it */
  const [checked, setChecked] = useState<{ state: BgRenewalState; date: string } | null>(null);
  const state = checked?.state ?? 'ok';
  const bad = checked !== null && checked.state !== 'ok';
  const pop = useSelectPop({
    title: quick ? t('groups.renewOn') : t('groups.renewalDate'),
    anchorRef: anchor,
    labels: BG_RENEWAL_PICKS.map((p) => p.text),
    selected: picked,
    width: 280,
    end: true,
    say,
    hints: { move: t('groups.move'), pick: t('groups.pick'), close: t('groups.close') },
    row: (i) => (
      <>
        <GGlyph name="calendar" className={dd.oi} />
        <span className={dd.tx}>
          <b>{BG_RENEWAL_PICKS[i]!.text}</b>
          <span className={dd.desc}>{BG_RENEWAL_PICKS[i]!.description}</span>
        </span>
      </>
    ),
    onPick: (i) => {
      setPicked(i);
      setValue(BG_RENEWAL_PICKS[i]!.text);
      setChecked({ state: 'ok', date: BG_RENEWAL_PICKS[i]!.text });
      say(t('groups.renewsOnSays', { date: BG_RENEWAL_PICKS[i]!.text }));
    },
  });
  const fid = `${id}-f`;
  return (
    <div className={styles.fld}>
      <div className={styles.fTop}>
        <label className={styles.fLab} htmlFor={`${id}-i`}>
          {t('groups.renewalDate')}
        </label>
        {axis ? <span className={clsx(dd.dt, styles.fAxis)}>{axis}</span> : null}
      </div>
      <div ref={anchor} className={dd.anchor}>
        <div className={styles.fsep}>
          <Input
            id={`${id}-i`}
            size={44}
            state={bad ? 'error' : 'default'}
            value={value}
            autoComplete="off"
            aria-invalid={bad}
            aria-describedby={fid}
            onChange={(e) => {
              setValue(e.target.value);
              if (bad && bgCheckRenewal(e.target.value) === 'ok') {
                setChecked({ state: 'ok', date: e.target.value.trim() });
              }
            }}
            onBlur={() => setChecked({ state: bgCheckRenewal(value), date: value.trim() })}
          />
          <FlatButton
            variant="tertiary" intent="neutral" size="sm" leftIcon={false} rightIcon={false}
            className={styles.sbtn}
            aria-label={t('groups.pickRenewal')}
            {...pop.trigger}
          >
            <GGlyph name="calendar" />
          </FlatButton>
        </div>
        {pop.panel}
      </div>
      <div className={dd.fFoot} id={fid} aria-live="polite">
        {checked ? (
          <span key={state} className={clsx(dd.fm, bad ? styles.fmErr : styles.fmOk, styles.fmIn)}>
            <GGlyph name={bad ? 'warn' : 'check'} />
            <span>
              {state === 'early'
                ? t('groups.renewalEarly')
                : state === 'format'
                  ? t('groups.renewalFormat')
                  : t('groups.renewsOn', { date: checked.date })}
            </span>
          </span>
        ) : null}
      </div>
    </div>
  );
}
