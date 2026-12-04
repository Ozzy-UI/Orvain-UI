import type { ReactNode } from 'react';
import { clsx } from 'clsx';
import type { IconSource } from '@orvain/icons';
import type { ChoiceItem } from '@orvain/utils';
import { AppTile } from './AppTile';
import { IconSquare } from './IconSquare';
import { styles } from './styles';
import { CheckboxCard } from '../../../CheckboxCard';

export interface ChoiceCardProps {
  item: ChoiceItem<IconSource>;
  /** The current state of an ordinary card (read-only and disabled cards ignore it). */
  checked: boolean | 'mixed';
  onToggle: () => void;
  /** Said when someone tries a read-only card. */
  onBlocked: (reason: string) => void;
  /** Leading mark; default the item's logo or icon square. */
  lead?: ReactNode | undefined;
  /** Under the description. */
  extra?: ReactNode | undefined;
  /** A muted value at the top right, beside the title (the card's `trailing` slot). */
  trailing?: ReactNode | undefined;
  /** Under the row, inside the card, past a hairline (the card's `body` slot). Its left edge is the label's. */
  body?: ReactNode | undefined;
  className?: string | undefined;
  /** `aria-controls` of the card: the id of what it opens. */
  ariaControls?: string | undefined;
  logoSize?: 36 | 40 | undefined;
  tags?: boolean | undefined;
}

/** The leading mark of an item: its demo logo, its picture, or its icon square. */
export function ChoiceLead({ item, logoSize = 40 }: { item: ChoiceItem<IconSource>; logoSize?: 36 | 40 | undefined }) {
  if (item.app || item.logoSrc) return <AppTile app={item.app} src={item.logoSrc} size={logoSize} />;
  if (item.icon) return <IconSquare icon={item.icon} tone={item.tone} size="md" />;
  return null;
}

/** A Checkbox Card (the real CheckboxCard): the leading logo or icon square in its logo slot, the item's tag as the
 *  sub-label and its badge (or the read-only / disabled tag) as the badge. `extra` sits under the description, `trailing` beside the title and `body`
 *  under the row. A read-only card stays focusable and says why when someone tries it. */
export function ChoiceCard({ item, checked, onToggle, onBlocked, lead, extra, trailing, body, className, ariaControls, logoSize = 40, tags = true }: ChoiceCardProps) {
  const leadNode = lead === undefined ? <ChoiceLead item={item} logoSize={logoSize} /> : lead;
  const badge = tags ? (item.badge ?? (item.readOnly ? item.readOnlyTag : item.disabled ? item.disabledTag : undefined)) : undefined;
  const mark = item.readOnly ? true : item.disabled ? false : checked;
  return (
    <CheckboxCard
      type={leadNode ? 'logos' : 'basic'}
      intent="brand"
      appearance="soft"
      className={clsx(styles.choice, className)}
      logo={leadNode}
      label={item.label}
      subLabel={tags && item.tag ? item.tag : undefined}
      badge={badge}
      description={
        extra ? (
          <>
            {item.description}
            {extra}
          </>
        ) : (
          item.description
        )
      }
      trailing={trailing != null ? <span className={styles.trail}>{trailing}</span> : undefined}
      body={body}
      // A read-only card never changes: uncontrolled, so the box's cancelled click leaves it as it is.
      {...(item.readOnly ? { defaultChecked: true } : { checked: mark === true })}
      indeterminate={mark === 'mixed'}
      readOnly={!!item.readOnly}
      disabled={!!item.disabled}
      aria-controls={ariaControls}
      onClick={item.readOnly ? () => onBlocked(item.reason ?? '') : undefined}
      onCheckedChange={() => onToggle()}
    />
  );
}

/** Header and body of the card blocks: icon square, title, line and a meta on the right, then the content. */
export function CardPanelBody({ children }: { children: ReactNode }) {
  return <div className={styles.cardBd}>{children}</div>;
}
