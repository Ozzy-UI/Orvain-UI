import { useNavbarEnv } from './context';
import { RollText } from '../../../RollText';
import styles from '@orvain/styles/components/blocks/nav/NavbarParts/NavbarParts.module.css';
import { planPrice } from '@orvain/utils';
import { clsx } from 'clsx';
import { FlatButton } from '../../../FlatButton';
import { useState } from 'react';
import { SegmentedControl } from '../../../SegmentedControl';
import { Ic } from './Ic';
import { Badge } from '../../../Badge';
import { Card } from '../../../Card';
import { Text } from '../../../Text';

/** The plan tile is a real button (the Card's own props are those of a `div`). */
const BUTTON = { type: 'button' } as object;

export function PricingPanel() {
  const { content, t, say } = useNavbarEnv();
  const p = content.panels.pricing;
  const [yearly, setYearly] = useState(false);
  const note = (plan: (typeof p.plans)[number]) => (plan.monthly === 0 ? p.freeNote : `${plan.perSeat ? p.seatMonth : p.month}${yearly ? p.yearlyNote : ''}`);
  const choose = (y: boolean) => {
    if (y === yearly) return;
    setYearly(y);
    say(t('data.navbar.showingPeriod', { period: y ? p.yearly : p.monthly }));
  };
  return (
    <div className={styles.prp}>
      <div className={styles.prpH}>
        <p className={styles.ovl}>{p.label}</p>
        <SegmentedControl
          size="36"
          fullWidth={false}
          aria-label={t('data.navbar.billingPeriod')}
          items={[{ value: 'm', label: p.monthly }, { value: 'y', label: p.yearly }]}
          value={yearly ? 'y' : 'm'}
          onValueChange={(v) => choose(v === 'y')}
          renderItem={(item) =>
            item.value === 'y' ? (
              <>
                {p.yearly} <span className={styles.save}>{p.save}</span>
              </>
            ) : (
              p.monthly
            )
          }
        />
      </div>
      <div className={styles.tiles}>
        {p.plans.map((plan) => (
          <Card key={plan.title} as="button" {...BUTTON} variant="soft" radius="xl" padding="none" interactive className={clsx(styles.tile, plan.current && styles.cur)} data-pl data-go={plan.title}>
            <Text as="span" size={14} weight="semiBold" leading={20} tone="inherit" className={styles.tt2}>
              {plan.title}
              {plan.current ? (
                <Badge appearance="soft" intent="brand" size="2xs" pill label={p.current} />
              ) : null}
            </Text>
            <span className={styles.pr}>
              <RollText look="chars" direction={yearly ? 'down' : 'up'} value={planPrice(plan, yearly)} className={styles.roll} />
            </span>
            <Text as="small" size={12} weight="medium" leading={16} tone="mutedOnFill">
              {note(plan)}
            </Text>
            <span className={styles.ft}>
              {plan.features.map((f) => (
                <Text key={f} as="span" size={12} weight="medium" leading={1.4} tone="secondary">
                  <Ic n="check" size={14} />
                  {f}
                </Text>
              ))}
            </span>
          </Card>
        ))}
      </div>
      <div className={styles.prpF}>
        <span className={styles.lnkText}><FlatButton pill variant="quiet" size="2xs" bare inherit iconMotion="nudge" leftIcon={false} data-pl data-go={p.compare} swapRightIcon={<Ic n="arrowR" size={14} />}>{p.compare}</FlatButton></span>
      </div>
    </div>
  );
}
