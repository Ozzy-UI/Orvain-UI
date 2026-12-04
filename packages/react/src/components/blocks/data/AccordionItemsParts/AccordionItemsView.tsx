import { useId, useState, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { Badge } from '../../../Badge';
import { FlatButton } from '../../../FlatButton';
import { IconBase } from '../../../Icon/IconBase';
import { InlineCode } from '../../../InlineCode';
import { CodeSnippet } from '../../../CodeSnippet';
import { Input } from '../../../Input';
import { iconCopy, iconInfoCircle, iconLock, iconMailSoft } from '@orvain/icons';
import { Accordion, AccordionSection } from '../../../Accordion';
import { IndexNumber } from '../../../IndexNumber';
import {
  accordionJoin,
  accordionNumber,
  accordionTextParts,
  enDataAccordionItems,
  type AccordionItemsDress,
  type AccordionItemsMark,
  type AccordionItemsVariant,
} from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useCopyDone } from '../../../../internal/useCopyDone';
import styles from '@orvain/styles/components/blocks/data/AccordionItemsParts/AccordionItemsParts.module.css';
import { VisuallyHidden } from '../../../VisuallyHidden';
import { Image } from '../../../Image';

import type { AccordionItemsItem } from './types';

export interface AccordionItemsBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'onCopy' | 'defaultValue'> {
  /** The items: title, answer paragraphs and, per variant, an info mark, a dot tag, a copyable value or a command; any item can add a `subtitle`, a `media` thumbnail, `trailing` header content and free-form `content`. */
  items: AccordionItemsItem[];
  /** The anatomy of an item: boxed rows, a number column, header card over body card, a dot tag with a key field, or no box at all. */
  variant?: AccordionItemsVariant;
  /** `multiple` lets any number of items stay open; `single` closes the others. */
  type?: 'single' | 'multiple';
  /** Bordered: the disclosure mark. A chevron turns over; a plus folds its upright away into a minus. */
  mark?: AccordionItemsMark;
  /** The ids open at the start. */
  defaultOpen?: string[];
  /** Controlled: the ids that are open. Pair it with `onChange`. */
  open?: string[] | undefined;
  /** Numbered and Minimal sit on a page-like sheet. Turn it off to place them on your own surface. */
  sheet?: boolean;
  /** Fires with the ids that are open after an item toggles. */
  onChange?: ((open: string[]) => void) | undefined;
  /** Fires with the value after Badge's copy button copied it. */
  onCopy?: ((value: string) => void) | undefined;
}

interface AccordionItemsViewProps extends AccordionItemsBaseProps {
  dress: AccordionItemsDress;
}

function Body({ text }: { text: string }) {
  return (
    <p className={styles.para}>
      {accordionTextParts(text).map((part, i) =>
        part.code ? (
          <InlineCode key={i} className={styles.inlineCode}>
            {part.text}
          </InlineCode>
        ) : (
          part.text
        ),
      )}
    </p>
  );
}

/**
 * Internal: one accordion item system in five variants and three dresses, built on the base
 * Accordion: every item is an AccordionSection (the header is the only button, a real
 * `h3 > button` with `aria-expanded`; the answer is a region below it), and the Accordion
 * holds the open state and the Arrow Up / Down, Home and End keys. Disabled items stay
 * closed, say why, and keep their tab stop.
 */
export function AccordionItemsView({
  items,
  variant = 'bordered',
  dress,
  type = 'multiple',
  mark = 'chevron',
  defaultOpen = [],
  open: openProp,
  sheet = true,
  onChange,
  onCopy,
  className,
  ...rest
}: AccordionItemsViewProps) {
  const t = useMessages(enDataAccordionItems);
  const uid = useId();
  const [openState, setOpen] = useState<string[]>(defaultOpen);
  const open = openProp ?? openState;
  // The copy button opens from an icon into a "Copied" pill for the copy time; the block's live region says the value.
  const valueCopy = useCopyDone();
  const copied = valueCopy.done ? valueCopy.value : null;
  const [announcement, setAnnouncement] = useState('');

  const change = (next: string[]) => {
    if (openProp === undefined) setOpen(next);
    onChange?.(next);
  };

  const copy = (value: string) => {
    valueCopy.copy(value);
    setAnnouncement('');
    setTimeout(() => setAnnouncement(t('data.accordionItems.copiedValue', { value })), 30);
    onCopy?.(value);
  };

  const rail = dress === 'rail';
  const joins = dress === 'part' ? accordionJoin(items.map((i) => i.id), open) : [];

  const numbered = variant === 'numbered' || variant === 'split';
  // The mark sits at the start (in the lead's place) in the minimal look and, on the rail, wherever the node is not a number.
  const markAtStart = rail ? !numbered : variant === 'minimal';

  const list = (
    <Accordion className={styles.list} type={type} open={open} onChange={change} dividers={false} rail={rail} align="start">
      {items.map((item, i) => {
        const isOpen = open.includes(item.id);
        const off = item.disabled === true;
        const hid = `${uid}-h${i}`;
        const pid = `${uid}-p${i}`;

        let lead: ReactNode = null;
        if (rail) {
          if (numbered) lead = accordionNumber(i);
        } else if (numbered) {
          lead = <IndexNumber value={accordionNumber(i)} size={variant === 'numbered' ? 'xl' : 'lg'} active={isOpen} className={styles.num} />;
        } else if (variant === 'bordered') {
          lead = item.info ? <IconBase icon={iconInfoCircle} size={20} strokeWidth={1.6} /> : null;
        } else if (variant === 'badge') {
          lead = <IconBase icon={iconMailSoft} size={20} strokeWidth={1.6} />;
        }
        const media = item.media ? (
          <span className={styles.media}>
            <Image fill src={item.media.src} alt={item.media.alt ?? ''} position={item.media.position} />
          </span>
        ) : null;

        const tag = item.tag ? (
          <Badge
            className={styles.tag}
            appearance="plain"
            statusDot
            size="xs"
            intent={item.tag.tone === 'success' ? 'success' : item.tag.tone === 'ink' ? 'black' : 'neutral'}
          >
            {item.tag.label}
          </Badge>
        ) : null;
        const trailingTag = variant === 'badge' ? tag : null;

        const paragraphs = item.body.map((text, k) => <Body key={k} text={text} />);
        const content = (
          <>
            {paragraphs}
            {item.content}
            {item.command != null && (
              <CodeSnippet
                appearance="flush"
                wrapLines
                showLineNumbers={false}
                showHeader={false}
                className={styles.command}
                code={item.command}
                tokens={[[{ content: '$ ', type: 'comment' }, { content: item.command }]]}
              />
            )}
            {item.value != null && (
              <Input
                readOnly
                appearance="filled"
                size={44}
                className={styles.keyField}
                value={item.value}
                aria-labelledby={hid}
                leadingIcon={<IconBase icon={iconMailSoft} size={18} strokeWidth={1.6} />}
                endAdornment={
                  <FlatButton
                    variant="tertiary"
                    intent="neutral"
                    size="xsm"
                    iconOnly={copied !== item.value}
                    leftIcon
                    rightIcon={false}
                    swapLeftIcon={<IconBase icon={iconCopy} size={18} strokeWidth={1.6} />}
                    swapSoloIcon={<IconBase icon={iconCopy} size={18} strokeWidth={1.6} />}
                    done={copied === item.value}
                    doneLabel={t('data.accordionItems.copied')}
                    aria-label={t(copied === item.value ? 'data.accordionItems.copiedValue' : 'data.accordionItems.copy', { value: item.value })}
                    onClick={() => copy(item.value as string)}
                  />
                }
              />
            )}
          </>
        );

        return (
          <AccordionSection
            key={item.id}
            value={item.id}
            headerId={hid}
            panelId={pid}
            disabled={off}
            className={clsx(
              styles.item,
              isOpen && styles.open,
              off && styles.off,
              variant === 'bordered' && !rail && !lead && styles.noLead,
              item.trailing != null && styles.withAside,
              joins[i]?.top && styles.top,
              joins[i]?.bottom && styles.bottom,
            )}
            align={item.media ? 'center' : 'start'}
            mark={markAtStart || (variant === 'bordered' && mark === 'plus') ? 'plusMinus' : rail ? 'none' : 'chevron'}
            markPosition={markAtStart ? 'start' : 'end'}
            markFace={variant === 'badge' && !rail ? 'soft' : 'plain'}
            markIcon={off && (markAtStart || variant === 'bordered') ? iconLock : undefined}
            markSize={rail ? (variant === 'minimal' ? 20 : 14) : variant === 'badge' ? 18 : 20}
            lead={
              lead != null || media ? (
                <>
                  {lead}
                  {media}
                </>
              ) : undefined
            }
            title={
              <>
                {item.title}
                {trailingTag && <span className={styles.textTag}>{trailingTag}</span>}
              </>
            }
            subtitle={item.subtitle}
            note={item.note}
            trailing={
              item.trailing != null || trailingTag ? (
                <>
                  {item.trailing}
                  {trailingTag}
                </>
              ) : undefined
            }
            headingClassName={variant === 'split' ? styles.splitHead : undefined}
            panelWrapperClassName={variant === 'split' ? styles.bodyCard : undefined}
            contentClassName={styles.content}
          >
            {variant === 'minimal' ? <div className={styles.quote}>{content}</div> : content}
          </AccordionSection>
        );
      })}
    </Accordion>
  );

  const bordered = variant === 'numbered' || variant === 'minimal';
  return (
    <div
      className={clsx(styles.root, styles[dress], styles[variant], className)}
      {...rest}
    >
      {bordered && sheet ? <div className={styles.sheet}>{list}</div> : list}
      <VisuallyHidden as="span" live>
        {announcement}
      </VisuallyHidden>
    </div>
  );
}
