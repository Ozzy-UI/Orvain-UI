import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { DropdownMenuItem } from '../DropdownMenuItem';
import { KbdKey } from '../KbdKey';
import { CommandMenuMatch } from './CommandMenuMatch';
import styles from '@orvain/styles/components/CommandMenu/CommandMenu.module.css';

export interface CommandMenuItemProps
  extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title' | 'type' | 'id' | 'role'> {
  /** The option id (the field's `aria-activedescendant`). */
  id: string;
  /** The row title. A string has the matched run of `query` set in bold. */
  title: ReactNode;
  /** A muted second line under the title. */
  subtitle?: ReactNode;
  /** The search text whose match is set in bold in a string title. */
  query?: string | undefined;
  /** The leading visual (an icon tile, a face, a file icon). */
  lead?: ReactNode;
  /** Muted trailing text (a time, a count, a path). */
  meta?: ReactNode;
  /** Keycaps drawn at the end of the row (quiet, xs). */
  keys?: readonly string[] | undefined;
  /** Anything else at the end of the row (a go arrow, a row action face). */
  end?: ReactNode;
  /** The option is the active one (`aria-selected`). */
  active?: boolean;
  /** The active option rests on a quiet wash. Off for a host that draws its own sliding highlight. Default true. */
  activeFill?: boolean;
  /** The option can't be run (`aria-disabled`). */
  disabled?: boolean;
  /** The arrow keys reached this option: it draws the row's keyboard focus ring while the
   *  field keeps the real focus (`aria-activedescendant`). For a host that slides its own
   *  highlight under the pointer and wants the ring only for keyboard moves. Default false. */
  keyboard?: boolean;
  /** Class of the title block. */
  textClassName?: string | undefined;
}

/**
 * One option of the palette: a DropdownMenuItem with `role="option"` at the command row
 * geometry (the shared row: padding 12, gap 12, radius 16, 44px, two lines with a subtitle). It never
 * takes focus: the field keeps it and points at the option with `aria-activedescendant`.
 */
export const CommandMenuItem = forwardRef<HTMLButtonElement, CommandMenuItemProps>(
  (
    {
      id,
      title,
      subtitle,
      query,
      lead,
      meta,
      keys,
      end,
      active = false,
      activeFill = true,
      disabled,
      keyboard = false,
      className,
      textClassName,
      ...rest
    },
    ref,
  ) => {
    const hasEnd = meta != null || (keys && keys.length > 0) || end != null;
    return (
      <DropdownMenuItem
        ref={ref}
        id={id}
        role="option"
        aria-selected={active}
        aria-disabled={disabled || undefined}
        disabled={disabled ?? false}
        tabIndex={-1}
        state={keyboard ? 'focused' : 'default'}
        showCheckbox={false}
        wrap
        showSubLabel={false}
        showLeading={lead != null}
        {...(lead != null ? { leading: <span className={styles.lead}>{lead}</span> } : {})}
        className={clsx(styles.option, activeFill && styles.activeFill, subtitle != null && styles.twoLine, className)}
        label={
          <span className={clsx(styles.text, textClassName)}>
            <span className={styles.title}>
              {typeof title === 'string' ? <CommandMenuMatch text={title} query={query} /> : title}
            </span>
            {subtitle != null ? <span className={styles.subtitle}>{subtitle}</span> : null}
          </span>
        }
        {...(hasEnd
          ? {
              trailing: (
                <span className={styles.end}>
                  {meta != null ? <span className={styles.meta}>{meta}</span> : null}
                  {keys && keys.length > 0 ? (
                    <span className={styles.keys} aria-hidden="true">
                      {keys.map((k, i) => (
                        <KbdKey key={i} size="xs" quiet label={k} />
                      ))}
                    </span>
                  ) : null}
                  {end}
                </span>
              ),
            }
          : {})}
        {...rest}
      />
    );
  },
);
CommandMenuItem.displayName = 'CommandMenuItem';
