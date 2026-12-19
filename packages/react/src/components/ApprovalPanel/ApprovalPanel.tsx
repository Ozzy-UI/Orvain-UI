import { forwardRef, useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import { iconCheck, iconChevronRight } from '@orvain/icons';
import { enGeneralAgent } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { Avatar } from '../Avatar';
import { CodeSnippet } from '../CodeSnippet';
import type { PersonaId } from '../Avatar/personas';
import { FlatButton } from '../FlatButton';
import { IconBase } from '../Icon/IconBase';
import styles from '@orvain/styles/components/ApprovalPanel/ApprovalPanel.module.css';
import { KbdKey } from '../KbdKey';
import { Link } from '../Link';
import { SegmentedProgress } from '../SegmentedProgress';
import { StatusIcon } from '../StatusIcon';
import { Text } from '../Text';

/** `signed`: signed, with their note and time. `yours`: your turn ("Your turn" at the end; the face stays fill only).
 *  `waiting`: still to sign. `cleared`: signed an earlier version, signs again. */
export type ApprovalSignerStatus = 'signed' | 'yours' | 'waiting' | 'cleared';

/** One line of the sign-off: a person who signed, or a team that still has to. */
export interface ApprovalSigner {
  key: string;
  /** "Cara Brook", or "One from Engineering" for a team still to sign. */
  name: string;
  /** After the name ("Finance"). */
  team?: string;
  /** Their note, shown in quotes; or who can sign ("You or Sam Rivera"). */
  note?: string;
  /** When they signed ("9:21 AM"). */
  at?: string;
  src?: string;
  initials?: string;
  persona?: PersonaId;
  status: ApprovalSignerStatus;
  /** A Nudge button on a waiting line. */
  nudge?: boolean;
}

/** The sign-off section: who the rule needs and who has signed. */
export interface ApprovalSignoff {
  /** How many sign-offs the rule needs (one meter segment each). */
  needed: number;
  signed: number;
  signers: ApprovalSigner[];
  /** The rule's name, as a link at the end of the head ("Billing code rule"). */
  rule?: string;
  /** A line under the head, e.g. when no one has to sign. */
  note?: string;
}

export interface ApprovalPanelProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** What the agent wants to do, in one sentence. Bold the parts that matter. */
  children?: ReactNode;
  /** The exact command or call it will run, shown on a code line after a `$`. */
  command?: ReactNode;
  /** Called by Allow (or ↵ while focus is in the block). Without it no Allow is shown. */
  onAllow?: () => void;
  /** Called by Decline (or Esc while focus is in the block). Without it no Decline is shown. */
  onDecline?: () => void;
  /** Default "Allow". */
  allowLabel?: string;
  /** Default "Decline". */
  declineLabel?: string;
  /** More actions after Decline, such as a tertiary "Edit the notes first". Hidden when the block is narrow. */
  actions?: ReactNode;
  /** ↵ and Esc answer while focus is inside the element marked `data-agent-block`
   *  around the panel (or the panel itself). Default true. */
  keyboard?: boolean;
  /** `failed`: the command line turns red (the call that failed and why). Default `ask`. */
  tone?: 'ask' | 'failed';
  /** A sign-off section above the actions: a meter, the count, the rule, and
   *  one line per signer, your turn marked by "Your turn". The actions then sit at the end
   *  (Approve last) with `actions` at the start. */
  signoff?: ApprovalSignoff;
  /** Fired by a signer's Nudge. */
  onNudge?: (key: string) => void;
  /** Fired by the rule link. */
  onRuleClick?: () => void;
}

/** Two letters for a name: the first letters of its first and last word ("Cara Brook" is CB; a label of more than three words takes its first two); one word gives its first two letters. */
const initialsOf = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean);
  // a long label (more than three words) is not a person's name: its first two words, never a word from its tail
  const last = words.length > 3 ? words[1] : words[words.length - 1];
  const letters = words.length > 1 ? `${words[0]![0]}${last![0]}` : (words[0] ?? '').slice(0, 2);
  return letters.toUpperCase();
};

/**
 * ApprovalPanel — the moment an agent asks before it acts: what it wants to
 * do in one sentence, the exact command, then Allow ↵ and Decline Esc. It
 * opens inside the row that asks (a StepRow in Agent monitor, a lane in Agent
 * lanes) or stands alone as an approval card.
 */
export const ApprovalPanel = forwardRef<HTMLDivElement, ApprovalPanelProps>(
  (
    {
      children,
      command,
      onAllow,
      onDecline,
      allowLabel,
      declineLabel,
      actions,
      keyboard = true,
      tone = 'ask',
      signoff,
      onNudge,
      onRuleClick,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAgent);
    const own = useRef<HTMLDivElement | null>(null);
    const handlers = useRef({ onAllow, onDecline });
    handlers.current = { onAllow, onDecline };

    useEffect(() => {
      if (!keyboard) return undefined;
      const onKey = (e: KeyboardEvent) => {
        const el = own.current;
        if (!el || e.defaultPrevented || e.altKey || e.metaKey || e.ctrlKey) return;
        const scope = el.closest('[data-agent-block]') ?? el;
        const active = document.activeElement;
        if (!active || !scope.contains(active)) return;
        if (
          active instanceof HTMLElement &&
          active.matches('input, textarea, select, [contenteditable="true"]')
        )
          return;
        if (e.key === 'Enter' && handlers.current.onAllow) {
          if (active instanceof HTMLButtonElement && !el.contains(active)) return;
          e.preventDefault();
          handlers.current.onAllow();
        } else if (e.key === 'Escape' && handlers.current.onDecline) {
          e.preventDefault();
          handlers.current.onDecline();
        }
      };
      document.addEventListener('keydown', onKey);
      return () => document.removeEventListener('keydown', onKey);
    }, [keyboard]);

    const setRef = (node: HTMLDivElement | null) => {
      own.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    return (
      <div ref={setRef} className={clsx(styles.root, className)} data-tone={tone} data-signoff={signoff ? '' : undefined} {...rest}>
        {children != null && <p className={styles.text}>{children}</p>}
        {command != null && (
          <CodeSnippet
            appearance="flush"
            size="sm"
            wrapLines
            showHeader={false}
            showLineNumbers={false}
            className={styles.command}
            lines={[
              {
                text: typeof command === 'string' ? command : '',
                content: (
                  <>
                    <span className={styles.prompt} aria-hidden="true">
                      $
                    </span>{' '}
                    <span className={styles.cmd}>{command}</span>
                  </>
                ),
              },
            ]}
          />
        )}
        {signoff && (
          <div className={styles.signoff}>
            <div className={styles.signoffHead}>
              <span className={styles.signoffLabel}>{t('general.agent.signoff')}</span>
              {signoff.needed > 0 && (
                <>
                  <SegmentedProgress
                    className={styles.meter}
                    style={{ '--ap-needed': signoff.needed } as CSSProperties}
                    segments={Array.from({ length: signoff.needed }, (_, i) => ({ key: String(i), status: i < signoff.signed ? ('done' as const) : ('pending' as const) }))}
                    aria-hidden="true"
                  />
                  <span className={styles.count}>{t('general.agent.signoffCount', { signed: signoff.signed, needed: signoff.needed })}</span>
                </>
              )}
              {signoff.rule != null && (
                <Link variant="standalone" tone="muted" size={12} leadingIcon="none" trailingIcon={<IconBase icon={iconChevronRight} size={12} />} className={styles.rule} onClick={onRuleClick}>
                  {signoff.rule}
                </Link>
              )}
            </div>
            {signoff.note != null && <p className={styles.signoffNote}>{signoff.note}</p>}
            {signoff.signers.length > 0 && (
              <ul className={styles.signers}>
                {signoff.signers.map((x) => (
                  <li key={x.key} className={styles.signer} data-status={x.status}>
                    <span className={styles.signerFace}>
                      <Avatar
                        size={32}
                        variant={x.src || x.persona ? 'image' : 'text'}
                        name={x.name}
                        alt=""
                        {...(x.src ? { src: x.src } : {})}
                        {...(x.persona ? { persona: x.persona } : {})}
                        initials={x.initials ?? initialsOf(x.name)}
                      />
                      {x.status === 'signed' && (
                        <StatusIcon status="done" appearance="badge" label={t('general.agent.signedCheck')} className={styles.signerCheck} />
                      )}
                    </span>
                    <span className={styles.signerText}>
                      <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate fullTextOnHover className={styles.signerName}>
                        {x.name}
                        {x.team != null && <span className={styles.signerTeam}>{x.team}</span>}
                      </Text>
                      {x.note != null && <span className={styles.signerNote}>{x.status === 'signed' ? `“${x.note}”` : x.note}</span>}
                    </span>
                    <Text as="span" size="inherit" weight="inherit" leading="inherit" tone="inherit" family="inherit" truncate fullTextOnHover className={styles.signerEnd}>
                      {x.status === 'yours' ? (
                        t('general.agent.yourTurn')
                      ) : x.status === 'cleared' ? (
                        t('general.agent.signsAgain')
                      ) : x.nudge && onNudge ? (
                        <FlatButton variant="secondary" intent="neutral" surface="raised" size="2xs" pill leftIcon={false} rightIcon={false} onClick={() => onNudge(x.key)}>
                          {t('general.agent.nudge')}
                        </FlatButton>
                      ) : (
                        x.at
                      )}
                    </Text>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
        {(onAllow || onDecline || actions) && (
          <div className={styles.actions}>
            {onAllow && (
              <FlatButton
                className={styles.allow}
                rightIcon={false}
                variant="primary"
                intent="neutral"
                size="xs"
                pill
                swapLeftIcon={<IconBase icon={iconCheck} size={14} aria-hidden="true" />}
                trailing={keyboard ? <KbdKey size="2xs" quiet surface="ink" label="↵" aria-hidden="true" /> : undefined}
                onClick={onAllow}
              >
                {allowLabel ?? t('general.agent.allow')}
              </FlatButton>
            )}
            {onDecline && (
              <FlatButton
                leftIcon={false}
                rightIcon={false}
                variant="secondary"
                intent="neutral"
                surface="raised"
                size="xs"
                pill
                trailing={keyboard ? <KbdKey size="2xs" quiet label="esc" aria-hidden="true" /> : undefined}
                onClick={onDecline}
              >
                {declineLabel ?? t('general.agent.decline')}
              </FlatButton>
            )}
            {actions != null && <span className={styles.extra}>{actions}</span>}
          </div>
        )}
      </div>
    );
  },
);
ApprovalPanel.displayName = 'ApprovalPanel';
