import { forwardRef, useMemo, useRef, useState, type HTMLAttributes, type KeyboardEvent, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { accordionKeyTarget, toggleAccordionOpen } from '@orvain/utils';
import { AccordionSection } from './AccordionSection';
import { AccordionContext, type AccordionContextValue, type AccordionMark, type AccordionMarkFace } from './context';
import styles from '@orvain/styles/components/Accordion/Accordion.module.css';

/** One item of an Accordion. */
export interface AccordionEntry {
  /** Identifies the item in `open` / `defaultOpen` / `onChange`. */
  id: string;
  /** The header text. */
  title: string;
  /** A second line under the title. */
  subtitle?: string | undefined;
  /** The answer: one string, or one string per paragraph. Leave it out when `renderContent` is the answer. */
  body?: string | readonly string[] | undefined;
  /** The item stays closed and says why in `note`; it keeps its tab stop. */
  disabled?: boolean | undefined;
  /** Shown under the title of a disabled item ("Available on Business"). */
  note?: string | undefined;
}

/** What the per-item render props (Vue: scoped slots) receive. */
export interface AccordionItemState {
  entry: AccordionEntry;
  index: number;
  open: boolean;
}

export interface AccordionProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  /** The items. Leave it out to place AccordionSection parts inside instead. */
  items?: readonly AccordionEntry[] | undefined;
  /** `multiple` lets any number of items stay open; `single` closes the others. Default `multiple`. */
  type?: 'single' | 'multiple' | undefined;
  /** The disclosure mark. Default `chevron`. */
  mark?: AccordionMark | undefined;
  /** What sits behind the mark: nothing, or a quiet round disc. Default `plain`. */
  markFace?: AccordionMarkFace | undefined;
  /** Where the mark sits. At the `start` it takes the lead's place. Default `end`. */
  markPosition?: 'start' | 'end' | undefined;
  /** The rail look: each lead sits in a round bullet, and opening an item fills it and draws a line down beside the answer. */
  rail?: boolean | undefined;
  /** `start` top-aligns lead, trailing and mark with the first line of a title that may wrap. Default `center`. */
  align?: 'center' | 'start' | undefined;
  /** The hairline between items. Default true. */
  dividers?: boolean | undefined;
  /** The heading that holds each header button. Default 3. */
  headingLevel?: 2 | 3 | 4 | 5 | 6 | undefined;
  /** The ids open at the start. */
  defaultOpen?: readonly string[] | undefined;
  /** Controlled: the ids that are open. Pair it with `onChange`. */
  open?: readonly string[] | undefined;
  /** Fires with the ids that are open after an item toggles. */
  onChange?: ((open: string[]) => void) | undefined;
  /** Per item, in front of the title: a row number (IndexNumber), an icon, a read tick. */
  renderLead?: ((item: AccordionItemState) => ReactNode) | undefined;
  /** Per item, a quiet line under the title that holds its own parts: a topic Badge, a reading time. */
  renderMeta?: ((item: AccordionItemState) => ReactNode) | undefined;
  /** Per item, after the text, before the mark: a Badge, a price, a time. */
  renderTrailing?: ((item: AccordionItemState) => ReactNode) | undefined;
  /** Per item, a rich answer under the paragraphs: a table, code, a vote. */
  renderContent?: ((item: AccordionItemState) => ReactNode) | undefined;
  /** AccordionSection parts, when `items` is not enough (shown after the items). */
  children?: ReactNode;
}

/**
 * Accordion: items that open and close in place. The header is the only button (a real
 * `h3 > button` with `aria-expanded`), the answer is a region below it. Arrow Up / Down,
 * Home and End move between headers (APG accordion). Disabled items stay closed, say why
 * and keep their tab stop. Pass `items` for plain rows, or place AccordionSection parts
 * inside for rows with a lead (number, icon, tick), a meta line, a trailing slot and any
 * content as the answer. The mark, the soft face, the rail and single / multiple / controlled
 * open are options here.
 */
export const Accordion = forwardRef<HTMLDivElement, AccordionProps>(function Accordion(
  {
    items,
    type = 'multiple',
    mark = 'chevron',
    markFace = 'plain',
    markPosition = 'end',
    rail = false,
    align = 'center',
    dividers = true,
    headingLevel = 3,
    defaultOpen = [],
    open: openProp,
    onChange,
    renderLead,
    renderMeta,
    renderTrailing,
    renderContent,
    className,
    children,
    ...rest
  },
  ref,
) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const [openState, setOpen] = useState<readonly string[]>(defaultOpen);
  const open = openProp ?? openState;

  const context = useMemo<AccordionContextValue>(
    () => ({
      isOpen: (value) => open.includes(value),
      toggle: (value) => {
        const next = toggleAccordionOpen(open, value, type === 'multiple');
        if (openProp === undefined) setOpen(next);
        onChange?.(next);
      },
      mark,
      markFace,
      markPosition,
      divider: dividers,
      align,
      rail,
      headingLevel,
    }),
    [open, openProp, onChange, type, mark, markFace, markPosition, dividers, align, rail, headingLevel],
  );

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('button[data-accordion-header]');
    if (!button) return;
    const headers = Array.from(listRef.current?.querySelectorAll<HTMLButtonElement>('button[data-accordion-header]') ?? []);
    const target = accordionKeyTarget(event.key, headers.indexOf(button), headers.length);
    if (target === null) return;
    event.preventDefault();
    headers[target]?.focus();
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- roving Arrow/Home/End keys for the APG accordion; the focusable targets are the header buttons
    <div
      {...rest}
      ref={(node) => {
        listRef.current = node;
        if (typeof ref === 'function') ref(node);
        else if (ref) ref.current = node;
      }}
      className={clsx(styles.root, mark === 'plus' && styles.plus, className)}
      role="group"
      onKeyDown={onKeyDown}
    >
      <AccordionContext.Provider value={context}>
        {items?.map((entry, index) => {
          const state: AccordionItemState = { entry, index, open: open.includes(entry.id) };
          const paragraphs = entry.body == null ? [] : typeof entry.body === 'string' ? [entry.body] : entry.body;
          return (
            <AccordionSection
              key={entry.id}
              value={entry.id}
              title={entry.title}
              subtitle={entry.subtitle}
              meta={renderMeta?.(state)}
              note={entry.note}
              lead={renderLead?.(state)}
              trailing={renderTrailing?.(state)}
              disabled={entry.disabled === true}
            >
              {paragraphs.map((text, k) => (
                <p key={k} className={styles.para}>
                  {text}
                </p>
              ))}
              {renderContent?.(state)}
            </AccordionSection>
          );
        })}
        {children}
      </AccordionContext.Provider>
    </div>
  );
});
