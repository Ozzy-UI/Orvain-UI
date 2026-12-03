import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  CommandMenuBlock,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuSearch,
  FlatButton,
  HorizontalTabMenu,
  InlineAlert,
  KbdKey,
  Tag,
  TextArea,
  VerticalTabMenu,
  useToast,
} from '@orvain/react';
import {
  iconAdd,
  iconArrowRight,
  iconBook,
  iconCalendar,
  iconChat,
  iconChatDots,
  iconCheckBadge,
  iconChevronDown,
  iconChevronUp,
  iconClose,
  iconCreditCard,
  iconDashboard,
  iconInfoCircle,
  iconMail,
  iconMoon,
  iconMoreHorizontal,
  iconReceipt,
  iconRefresh,
  iconRocket,
  iconSearch,
  iconSettings,
  iconSparkle,
  iconSun,
  iconTimer,
  iconUser,
  iconHeadphones,
} from '@orvain/icons';
import { Barcode, ResolvedChart, TickGauge, TickMeter } from './charts';
import {
  agentsLive,
  cannedReply,
  commandGroups,
  fmt,
  initials,
  kpis,
  previousResolved,
  queue,
  queueStates,
  satisfaction,
  series,
  sum,
  type QueueItem,
  type RangeKey,
} from './data';
import { CountUp, Glyph } from './ui';

type Message = { id: number; from: 'user' | 'assistant'; text: string };

const startMessages: Message[] = [
  { id: 1, from: 'user', text: 'Which refund requests from last week are still open?' },
  { id: 2, from: 'assistant', text: 'Of 214 refund requests last week, 171 were approved automatically and 43 are still open. Most of them are waiting on proof of purchase.' },
];

const nav = [
  { label: 'Overview', icon: iconDashboard },
  { label: 'Conversations', icon: iconChatDots, count: 12 },
  { label: 'Agents', icon: iconSparkle },
  { label: 'Evaluations', icon: iconCheckBadge },
  { label: 'Knowledge', icon: iconBook },
  { label: 'Settings', icon: iconSettings },
];
const agentNav = [
  { label: 'Refunds', icon: iconReceipt },
  { label: 'Billing', icon: iconCreditCard },
  { label: 'Onboarding', icon: iconRocket },
];
const ranges: { key: RangeKey; label: string; days: string }[] = [
  { key: '7d', label: 'Last 7 days', days: '7 days' },
  { key: '30d', label: 'Last 30 days', days: '30 days' },
  { key: '90d', label: 'Last 90 days', days: '90 days' },
];
const channelIcon = { chat: iconChat, mail: iconMail, voice: iconHeadphones };
const QUEUE_OPEN = sum(queueStates.map((q) => q.value));

function Priority({ level }: { level: 1 | 2 | 3 }) {
  return (
    <svg className="prio" width="14" height="14" viewBox="0 0 14 14" role="img" aria-label={['Low', 'Medium', 'High'][level - 1] + ' priority'}>
      {[0, 1, 2].map((i) => (
        <rect key={i} x={1 + i * 4.5} y={10 - i * 3.5} width="3" height={3 + i * 3.5} rx="1" className={i < level ? 'on' : ''} />
      ))}
    </svg>
  );
}

function StateMark({ state }: { state: QueueItem['state'] }) {
  const label = { new: 'New', open: 'Open', waiting: 'Waiting on customer' }[state];
  return (
    <svg className={`state state-${state}`} width="14" height="14" viewBox="0 0 14 14" role="img" aria-label={label}>
      <circle cx="7" cy="7" r="5.5" />
      {state === 'open' && <path d="M7 1.5a5.5 5.5 0 0 1 0 11z" />}
      {state === 'waiting' && <path d="M7 1.5a5.5 5.5 0 0 1 5.5 5.5H7z" />}
    </svg>
  );
}

export function App() {
  const { toast } = useToast();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [section, setSection] = useState(0);
  const [range, setRange] = useState<RangeKey>('30d');
  const [rangeOpen, setRangeOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(startMessages);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLDivElement>(null);
  const nextId = useRef(3);

  // Orvain themes are switched with a data-theme attribute on <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setMenuOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setMenuOpen(false);
        setRangeOpen(false);
        setChatOpen(false);
      }
    };
    // Capture phase: the menu clears its query on the first Esc, we want Esc to close.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  useEffect(() => {
    if (!rangeOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!rangeRef.current?.contains(e.target as Node)) setRangeOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [rangeOpen]);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, chatOpen]);

  const send = () => {
    const text = prompt.trim();
    if (!text || busy) return;
    setMessages((m) => [...m, { id: nextId.current++, from: 'user', text }]);
    setPrompt('');
    setBusy(true);
    window.setTimeout(() => {
      setMessages((m) => [...m, { id: nextId.current++, from: 'assistant', text: cannedReply }]);
      setBusy(false);
      toast({ title: 'Reply ready', description: 'Northwind Copilot answered in 0.7s.', intent: 'success' });
    }, 700);
  };

  const current = ranges.find((r) => r.key === range)!;
  const resolved = sum(series[range].resolved);
  const before = previousResolved(range);
  const growth = before ? ((resolved - before) / before) * 100 : null;
  const escalation = queue.find((q) => q.escalated)!;

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-inner">
          <div className="brand">
            <span className="mark" aria-hidden="true">
              <Glyph icon={iconSparkle} size={18} />
            </span>
            <span className="brand-name">
              <b>Northwind Copilot</b>
              <span>Northwind support</span>
            </span>
          </div>

          <button type="button" className="search-field" aria-haspopup="dialog" aria-keyshortcuts="Meta+K" onClick={() => setMenuOpen(true)}>
            <Glyph icon={iconSearch} size={18} />
            <span>Search</span>
            <KbdKey label="⌘K" className="kbd" aria-hidden="true" />
          </button>

          <VerticalTabMenu className="side-nav" type="list" as="nav" divider={false} aria-label="Sections" items={nav} value={section} onValueChange={setSection} />

          <div className="nav-group">
            <span className="nav-label" id="nav-agents">
              Your agents
            </span>
            <VerticalTabMenu
              className="side-nav"
              type="list"
              as="nav"
              divider={false}
              aria-labelledby="nav-agents"
              items={agentNav}
              value={-1}
              onValueChange={() => setSection(2)}
            />
          </div>

          <div className="me">
            <Avatar variant="text" size={32} name="Maya Okafor" className="me-avatar" />
            <span className="me-name">
              <b>Maya Okafor</b>
              <span>maya@northwind.example</span>
            </span>
            <FlatButton
              className="icon-btn"
              variant="tertiary"
              intent="neutral"
              size="xs"
              iconOnly
              label="Account menu"
              swapSoloIcon={<Glyph icon={iconMoreHorizontal} size={18} />}
              onClick={() => toast({ title: 'Maya Okafor', description: 'Support lead, Northwind support.', intent: 'info' })}
            />
          </div>
        </div>
      </aside>

      <div className="main">
        <div className="mobile-top">
          <div className="mobile-bar">
            <span className="mark" aria-hidden="true">
              <Glyph icon={iconSparkle} size={16} />
            </span>
            <b>Northwind Copilot</b>
            <FlatButton
              className="icon-btn"
              variant="tertiary"
              intent="neutral"
              size="xs"
              iconOnly
              label="Search"
              swapSoloIcon={<Glyph icon={iconSearch} size={18} />}
              onClick={() => setMenuOpen(true)}
            />
          </div>
          <div className="mobile-tabs">
            <HorizontalTabMenu aria-label="Sections" items={nav.slice(0, 4).map((n) => n.label)} value={Math.min(section, 3)} onValueChange={setSection} />
          </div>
        </div>

        <main className="panel">
          <header className="topbar">
            <h1>Overview</h1>
            <div className="topbar-tools">
              <div className="range" ref={rangeRef}>
                <FlatButton
                  className="tool"
                  variant="secondary"
                  intent="neutral"
                  size="xs"
                  pill
                  label={current.label}
                  aria-haspopup="menu"
                  aria-expanded={rangeOpen}
                  leftIcon={false}
                  rightIcon
                  swapRightIcon={<Glyph icon={iconChevronDown} size={14} />}
                  onClick={() => setRangeOpen((o) => !o)}
                />
                {rangeOpen && (
                  <div className="range-menu" role="menu" aria-label="Date range">
                    {ranges.map((r) => (
                      <button
                        key={r.key}
                        type="button"
                        role="menuitemradio"
                        aria-checked={r.key === range}
                        onClick={() => {
                          setRange(r.key);
                          setRangeOpen(false);
                        }}
                      >
                        {r.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <FlatButton
                className="tool date"
                variant="secondary"
                intent="neutral"
                size="xs"
                pill
                label="Nov 3 – Dec 2, 2026"
                leftIcon
                swapLeftIcon={<Glyph icon={iconCalendar} size={14} />}
                rightIcon={false}
                onClick={() => toast({ title: 'Nov 3 – Dec 2, 2026', description: 'Every number on this page covers the last 30 days, in UTC.', intent: 'info' })}
              />
              <FlatButton
                className="tool icon-btn theme-btn"
                variant="secondary"
                intent="neutral"
                size="xs"
                pill
                iconOnly
                label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
                swapSoloIcon={<Glyph icon={theme === 'dark' ? iconSun : iconMoon} size={16} />}
                onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
              />
              <FlatButton
                className="cta"
                size="xs"
                pill
                label="New agent"
                leftIcon
                swapLeftIcon={<Glyph icon={iconAdd} size={14} />}
                rightIcon={false}
                onClick={() => toast({ title: 'Agent drafted', description: 'A blank agent was added to Agents as a draft.', intent: 'success' })}
              />
            </div>
          </header>

          <section className="greet">
            <h2>Good afternoon, Maya</h2>
            <p>Copilot resolved 71% of conversations this month. One escalation is due in 18 minutes.</p>
          </section>

          <div className="grid-top">
            <div className="col-main">
              <section className="kpis" aria-label="Key numbers">
                {kpis.map((k) => (
                  <div className="cell kpi" key={k.key}>
                    <span className="label">{k.label}</span>
                    <div className="kpi-main">
                      <span className="big">
                        <CountUp value={k.value} format={(n) => (k.digits ? n.toFixed(k.digits) : fmt(Math.round(n)))} />
                        {k.unit && <small>{k.unit}</small>}
                      </span>
                      <Barcode values={k.ticks} label={`${k.label}, last 18 days`} />
                    </div>
                    <span className={k.good ? 'delta good' : 'delta bad'}>
                      <Glyph icon={k.up ? iconChevronUp : iconChevronDown} size={14} />
                      <b>{k.delta}</b>
                      <span>{k.note}</span>
                    </span>
                  </div>
                ))}
              </section>

              <section className="cell chart-cell">
                <div className="chart-head">
                  <div>
                    <h3>Conversations resolved, last {current.days}</h3>
                    <span className="huge">
                      <CountUp key={range} value={resolved} format={(n) => fmt(Math.round(n))} />
                    </span>
                  </div>
                  {growth !== null && (
                    <span className="delta good">
                      <Glyph icon={iconChevronUp} size={14} />
                      <b>{growth.toFixed(1)}%</b>
                      <span>over the {current.days} before</span>
                    </span>
                  )}
                </div>
                <ResolvedChart range={range} />
              </section>
            </div>

            <div className="col-side">
              <section className="cell gauge-cell">
                <h3>
                  Satisfaction <span className="muted">{fmt(satisfaction.ratings)} ratings</span>
                </h3>
                <TickGauge value={satisfaction.value} label={`${satisfaction.value}% of ratings are 4 or 5 stars`}>
                  <span className="gauge-num">
                    <CountUp value={satisfaction.value} format={(n) => n.toFixed(1)} />
                    <small>%</small>
                  </span>
                  <span className="muted">Promoters {satisfaction.promoters}%</span>
                </TickGauge>
              </section>

              <section className="cell live-cell">
                <h3>
                  Agents live <span className="muted">{agentsLive.total - agentsLive.live} paused</span>
                </h3>
                <span className="big">
                  {agentsLive.live}
                  <small>of {agentsLive.total}</small>
                </span>
                <div className="meter">
                  <div className="meter-row">
                    <span>Resolved by live agents</span>
                    <span className="muted">{agentsLive.rate}%</span>
                  </div>
                  <TickMeter value={agentsLive.rate} label={`Live agents resolve ${agentsLive.rate}% of their conversations`} />
                </div>
              </section>
            </div>
          </div>

          <div className="grid-bottom">
            <section className="cell insight">
              <div className="cell-head">
                <h3>
                  <Avatar variant="icon" size={24} className="tile tile-sm" icon={<Glyph icon={iconSparkle} size={14} />} aria-hidden="true" />
                  Insight
                </h3>
                <FlatButton
                  className="link-btn"
                  variant="tertiary"
                  intent="neutral"
                  size="xs"
                  label="Ask Copilot"
                  leftIcon
                  swapLeftIcon={<Glyph icon={iconChat} size={14} />}
                  rightIcon={false}
                  aria-haspopup="dialog"
                  onClick={() => setChatOpen(true)}
                />
              </div>
              <p className="insight-text">
                First answers got <b>0.3 seconds faster</b> since the Refunds agent moved to the Fast model.
              </p>
              <dl className="compare">
                <div>
                  <dt>Before</dt>
                  <dd>
                    <i style={{ width: '100%' }} />
                    <span>2.1s</span>
                  </dd>
                </div>
                <div className="now">
                  <dt>Now</dt>
                  <dd>
                    <i style={{ width: `${(1.8 / 2.1) * 100}%` }} />
                    <span>1.8s</span>
                  </dd>
                </div>
              </dl>
            </section>

            <section className="cell states">
              <div className="cell-head">
                <h3>
                  Open queue <span className="muted">by state</span>
                </h3>
                <FlatButton
                  className="link-btn"
                  variant="tertiary"
                  intent="neutral"
                  size="xs"
                  label="Rebalance"
                  leftIcon
                  swapLeftIcon={<Glyph icon={iconRefresh} size={14} />}
                  rightIcon={false}
                  onClick={() => toast({ title: 'Queue rebalanced', description: '12 conversations moved from Billing to Refunds.', intent: 'success' })}
                />
              </div>
              <span className="big">
                <CountUp value={QUEUE_OPEN} format={(n) => fmt(Math.round(n))} />
                <small>conversations</small>
              </span>
              <div className="split" role="img" aria-label={queueStates.map((q) => `${q.label} ${Math.round((q.value / QUEUE_OPEN) * 100)}%`).join(', ')}>
                {queueStates.map((q) => (
                  <div key={q.key} className={`split-part s-${q.key}`} style={{ flexGrow: q.value }}>
                    <span>{Math.round((q.value / QUEUE_OPEN) * 100)}%</span>
                    <i />
                  </div>
                ))}
              </div>
              <ul className="split-legend">
                {queueStates.map((q) => (
                  <li key={q.key} className={`s-${q.key}`}>
                    <i />
                    {q.label}
                  </li>
                ))}
              </ul>
            </section>

            <section className="cell escalation">
              <div className="cell-head">
                <h3>
                  <i className="alert-dot" aria-hidden="true" />
                  Escalation needs you <span className="muted">{escalation.id}</span>
                </h3>
              </div>
              <dl className="kv">
                <div>
                  <dt>Customer</dt>
                  <dd>{escalation.customer}</dd>
                </div>
                <div>
                  <dt>Agent</dt>
                  <dd>{escalation.tag}</dd>
                </div>
                <div>
                  <dt>Answer due in</dt>
                  <dd className="warm">18 min</dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <Badge label="Handed off" type="withDot" intent="error" appearance="lighterOutline" size="sm" pill className="status-pill" />
                  </dd>
                </div>
              </dl>
              <FlatButton
                className="cta cta-block"
                size="sm"
                pill
                label="Open conversation"
                leftIcon={false}
                rightIcon
                swapRightIcon={<Glyph icon={iconArrowRight} size={16} />}
                onClick={() => toast({ title: 'Conversation opened', description: `${escalation.id} is assigned to you. Copilot drafted a reply for review.`, intent: 'success' })}
              />
            </section>
          </div>

          <section className="cell queue">
            <div className="cell-head">
              <h3>
                Your queue <span className="muted">{queue.length} conversations · sorted by due time</span>
              </h3>
              <FlatButton className="link-btn" variant="tertiary" intent="neutral" size="xs" label="View all" leftIcon={false} rightIcon={false} onClick={() => setSection(1)} />
            </div>
            <ul className="rows" aria-label="Your queue">
              {queue.map((q) => (
                <li key={q.id} className="qrow">
                  <span className="q-meta">
                    <Priority level={q.priority} />
                    <span className="q-id">{q.id}</span>
                    <StateMark state={q.state} />
                    <span className="q-channel" aria-label={q.channel}>
                      <Glyph icon={channelIcon[q.channel]} size={14} />
                    </span>
                  </span>
                  <span className="q-title">{q.title}</span>
                  <span className="q-tag">
                    <Tag variant="v1" appearance="stroke" pill leadingType={q.escalated ? 'icon' : undefined} leading={q.escalated ? <i className="alert-dot" /> : undefined}>
                      {q.tag}
                    </Tag>
                  </span>
                  <span className="q-customer">
                    <Glyph icon={iconUser} size={14} />
                    {q.customer}
                  </span>
                  <span className={q.urgent ? 'q-sla warm' : 'q-sla'}>
                    <Glyph icon={iconTimer} size={14} />
                    {q.sla}
                  </span>
                  <Avatar variant="text" size={24} name={q.owner} initials={initials(q.owner)} className="q-owner" aria-label={`Assigned to ${q.owner}`} />
                </li>
              ))}
            </ul>
          </section>
        </main>

        <footer className="footer">
          <div>
            Built with the free Orvain UI components · <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·{' '}
            <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
          </div>
          <div>
            Want the AI blocks too? <a href="https://orvain.dev/blocks">See the free blocks</a>
          </div>
        </footer>
      </div>

      {chatOpen && (
        <div className="overlay overlay-side">
          <button type="button" className="backdrop" aria-label="Close Ask Copilot" onClick={() => setChatOpen(false)} />
          <section className="drawer" role="dialog" aria-modal="true" aria-labelledby="chat-title">
            <div className="drawer-head">
              <h3 id="chat-title">
                <Avatar variant="icon" size={24} className="tile tile-sm" icon={<Glyph icon={iconSparkle} size={14} />} aria-hidden="true" />
                Ask Copilot
              </h3>
              <FlatButton
                className="icon-btn"
                variant="tertiary"
                intent="neutral"
                size="xs"
                iconOnly
                label="Close"
                swapSoloIcon={<Glyph icon={iconClose} size={18} />}
                onClick={() => setChatOpen(false)}
              />
            </div>
            <div className="thread" ref={threadRef} aria-live="polite">
              {messages.map((m) => (
                <div className={`msg msg-${m.from}`} key={m.id}>
                  <span className="who">{m.from === 'user' ? 'You' : 'Northwind Copilot'}</span>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
            <InlineAlert className="alert" intent="info" icon={<Glyph icon={iconInfoCircle} size={18} />}>
              Context is 82% full. Older turns will be summarised.
            </InlineAlert>
            <form
              className="composer"
              onSubmit={(e) => {
                e.preventDefault();
                send();
              }}
            >
              <TextArea
                variant="v1"
                hideCounter
                optional={false}
                aria-label="Prompt"
                placeholder="Ask about tickets, refunds or usage"
                value={prompt}
                onValueChange={setPrompt}
              />
              <div className="composer-actions">
                <span className="muted">Copilot can make mistakes.</span>
                <FlatButton className="cta" type="submit" label="Send" size="xs" pill leftIcon={false} rightIcon={false} disabled={busy} />
              </div>
            </form>
          </section>
        </div>
      )}

      {menuOpen && (
        <div className="overlay">
          <button type="button" className="backdrop" aria-label="Close search" onClick={() => setMenuOpen(false)} />
          <div className="overlay-menu">
            <CommandMenuBlock
              open
              onOpenChange={(o) => !o && setMenuOpen(false)}
              label="Search Northwind Copilot"
              header={<CommandMenuSearch placeholder="Search or run a command" aria-label="Search" />}
              footer={
                <CommandMenuFooter
                  hints={[
                    { keys: ['↑', '↓'], label: 'Move' },
                    { keys: ['↵'], label: 'Select' },
                    { keys: ['Esc'], label: 'Close' },
                  ]}
                />
              }
            >
              {commandGroups.map((g) => (
                <CommandMenuGroup key={g.label} label={g.label}>
                  {g.items.map((it) => (
                    <CommandMenuItem
                      key={it.id}
                      title={it.title}
                      subLabel={it.subLabel}
                      keywords={'keywords' in it ? [...it.keywords] : undefined}
                      onClick={() => {
                        if ('nav' in it) setSection(it.nav);
                        setMenuOpen(false);
                      }}
                    />
                  ))}
                </CommandMenuGroup>
              ))}
            </CommandMenuBlock>
          </div>
        </div>
      )}
    </div>
  );
}
