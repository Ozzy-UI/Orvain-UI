import { useEffect, useRef, useState } from 'react';
import { AiContext } from '@orvain/react';

// What fills the model's context in one chat: the system prompt, files and turns, each
// as a share of the window. At 88% it offers to summarise the older turns into one row.
const contextParts = [
  { key: 'instructions', name: 'Instructions', description: 'How I’m set up, plus your project rules', tokens: 4200 },
  { key: 'tools', name: 'Tools', description: '9 tools from Stripe, Zendesk, Notion and Linear', tokens: 12800, apps: ['stripe' as const, 'zendesk' as const, 'notion' as const, 'linear' as const] },
  { key: 'memory', name: 'Memory', description: '8 things I remember about you', tokens: 3900, person: { name: 'Noah Reed', persona: 'noahReed' as const } },
];

const contextFiles = [
  { key: 'refund', app: 'notion' as const, name: 'Refund policy', meta: 'Notion page · added 9:14', tokens: 18200 },
  { key: 'q3', app: 'google-docs' as const, name: 'Q3 support report', meta: 'Google Doc · added 10:02', tokens: 21400 },
  { key: 'csv', app: 'stripe' as const, name: 'refunds-october.csv', meta: 'Stripe export · added 10:41', tokens: 6500 },
];

const contextOlder = [
  { key: 'c1', at: '9:12', title: 'Refund policy questions', turns: 12, tokens: 24600 },
  { key: 'c2', at: '10:05', title: 'Reading the Q3 report', turns: 14, tokens: 30200 },
];

const contextExtra = { key: 'c3', at: '11:20', title: 'Refund exceptions for Marta', turns: 16, tokens: 33600 };

const contextNow = { key: 'now', at: '12:05', title: 'Draft for finance', turns: 8, tokens: 20600, live: true };

const contextSummary = {
  at: '9:12 – 12:05',
  turns: 42,
  tokens: 6200,
  freed: 82200,
  lines: [
    { key: 'l1', app: 'notion' as const, text: 'Refunds over $500 need Marta’s sign-off, and are never promised on a call.' },
    { key: 'l2', app: 'google-docs' as const, text: 'From the Q3 report: first replies fell to 1 h 48 min, mostly thanks to billing macros.' },
    { key: 'l3', person: { name: 'Marta Ruiz', initials: 'MR' }, text: 'Marta approved two exceptions; the Hendricks refund is still waiting on her.' },
  ],
};

type ContextState = 'overview' | 'files' | 'removed' | 'replying' | 'near' | 'summarizing' | 'summarized';

/** The chat's context at each state of the review. */
export function aiContext(state: ContextState = 'overview') {
  const near = state === 'near' || state === 'summarizing' || state === 'summarized';
  const older = near ? [...contextOlder, contextExtra] : contextOlder;
  const now = state === 'replying' ? { ...contextNow, tokens: contextNow.tokens + 2600 } : contextNow;
  return {
    window: 200000,
    parts: contextParts,
    files: contextFiles,
    turns: state === 'summarized' ? [now] : [...older, now],
    you: { name: 'Noah Reed', persona: 'noahReed' as const },
    since: '9:12',
    ...(state === 'summarized' ? { summary: contextSummary } : {}),
    ...(state === 'files' || state === 'removed' ? { defaultOpen: 'files' as const } : {}),
    ...(state === 'replying' || state === 'summarizing' || state === 'summarized' ? { defaultOpen: 'conversation' as const } : {}),
    ...(state === 'removed' ? { defaultRemovedFiles: ['q3'] } : {}),
    ...(state === 'replying' ? { replying: true } : {}),
    ...(state === 'summarizing' ? { summarizing: true } : {}),
  };
}

const near = aiContext('near');
const done = aiContext('summarized');

export function AiContextPanel() {
  const [phase, setPhase] = useState<'none' | 'run' | 'done'>('none');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <div style={{ width: '100%' }}>
      <AiContext
        {...near}
        {...(phase === 'done' ? { turns: done.turns, summary: contextSummary } : {})}
        summarizing={phase === 'run'}
        onSummarize={() => {
          setPhase('run');
          timer.current = setTimeout(() => setPhase('done'), 2200);
        }}
        onUndoSummary={() => setPhase('none')}
      />
    </div>
  );
}
