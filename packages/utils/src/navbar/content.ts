/**
 * Content model and demo content of the navbar blocks (marketing, compact and
 * app top bars). Everything a bar says is data, so a consumer replaces any part
 * of it through the block's `content` prop; the interface words (aria labels,
 * announcements) live in the i18n word lists (`data.navbar.*`).
 *
 * Icons are keys into the blocks' own glyph set (internal to the navbar parts);
 * images are keys into the `images` prop, so the packages ship no pictures.
 */

import { BRAND_LOGOS } from '../brandLogos';

export type NavbarTone = '' | 'brand' | 'violet' | 'success' | 'warning';

/** The picture keys the demo content refers to; supply any of them through `images`. */
export type NavbarImageKey = 'mark' | 'ethan' | 'morgan' | 'noah' | 'sarah' | 'kit' | 'fig';
export type NavbarImages = Partial<Record<NavbarImageKey | (string & {}), string>>;

/** The animated miniatures of the Products panel. */
export type NavbarPreviewKey = 'blocks' | 'icons' | 'tokens' | 'themes' | 'figma' | 'templates';

export interface NavbarRow {
  title: string;
  description?: string | undefined;
  /** Glyph key. */
  icon: string;
  tone?: NavbarTone | undefined;
  /** A brand colour for the square (integrations); wins over `tone`. */
  color?: string | undefined;
  /** A dark square gets a hairline inside, so it holds on a dark card. */
  dark?: boolean | undefined;
  isNew?: boolean | undefined;
  /** The miniature shown beside the list while this row is pointed at. */
  preview?: NavbarPreviewKey | undefined;
}

export interface NavbarPerson {
  name: string;
  /** First name, for the compact chip. */
  first?: string | undefined;
  email: string;
  role?: string | undefined;
  image?: NavbarImageKey | (string & {}) | undefined;
}

export interface NavbarArticle {
  title: string;
  meta: string;
  image?: NavbarImageKey | (string & {}) | undefined;
}

export interface NavbarPlan {
  icon: string;
  title: string;
  monthly: number;
  yearly: number;
  features: string[];
  current?: boolean | undefined;
  perSeat?: boolean | undefined;
}

export interface NavbarQuote {
  quote: string;
  name: string;
  role: string;
  image?: NavbarImageKey | (string & {}) | undefined;
}

export interface NavbarNotification {
  id: string;
  title: string;
  meta: string;
  unread: boolean;
  image?: NavbarImageKey | (string & {}) | undefined;
  /** Without an image: a round square with this glyph. */
  icon?: string | undefined;
  tone?: NavbarTone | undefined;
}

export interface NavbarSearchItem {
  title: string;
  meta?: string | undefined;
  icon?: string | undefined;
  tone?: NavbarTone | undefined;
  image?: NavbarImageKey | (string & {}) | undefined;
  /** A small status tag beside the title. */
  tag?: { label: string; tone: 'success' | 'neutral' } | undefined;
  /** An app page this result opens (index into the bar's pages). */
  page?: number | undefined;
  /** Shortcut keys shown at the end of the row. */
  keys?: string[] | undefined;
}
export interface NavbarSearchGroup {
  label: string;
  items: NavbarSearchItem[];
}

export interface NavbarContent {
  brand: { name: string; image?: NavbarImageKey | (string & {}) | undefined };
  marketing: { home: string; products: string; resources: string; pricing: string; login: string; signup: string };
  compact: { products: string; customers: string; integrations: string; resources: string; sales: string; login: string; start: string };
  /** The signed-in person of the marketing and compact bars. */
  user: NavbarPerson;
  panels: {
    products: { columns: { label: string; rows: NavbarRow[] }[]; previews: Record<NavbarPreviewKey, { caption: string; action: string }>; open: string };
    resources: { release: string; articles: NavbarArticle[]; label: string; links: NavbarRow[] };
    pricing: { label: string; monthly: string; yearly: string; save: string; current: string; free: string; month: string; seatMonth: string; yearlyNote: string; freeNote: string; compare: string; plans: NavbarPlan[] };
    customers: { label: string; story: string; logos: { icon: string; name: string }[]; quotes: NavbarQuote[] };
    integrations: { placeholder: string; items: { icon: string; name: string; color: string; dark?: boolean | undefined }[]; request: string };
    footer: { changelog: string; status: string; docs: string };
  };
  app: {
    store: string;
    sub: string;
    owner: NavbarPerson;
    pages: string[];
    searchPlaceholder: string;
    commandPlaceholder: string;
    commandLabel: string;
    notifications: NavbarNotification[];
    search: NavbarSearchGroup[];
    /** Glide: the orders that "arrive". */
    arrivals: { who: string; amount: string }[];
    orderCount: number;
    firstOrderNo: number;
  };
  /** The compact bar's search ("/"). */
  find: { placeholder: string; label: string; groups: NavbarSearchGroup[] };
}

const b = 'brand';
const v = 'violet';
const g = 'success';
const o = 'warning';

export const defaultNavbarContent: NavbarContent = {
  brand: { name: 'Orvain UI', image: 'mark' },
  marketing: { home: 'Home', products: 'Products', resources: 'Resources', pricing: 'Pricing', login: 'Log in', signup: 'Sign up' },
  compact: { products: 'Products', customers: 'Customers', integrations: 'Integrations', resources: 'Resources', sales: 'Talk to sales', login: 'Log in', start: 'Get started' },
  user: { name: 'Ethan Brooks', first: 'Ethan', email: 'ethan@northwind.dev', image: 'ethan' },
  panels: {
    products: {
      open: 'Open',
      columns: [
        {
          label: 'Build',
          rows: [
            { icon: 'grid', tone: b, title: 'Blocks', description: '212 page sections, responsive', preview: 'blocks' },
            { icon: 'star', tone: b, title: 'Icons', description: '1,400 glyphs on one 20px grid', isNew: true, preview: 'icons' },
            { icon: 'drop', tone: b, title: 'Tokens', description: 'Colour, type and spacing as one source', preview: 'tokens' },
          ],
        },
        {
          label: 'Design',
          rows: [
            { icon: 'swatch', tone: v, title: 'Themes', description: 'Light, dark and your own palette', preview: 'themes' },
            { icon: 'figma', tone: v, title: 'Figma library', description: 'The file every block is drawn from', isNew: true, preview: 'figma' },
            { icon: 'copy', tone: v, title: 'Templates', description: 'Whole pages, ready to fork', preview: 'templates' },
          ],
        },
      ],
      previews: {
        blocks: { caption: '212 blocks, built and responsive', action: 'all blocks' },
        icons: { caption: '1,400 glyphs on one 20px grid', action: 'the icon set' },
        tokens: { caption: 'Colour, type and spacing as one source', action: 'the tokens' },
        themes: { caption: 'Light, dark and your own palette', action: 'the theme editor' },
        figma: { caption: 'The file every block is drawn from', action: 'the Figma library' },
        templates: { caption: 'Whole pages, ready to fork', action: 'the templates' },
      },
    },
    resources: {
      release: 'Latest release v2.4 · 3 days ago',
      label: 'Learn',
      articles: [
        { title: 'Ship a first screen in an afternoon', meta: '6 min read · 4 Nov', image: 'kit' },
        { title: 'How the Figma file and the code stay in step', meta: '9 min read · 29 Oct', image: 'fig' },
      ],
      links: [
        { icon: 'book', tone: b, title: 'Documentation', description: 'Every prop, slot and token' },
        { icon: 'route', tone: v, title: 'Guides', description: 'Migrations, theming, accessibility' },
        { icon: 'clock', tone: g, title: 'Changelog', description: 'Every release and what it breaks' },
        { icon: 'slack', tone: o, title: 'Community', description: 'A shared Slack with the maintainers' },
      ],
    },
    pricing: {
      label: 'Plans',
      monthly: 'Monthly',
      yearly: 'Yearly',
      save: '−20%',
      current: 'Current',
      free: 'Free',
      month: 'per month',
      seatMonth: 'per seat / month',
      yearlyNote: ', billed yearly',
      freeNote: 'free forever',
      compare: 'Compare every plan',
      plans: [
        { icon: 'user', title: 'Free', monthly: 0, yearly: 0, features: ['Every free block', 'Community support'] },
        { icon: 'star', title: 'Pro', monthly: 24, yearly: 19, features: ['All 212 blocks', 'The Figma file'], current: true },
        { icon: 'users', title: 'Team', monthly: 59, yearly: 48, features: ['Pro for five seats', 'Shared tokens'], perSeat: true },
      ],
    },
    customers: {
      label: 'Trusted by',
      story: 'Read the story',
      logos: [
        { icon: 'leaf', name: 'Northwind' },
        { icon: 'sun', name: 'Lumen' },
        { icon: 'globe', name: 'Arbor' },
        { icon: 'crown', name: 'Halcyon' },
        { icon: 'fire', name: 'Vela' },
        { icon: 'cube', name: 'Kestrel' },
      ],
      quotes: [
        { quote: 'We deleted four years of one-off components in a fortnight. The blocks were simply better than what we had.', name: 'Priya Raman', role: 'Design systems lead, Northwind', image: 'sarah' },
        { quote: 'One kit across six apps, and our designers stopped redrawing buttons.', name: 'Tom Haas', role: 'Head of platform, Lumen', image: 'noah' },
        { quote: 'Dark mode went from a quarter-long project to a token change.', name: 'Mia Ortega', role: 'Staff engineer, Arbor', image: 'morgan' },
      ],
    },
    integrations: {
      placeholder: 'Filter {count} integrations',
      request: 'Request it',
      items: [
        { icon: 'react', name: 'React', color: BRAND_LOGOS.react.color },
        { icon: 'figma', name: 'Figma', color: BRAND_LOGOS.figma.color },
        { icon: 'tailwind', name: 'Tailwind CSS', color: BRAND_LOGOS.tailwind.color },
        { icon: 'framer', name: 'Framer', color: BRAND_LOGOS.framer.color },
        { icon: 'github', name: 'GitHub', color: BRAND_LOGOS.github.color, dark: BRAND_LOGOS.github.dark },
        { icon: 'gitlab', name: 'GitLab', color: BRAND_LOGOS.gitlab.color },
        { icon: 'npm', name: 'npm', color: BRAND_LOGOS.npm.color },
        { icon: 'slack', name: 'Slack', color: BRAND_LOGOS.slack.color, dark: BRAND_LOGOS.slack.dark },
        { icon: 'notion', name: 'Notion', color: BRAND_LOGOS.notion.color, dark: BRAND_LOGOS.notion.dark },
        { icon: 'discord', name: 'Discord', color: BRAND_LOGOS.discord.color },
        { icon: 'stripe', name: 'Stripe', color: BRAND_LOGOS.stripe.color },
        { icon: 'shopify', name: 'Shopify', color: BRAND_LOGOS.shopify.color },
        { icon: 'vscode', name: 'VS Code', color: BRAND_LOGOS.vscode.color },
        { icon: 'webflow', name: 'Webflow', color: BRAND_LOGOS.webflow.color },
        { icon: 'sketch', name: 'Sketch', color: BRAND_LOGOS.sketch.color },
        { icon: 'dropbox', name: 'Dropbox', color: BRAND_LOGOS.dropbox.color },
      ],
    },
    footer: { changelog: 'Changelog', status: 'All systems normal', docs: 'Docs' },
  },
  app: {
    store: 'Northwind',
    sub: 'Orvain Commerce',
    owner: { name: 'Morgan Philips', role: 'Owner', email: 'morgan@northwind.shop', image: 'morgan' },
    pages: ['Home', 'Orders', 'Products', 'Customers', 'Reports'],
    searchPlaceholder: 'Search orders, products…',
    commandPlaceholder: 'Search or jump to…',
    commandLabel: 'Search or jump to',
    notifications: [
      { id: 'n1', title: 'Noah Chen placed order #1048', meta: '$214.00 · 2 min ago', unread: true, image: 'noah' },
      { id: 'n2', title: 'Order #1046 was delivered', meta: 'Berlin · 18 min ago', unread: true, icon: 'package', tone: g },
      { id: 'n3', title: 'Sarah Kim left a 5-star review', meta: 'Linen apron · 1 h ago', unread: true, image: 'sarah' },
      { id: 'n4', title: 'Low stock: Canvas tote', meta: '4 left · Yesterday', unread: false, icon: 'bag', tone: o },
    ],
    search: [
      {
        label: 'Pages',
        items: ['Home', 'Orders', 'Products', 'Customers', 'Reports'].map((t, i) => ({
          title: t,
          icon: ['home', 'package', 'bag', 'users', 'chart'][i]!,
          tone: '' as NavbarTone,
          page: i,
          keys: ['G', 'HOPCR'[i]!],
        })),
      },
      {
        label: 'Orders',
        items: [
          { title: '#1048 · Noah Chen', meta: '$214.00 · 2 min ago', icon: 'package', tone: g, tag: { label: 'Paid', tone: 'success' } },
          { title: '#1047 · Lena Fischer', meta: '$89.50 · 40 min ago', icon: 'package', tone: g, tag: { label: 'Pending', tone: 'neutral' } },
        ],
      },
      {
        label: 'Customers',
        items: [
          { title: 'Noah Chen', meta: '12 orders · Berlin', image: 'noah' },
          { title: 'Sarah Kim', meta: '3 orders · Lisbon', image: 'sarah' },
        ],
      },
      {
        label: 'Actions',
        items: [
          { title: 'Create a product', meta: 'Opens the product editor', icon: 'plus' },
          { title: 'Invite a teammate', meta: 'Owner or staff', icon: 'user' },
        ],
      },
    ],
    arrivals: [
      { who: 'Lena Fischer', amount: '$214.00' },
      { who: 'Tom Haas', amount: '$89.50' },
      { who: 'Mia Ortega', amount: '$1,240.00' },
      { who: 'Sam Okafor', amount: '$46.00' },
    ],
    orderCount: 12,
    firstOrderNo: 1049,
  },
  find: {
    label: 'Search components, blocks and docs',
    placeholder: 'Search components, blocks, docs',
    groups: [
      {
        label: 'Components',
        items: [
          { icon: 'grid', tone: b, title: 'Date picker', meta: 'Forms · 14 variants' },
          { icon: 'grid', tone: b, title: 'Dropdown menu', meta: 'Overlays · 9 variants' },
          { icon: 'grid', tone: b, title: 'Data table', meta: 'Data display · 22 variants' },
          { icon: 'grid', tone: b, title: 'Tag input', meta: 'Forms · 6 variants' },
        ],
      },
      {
        label: 'Blocks',
        items: [
          { icon: 'layers', tone: v, title: 'Calendar month view', meta: 'Calendar · Premium' },
          { icon: 'layers', tone: v, title: 'Kanban task board', meta: 'Kanban · Premium' },
          { icon: 'layers', tone: v, title: 'Marketing navbar', meta: 'Navbars · Free' },
        ],
      },
      {
        label: 'Docs',
        items: [
          { icon: 'book', tone: o, title: 'Theming and dark mode', meta: 'Guide · 6 min read' },
          { icon: 'book', tone: o, title: 'Migrating from v1', meta: 'Guide · 12 min read' },
          { icon: 'book', tone: o, title: 'Design tokens', meta: 'Reference' },
        ],
      },
    ],
  },
};
