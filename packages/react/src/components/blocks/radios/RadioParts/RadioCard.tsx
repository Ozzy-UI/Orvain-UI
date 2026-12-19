import { useRef, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { RadioCard as OrvainRadioCard } from '../../../RadioCard';
import type { RadioCardItem } from './useRadioGroup';
import { rs } from './styles';

/** A choice card of the radio blocks: the public RadioCard (`appearance="soft"`), its radio a real input. `item`
 *  comes from `useRadioCards`. An unavailable card is disabled; pressing it shakes the card and says why. */
export interface RadioCardProps {
  item: RadioCardItem;
  /** Leading picture or tile (the card's media slot). */
  lead?: ReactNode | undefined;
  /** The media slot: a 40px logo tile (default) or a 48px avatar. */
  leadType?: 'logos' | 'avatars' | undefined;
  label: ReactNode;
  /** Muted words after the label on the same line (before the tags). */
  meta?: string | undefined;
  /** Badges after the label. */
  tags?: ReactNode | undefined;
  /** The muted second line (a role, an email, "Connected"). */
  detail?: string | undefined;
  /** A longer description under the label. */
  description?: ReactNode | undefined;
  /** Anything under the text (a feature list). */
  extra?: ReactNode | undefined;
  /** Between the text and the radio (a price). */
  trailing?: ReactNode | undefined;
  radio?: 'start' | 'end' | undefined;
  /** Centre the content vertically. */
  mid?: boolean | undefined;
  className?: string | undefined;
}

export function RadioCard({ item, lead, leadType = 'logos', label, meta, tags, detail, description, extra, trailing, radio = 'start', mid, className }: RadioCardProps) {
  const wrap = useRef<HTMLSpanElement>(null);
  const blocked = () => {
    const card = wrap.current?.firstElementChild;
    if (card) {
      card.classList.remove(...rs.nudge!.split(" "));
      void (card as HTMLElement).offsetWidth;
      card.classList.add(...rs.nudge!.split(" "));
    }
    item.onBlocked();
  };
  const text = detail != null || description != null ? (
    <>
      {detail != null ? <span className={rs.mt}>{detail}</span> : null}
      {description != null ? <span className={rs.cd}>{description}</span> : null}
    </>
  ) : undefined;
  return (
    <span ref={wrap} className={rs.cardWrap} onPointerUp={item.disabled ? blocked : undefined} onAnimationEnd={(e) => (e.target as Element).classList.remove(...rs.nudge!.split(" "))}>
      <OrvainRadioCard
        ref={item.ref}
        type={lead ? leadType : 'basic'}
        appearance="soft"
        intent="brand"
        radioPlacement={radio}
        className={clsx(rs.card, mid && rs.mid, className)}
        {...(leadType === 'avatars' ? { avatar: lead } : { logo: lead })}
        label={
          <>
            {label}
            {meta ? <span className={rs.meta}>· {meta}</span> : null}
            {tags ? <span className={rs.tags}>{tags}</span> : null}
          </>
        }
        description={text}
        trailing={trailing}
        name={item.name}
        value={item.value}
        checked={item.checked}
        disabled={item.disabled}
        data-v={item.value}
        onChange={item.onSelect}
      >
        {extra}
      </OrvainRadioCard>
    </span>
  );
}
