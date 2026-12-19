import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { enGeneralAiToolCall } from '@orvain/utils';
import { useMessages } from '../../internal/useMessages';
import { useControllableState } from '../../internal/useControllableState';
import { AiShimmerText } from '../AiShimmerText';
import { Logo } from '../Asset';
import { Avatar, type PersonaId } from '../Avatar';
import { Badge } from '../Badge';
import { Card } from '../Card';
import { CodeSnippet } from '../CodeSnippet';
import { Divider } from '../Divider';
import { InlineCode } from '../InlineCode';
import { KeyValueItem, KeyValueList } from '../KeyValueList';
import { Link } from '../Link';
import { ProgressRing } from '../ProgressRing';
import { SegmentedControl } from '../SegmentedControl';
import { StatusIcon } from '../StatusIcon';
import { StepRow } from '../StepRow';
import { Text } from '../Text';
import styles from '@orvain/styles/components/AiToolCall/AiToolCall.module.css';

/** Where the call is: queued (`pending`), at work, asking you (`waiting`), done or failed. */
export type AiToolCallStatus = 'pending' | 'running' | 'waiting' | 'done' | 'failed';
/** `fields` reads what was sent and what came back; `json` shows the exact request and response. */
export type AiToolCallView = 'fields' | 'json';

/** The status each field dot stands for. */
const DOT_STATUS = { ok: 'done', open: 'pending', wait: 'waiting', bad: 'failed' } as const;

/** One line of Sent or Got back. */
export interface AiToolCallField {
  key: string;
  label: string;
  value: string;
  /** Sets the value in mono (an id, a key). */
  mono?: boolean;
  /** Quieter, after the value ("May 3 · 9:13", "Same on every try"). */
  aside?: string;
  /** A person: their DS Avatar before the name. */
  persona?: PersonaId;
  avatar?: string;
  /** A status mark (StatusIcon) before the value. */
  dot?: 'ok' | 'open' | 'wait' | 'bad';
}

/** One try, or the wait before the next one. */
export interface AiToolCallTry {
  key: string;
  /** Default `try`. */
  kind?: 'try' | 'wait';
  /** `try`: `running` while it calls; a code once answered. `wait`: `running` while it counts down. Default `done`. */
  status?: 'running' | 'done' | 'failed';
  /** `try`: the HTTP status it got (429, 503, 200). */
  code?: number;
  /** `try`: the status words ("Too many requests"). */
  codeLabel?: string;
  /** `try`: how long it took ("0.3s"). */
  time?: string;
  /** `wait`: the whole wait, in seconds. */
  seconds?: number;
  /** `wait`, running: seconds left (the ring empties). */
  remaining?: number;
}

/** What the app said when the call failed. */
export interface AiToolCallError {
  code: number | string;
  label: string;
  /** The error's name, in mono ("rate_limit"). */
  name?: string;
  message: string;
}

/** The exact request or response, for the JSON view. */
export interface AiToolCallPayload {
  /** Its first line ("POST /v1/refunds", "200 OK · 0.9s"). */
  title: string;
  code: string;
}

export interface AiToolCallProps extends Omit<HTMLAttributes<HTMLLIElement>, 'title'> {
  /** The app called, as a Logo tile. */
  app: LogoName;
  /** Its name ("Stripe"). */
  appName: string;
  /** The method, in mono after the app ("refunds.create"). */
  method?: string;
  /** Present tense while it works ("Refund a payment"), what it did once done ("Refunded $240.00"). */
  title: string;
  /** Once done, a receipt after the title ("re_3QH7…2Lm", "$240.00 × 2"). */
  receipt?: string;
  /** `code` sets the receipt in mono. */
  receiptTone?: 'default' | 'code';
  /** Default `pending`. */
  status?: AiToolCallStatus;
  /** While running: how far along, 0 to 1. Not drawn: an app tile is square, and a progress arc belongs only round an avatar; the running status shows on the tile. */
  progress?: number;
  /** On the right: its time ("1.6s"), or the live clock. */
  time?: string;
  /** Before the time, quieter ("2 tries"). */
  timeNote?: string;
  /** Moves money or writes for good: the waiting badge on its tile while it is ahead. */
  asksFirst?: boolean;
  /** The well under the row (controlled). A finished call opens on click. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** What it sent. */
  sent?: AiToolCallField[];
  /** While preparing: how many of `sent` are written; the next one shimmers. Default all. */
  sentCount?: number;
  /** Retries: each try with its code, and the waits between them. Shown from the first retry. */
  tries?: AiToolCallTry[];
  /** What came back. Without it (and without `error`), a quiet "Waiting for Stripe". */
  got?: AiToolCallField[];
  /** After Got back, which try it came from ("Try 3"). */
  gotFrom?: string;
  /** What the app said when it refused. */
  error?: AiToolCallError;
  /** The JSON view: the exact request and response. */
  request?: AiToolCallPayload;
  response?: AiToolCallPayload;
  /** Fields or JSON (controlled). */
  view?: AiToolCallView;
  defaultView?: AiToolCallView;
  onViewChange?: (view: AiToolCallView) => void;
  /** "Open in Stripe" in the footer. */
  href?: string;
  /** BranchRail: the tile's node id. `null` keeps the row off the rail. */
  railNode?: string | null;
  /** Under the well: an ApprovalPanel while it asks, the failure once it failed. */
  panel?: ReactNode;
}

const OK = (code?: number) => code != null && code >= 200 && code < 300;

/**
 * AiToolCall — one call an agent makes to an app, as a row on the rail: the
 * app's tile with its outline tracing the call, the title and a receipt once
 * done, the app and method, the time. It opens into a well: what it Sent
 * (fields that fill in where they stand, the one being written shimmers), the
 * Tries when it had to retry (each code as a status tag, the wait counting
 * down on an emptying ring), and what it Got back (or the error of the try).
 * Its footer switches to the exact JSON and opens the app. An ApprovalPanel or
 * the failure sits under the well. Used by the tool call card, trail, monitor
 * and trace blocks.
 */
export const AiToolCall = forwardRef<HTMLLIElement, AiToolCallProps>(
  (
    {
      app,
      appName,
      method,
      title,
      receipt,
      receiptTone = 'default',
      status = 'pending',
      progress: _progress,
      time,
      timeNote,
      asksFirst,
      open: openProp,
      defaultOpen = false,
      onOpenChange,
      sent = [],
      sentCount,
      tries = [],
      got,
      gotFrom,
      error,
      request,
      response,
      view: viewProp,
      defaultView = 'fields',
      onViewChange,
      href,
      railNode,
      panel,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiToolCall);
    const [open, setOpen] = useControllableState({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: 'AiToolCall open' });
    const [view, setView] = useControllableState<AiToolCallView>({ value: viewProp, defaultValue: defaultView, onChange: onViewChange, name: 'AiToolCall view' });
    const ended = status === 'done' || status === 'failed';
    const json = view === 'json' && (request != null || response != null);
    const filled = sentCount ?? sent.length;

    const fields = (list: AiToolCallField[], n: number, writing: boolean) => (
      <KeyValueList className={styles.fields} layout="table" size="sm">
        {list.map((f, i) =>
          i < n || (writing && i === n) ? (
            <KeyValueItem key={f.key} label={f.label} data-writing={i === n ? '' : undefined}>
              {i === n ? (
                <AiShimmerText className={styles.writing}>{t('general.aiToolCall.writing')}</AiShimmerText>
              ) : (
                <>
                  {f.dot && <StatusIcon status={DOT_STATUS[f.dot]} aria-hidden="true" />}
                  {(f.persona || f.avatar) && (
                    <Avatar
                      className={styles.avatar}
                      size={24}
                      variant="imageWithBg"
                      alt=""
                      {...(f.persona ? { persona: f.persona } : {})}
                      {...(f.avatar ? { src: f.avatar } : {})}
                    />
                  )}
                  <span className={styles.value} data-mono={f.mono ? '' : undefined}>
                    {f.value}
                  </span>
                  {f.aside != null && <span className={styles.aside}>{f.aside}</span>}
                </>
              )}
            </KeyValueItem>
          ) : null,
        )}
      </KeyValueList>
    );

    let tryN = 0;
    const triesList = tries.map((x, i) => {
      const wait = x.kind === 'wait';
      if (!wait) tryN += 1;
      const st = x.status ?? 'done';
      const running = st === 'running';
      const left = x.remaining ?? x.seconds ?? 0;
      const label = wait
        ? running
          ? t('general.aiToolCall.tryingIn', { seconds: left })
          : t('general.aiToolCall.waited', { seconds: x.seconds ?? 0 })
        : t('general.aiToolCall.try', { n: tryN });
      return (
        <li key={x.key} className={styles.try} data-kind={wait ? 'wait' : 'try'} data-status={st}>
          {i > 0 && <Divider orientation="vertical" className={styles.connector} />}
          <span className={styles.tryNode} aria-hidden="true">
            {wait ? (
              <span className={styles.countdown}>
                <ProgressRing intent="ink" value={running && x.seconds ? left / x.seconds : 0} max={1} size={16} radius={6.25} strokeWidth={1.5} />
              </span>
            ) : (
              <StatusIcon status={running ? 'running' : OK(x.code) ? 'done' : 'failed'} aria-hidden="true" />
            )}
          </span>
          <Text as="span" size={12} tone={wait && !running ? 'muted' : 'primary'}>
            {label}
          </Text>
          {!wait &&
            (running ? (
              <AiShimmerText>{t('general.aiToolCall.calling')}</AiShimmerText>
            ) : x.code != null ? (
              <Badge className={styles.code} size="2xs" intent={OK(x.code) ? 'success' : 'error'} appearance="soft" pill>
                <Text as="b" size="inherit" weight="semiBold" leading="inherit" tone="inherit" numeric className={styles.codeNo}>
                  {x.code}
                </Text>
                {x.codeLabel}
              </Badge>
            ) : null)}
          {!wait && !running && x.time != null && (
            <Text as="span" size={12} tone="muted" numeric>
              {x.time}
            </Text>
          )}
        </li>
      );
    });

    const well = (
      <Card className={styles.well} variant="flat" radius="lg" padding="none">
        {json ? (
          <div className={styles.json}>
            {request && <CodeSnippet className={styles.snippet} code={request.code} language="js" fileName={request.title} codeLabel={t('general.aiToolCall.request')} showLineNumbers={false} wrapLines />}
            {response && <CodeSnippet className={styles.snippet} code={response.code} language="js" fileName={response.title} codeLabel={t('general.aiToolCall.response')} showLineNumbers={false} wrapLines />}
          </div>
        ) : (
          <>
            {sent.length > 0 && (
              <section className={styles.section} aria-label={t('general.aiToolCall.sent')}>
                <Text as="h4" size={12} weight="medium" leading={16} tone="muted" className={styles.heading}>{t('general.aiToolCall.sent')}</Text>
                {fields(sent, filled, status === 'running' && filled < sent.length)}
              </section>
            )}
            {tries.length > 0 && (
              <section className={styles.section} aria-label={t('general.aiToolCall.tries')}>
                <Text as="h4" size={12} weight="medium" leading={16} tone="muted" className={styles.heading}>{t('general.aiToolCall.tries')}</Text>
                <ol className={styles.tries}>{triesList}</ol>
              </section>
            )}
            {(ended || status === 'running') && (
              <section className={styles.section} aria-label={t('general.aiToolCall.got')} data-error={error ? '' : undefined}>
                <Text as="h4" size={12} weight="medium" leading={16} tone="muted" className={styles.heading}>
                  {t('general.aiToolCall.got')}
                  {gotFrom != null && (
                    <>
                      <Divider orientation="dot" />
                      <span className={styles.from}>{gotFrom}</span>
                    </>
                  )}
                </Text>
                {error ? (
                  <div className={styles.error}>
                    <span className={styles.errorHead}>
                      <Badge className={styles.code} size="2xs" intent="error" appearance="soft" pill>
                        <Text as="b" size="inherit" weight="semiBold" leading="inherit" tone="inherit" numeric className={styles.codeNo}>
                          {error.code}
                        </Text>
                        {error.label}
                      </Badge>
                      {error.name != null && <InlineCode size="sm">{error.name}</InlineCode>}
                    </span>
                    <Text as="p" size={12} tone="primary" leading="relaxed" className={styles.message}>
                      {error.message}
                    </Text>
                  </div>
                ) : got && got.length ? (
                  fields(got, got.length, false)
                ) : (
                  <Text as="p" size={12} tone="disabled" className={styles.waiting}>
                    {t('general.aiToolCall.waitingFor', { app: appName })}
                  </Text>
                )}
              </section>
            )}
          </>
        )}
        {ended && (request != null || response != null || href != null) && (
          <div className={styles.foot}>
            {(request != null || response != null) && (
              <SegmentedControl
                className={styles.views}
                size="2xs"
                pill
                fullWidth={false}
                aria-label={t('general.aiToolCall.view')}
                items={[
                  { value: 'fields', label: t('general.aiToolCall.fields') },
                  { value: 'json', label: t('general.aiToolCall.json') },
                ]}
                value={view}
                onValueChange={(v) => setView(v as AiToolCallView)}
              />
            )}
            {href != null && (
              <Link className={styles.open} href={href} external tone="muted" size={12} underline="hover">
                {t('general.aiToolCall.openIn', { app: appName })}
              </Link>
            )}
          </div>
        )}
      </Card>
    );

    const showWell = open && (sent.length > 0 || tries.length > 0 || got != null || error != null);
    const meta =
      open || status === 'running' || status === 'waiting' || status === 'failed' || (status === 'pending' && !asksFirst) ? (
        <>
          {appName}
          {method != null && (
            <>
              <Divider orientation="dot" className={styles.sep} />
              <InlineCode size="sm">{method}</InlineCode>
            </>
          )}
        </>
      ) : status === 'pending' && asksFirst ? (
        t('general.aiToolCall.asksFirst')
      ) : undefined;

    return (
      <StepRow
        ref={ref as never}
        className={clsx(styles.root, className)}
        data-one={meta == null ? '' : undefined}
        tileSize="sm"
        tile={<Logo name={app} appearance="tile" tileSize="sm" />}
        title={
          <>
            {title}
            {receipt != null && status === 'done' && (
              <Badge className={styles.receipt} size="2xs" intent="neutral" appearance="soft" pill data-tone={receiptTone}>
                {receipt}
              </Badge>
            )}
          </>
        }
        meta={meta}
        status={asksFirst && status === 'pending' ? 'waiting' : status}
        {...(time != null || timeNote != null || status === 'waiting'
          ? {
              aside: (
                <Text as="span" size={12} tone={status === 'waiting' ? 'warningOnTint' : status === 'failed' ? 'errorOnTint' : 'muted'} truncate className={styles.timeNote}>
                  {status === 'waiting' ? t('general.aiToolCall.asks') : timeNote}
                </Text>
              ),
            }
          : {})}
        {...(time != null ? { time } : {})}
        open={showWell || panel != null}
        {...(railNode !== undefined ? { railNode } : {})}
        {...(ended ? { onToggle: () => setOpen(!open) } : {})}
        {...rest}
      >
        {showWell || panel != null ? (
          <>
            {showWell && well}
            {panel != null && <div className={styles.panel}>{panel}</div>}
          </>
        ) : undefined}
      </StepRow>
    );
  },
);
AiToolCall.displayName = 'AiToolCall';
