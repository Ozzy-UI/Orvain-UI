/** The demo content of the insight banners. Plain data. */

/** A sentence with an optional bold lead: `<b>lead</b>rest`. */
export interface InsightText {
  lead: string;
  rest: string;
}

export const INSIGHT_DAYS: [day: string, height: number, revenue: string, orders: number][] = [
  ['Mon', 46, '$3,410', 108],
  ['Tue', 52, '$3,860', 121],
  ['Wed', 49, '$3,640', 113],
  ['Thu', 55, '$4,080', 127],
  ['Fri', 61, '$4,520', 140],
  ['Sat', 92, '$6,840', 214],
  ['Sun', 84, '$6,230', 196],
];

const pick = (long: boolean) => (s: string, l: string) => (long ? l : s);

export function refinedInsights(long: boolean) {
  const Ls = pick(long);
  return {
    card: {
      title: Ls(
        'Weekend orders are up 18%',
        'Weekend orders are up 18% on the four weeks before, led by the Linen and Workwear collections',
      ),
      body: Ls(
        'Saturday mornings now bring a fifth of the week’s revenue.',
        'Saturday mornings between 9 and 11 now bring a fifth of the week’s revenue, more than any weekday.',
      ),
      open: 'Weekend orders',
      openLabel: 'Open: weekend orders are up 18%',
    },
    light: {
      text: {
        lead: Ls('Three products', 'Linen overshirt, Field jacket and Canvas tote'),
        rest: Ls(
          ' are close to selling out at this pace.',
          ' are close to selling out at this pace, two of them before the next delivery on 14 November.',
        ),
      } as InsightText,
      link: 'Review',
    },
    solid: {
      text: Ls(
        'December is on course to beat its target by $8k.',
        'December is on course to beat its $120,000 target by $8,450, the strongest month since the spring launch.',
      ),
      link: 'See forecast',
    },
  };
}

export function volumeInsight(long: boolean) {
  const Ls = pick(long);
  return {
    lead: 'Weekend orders are up 18%',
    chartLabel: 'Orders by day, last 7 days',
    message: Ls(
      'on the four weeks before. Saturday mornings now bring a fifth of the week’s revenue.',
      'on the four weeks before, led by the Linen and Workwear collections. Saturday mornings between 9 and 11 now bring a fifth of the week’s revenue.',
    ),
    strip: Ls(
      'Weekend orders are up on the four weeks before.',
      'Weekend orders are up on the four weeks before, led by the Linen and Workwear collections.',
    ),
  };
}

export interface QueueInsight {
  /** The weight sets the volume: 1 quiet, 2 brand tint, 3 solid. */
  w: 1 | 2 | 3;
  glyph: string;
  text: InsightText;
  action: string;
  kpi: 'stock' | 'orders' | 'rev' | null;
}
export function queueInsights(long: boolean): QueueInsight[] {
  const Ls = pick(long);
  return [
    {
      w: 3,
      glyph: 'clock-circle-01',
      text: {
        lead: Ls('Linen overshirt', 'Linen overshirt in sand, sizes M and L,'),
        rest: Ls(
          ' sells out in about 2 days at this pace.',
          ' sells out in about 2 days at this pace, five days before the next delivery.',
        ),
      },
      action: 'Reorder',
      kpi: 'stock',
    },
    {
      w: 2,
      glyph: 'chart-increase',
      text: {
        lead: 'Weekend orders',
        rest: Ls(
          ' are up 18% on the four weeks before.',
          ' are up 18% on the four weeks before, led by the Linen and Workwear collections.',
        ),
      },
      action: 'See breakdown',
      kpi: 'orders',
    },
    {
      w: 2,
      glyph: 'sparkles',
      text: {
        lead: 'December',
        rest: Ls(
          ' is on course to beat its target by $8k.',
          ' is on course to beat its $120,000 target by $8,450, the strongest month since the spring launch.',
        ),
      },
      action: 'See forecast',
      kpi: 'rev',
    },
    {
      w: 1,
      glyph: 'sparkles',
      text: {
        lead: '',
        rest: Ls(
          'Returns are flat at 3.1%, in line with last November.',
          'Returns are flat at 3.1%, in line with last November and well under the 5% the team planned for.',
        ),
      },
      action: 'View returns',
      kpi: null,
    },
  ];
}
