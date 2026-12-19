import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { chartConstants } from '@orvain/utils';
import { ChartTextureDefs } from '../internal/ChartTextureDefs';
import { chartTextureDefs as c } from '../../../../tests/cases/ChartTextureDefs';

const H = chartConstants.TEXTURES.hatch;

describe(c.name, () => {
  it(c.hatch, () => {
    const { container, rerender } = render(
      <svg>
        <defs>
          <ChartTextureDefs id="h" texture="hatch" />
        </defs>
      </svg>,
    );
    const pattern = container.querySelector('pattern')!;
    expect(pattern.getAttribute('width')).toBe(String(H.pitch));
    expect(pattern.getAttribute('patternTransform')).toBe(`rotate(${H.angle - 90})`);
    expect(pattern.querySelector('rect')!.getAttribute('width')).toBe(String(H.line));
    rerender(
      <svg>
        <defs>
          <ChartTextureDefs id="h" texture="hatch" angle={135} line={2} pitch={6} />
        </defs>
      </svg>,
    );
    expect(container.querySelector('pattern')!.getAttribute('patternTransform')).toBe('rotate(45)');
    expect(container.querySelector('pattern')!.getAttribute('width')).toBe('6');
  });

  it(c.gradient, () => {
    const { container } = render(
      <svg>
        <defs>
          <ChartTextureDefs id="g" texture="gradient" />
        </defs>
      </svg>,
    );
    expect(container.querySelectorAll('linearGradient stop')).toHaveLength(2);
  });

  it(c.cssOnly, () => {
    const { container } = render(
      <svg>
        <defs>
          <ChartTextureDefs id="s" texture="stripes" />
          <ChartTextureDefs id="d" texture="dots" />
        </defs>
      </svg>,
    );
    expect(container.querySelector('pattern')).toBeNull();
    expect(container.querySelector('linearGradient')).toBeNull();
  });
});
