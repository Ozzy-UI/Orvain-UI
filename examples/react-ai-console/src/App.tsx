import { useEffect, useRef, useState } from 'react';
import {
  Avatar,
  Badge,
  Breadcrumbs,
  CommandMenuBlock,
  CommandMenuFooter,
  CommandMenuGroup,
  CommandMenuItem,
  CommandMenuSearch,
  FlatButton,
  GaugeTrack,
  HorizontalTabMenu,
  InlineAlert,
  PaginationGroup,
  ProgressTrack,
  RatingBar,
  SegmentedControl,
  Table,
  TableCell,
  TableHeaderCell,
  TableRow,
  TextArea,
  useToast,
} from '@orvain/react';
import { AreaChart } from './Chart';
import {
  cannedReply,
  commandGroups,
  fmt,
  kpiBars,
  models,
  polyline,
  runs,
  sparkline,
  statusIntent,
  total,
  type RangeKey,
} from './data';

type Message = { id: number; from: 'user' | 'assistant'; text: string };

const startMessages: Message[] = [
  { id: 1, from: 'user', text: 'Which refund requests from last week are still open?' },
  { id: 2, from: 'assistant', text: 'Of 214 refund requests last week, 171 were approved automatically and 43 are still open. Most of them are waiting on proof of purchase.' },
];

function InfoIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="10" cy="10" r="7.25" />
      <path d="M10 9v4.5M10 6.5v.01" />
    </svg>
  );
}

function Mark() {
  return (
    <span className="mark" aria-hidden="true">
      <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
        <path d="M8 1.5c.4 3.3 1.7 5.1 6.5 6.5-4.8 1.4-6.1 3.2-6.5 6.5C7.6 11.2 6.3 9.4 1.5 8 6.3 6.6 7.6 4.8 8 1.5Z" />
      </svg>
    </span>
  );
}

export function App() {
  const { toast } = useToast();
  const [theme, setTheme] = useState('dark');
  const [tab, setTab] = useState(0);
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

  return (
    <div className="shell">
    <main className="page">
      <header className="top">
        <div className="brand">
          <h1>Northwind Copilot</h1>
          <Breadcrumbs items={[{ label: 'Workspace', href: '#' }, { label: 'Copilot' }]} />
        </div>
        <div className="tools">
          <FlatButton
            variant="secondary"
            intent="neutral"
            size="sm"
            label="Search ⌘K"
            leftIcon={false}
            rightIcon={false}
            aria-haspopup="dialog"
            onClick={() => setMenuOpen(true)}
          />
          <div className="theme">
            <SegmentedControl
              size="sm"
              aria-label="Theme"
              items={[
                { value: 'light', label: 'Light' },
                { value: 'dark', label: 'Dark' },
              ]}
              value={theme}
              onValueChange={setTheme}
            />
          </div>
        </div>
      </header>

      <div className="tabs">
        <HorizontalTabMenu aria-label="Sections" items={['Overview', 'Conversations', 'Evaluations', 'Settings']} value={tab} onValueChange={setTab} />
      </div>

      <section className="grid kpis" aria-label="Key numbers">
        <article className="card kpi">
          <span className="label">Conversations</span>
          <div className="kpi-value">
            <span className="num">12,480</span>
            <Badge label="+8.2%" intent="success" appearance="lighter" size="sm" pill />
          </div>
          <div className="kpi-visual">
            <svg viewBox="0 0 240 56" preserveAspectRatio="none" className="bars" role="img" aria-label="Conversations per day, last 24 days">
              {kpiBars.map((v, i) => {
                const h = (v / Math.max(...kpiBars)) * 56;
                return (
                  <rect key={i} x={i * 10} y={56 - h} width="7" height={h}>
                    <title>{`${fmt(v)} conversations`}</title>
                  </rect>
                );
              })}
            </svg>
          </div>
        </article>

        <article className="card kpi">
          <span className="label">Resolved without a human</span>
          <div className="kpi-value">
            <span className="num">71%</span>
            <Badge label="+3.1 pts" intent="success" appearance="lighter" size="sm" pill />
          </div>
          <div className="kpi-visual">
            <ProgressTrack variant="marker" value={71} aria-label="71% resolved without a human" style={{ width: '100%' }} />
          </div>
        </article>

        <article className="card kpi">
          <span className="label">Median answer time</span>
          <div className="kpi-value">
            <span className="num">1.8s</span>
            <Badge label="-0.3s" intent="success" appearance="lighter" size="sm" pill />
          </div>
          <div className="kpi-visual">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Median answer time, last 24 days">
              <polyline className="spark" points={polyline(sparkline)} />
            </svg>
          </div>
        </article>

        <article className="card kpi">
          <span className="label">Token budget</span>
          <div className="kpi-value">
            <span className="num">62%</span>
            <span className="unit">used</span>
          </div>
          <div className="kpi-visual gauge-wrap">
            <GaugeTrack type="wave" state="half" className="gauge" style={{ ["--rbi-fill-color" as string]: "var(--orvain-color-brand-content-default)" }} aria-label="62% of the token budget used" />
            <Badge label="3.1M of 5M" intent="neutral" appearance="lighter" size="sm" pill />
          </div>
        </article>
      </section>

      <section className="grid split-2-1">
        <article className="card">
          <div className="card-head">
            <div>
              <h2>Conversations</h2>
              <p className="sub">{fmt(total(range))} in the last {range === '7d' ? '7 days' : range === '30d' ? '30 days' : '90 days'}</p>
            </div>
            <div className="range">
            <SegmentedControl
              size="sm"
              aria-label="Range"
              items={[
                { value: '7d', label: '7d' },
                { value: '30d', label: '30d' },
                { value: '90d', label: '90d' },
              ]}
              value={range}
              onValueChange={(v) => setRange(v as RangeKey)}
            />
            </div>
          </div>
          <AreaChart range={range} />
        </article>

        <article className="card">
          <h2>Models</h2>
          <div className="models">
            {models.map((m) => (
              <div className="model" key={m.name}>
                <div className="model-row">
                  <span>{m.name}</span>
                  <span>{m.share}%</span>
                </div>
                <ProgressTrack variant="marker" value={m.share} aria-label={`${m.name} handles ${m.share}% of answers`} />
              </div>
            ))}
          </div>
          <div className="rating">
            <span className="label">Answer rating</span>
            <RatingBar className="rating-bar" type="star" value={4.6} readOnly aria-label="Rated 4.6 out of 5" />
            <span className="sub">4.6 from 1,204 ratings</span>
          </div>
        </article>
      </section>

      <section className="grid split-1-1">
        <article className="card">
          <h2>Try the assistant</h2>
          <div className="thread" ref={threadRef} aria-live="polite">
            {messages.map((m) => (
              <div className="msg" key={m.id}>
                {m.from === 'user' ? <Avatar variant="text" size={32} name="Maya Okafor" /> : <Mark />}
                <div>
                  <span className="who">{m.from === 'user' ? 'You' : 'Northwind Copilot'}</span>
                  <p>{m.text}</p>
                </div>
              </div>
            ))}
          </div>
          <InlineAlert className="alert" intent="info" icon={<InfoIcon />}>Context is 82% full. Older turns will be summarised.</InlineAlert>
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
              <FlatButton type="submit" label="Send" size="md" leftIcon={false} rightIcon={false} disabled={busy} />
            </div>
          </form>
        </article>

        <article className="card runs">
          <h2>Recent runs</h2>
          <Table mobileLayout="cards" className="runs-table">
            <TableRow header>
              <TableHeaderCell label="Run" showCheckbox={false} sorting={false} />
              <TableHeaderCell label="Model" showCheckbox={false} sorting={false} />
              <TableHeaderCell label="Status" showCheckbox={false} sorting={false} />
              <TableHeaderCell label="Time" showCheckbox={false} sorting={false} />
            </TableRow>
            {runs.map((r) => (
              <TableRow key={r.title}>
                <TableCell columnLabel="Run" title={r.title} description={r.description} />
                <TableCell columnLabel="Model" bodyText={r.model} />
                <TableCell columnLabel="Status" bodyText={<Badge label={r.status} intent={statusIntent[r.status]} appearance="lighter" size="sm" pill />} />
                <TableCell columnLabel="Time" bodyText={r.time} />
              </TableRow>
            ))}
          </Table>
          <div className="pager">
            <PaginationGroup className="runs-pager" pageCount={3} defaultPage={1} aria-label="Runs pages" />
          </div>
        </article>
      </section>

      <footer className="footer">
        <div>
          Built with the free Orvain UI components ·{' '}
          <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·{' '}
          <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
        </div>
        <div>
          Want the AI blocks too? <a href="https://orvain.dev/blocks">See the free blocks</a>
        </div>
      </footer>

    </main>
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
                      if ('tab' in it) setTab(it.tab);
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
