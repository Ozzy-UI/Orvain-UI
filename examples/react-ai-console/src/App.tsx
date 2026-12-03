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
  GaugeTrack,
  HorizontalTabMenu,
  InlineAlert,
  Input,
  KbdKey,
  SegmentedControl,
  Table,
  TableCell,
  TableRow,
  Tag,
  TextArea,
  VerticalTabMenu,
  useToast,
} from '@orvain/react';
import {
  iconAdd,
  iconAlertTriangle,
  iconArrowRight,
  iconBook,
  iconBriefcase,
  iconCalendar,
  iconChat,
  iconChatDots,
  iconCheckBadge,
  iconChevronDown,
  iconChevronUp,
  iconClose,
  iconCreditCard,
  iconDashboard,
  iconHeadphones,
  iconInfoCircle,
  iconKanbanProgress20,
  iconKanbanProgress50,
  iconKanbanProgress75,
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
} from '@orvain/icons';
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
  resolvedByAgent,
  satisfaction,
  series,
  sum,
  type RangeKey,
} from './data';
import { CountUp, Glyph, Track } from './ui';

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
const ranges: { value: RangeKey; label: string; days: string }[] = [
  { value: '7d', label: '7 days', days: '7 days' },
  { value: '30d', label: '30 days', days: '30 days' },
  { value: '90d', label: '90 days', days: '90 days' },
];
const agentIcon = { receipt: iconReceipt, card: iconCreditCard, rocket: iconRocket, document: iconBriefcase };
const stateIcon = { new: iconKanbanProgress20, open: iconKanbanProgress50, waiting: iconKanbanProgress75 };
const stateLabel = { new: 'New', open: 'Open', waiting: 'Waiting on customer' };
const channelIcon = { chat: iconChat, mail: iconMail, voice: iconHeadphones };
const QUEUE_OPEN = sum(queueStates.map((q) => q.value));
const share = (v: number) => Math.round((v / QUEUE_OPEN) * 100);
const escalation = queue.find((q) => q.escalated)!;

export function App() {
  const { toast } = useToast();
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');
  const [section, setSection] = useState(0);
  const [range, setRange] = useState<RangeKey>('30d');
  const [menuOpen, setMenuOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(startMessages);
  const [prompt, setPrompt] = useState('');
  const [busy, setBusy] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);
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
        setChatOpen(false);
      }
    };
    // Capture phase: the menu clears its query on the first Esc, we want Esc to close.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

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

  const current = ranges.find((r) => r.value === range)!;
  const resolved = sum(series[range].resolved);
  const before = previousResolved(range);
  const growth = before ? ((resolved - before) / before) * 100 : null;
  const byAgent = resolvedByAgent(range);
  const topAgent = Math.max(...byAgent.map((a) => a.value));

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-inner">
          <div className="brand">
            <Avatar variant="icon" className="mark" size={32} icon={<Glyph icon={iconSparkle} size={16} />} aria-hidden="true" />
            <span className="brand-name">
              <b>Northwind Copilot</b>
              <span>Northwind support</span>
            </span>
          </div>

          <Input
            className="search"
            pill
            readOnly
            aria-label="Search"
            aria-haspopup="dialog"
            aria-keyshortcuts="Meta+K"
            placeholder="Search"
            leadingIcon={<Glyph icon={iconSearch} size={18} />}
            endAdornment={<KbdKey label="⌘K" aria-hidden="true" />}
            onClick={() => setMenuOpen(true)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setMenuOpen(true);
              }
            }}
          />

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
            <Avatar variant="text" size={32} name="Maya Okafor" />
            <span className="me-name">
              <b>Maya Okafor</b>
              <span>maya@northwind.example</span>
            </span>
            <FlatButton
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
            <Avatar variant="icon" className="mark" size={32} icon={<Glyph icon={iconSparkle} size={16} />} aria-hidden="true" />
            <b>Northwind Copilot</b>
            <FlatButton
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
              <SegmentedControl size="2xs" pill fullWidth={false} aria-label="Date range" items={ranges} value={range} onValueChange={(v) => setRange(v as RangeKey)} />
              <FlatButton
                className="date"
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
                variant="primary"
                intent="neutral"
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
                    <span className="big">
                      <CountUp value={k.value} format={(n) => (k.digits ? n.toFixed(k.digits) : fmt(Math.round(n)))} />
                      {k.unit && <small>{k.unit}</small>}
                    </span>
                    <div className="track-row">
                      <Track className="track mono" value={k.track} aria-label={`${k.label}: ${k.track}% ${k.trackNote}`} />
                      <span className="muted">
                        {k.track}% {k.trackNote}
                      </span>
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
                <Table className="breakdown" aria-label={`Resolved by agent, last ${current.days}`}>
                  {byAgent.map((a) => (
                    <TableRow key={a.name}>
                      <TableCell
                        size="xl"
                        leading={<Avatar variant="icon" className="mark" size={32} icon={<Glyph icon={agentIcon[a.icon]} size={16} />} aria-hidden="true" />}
                        title={a.name}
                        description={`${a.model} model${a.live ? '' : ' · paused'}`}
                      />
                      <TableCell
                        size="xl"
                        className="bar-cell"
                        bodyText={<Track className="track track-thin mono" value={(a.value / topAgent) * 100} aria-label={`${a.name}: ${fmt(a.value)} resolved`} />}
                      />
                      <TableCell size="xl" align="end" title={fmt(a.value)} description={`${a.rate}% resolved`} />
                    </TableRow>
                  ))}
                </Table>
              </section>
            </div>

            <div className="col-side">
              <section className="cell gauge-cell">
                <h3>
                  Satisfaction <span className="muted">{fmt(satisfaction.ratings)} ratings</span>
                </h3>
                <div className="gauge">
                  <GaugeTrack className="mono" type="wave" state={satisfaction.value >= 75 ? 'completed' : satisfaction.value >= 25 ? 'half' : 'empty'} aria-hidden="true" />
                  <span className="big">
                    <CountUp value={satisfaction.value} format={(n) => n.toFixed(1)} />
                    <small>%</small>
                  </span>
                  <span className="muted">of ratings are 4 or 5 stars · promoters {satisfaction.promoters}%</span>
                </div>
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
                  <Track className="track mono" value={agentsLive.rate} aria-label={`Live agents resolve ${agentsLive.rate}% of their conversations`} />
                </div>
              </section>
            </div>
          </div>

          <div className="grid-bottom">
            <section className="cell insight">
              <div className="cell-head">
                <h3>
                  <Avatar variant="icon" className="mark" size={24} icon={<Glyph icon={iconSparkle} size={12} />} aria-hidden="true" />
                  Insight
                </h3>
                <FlatButton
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
              <dl className="bars">
                <div>
                  <dt>Before</dt>
                  <dd>
                    <Track className="track track-thin mono-dim" value={100} aria-label="Before: 2.1 seconds" />
                    <span>2.1s</span>
                  </dd>
                </div>
                <div>
                  <dt>Now</dt>
                  <dd>
                    <Track className="track track-thin mono" value={(1.8 / 2.1) * 100} aria-label="Now: 1.8 seconds" />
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
              <dl className="bars">
                {queueStates.map((q) => (
                  <div key={q.key}>
                    <dt>{q.label}</dt>
                    <dd>
                      <Track className="track track-thin mono" value={share(q.value)} aria-label={`${q.label}: ${q.value}, ${share(q.value)}%`} />
                      <span>{share(q.value)}%</span>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            <section className="cell escalation">
              <div className="cell-head">
                <h3>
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
                  <dd>
                    <Badge label="18 min" type="leftIcon" leadingIcon={<Glyph icon={iconTimer} size={12} />} intent="warning" appearance="lighter" size="xs" pill />
                  </dd>
                </div>
                <div>
                  <dt>Status</dt>
                  <dd>
                    <Badge label="Handed off" type="withDot" intent="error" appearance="lighterOutline" size="xs" pill />
                  </dd>
                </div>
              </dl>
              <FlatButton
                className="block-btn"
                variant="primary"
                intent="neutral"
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
              <FlatButton variant="tertiary" intent="neutral" size="xs" label="View all" leftIcon={false} rightIcon={false} onClick={() => setSection(1)} />
            </div>
            <Table className="queue-table" mobileLayout="cards" aria-label="Your queue">
              {queue.map((q) => (
                <TableRow key={q.id}>
                  <TableCell
                    size="lg"
                    priority="passive"
                    leading={
                      <span className="icons" role="img" aria-label={`${stateLabel[q.state]}, ${q.channel}`}>
                        <Glyph icon={q.escalated ? iconAlertTriangle : stateIcon[q.state]} size={16} />
                        <Glyph icon={channelIcon[q.channel]} size={16} />
                      </span>
                    }
                    title={q.id}
                  />
                  <TableCell size="lg" title={q.title} />
                  <TableCell size="lg" columnLabel="Agent" bodyText={<Tag variant="v1" appearance="stroke" pill>{q.tag}</Tag>} />
                  <TableCell size="lg" columnLabel="Customer" bodyText={q.customer} />
                  <TableCell
                    size="lg"
                    columnLabel="Due in"
                    bodyText={
                      <Badge
                        label={q.sla}
                        type="leftIcon"
                        leadingIcon={<Glyph icon={iconTimer} size={12} />}
                        intent={q.urgent ? 'warning' : 'black'}
                        appearance={q.urgent ? 'lighter' : 'lighterOutline'}
                        size="xs"
                        pill
                      />
                    }
                  />
                  <TableCell
                    size="lg"
                    align="end"
                    columnLabel="Owner"
                    leading={<Avatar variant="text" size={24} name={q.owner} initials={initials(q.owner)} aria-label={`Assigned to ${q.owner}`} />}
                  />
                </TableRow>
              ))}
            </Table>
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
                <Avatar variant="icon" className="mark" size={24} icon={<Glyph icon={iconSparkle} size={12} />} aria-hidden="true" />
                Ask Copilot
              </h3>
              <FlatButton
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
            <InlineAlert intent="info" icon={<Glyph icon={iconInfoCircle} size={18} />}>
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
                <FlatButton variant="primary" intent="neutral" type="submit" label="Send" size="xs" pill leftIcon={false} rightIcon={false} disabled={busy} />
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
