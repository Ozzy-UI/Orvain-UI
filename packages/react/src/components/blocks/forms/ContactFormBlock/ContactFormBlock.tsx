import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { clsx } from 'clsx';
import { enDataFormBlocks, formEmailCheck, formMaxCheck, formTextCheck, formNextWorkday, formClock, TaAttachments, type FormFieldDef } from '@orvain/utils';
import { Avatar } from '../../../Avatar';
import { Badge } from '../../../Badge';
import { Input } from '../../../Input';
import { Text } from '../../../Text';
import taStyles from '@orvain/styles/components/blocks/textareas/TextAreaBlocks/TextAreaBlocks.module.css';
import styles from '@orvain/styles/components/blocks/forms/FormBlocks/FormBlocks.module.css';
import { useMessages } from '../../../../internal/useMessages';
import { ConfirmView, ErrorSummary, MessageField, NextRail, SendButton, useFormEngine } from '../FormParts';
import { VisuallyHidden } from '../../../VisuallyHidden';

export interface ContactFormTeamMember {
  name: string;
  /** A face for the avatar; initials draw when it is missing. */
  src?: string | undefined;
}

export interface ContactFormValues {
  first: string;
  last: string;
  email: string;
  message: string;
  files: readonly string[];
}

export interface ContactFormBlockProps {
  eyebrow?: string;
  heading?: string;
  lede?: string;
  /** Who answers: three faces and a line under the panel. */
  team?: readonly ContactFormTeamMember[];
  teamLine?: string;
  replyTime?: string;
  /** The person who replies, in the "what happens next" rail. */
  replyName?: string;
  replyFrom?: string;
  sendLabel?: string;
  maxMessage?: number;
  initialValues?: Partial<Record<'first' | 'last' | 'email' | 'message', string>>;
  /** How long the demo "sends" for, in ms. */
  sendMs?: number;
  /** Fires once the form validated; return a promise to hold the button busy. */
  onSend?: (values: ContactFormValues) => void | Promise<void>;
}

const FIELDS = (max: number, l: Record<'first' | 'last' | 'email' | 'message', string>): FormFieldDef[] => [
  { key: 'first', label: l.first, check: formTextCheck(l.first, true) },
  { key: 'last', label: l.last, check: formTextCheck(l.last, true) },
  { key: 'email', label: l.email, check: (v) => formEmailCheck(v, true, l.email) },
  { key: 'message', label: l.message, check: formMaxCheck(max) },
];

/**
 * Contact form, refined: a quiet panel says who reads it and what happens next; the fields check at
 * the right time (after you leave one you typed in, or on Send) and a summary links to each; Send
 * works in place, then the column becomes the confirmation and the rail ticks "Received".
 */
export function ContactFormBlock({
  eyebrow = 'Contact',
  heading = 'Got a project in mind?',
  lede = 'Tell us what you are working on. We read every message and reply within one working day.',
  team = [],
  teamLine = 'Ana, Tom and Mei answer these',
  replyTime = 'Usually within 2 hours',
  replyName = 'Ana',
  replyFrom = 'hello@orvain.dev',
  sendLabel,
  maxMessage = 1000,
  initialValues,
  sendMs = 1400,
  onSend,
}: ContactFormBlockProps) {
  const t = useMessages(enDataFormBlocks);
  const labels = { first: t('data.formBlocks.firstName'), last: t('data.formBlocks.lastName'), email: t('data.formBlocks.email'), message: t('data.formBlocks.message') };
  // the engine keeps its fields from the first render
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fields = useMemo(() => FIELDS(maxMessage, labels), [maxMessage]);
  const { engine, snap } = useFormEngine(fields, initialValues);
  const [attachments] = useState(() => new TaAttachments());
  const [sentAt, setSentAt] = useState<Date | null>(null);
  const summaryRef = useRef<HTMLElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const root = useRef<HTMLDivElement>(null);
  const base = useId();
  const fieldId = (k: string) => (k === 'message' ? `${base}-message-i` : `${base}-${k}`);
  const [live, setLive] = useState('');
  useEffect(() => () => attachments.dispose(), [attachments]);
  useEffect(() => {
    if (snap.failedSubmits) summaryRef.current?.focus({ preventScroll: true });
  }, [snap.failedSubmits]);
  useEffect(() => {
    if (snap.status === 'sent') titleRef.current?.focus();
  }, [snap.status]);

  const jump = (key: string) => {
    const el = root.current?.querySelector<HTMLElement>(`[id="${fieldId(key)}"]`);
    el?.focus();
    el?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (snap.status !== 'idle') return;
    if (!engine.submit()) return;
    setLive('Sending your message');
    const v = engine.getSnapshot().values;
    const run = engine.send(sendMs);
    const cb = onSend?.({ first: v.first ?? '', last: v.last ?? '', email: v.email ?? '', message: v.message ?? '', files: attachments.items.map((f) => f.name) });
    await Promise.all([run, cb]);
    setSentAt(new Date());
    setLive('Message sent. A copy is on its way to your inbox.');
  };

  const again = () => {
    engine.reset();
    attachments.items.forEach((f) => attachments.remove(f.id));
    setSentAt(null);
    setLive('');
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>(`[id="${fieldId('first')}"]`)?.focus());
  };

  const sent = snap.status === 'sent';
  const next = formNextWorkday(sentAt ?? new Date());
  const steps = [
    { title: sent ? 'Received' : 'We read it today', note: sent && sentAt ? `Today, ${formClock(sentAt)}` : 'Every message, by a person', done: sent },
    { title: `${replyName} replies within 24 hours`, note: sent && sentAt ? `By ${next}, ${formClock(sentAt)}` : `From ${replyFrom}`, current: sent },
    { title: 'A 30-minute call, if it helps', note: 'Only if you want one' },
  ];
  const first = (snap.values.first ?? '').trim() || 'there';
  const err = (k: string) => snap.errors[k];
  const bind = (k: 'first' | 'last' | 'email') => ({
    value: snap.values[k] ?? '',
    onValueChange: (v: string) => engine.setValue(k, v),
    onBlur: () => engine.blur(k),
    state: err(k) ? ('error' as const) : ('default' as const),
    ...(err(k) ? { errorText: err(k) as string } : {}),
    id: fieldId(k),
    required: true,
    className: styles.input,
  });

  return (
    <div ref={root} className={clsx(taStyles.root, styles.root)}>
      <div className={styles.card}>
        <aside className={styles.panel} aria-labelledby="fm-contact-h">
          <Text size={12} weight="bold" tone="mutedOnFill" leading={14} className={styles.overline}>{eyebrow}</Text>
          <h3 id="fm-contact-h">{heading}</h3>
          <Text size={14} weight="medium" tone="secondary" leading={1.55} className={styles.lede}>{lede}</Text>
          <NextRail steps={steps} />
          <span className={styles.grow} />
          {team.length ? (
            <div className={styles.who}>
              <span className={styles.whoFaces}>
                {team.map((p) => (
                  <Avatar key={p.name} size={24} variant={p.src ? 'image' : 'text'} name={p.name} {...(p.src ? { src: p.src } : {})} />
                ))}
              </span>
              <span className={styles.whoText}>
                <b>{teamLine}</b>
                <Badge appearance="soft" size="xs" intent="success" pill className={styles.live}>
                  {replyTime}
                </Badge>
              </span>
            </div>
          ) : null}
        </aside>
        <div className={styles.col}>
          {sent ? (
            <ConfirmView
              ref={titleRef}
              title={`Message sent, ${first}`}
              action={
                <div>
                  <SendButton type="button" secondary onClick={again}>
                    {t('data.formBlocks.sendAnother')}
                  </SendButton>
                </div>
              }
            >
              A copy is on its way to <b>{snap.values.email}</b>. {replyName} reads it today and replies by {next}.
            </ConfirmView>
          ) : (
            <form className={styles.form} noValidate aria-labelledby="fm-contact-h" onSubmit={submit}>
              {snap.summary ? <ErrorSummary ref={summaryRef} summary={snap.summary} errors={snap.errors} onJump={jump} /> : null}
              <Input pill label={labels.first} placeholder={t('data.formBlocks.firstPlaceholder')} autoComplete="given-name" optional={false} {...bind('first')} />
              <Input pill label={labels.last} placeholder={t('data.formBlocks.lastPlaceholder')} autoComplete="family-name" optional={false} {...bind('last')} />
              <Input pill label={labels.email} type="email" placeholder={t('data.formBlocks.emailPlaceholder')} autoComplete="email" optional={false} {...bind('email')} />
              <MessageField
                label={labels.message}
                placeholder={t('data.formBlocks.messagePlaceholder')}
                value={snap.values.message ?? ''}
                max={maxMessage}
                {...(err('message') ? { error: err('message') } : {})}
                onValueChange={(v) => engine.setValue('message', v)}
                onBlur={() => engine.blur('message')}
                attachments={attachments}
                id={`${base}-message`}
              />
              <SendButton busy={snap.status === 'sending'}>{sendLabel ?? t('data.formBlocks.sendMessage')}</SendButton>
              <VisuallyHidden as="span" live>
                {live}
              </VisuallyHidden>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
