import { render, screen } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import ChartState, { type ChartStateFamily } from '../components/Chart/ChartState.vue';
import stateStyles from '@orvain/styles/components/Chart/ChartState.module.css';
import { cls } from './utils';

const FAMILIES: ChartStateFamily[] = ['rows', 'lines', 'media', 'panel', 'brush', 'tiles'];
const ROOT: Record<string, string> = { rows: 'skelList', lines: 'skelLines', media: 'skelMedia', panel: 'skelPanel', brush: 'skelBrush', tiles: 'skelTiles' };

describe('ChartState loading families', () => {
  it.each(FAMILIES)('%s renders its skeleton as a busy status', (family) => {
    const { container } = render(ChartState, { props: { state: 'loading', family, height: 240 } });
    const status = screen.getByRole('status');
    expect(status).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelector(`.${cls(stateStyles, ROOT[family]!)}`)).not.toBeNull();
  });

  it('rows draws 6 rows', () => {
    const { container } = render(ChartState, { props: { state: 'loading', family: 'rows', height: 240 } });
    expect(container.querySelectorAll(`.${cls(stateStyles, 'skelListRow')}`)).toHaveLength(6);
  });
});
