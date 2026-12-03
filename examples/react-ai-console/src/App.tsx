import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  ButtonGroup,
  ButtonGroupItem,
  CommandMenuBlock,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuSearch,
  CompactAvatarGroup,
  FlatButton,
  HorizontalTabMenu,
  InlineAlert,
  KbdShortcutGroup,
  Navbar,
  PaginationGroup,
  ProgressTrack,
  SegmentedControl,
  SkeuomorphicButton,
  StepIndicator,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  Tag,
  TextArea,
  VerticalTabMenu,
  useToast,
} from '@orvain/react';
import {
  iconAdd,
  iconCalendar,
  iconChevronDown,
  iconBook,
  iconCheckBadge,
  iconChatDots,
  iconCreditCard,
  iconDashboard,
  iconBriefcase,
  iconInfoCircle,
  iconMoon,
  iconReceipt,
  iconRocket,
  iconSearch,
  iconSettings,
  iconSparkle,
  iconStar,
  iconSun,
  iconUnfoldVertical,
} from '@orvain/icons';
import { ChannelsDonut, Heatmap, MiniBars, OutcomeBar, Sparkline, TrendChart } from './charts';
import {
  agents,
  answerTimes,
  cannedReply,
  commandGroups,
  conversations,
  conversationsDelta,
  fmt,
  kpiBars,
  PREV_30,
  RESOLVED,
  resolutionDelta,
  rolloutSteps,
  series,
  statusIntent,
  sum,
  team,
  TOTAL,
  type RangeKey,
} from './data';
import { CardHead, CountUp, Glyph } from './ui';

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

const agentIcons = { receipt: iconReceipt, card: iconCreditCard, rocket: iconRocket, document: iconBriefcase };
const rangeLabel: Record<RangeKey, string> = { '7d': '7 days', '30d': '30 days', '90d': '90 days' };

export function App() {
  const { toast } = useToast();
  const [theme, setTheme] = useState('dark');
  const [section, setSection] = useState(0);
  const [range, setRange] = useState<RangeKey>('30d');
  const [menuOpen, setMenuOpen] = useState(false);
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
      }
    };
    // Capture phase: the menu clears its query on the first Esc, we want Esc to close.
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  useEffect(() => {
    const el = threadRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages]);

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

  const trend = series[range];

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="sidebar-inner">
        <button type="button" className="workspace" aria-label="Switch workspace, current: Northwind">
          <Avatar variant="text" size={32} initials="NW" name="Northwind" className="ws-mark" />
          <span className="ws-name">
            <b>Northwind</b>
            <span>Support workspace</span>
          </span>
          <Glyph icon={iconUnfoldVertical} size={18} />
        </button>

        <div className="nav-group">
          <span className="nav-label" id="nav-workspace">
            Workspace
          </span>
          <VerticalTabMenu
            className="side-nav"
            type="list"
            as="nav"
            divider={false}
            aria-labelledby="nav-workspace"
            items={nav.slice(0, 3)}
            value={section < 3 ? section : -1}
            onValueChange={setSection}
          />
        </div>
        <div className="nav-group">
          <span className="nav-label" id="nav-build">
            Build
          </span>
          <VerticalTabMenu
            className="side-nav"
            type="list"
            as="nav"
            divider={false}
            aria-labelledby="nav-build"
            items={nav.slice(3)}
            value={section >= 3 ? section - 3 : -1}
            onValueChange={(i) => setSection(i + 3)}
          />
        </div>

        <div className="usage">
          <div className="usage-row">
            <span className="usage-title">Usage</span>
            <span className="usage-num">62%</span>
          </div>
          <ProgressTrack className="slim" variant="stripes" value={62} aria-label="62% of monthly tokens used" />
          <span className="usage-note">3.1M of 5M monthly tokens</span>
        </div>

        <div className="me">
          <Avatar variant="text" size={32} name="Maya Okafor" />
          <span className="me-name">
            <b>Maya Okafor</b>
            <span>Support lead · Online</span>
          </span>
        </div>
        </div>
      </aside>

      <div className="main">
        <div className="mobile-top">
          <Navbar
            className="mobile-nav"
            brandName="Northwind"
            items={[]}
            account={{
              label: 'Maya',
              menu: [
                { label: 'Profile', href: '#' },
                { label: 'Workspace settings', onSelect: () => setSection(5) },
                { label: 'Sign out', href: '#' },
              ],
            }}
          />
          <div className="mobile-tabs">
            <HorizontalTabMenu
              aria-label="Sections"
              items={nav.slice(0, 4).map((n) => n.label)}
              value={Math.min(section, 3)}
              onValueChange={setSection}
            />
          </div>
        </div>

        <main className="page">
          <header className="page-head">
            <div className="page-title">
              <h1>Overview</h1>
              <p>Support copilot · all channels</p>
            </div>
            <div className="tools">
              <div className="tools-group">
                <FlatButton
                  className="date"
                  variant="secondary"
                  intent="neutral"
                  size="sm"
                  label="Nov 3 – Dec 2"
                  aria-label="Date range: Nov 3 to Dec 2, 2026, last 30 days"
                  leftIcon
                  swapLeftIcon={<Glyph icon={iconCalendar} size={18} />}
                  rightIcon
                  swapRightIcon={<Glyph icon={iconChevronDown} size={16} />}
                  onClick={() => toast({ title: 'Last 30 days', description: 'Nov 3 – Dec 2, 2026, in UTC. Every card on this page uses this range.', intent: 'info' })}
                />
              </div>
              <div className="tools-group">
                <CompactAvatarGroup
                  className="team"
                  size={32}
                  max={3}
                  total={team.length}
                  avatars={team.map((t) => ({ variant: 'text' as const, name: t.name }))}
                  aria-label={`${team.length} teammates: ${team.map((t) => t.name).join(', ')}`}
                />
                <FlatButton
                  className="search"
                  variant="secondary"
                  intent="neutral"
                  size="sm"
                  aria-haspopup="dialog"
                  aria-keyshortcuts="Meta+K"
                  label="Search"
                  leftIcon
                  swapLeftIcon={<Glyph icon={iconSearch} size={18} />}
                  rightIcon
                  swapRightIcon={<KbdShortcutGroup className="search-kbd" items={[{ keys: ['⌘', 'K'], label: '' }]} />}
                  onClick={() => setMenuOpen(true)}
                />
              </div>
              <div className="tools-group">
                <SegmentedControl
                  className="theme"
                  size="xs"
                  aria-label="Theme"
                  items={[
                    { value: 'light', icon: <Glyph icon={iconSun} size={18} />, 'aria-label': 'Light theme' },
                    { value: 'dark', icon: <Glyph icon={iconMoon} size={18} />, 'aria-label': 'Dark theme' },
                  ]}
                  value={theme}
                  onValueChange={setTheme}
                />
                <SkeuomorphicButton
                  variant="primary"
                  intent="brand"
                  size="sm"
                  label="New agent"
                  leftIcon
                  swapLeftIcon={<Glyph icon={iconAdd} size={18} />}
                  rightIcon={false}
                  onClick={() => toast({ title: 'Agent drafted', description: 'A blank agent was added to Agents as a draft.', intent: 'success' })}
                />
              </div>
            </div>
          </header>

          {/* Row 1: hero metric + two KPIs */}
          <section className="row row-kpis" aria-label="Key numbers">
            <article className="card hero">
              <CardHead title="Resolved by Copilot" info="Share of conversations Copilot closed without handing off to a person." />
              <div className="figure">
                <span className="num num-xl">
                  <CountUp value={71} format={(n) => `${Math.round(n)}%`} />
                </span>
                <Badge label={resolutionDelta} intent="success" appearance="lighter" size="sm" pill />
                <span className="figure-note">
                  {fmt(RESOLVED)} of {fmt(TOTAL)} conversations
                </span>
              </div>
              <OutcomeBar />
            </article>

            <article className="card kpi">
              <CardHead title="Conversations" info="Every thread Copilot answered, across chat, email and voice." />
              <div className="figure">
                <span className="num">
                  <CountUp value={TOTAL} format={(n) => fmt(Math.round(n))} />
                </span>
                <Badge label={conversationsDelta} intent="success" appearance="lighter" size="sm" pill />
                <span className="figure-note">vs {fmt(PREV_30)} last period</span>
              </div>
              <MiniBars values={kpiBars} label="Conversations per day, last 14 days" />
            </article>

            <article className="card kpi">
              <CardHead title="Median answer" info="Time from a customer's message to Copilot's first reply. Half of all answers are faster." />
              <div className="figure">
                <span className="num">
                  <CountUp value={1.8} format={(n) => `${n.toFixed(1)}s`} />
                </span>
                <Badge label="−0.3s" intent="success" appearance="lighter" size="sm" pill />
                <span className="figure-note">p90 4.2s · was 2.1s two weeks ago</span>
              </div>
              <Sparkline values={answerTimes} label="Median answer time, last 14 days, down from 2.1s to 1.8s" />
            </article>
          </section>

          {/* Row 2: trend + channels */}
          <section className="row row-trend">
            <article className="card">
              <CardHead title="Conversations" sub={`${fmt(sum(trend.total))} in the last ${rangeLabel[range]}`}>
                <ButtonGroup size="xs" aria-label="Range">
                  {(['7d', '30d', '90d'] as RangeKey[]).map((r) => (
                    <ButtonGroupItem key={r} selected={range === r} onClick={() => setRange(r)}>
                      {r}
                    </ButtonGroupItem>
                  ))}
                </ButtonGroup>
              </CardHead>
              <div className="chips" aria-hidden="true">
                <span className="chip">
                  <i className="key key-total" />
                  Total
                  <b>{fmt(sum(trend.total))}</b>
                </span>
                <span className="chip">
                  <i className="key key-resolved" />
                  Resolved by Copilot
                  <b>{fmt(sum(trend.resolved))}</b>
                </span>
              </div>
              <TrendChart range={range} />
            </article>

            <article className="card">
              <CardHead title="Channels" sub="Where conversations start" />
              <ChannelsDonut />
            </article>
          </section>

          {/* Row 3: busy hours + agents */}
          <section className="row row-split">
            <article className="card">
              <CardHead title="Busy hours" sub="Conversations by weekday and time" />
              <Heatmap />
            </article>

            <article className="card">
              <CardHead title="Agents" sub="Resolution rate, last 30 days">
                <FlatButton variant="tertiary" intent="neutral" size="xs" label="Manage" leftIcon={false} rightIcon={false} onClick={() => setSection(2)} />
              </CardHead>
              <ul className="agents">
                {agents.map((a) => {
                  const rate = Math.round((a.resolved / a.conversations) * 100);
                  return (
                    <li key={a.name} className="agent">
                      <Avatar variant="icon" size={40} className="tile agent-icon" icon={<Glyph icon={agentIcons[a.icon]} size={18} />} aria-label={a.name} />
                      <span className="agent-name">
                        <b>{a.name}</b>
                        <span>{fmt(a.conversations)} conversations</span>
                      </span>
                      <Tag variant="v1" appearance="gray" pill className="model-tag">
                        {a.model}
                      </Tag>
                      <span className="agent-rate">
                        <ProgressTrack className="slim" variant="stripes" value={rate} aria-label={`${a.name} resolves ${rate}%`} />
                        <span className="agent-pct">{rate}%</span>
                      </span>
                      <Badge label={a.live ? 'Live' : 'Paused'} intent={a.live ? 'success' : 'neutral'} appearance={a.live ? 'lighter' : 'soft'} size="sm" pill className="agent-status" />
                    </li>
                  );
                })}
              </ul>
              <div className="agents-foot">
                <span>All agents</span>
                <span className="agents-foot-num">
                  {fmt(RESOLVED)} of {fmt(TOTAL)} resolved <b>71%</b>
                </span>
              </div>
            </article>
          </section>

          {/* Row 4: recent conversations */}
          <section className="row">
            <article className="card">
              <CardHead title="Recent conversations" sub="Newest first">
                <FlatButton variant="tertiary" intent="neutral" size="xs" label="View all" leftIcon={false} rightIcon={false} onClick={() => setSection(1)} />
              </CardHead>
              <Table mobileLayout="cards" className="convos" aria-label="Recent conversations">
                <TableRow header>
                  <TableHeaderCell label="Customer" showCheckbox={false} sorting={false} />
                  <TableHeaderCell label="Topic" showCheckbox={false} sorting={false} />
                  <TableHeaderCell label="Agent" showCheckbox={false} sorting={false} />
                  <TableHeaderCell label="Status" showCheckbox={false} sorting={false} />
                  <TableHeaderCell label="Rating" showCheckbox={false} sorting={false} />
                  <TableHeaderCell label="Time" showCheckbox={false} sorting={false} align="end" />
                </TableRow>
                {conversations.map((c) => (
                  <TableRow key={c.email}>
                    <TableCell leading={<Avatar variant="text" size={32} name={c.name} />} title={c.name} description={c.email} />
                    <TableCell columnLabel="Topic" bodyText={c.topic} />
                    <TableCell
                      columnLabel="Agent"
                      bodyText={
                        <Tag variant="v1" appearance="gray" pill className="model-tag">
                          {c.agent}
                        </Tag>
                      }
                    />
                    <TableCell columnLabel="Status" bodyText={<Badge label={c.status} intent={statusIntent[c.status]} appearance="lighter" size="sm" pill />} />
                    <TableCell
                      columnLabel="Rating"
                      bodyText={
                        c.rating === null ? (
                          <span className="rating none">No rating</span>
                        ) : (
                          <span className="rating" aria-label={`${c.rating} out of 5`}>
                            <Glyph icon={iconStar} size={14} />
                            {c.rating.toFixed(1)}
                          </span>
                        )
                      }
                    />
                    <TableCell columnLabel="Time" bodyText={c.time} align="end" />
                  </TableRow>
                ))}
              </Table>
              <div className="pager">
                <span className="pager-note">Showing 5 of 214 today</span>
                <PaginationGroup className="convos-pager" pageCount={43} defaultPage={1} aria-label="Conversation pages" />
              </div>
            </article>
          </section>

          {/* Row 5: rollout + chat */}
          <section className="row row-split">
            <article className="card rollout">
              <CardHead title="Prompt rollout" sub="Refunds agent · prompt v14" />
              <StepIndicator className="steps" variant="numbered" steps={rolloutSteps} activeStep={2} completedSteps={[0, 1]} size="sm" />
              <p className="note">
                Prompt v14 answers 10% of chat traffic. After {fmt(TOTAL / 10)} conversations it resolves 2.4 pts more than v13, with no rise in
                handoffs.
              </p>
              <dl className="facts">
                <div>
                  <dt>Resolution</dt>
                  <dd>
                    73.4% <Badge label="+2.4 pts" intent="success" appearance="lighter" size="sm" pill />
                  </dd>
                </div>
                <div>
                  <dt>Median answer</dt>
                  <dd>
                    1.7s <Badge label="−0.1s" intent="success" appearance="lighter" size="sm" pill />
                  </dd>
                </div>
              </dl>
              <ul className="checks" aria-label="Guardrails">
                {[
                  ['Answer accuracy', '96.2%'],
                  ['Policy checks passed', '412 of 412'],
                  ['Handoff rate', '21.8%'],
                ].map(([k, v]) => (
                  <li key={k}>
                    <span>{k}</span>
                    <b>{v}</b>
                  </li>
                ))}
              </ul>
              <div className="rollout-actions">
                <FlatButton variant="secondary" intent="neutral" size="sm" label="View evaluation" leftIcon={false} rightIcon={false} onClick={() => setSection(3)} />
              </div>
            </article>

            <article className="card chat">
              <CardHead title="Ask Copilot" sub="Answers from your support data" />
              <div className="thread" ref={threadRef} aria-live="polite">
                {messages.map((m) => (
                  <div className={`msg msg-${m.from}`} key={m.id}>
                    {m.from === 'user' ? (
                      <Avatar variant="text" size={32} name="Maya Okafor" />
                    ) : (
                      <Avatar variant="icon" size={32} className="tile copilot-mark" icon={<Glyph icon={iconSparkle} size={16} />} aria-label="Northwind Copilot" />
                    )}
                    <div>
                      <span className="who">{m.from === 'user' ? 'You' : 'Northwind Copilot'}</span>
                      <p>{m.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <InlineAlert className="alert" intent="info" icon={<Glyph icon={iconInfoCircle} size={20} />}>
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
                  <span className="composer-hint">Copilot can make mistakes. Check important answers.</span>
                  <FlatButton type="submit" label="Send" size="sm" leftIcon={false} rightIcon={false} disabled={busy} />
                </div>
              </form>
            </article>
          </section>

          <footer className="footer">
            <div>
              Built with the free Orvain UI components · <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·{' '}
              <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
            </div>
            <div>
              Want the AI blocks too? <a href="https://orvain.dev/blocks">See the free blocks</a>
            </div>
          </footer>
        </main>
      </div>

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

