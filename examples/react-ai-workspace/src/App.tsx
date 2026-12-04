import { useEffect, useRef, useState } from 'react';
import {
  AreaTrendBlock,
  Breadcrumbs,
  CommandMenusSuggestedBlock,
  FlatButton,
  KpiCardRowMetric,
  ModelPickerBlock,
  SegmentedControl,
} from '@orvain/react';
import { AgentPanels } from './AgentPanels';
import { AiContextPanel } from './AiContextPanel';
import { AiToolCallsPanel } from './AiToolCallsPanel';

export function App() {
  const [theme, setTheme] = useState('dark');
  const [menuOpen, setMenuOpen] = useState(false);
  const [modelOpen, setModelOpen] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  // Orvain themes are switched with a data-theme attribute on <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // ⌘K / Ctrl K toggles the command menu; Esc closes it (captured before the menu's own handler).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setMenuOpen(false);
        setModelOpen(false);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, []);

  // A block narrower than 560px starts closed; open it so the overlay never needs a second click.
  const overlay = menuOpen || modelOpen;
  useEffect(() => {
    if (!overlay) return;
    const id = setTimeout(() => {
      const box = boxRef.current;
      if (box && !box.querySelector('[role="dialog"],[role="listbox"]')) {
        const btn = box.querySelector<HTMLElement>('button');
        btn?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
        btn?.click();
      }
    }, 400);
    return () => clearTimeout(id);
  }, [overlay]);

  return (
    <main className="page">
      <div className="wrap">
        <header className="top">
          <div className="title-group">
            <h1>Northwind AI</h1>
            <Breadcrumbs
              items={[
                { id: 'workspace', label: 'Workspace', href: '#workspace' },
                { id: 'agent', label: 'Support agent' },
              ]}
            />
          </div>
          <div className="controls">
            <FlatButton
              variant="secondary"
              intent="neutral"
              size="xsm"
              leftIcon={false}
              rightIcon={false}
              label="Model"
              aria-haspopup="dialog"
              onClick={() => setModelOpen(true)}
            />
            <FlatButton
              variant="secondary"
              intent="neutral"
              size="xsm"
              leftIcon={false}
              rightIcon={false}
              label="Search"
              trailing={<span aria-hidden="true">⌘K</span>}
              aria-keyshortcuts="Meta+K Control+K"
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

        <KpiCardRowMetric />

        <div className="row row-trend">
          <AreaTrendBlock onLinkClick={() => undefined} />
          <AgentPanels />
        </div>

        <div className="row row-calls">
          <AiToolCallsPanel />
          <AiContextPanel />
        </div>

        <footer className="footer">
          <p>
            Built with the free Orvain UI components and blocks ·{' '}
            <a href="https://orvain.dev">orvain.dev</a> · <a href="https://orvain.dev/docs">Docs</a> ·{' '}
            <a href="https://github.com/Ozzy-UI/Orvain-UI">GitHub</a>
          </p>
          <p>
            <a href="https://orvain.dev/pricing">600+ more blocks in the full library</a>
          </p>
        </footer>
      </div>

      {overlay ? (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
        <div className="overlay" onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            setMenuOpen(false);
            setModelOpen(false);
          }}>
          <div className="overlay-box" ref={boxRef}>
            {menuOpen ? (
              <CommandMenusSuggestedBlock direction="refined" globalShortcut={false} onRun={() => setMenuOpen(false)} />
            ) : (
              <ModelPickerBlock />
            )}
          </div>
        </div>
      ) : null}
    </main>
  );
}
