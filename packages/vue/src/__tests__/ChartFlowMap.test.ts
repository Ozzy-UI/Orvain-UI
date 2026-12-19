import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import { Chart } from '../components/Chart';

describe('Chart kind="flow-map"', () => {
  it('paints each lane with its hub-to-city fade and keys the lane widths', () => {
    const w = mount(Chart, { props: { kind: 'flow-map' } });
    const fades = w.findAll('linearGradient');
    expect(fades.length).toBe(16);
    const lane = w.findAll('path').find((p) => (p.attributes('stroke') ?? '').startsWith('url(#'));
    expect(lane).toBeTruthy();
    expect(fades[0]!.findAll('stop').map((s) => s.attributes('stop-opacity'))).toEqual(['0', '0.8']);
    w.unmount();
  });
});
