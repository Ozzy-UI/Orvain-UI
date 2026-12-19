import { forwardRef, useEffect, useRef, useState, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import type { LogoName } from '@orvain/assets';
import { iconCloseSmall } from '@orvain/icons';
import { enGeneralAiContext, formatCompactCount, motionMs } from '@orvain/utils';
import { useMessages } from '../../../../internal/useMessages';
import { useControllableState } from '../../../../internal/useControllableState';
import { SourceTile } from '../../../../internal/SourceTile';
import { AiMark, type AiMarkSize, type AiMarkState } from '../../../AiMark';
import { AiShimmerText } from '../../../AiShimmerText';
import { AnimatedNumber } from '../../../AnimatedNumber';
import { Avatar } from '../../../Avatar';
import type { PersonaId } from '../../../Avatar/personas';
import { Badge } from '../../../Badge';
import { Alert } from '../../../Alert';
import { FlatButton } from '../../../FlatButton';
import { Heading } from '../../../Heading';
import { Link } from '../../../Link';
import { IconButton } from '../../../IconButton';
import { ListRow } from '../../../ListRow';
import { AiSourceStack } from '../AiSourceStack';
import { SegmentedProgress, type SegmentedProgressGroup, type SegmentedProgressStatus } from '../../../SegmentedProgress';
import { StepRow } from '../../../StepRow';
import { Switch } from '../../../Switch';
import { Text } from '../../../Text';
import { ProgressRing } from '../../../ProgressRing';
import styles from '@orvain/styles/components/blocks/ai/AiContext/AiContext.module.css';

/** `compact`: in the AiContextRing popover, with no footer. */
export type AiContextAppearance = 'default' | 'compact';
/** The rows that open: the files, and the conversation. */
export type AiContextRow = 'files' | 'conversation';

export interface AiContextPerson {
  name: string;
  initials?: string;
  src?: string;
  persona?: PersonaId;
}

/** A part of the set-up (instructions, tools, memory), led by where it came from. */
export interface AiContextPart {
  key: string;
  name: string;
  /** One quiet line ("9 tools from Stripe, Zendesk, Notion and Linear"). */
  description?: string;
  tokens: number;
  /** Led by these app tiles (the tools). */
  apps?: LogoName[];
  /** Led by this face (memory about you). Without apps or a person, the Rising star leads. */
  person?: AiContextPerson;
}

/** A file you gave it. */
export interface AiContextFile {
  key: string;
  app: LogoName;
  name: string;
  /** Where it came from ("Notion page · added 9:14"). */
  meta?: string;
  tokens: number;
}

/** A group of turns on one topic. */
export interface AiContextTurns {
  key: string;
  /** When it started ("9:12"). */
  at: string;
  title: string;
  turns: number;
  tokens: number;
  /** The group being written now: shown as Now, never summarised. */
  live?: boolean;
}

export interface AiContextSummaryLine {
  key: string;
  app?: LogoName;
  person?: AiContextPerson;
  text: string;
}

/** Older turns folded into one summary. */
export interface AiContextSummary {
  /** The span it covers ("9:12 – 12:05"). */
  at: string;
  turns: number;
  tokens: number;
  /** What it gave back. */
  freed: number;
  /** What was kept, led by where it came from. */
  lines?: AiContextSummaryLine[];
}

export interface AiContextProps extends HTMLAttributes<HTMLDivElement> {
  /** The model's window, in tokens. */
  window: number;
  /** The set-up, in order. */
  parts: AiContextPart[];
  files?: AiContextFile[];
  /** The conversation, oldest first. After a summary, only the turns since. */
  turns?: AiContextTurns[];
  /** Older turns, folded. */
  summary?: AiContextSummary;
  /** You, leading the conversation row beside the star. */
  you?: AiContextPerson;
  /** When the chat started ("9:12"). */
  since?: string;
  /** Files taken out (controlled): each shows as a receipt with Undo. */
  removedFiles?: string[];
  defaultRemovedFiles?: string[];
  onRemovedFilesChange?: (keys: string[]) => void;
  onRemoveFile?: (key: string) => void;
  onUndoRemove?: (key: string) => void;
  /** Summarising the older turns: the star thinks, they shimmer and their ticks dim. */
  summarizing?: boolean;
  /** Replying: the star writes. */
  replying?: boolean;
  onSummarize?: () => void;
  onUndoSummary?: () => void;
  /** Summarises older turns on its own at this share. Default 0.95. */
  autoSummarizeAt?: number;
  autoSummarize?: boolean;
  defaultAutoSummarize?: boolean;
  onAutoSummarizeChange?: (on: boolean) => void;
  /** Past this share it says Nearly full. Default 0.85. */
  nearAt?: number;
  /** For "about N turns left". Default 1400. */
  tokensPerTurn?: number;
  /** The open row (controlled). */
  open?: AiContextRow | null;
  defaultOpen?: AiContextRow | null;
  onOpenChange?: (row: AiContextRow | null) => void;
  onNewChat?: () => void;
  /** Summarising failed: this message shows in an error Alert, with Summarise now to try again. */
  error?: string;
  /** Default `default`. */
  appearance?: AiContextAppearance;
  /** Token counts ("142.4k"). */
  format?: (tokens: number) => string;
}

const k1 = (n: number) => {
  const s = formatCompactCount(n);
  return /k$/.test(s) && !s.includes('.') ? s.replace('k', '.0k') : s;
};

/**
 * AiContext — what the assistant holds for a chat, and how much room is left.
 * One light card: the Rising star and the count; a ruler of fine ticks
 * (SegmentedProgress `ticks`, one per 2k), set-up then files then the
 * conversation, the free room as dots; then the parts as rows led by where
 * they came from. Point at a row and its ticks light. Remove a file and its
 * ticks drop to dots, then the ruler closes up and a receipt offers Undo.
 * Near the limit one note offers to summarise; the older turns fold into one
 * Summary row.
 */
export const AiContext = forwardRef<HTMLDivElement, AiContextProps>(
  (
    {
      window: size,
      parts,
      files = [],
      turns = [],
      summary,
      you,
      since,
      removedFiles,
      defaultRemovedFiles = [],
      onRemovedFilesChange,
      onRemoveFile,
      onUndoRemove,
      summarizing = false,
      replying = false,
      onSummarize,
      onUndoSummary,
      autoSummarizeAt = 0.95,
      autoSummarize: autoProp,
      defaultAutoSummarize = true,
      onAutoSummarizeChange,
      nearAt = 0.85,
      tokensPerTurn = 1400,
      open: openProp,
      defaultOpen = null,
      onOpenChange,
      onNewChat,
      error,
      appearance = 'default',
      format: formatProp,
      className,
      ...rest
    },
    ref,
  ) => {
    const t = useMessages(enGeneralAiContext);
    const format = formatProp ?? k1;
    const [removed, setRemoved] = useControllableState({ value: removedFiles, defaultValue: defaultRemovedFiles, onChange: onRemovedFilesChange, name: 'AiContext' });
    const [auto, setAuto] = useControllableState({ value: autoProp, defaultValue: defaultAutoSummarize, onChange: onAutoSummarizeChange, name: 'AiContext' });
    const [open, setOpen] = useControllableState<AiContextRow | null>({ value: openProp, defaultValue: defaultOpen, onChange: onOpenChange, name: 'AiContext' });
    const [going, setGoing] = useState<string | null>(null);
    const [focus, setFocus] = useState<string | null>(null);
    const [read, setRead] = useState(false);
    const goTimer = useRef<ReturnType<typeof setTimeout>>();
    useEffect(() => () => clearTimeout(goTimer.current), []);
    useEffect(() => {
      if (!summary) setRead(false);
    }, [summary]);

    const compact = appearance === 'compact';
    const kept = files.filter((f) => !removed.includes(f.key));
    const older = turns.filter((c) => !c.live);
    const setupK = parts.reduce((a, p) => a + p.tokens, 0);
    const filesK = kept.reduce((a, f) => a + f.tokens, 0);
    const chatK = (summary?.tokens ?? 0) + turns.reduce((a, c) => a + c.tokens, 0);
    const used = setupK + filesK + chatK;
    const share = size > 0 ? used / size : 0;
    const toAuto = autoSummarizeAt * size - used;
    const left = Math.max(0, Math.round(toAuto / tokensPerTurn));
    const near = share > nearAt && !summarizing;
    const turnCount = turns.reduce((a, c) => a + c.turns, 0);

    const star: AiMarkState = summarizing ? 'thinking' : replying ? 'responding' : 'idle';
    const sub = summarizing
      ? t('general.aiContext.sub.summarizing', { count: older.reduce((a, c) => a + c.turns, 0) })
      : replying
        ? t('general.aiContext.sub.replying')
        : near && !summary
          ? t('general.aiContext.sub.near')
          : t('general.aiContext.sub.idle');

    /* the ruler */
    const nameOf = (key: string | null) => {
      if (!key) return null;
      const [g, id] = key.split(':') as [string, string | undefined];
      if (g === 'p') {
        const p = parts.find((x) => x.key === id);
        return p ? { g: 'setup', name: p.name, k: p.tokens } : null;
      }
      if (g === 'f') {
        const f = kept.find((x) => x.key === id);
        return f ? { g: 'files', name: f.name, k: f.tokens } : null;
      }
      if (g === 't') {
        const c = turns.find((x) => x.key === id);
        return c ? { g: 'conversation', name: c.title, k: c.tokens } : null;
      }
      if (g === 's' && summary) return { g: 'conversation', name: t('general.aiContext.summaryTitle', { count: summary.turns }), k: summary.tokens };
      return null;
    };
    const focused = nameOf(focus);
    const groupK: Record<string, number> = { setup: setupK, files: filesK, conversation: chatK };
    const cap = (g: string, name: string) => (focused?.g === g ? { label: focused.name, value: format(focused.k) } : focus === g ? { label: name, value: format(groupK[g] ?? 0) } : { label: name });
    const turnStatus = (c: AiContextTurns): SegmentedProgressStatus => (summarizing && !c.live ? 'paused' : c.live && replying ? 'running' : 'done');
    const groups: SegmentedProgressGroup[] = [
      { key: 'setup', tone: 'muted', ...cap('setup', t('general.aiContext.group.setup')), segments: parts.map((p) => ({ key: `p:${p.key}`, status: 'done', weight: p.tokens, label: p.name })) },
      { key: 'files', tone: 'strong', ...cap('files', t('general.aiContext.group.files')), segments: kept.map((f) => ({ key: `f:${f.key}`, status: going === f.key ? 'skipped' : 'done', weight: f.tokens, label: f.name })) },
      {
        key: 'conversation',
        tone: 'sky',
        ...cap('conversation', t('general.aiContext.group.conversation')),
        segments: [
          ...(summary ? [{ key: 's:summary', status: 'done' as const, weight: summary.tokens, label: t('general.aiContext.summaryTitle', { count: summary.turns }) }] : []),
          ...turns.map((c) => ({ key: `t:${c.key}`, status: turnStatus(c), weight: c.tokens, label: c.title })),
        ],
      },
    ];
    const isGroup = focus === 'setup' || focus === 'files' || focus === 'conversation';
    const hover = (key: string) => ({ onPointerEnter: () => setFocus(key) });

    const remove = (key: string) => {
      onRemoveFile?.(key);
      setFocus(null);
      setGoing(key);
      clearTimeout(goTimer.current);
      goTimer.current = setTimeout(() => {
        setGoing(null);
        setRemoved([...removed.filter((x) => x !== key), key]);
      }, motionMs(document.documentElement, 'slowest'));
    };
    const undoRemove = (key: string) => {
      setRemoved(removed.filter((x) => x !== key));
      onUndoRemove?.(key);
    };
    const toggle = (row: AiContextRow) => setOpen(open === row ? null : row);

    const face = (p: AiContextPerson, size: 16 | 24 = 24) => (
      <Avatar size={size} variant={p.src || p.persona ? 'imageWithBg' : 'text'} name={p.name} alt="" {...(p.src ? { src: p.src } : {})} {...(p.persona ? { persona: p.persona } : {})} {...(p.initials ? { initials: p.initials.slice(0, 2) } : {})} />
    );
    const stack = (apps: LogoName[]) => <AiSourceStack sources={apps.map((a) => ({ key: a, app: a }))} />;
    const starMark = (s: AiMarkState = 'idle', size: AiMarkSize = 'xs') => <AiMark appearance="star" shape="round" size={size} state={s} />;
    const size_ = (n: number) => (
      <Text as="span" size={14} weight="medium" numeric>
        <AnimatedNumber value={n} format={format} />
      </Text>
    );
    const freed = (n: number) => (
      <Badge size="2xs" intent="success" appearance="soft" pill>
        {t('general.aiContext.freed', { size: format(n) })}
      </Badge>
    );

    return (
      <div ref={ref} className={clsx(styles.root, className)} data-appearance={appearance} data-near={near || undefined} onPointerLeave={() => setFocus(null)} {...rest}>
        <header className={styles.head}>
          <AiMark appearance="star" shape="round" size={compact ? 'xsm' : 'sm'} state={star} />
          <div className={styles.titles}>
            <Text as="h3" size={14} weight="semiBold" leading={20} className={styles.title}>{t('general.aiContext.title')}</Text>
            <Text size={12} tone="muted" leading={18} className={styles.subtitle} key={sub}>
              <AiShimmerText active={summarizing || replying}>{sub}</AiShimmerText>
            </Text>
          </div>
        </header>

        <div className={styles.num}>
          <span className={styles.big}>
            <Heading as="span" size={compact ? 20 : 24} weight="semiBold" tracking="none" leading="none" className={styles.figure}>
              <AnimatedNumber value={used} format={format} />
            </Heading>
            <Text as="span" size={12} tone="muted">{t('general.aiContext.of', { window: formatCompactCount(size) })}</Text>
          </span>
          <Text as="span" size={12} tone="muted" className={styles.left}>
            <Text as="span" size={12} weight="semiBold" tone="primary" numeric>
              <AnimatedNumber value={Math.round(share * 100)} format={(v) => `${Math.round(v)}%`} />
            </Text>
            <span>{toAuto <= 0 ? t('general.aiContext.summarizingShort') : t('general.aiContext.turnsLeft', { count: share > nearAt ? left : Math.max(1, Math.round(left / 5) * 5) })}</span>
          </Text>
        </div>

        <SegmentedProgress
          className={styles.ruler}
          appearance="ticks"
          groups={groups}
          max={size}
          ticks={100}
          threshold={autoSummarizeAt}
          thresholdLabel={t('general.aiContext.threshold', { pct: Math.round(autoSummarizeAt * 100) })}
          thresholdWarm={near}
          highlight={isGroup ? null : focus}
          activeGroup={isGroup ? focus : null}
          freeLabel={t('general.aiContext.free', { size: format(Math.max(0, size - used)) })}
          label={t('general.aiContext.ruler', { used: format(used), window: formatCompactCount(size) })}
          onSegmentHover={(key) => key && setFocus(key)}
        />

        {error != null ? (
          <div className={styles.near}>
            <Alert look="bar"
              data-stack="narrow"
              intent="error"
              title={error}
              linkButton={false}
              dismissIcon={false}
              {...(onSummarize
                ? {
                    action: (
                      <FlatButton className={styles.sumNow} variant="secondary" intent="neutral" surface="raised" size="2xs" pill leftIcon={false} rightIcon={false} onClick={onSummarize}>
                        {t('general.aiContext.summarizeNow')}
                      </FlatButton>
                    ),
                  }
                : {})}
            />
          </div>
        ) : null}

        <ul className={styles.rows}>
          {near && !summary && error == null && onSummarize && (
            <StepRow
              quiet
              railNode={null}
              tile={<span className={styles.nearRing}><ProgressRing value={Math.round(share * 100)} size={24} strokeWidth={3} /></span>}
              title={t('general.aiContext.sub.near')}
              meta={t('general.aiContext.nearText', { count: left })}
              aside={
                <FlatButton className={styles.sumNow} variant="secondary" intent="neutral" surface="raised" size="2xs" pill leftIcon={false} rightIcon={false} onClick={onSummarize}>
                  {t('general.aiContext.summarizeNow')}
                </FlatButton>
              }
            />
          )}
          {parts.map((p) => (
            <StepRow
              key={p.key}
              quiet
              railNode={null}
              tile={p.apps?.length ? stack(p.apps) : p.person ? face(p.person) : starMark()}
              title={p.name}
              meta={p.description}
              aside={size_(p.tokens)}
              lit={focus === `p:${p.key}`}
              {...hover(`p:${p.key}`)}
            />
          ))}
          {files.length > 0 && (
            <StepRow
              quiet
              railNode={null}
              tile={stack(kept.map((f) => f.app))}
              title={t('general.aiContext.files')}
              meta={kept.length === 1 ? t('general.aiContext.filesSubOne') : t('general.aiContext.filesSub', { count: kept.length })}
              aside={size_(filesK)}
              open={open === 'files'}
              onToggle={() => toggle('files')}
              lit={focus === 'files' || focused?.g === 'files'}
              {...hover('files')}
            >
              <ul className={styles.subs}>
                {files.map((f) =>
                  removed.includes(f.key) ? (
                    <li key={f.key} className={styles.sub} data-receipt="">
                      <ListRow
                        as="div"
                        size="sm"
                        leading={<SourceTile app={f.app} size="sm" muted />}
                        title={<s>{f.name}</s>}
                        description={t('general.aiContext.removed')}
                        trailing={
                          <span className={styles.end}>
                            {freed(f.tokens)}
                            <FlatButton variant="tertiary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={() => undoRemove(f.key)}>
                              {t('general.aiContext.undo')}
                            </FlatButton>
                          </span>
                        }
                      />
                    </li>
                  ) : (
                    <li key={f.key} className={styles.sub} data-going={going === f.key || undefined} data-lit={focus === `f:${f.key}` || undefined} onPointerEnter={(e) => (e.stopPropagation(), setFocus(`f:${f.key}`))}>
                      <ListRow
                        as="div"
                        size="sm"
                        truncate
                        leading={<SourceTile app={f.app} size="sm" />}
                        title={f.name}
                        {...(f.meta != null ? { description: f.meta } : {})}
                        meta={format(f.tokens)}
                        trailing={<IconButton icon={iconCloseSmall} size={24} shape="round" className={styles.x} aria-label={t('general.aiContext.removeFile', { name: f.name })} onClick={() => remove(f.key)} />}
                      />
                    </li>
                  ),
                )}
              </ul>
            </StepRow>
          )}
          {(turns.length > 0 || summary) && (
            <StepRow
              quiet
              railNode={null}
              tile={
                <span className={styles.pair} aria-hidden="true">
                  {you ? face(you) : null}
                  {starMark(replying ? 'responding' : 'idle')}
                </span>
              }
              title={t('general.aiContext.conversation')}
              meta={summary ? t('general.aiContext.afterSummary', { count: turnCount }) : since ? t('general.aiContext.conversationSub', { count: turnCount, at: since }) : t('general.aiContext.turns', { count: turnCount })}
              aside={
                <>
                  {!compact && !summary && !summarizing && onSummarize && (
                    <FlatButton className={styles.sumBtn} variant="secondary" intent="neutral" surface="raised" size="2xs" pill leftIcon={false} rightIcon={false} onClick={onSummarize}>
                      {t('general.aiContext.summarize')}
                    </FlatButton>
                  )}
                  {size_(chatK)}
                </>
              }
              open={open === 'conversation'}
              onToggle={() => toggle('conversation')}
              lit={focus === 'conversation' || focused?.g === 'conversation'}
              {...hover('conversation')}
            >
              <ul className={styles.subs}>
                {summary && (
                  <li className={styles.sub} data-lit={focus === 's:summary' || undefined} onPointerEnter={(e) => (e.stopPropagation(), setFocus('s:summary'))}>
                    <ListRow
                      as="div"
                      size="sm"
                      truncate
                      leading={<Text as="span" size={12} tone="muted" numeric className={styles.at}>{summary.at.split(' ')[0]}</Text>}
                      title={t('general.aiContext.summaryTitle', { count: summary.turns })}
                      description={summary.at}
                      trailing={
                        <span className={styles.end}>
                          {freed(summary.freed)}
                          {summary.lines?.length ? (
                            <FlatButton variant="tertiary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} aria-expanded={read} onClick={() => setRead(!read)}>
                              {read ? t('general.aiContext.hide') : t('general.aiContext.read')}
                            </FlatButton>
                          ) : null}
                          {onUndoSummary && (
                            <FlatButton variant="tertiary" intent="neutral" size="xs" pill leftIcon={false} rightIcon={false} onClick={onUndoSummary}>
                              {t('general.aiContext.undo')}
                            </FlatButton>
                          )}
                        </span>
                      }
                    />
                    {read && summary.lines?.length ? (
                      <ul className={styles.kept}>
                        {summary.lines.map((l) => (
                          <li key={l.key}>
                            <ListRow as="div" size="sm" leading={l.app ? <SourceTile app={l.app} size="xs" /> : l.person ? face(l.person, 16) : starMark('idle', '2xs')} title={l.text} />
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </li>
                )}
                {turns.map((c) => {
                  const run = summarizing && !c.live;
                  return (
                    <li key={c.key} className={styles.sub} data-lit={focus === `t:${c.key}` || undefined} onPointerEnter={(e) => (e.stopPropagation(), setFocus(`t:${c.key}`))}>
                      <ListRow
                        as="div"
                        size="sm"
                        truncate
                        leading={
                          c.live ? (
                            <span className={styles.at}><Badge size="2xs" intent="neutral" appearance="soft" pill>{t('general.aiContext.now')}</Badge></span>
                          ) : (
                            <Text as="span" size={12} tone="muted" numeric className={styles.at}>{c.at}</Text>
                          )
                        }
                        title={run ? <AiShimmerText>{c.title}</AiShimmerText> : c.title}
                        description={`${t('general.aiContext.turns', { count: c.turns })}${c.live && replying ? ` · ${t('general.aiContext.writing')}` : ''}`}
                        meta={format(c.tokens)}
                      />
                    </li>
                  );
                })}
              </ul>
            </StepRow>
          )}
        </ul>

        {!compact && (
          <footer className={styles.foot}>
            <Switch labelLayout="beside" size="sm" label={t('general.aiContext.autoSummarize', { pct: Math.round(autoSummarizeAt * 100) })} checked={auto} onCheckedChange={setAuto} />
            {onNewChat && (
              <Link className={styles.newChat} tone="ink" size={12} onClick={onNewChat}>
                {t('general.aiContext.newChat')}
              </Link>
            )}
          </footer>
        )}
      </div>
    );
  },
);
AiContext.displayName = 'AiContext';
