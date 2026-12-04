import type { NavbarContent, NavbarPlan, NavbarRow, NavbarSearchGroup, NavbarSearchItem } from './content';

export function planPrice(plan: NavbarPlan, yearly: boolean): string {
  if (plan.monthly === 0) return '$0';
  return `$${yearly ? plan.yearly : plan.monthly}`;
}

/** A search result list filtered by a query, flattened for arrow-key movement. */
export interface NavbarFilteredGroup {
  label: string;
  items: { item: NavbarSearchItem; index: number }[];
}
export function filterSearchGroups(groups: NavbarSearchGroup[], query: string): { groups: NavbarFilteredGroup[]; flat: NavbarSearchItem[] } {
  const q = query.trim().toLowerCase();
  const flat: NavbarSearchItem[] = [];
  const out: NavbarFilteredGroup[] = [];
  for (const group of groups) {
    const hits = group.items.filter((it) => !q || `${it.title} ${it.meta ?? ''}`.toLowerCase().includes(q));
    if (hits.length === 0) continue;
    out.push({ label: group.label, items: hits.map((item) => ({ item, index: flat.push(item) - 1 })) });
  }
  return { groups: out, flat };
}

/** A title split around the first match of the query, for the underline. */
export function navbarHighlightParts(text: string, query: string): { before: string; match: string; after: string } {
  const q = query.trim().toLowerCase();
  const i = q ? text.toLowerCase().indexOf(q) : -1;
  if (i < 0) return { before: text, match: '', after: '' };
  return { before: text.slice(0, i), match: text.slice(i, i + q.length), after: text.slice(i + q.length) };
}

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** The rows of a panel, flattened for the phone sheet's accordion sections. */
export function sheetRows(content: NavbarContent, key: string): NavbarRow[] {
  const p = content.panels;
  switch (key) {
    case 'products':
      return p.products.columns.flatMap((c) => c.rows);
    case 'resources':
      return [
        ...p.resources.articles.map((a): NavbarRow => ({ icon: 'news', tone: 'warning', title: a.title, description: a.meta })),
        ...p.resources.links,
      ];
    case 'pricing':
      return p.pricing.plans.map((plan): NavbarRow => ({
        icon: plan.icon,
        tone: plan.current ? 'brand' : '',
        title: plan.title,
        description: `${planPrice(plan, false)} ${plan.monthly === 0 ? p.pricing.freeNote : plan.perSeat ? p.pricing.seatMonth : p.pricing.month}`,
      }));
    case 'customers':
      return p.customers.logos.map((l): NavbarRow => ({ icon: l.icon, title: l.name, description: p.customers.story }));
    case 'integrations':
      return p.integrations.items.map((x): NavbarRow => ({ icon: x.icon, title: x.name, color: x.color, dark: x.dark }));
    default:
      return [];
  }
}
