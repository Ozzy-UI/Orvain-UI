import { render } from '@testing-library/vue';
import { describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { chartConstants } from '@orvain/utils';
import ChartTextureDefs from '../internal/ChartTextureDefs.vue';
import { chartTextureDefs as c } from '../../../../tests/cases/ChartTextureDefs';

const H = chartConstants.TEXTURES.hatch;

const host = (items: Record<string, unknown>[]) =>
  defineComponent({
    render: () => h('svg', [h('defs', items.map((props) => h(ChartTextureDefs, props as never)))]),
  });

describe(c.name, () => {
  it(c.hatch, () => {
    const { container } = render(host([{ id: 'h', texture: 'hatch' }]));
    const pattern = container.querySelector('pattern')!;
    expect(pattern.getAttribute('width')).toBe(String(H.pitch));
    expect(pattern.getAttribute('patternTransform')).toBe(`rotate(${H.angle - 90})`);
    expect(pattern.querySelector('rect')!.getAttribute('width')).toBe(String(H.line));
  });

  it(c.gradient, () => {
    const { container } = render(host([{ id: 'g', texture: 'gradient' }]));
    expect(container.querySelectorAll('linearGradient stop')).toHaveLength(2);
  });

  it(c.cssOnly, () => {
    const { container } = render(host([{ id: 's', texture: 'stripes' }, { id: 'd', texture: 'dots' }]));
    expect(container.querySelector('pattern')).toBeNull();
    expect(container.querySelector('linearGradient')).toBeNull();
  });
});
