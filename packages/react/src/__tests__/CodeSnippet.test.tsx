import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CodeSnippet, type CodeSnippetLine } from '../components/CodeSnippet';
import { codeSnippet as c } from '../../../../tests/cases/CodeSnippet';

const CODE = "const a = 1;\nconst b = 2;\nexport { a, b };";
const DIFF: CodeSnippetLine[] = [
  { kind: 'hunk', text: '@@ -1,2 +1,2 @@' },
  { kind: 'context', oldNumber: 1, number: 1, text: 'const a = 1;' },
  { kind: 'del', oldNumber: 2, number: null, text: 'const b = 1;' },
  { kind: 'add', oldNumber: null, number: 2, text: 'const b = 2;' },
];
const rowsOf = (root: HTMLElement) => Array.from(root.querySelectorAll<HTMLElement>('[data-kind]'));

describe('CodeSnippet options', () => {
  it(c.framed, () => {
    const { container } = render(<CodeSnippet code={CODE} fileName="a.ts" />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.appearance).toBe('framed');
    expect(screen.getAllByText('a.ts')[0]).toBeTruthy();
    expect(screen.getByRole('button', { name: /Copy/ })).toBeTruthy();
    const region = screen.getByRole('region', { name: 'a.ts code' });
    expect(region.tabIndex).toBe(0);
    expect(region.textContent).toBe(CODE);
    expect(rowsOf(root)).toHaveLength(0);
  });

  it(c.flush, () => {
    const { container } = render(<CodeSnippet appearance="flush" showHeader={false} code={CODE} startLineNumber={4} />);
    const root = container.firstElementChild as HTMLElement;
    expect(root.dataset.appearance).toBe('flush');
    expect(screen.queryByRole('button')).toBeNull();
    expect(screen.queryByRole('status')).toBeNull();
    const rows = rowsOf(root);
    expect(rows).toHaveLength(3);
    expect(rows.map((r) => r.textContent)).toEqual(['4const a = 1;', '5const b = 2;', '6export { a, b };']);
    expect(rows.every((r) => r.dataset.kind === 'context')).toBe(true);
  });

  it(c.diff, () => {
    const { container } = render(<CodeSnippet appearance="flush" diff showHeader={false} language="ts" lines={DIFF} />);
    const rows = rowsOf(container.firstElementChild as HTMLElement);
    expect(rows.map((r) => r.dataset.kind)).toEqual(['hunk', 'context', 'del', 'add']);
    expect(rows[0]!.textContent).toBe('@@ -1,2 +1,2 @@');
    expect(rows[1]!.textContent).toBe('11const a = 1;');
    expect(rows[2]!.textContent).toBe('2−const b = 1;');
    expect(rows[3]!.textContent).toBe('2+const b = 2;');
  });

  it(c.header, () => {
    const { rerender } = render(<CodeSnippet code={CODE} fileName="a.ts" header={<div>Custom head</div>} />);
    expect(screen.getByText('Custom head')).toBeTruthy();
    expect(screen.queryByText('a.ts')).toBeNull();
    expect(screen.queryByRole('button', { name: /Copy/ })).toBeNull();
    rerender(<CodeSnippet code={CODE} fileName="a.ts" actions={<button type="button">Open</button>} />);
    const buttons = screen.getAllByRole('button');
    expect(buttons.map((b) => b.textContent?.trim())).toEqual(['Open', expect.stringContaining('Copy')]);
  });

  it(c.headerParts, () => {
    const onViewChange = vi.fn();
    render(
      <CodeSnippet
        code={CODE}
        fileName="a.ts"
        headerProps={{
          language: 'TypeScript',
          additions: 4,
          deletions: 1,
          views: [{ value: 'code', label: 'Code' }, { value: 'diff', label: 'Diff' }],
        }}
        onViewChange={onViewChange}
      />,
    );
    expect(screen.getByText('TypeScript')).toBeTruthy();
    expect(screen.getByRole('img', { name: '4 lines added, 1 lines removed' }).textContent).toBe('+4\u22121');
    fireEvent.click(screen.getByRole('radio', { name: 'Diff' }));
    expect(onViewChange).toHaveBeenCalledWith('diff');
  });

  it(c.size, () => {
    const { container, rerender } = render(<CodeSnippet code={CODE} />);
    expect((container.firstElementChild as HTMLElement).dataset.size).toBe('md');
    rerender(<CodeSnippet code={CODE} size="sm" />);
    expect((container.firstElementChild as HTMLElement).dataset.size).toBe('sm');
  });

  it(c.states, () => {
    const { container } = render(
      <CodeSnippet
        code={CODE}
        showHeader={false}
        selectedLines={[1]}
        highlightedLines={[2]}
        lineProps={(i) => (i === 2 ? { 'data-state': 'hover' } : undefined)}
      />,
    );
    const rows = rowsOf(container.firstElementChild as HTMLElement);
    expect(rows.map((r) => r.dataset.state)).toEqual(['selected', 'highlighted', 'hover']);
    const plain = render(<CodeSnippet code={CODE} showHeader={false} selectable />);
    expect(rowsOf(plain.container.firstElementChild as HTMLElement)).toHaveLength(3);
  });

  it(c.annotation, () => {
    const { container } = render(
      <CodeSnippet appearance="flush" diff showHeader={false} lines={DIFF} renderAnnotation={(i) => (i === 2 ? <p>Why drop this?</p> : null)} />,
    );
    const note = screen.getByText('Why drop this?');
    const rows = rowsOf(container.firstElementChild as HTMLElement);
    expect(note.parentElement?.previousElementSibling).toBe(rows[2]);
    expect(container.querySelectorAll('p')).toHaveLength(1);
  });

  it(c.hooks, () => {
    const onClick = vi.fn();
    render(
      <CodeSnippet
        appearance="flush"
        diff
        table
        showHeader={false}
        lines={DIFF}
        regionProps={{ role: 'table', 'aria-label': 'The change', className: 'my-region' }}
        lineProps={(i) => ({ className: 'my-row', 'data-i': i, onClick: () => onClick(i) })}
      />,
    );
    const table = screen.getByRole('table', { name: 'The change' });
    expect(table.className).toContain('my-region');
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(4);
    expect(rows[3]!.className).toContain('my-row');
    expect(rows[3]!.dataset.i).toBe('3');
    expect(within(rows[1]!).getAllByRole('cell').length).toBeGreaterThan(1);
    fireEvent.click(rows[3]!);
    expect(onClick).toHaveBeenCalledWith(3);
  });

  it(c.wrap, () => {
    const { container } = render(<CodeSnippet appearance="flush" wrapLines showHeader={false} showLineNumbers={false} code={CODE} />);
    expect(screen.queryByRole('region')).toBeNull();
    expect(container.querySelector('[tabindex]')).toBeNull();
    expect(rowsOf(container.firstElementChild as HTMLElement)).toHaveLength(3);
  });
});
