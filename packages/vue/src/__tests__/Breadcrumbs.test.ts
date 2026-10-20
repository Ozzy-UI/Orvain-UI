import { render, screen, within } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import Breadcrumbs from '../components/Breadcrumbs/Breadcrumbs.vue';
import BreadcrumbItem from '../components/BreadcrumbItem/BreadcrumbItem.vue';
import { breadcrumbItem as bi, breadcrumbs as c } from '../../../../tests/cases/Breadcrumbs';
import { axe } from './utils';

const trail = [
  { label: 'Home', href: '/' },
  { label: 'Projects', href: '/projects' },
  { label: 'Orvain', href: '/projects/orvain' },
  { label: 'Settings', href: '/projects/orvain/settings' },
  { label: 'Billing' },
];

describe(c.name, () => {
  it(c.landmark, () => {
    render(Breadcrumbs, { props: { items: trail } });
    const nav = screen.getByRole('navigation', { name: 'Breadcrumb' });
    const list = within(nav).getByRole('list');
    expect(within(list).getAllByRole('listitem')).toHaveLength(5);
    expect(within(nav).getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '/projects');
  });

  it(c.current, () => {
    render(Breadcrumbs, { props: { items: trail } });
    const current = screen.getByText('Billing').closest('[aria-current]');
    expect(current).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('link', { name: 'Billing' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
  });

  it(c.collapse, () => {
    render(Breadcrumbs, { props: { items: trail, maxItems: 3 } });
    expect(screen.getAllByRole('listitem')).toHaveLength(3);
    expect(screen.getByRole('link', { name: 'Home' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Projects' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Show all breadcrumbs' })).toBeInTheDocument();
  });

  it(c.expand, async () => {
    render(Breadcrumbs, { props: { items: trail, maxItems: 3 } });
    await userEvent.click(screen.getByRole('button', { name: 'Show all breadcrumbs' }));
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.queryByRole('button', { name: 'Show all breadcrumbs' })).toBeNull();
    expect(screen.getByRole('link', { name: 'Projects' })).toHaveFocus();
  });

  it(c.menu, async () => {
    const items = [
      { label: 'Home', href: '/' },
      { label: 'Docs', dropdown: [{ label: 'Guides', href: '/guides' }, { label: 'API', href: '/api' }] },
    ];
    render(Breadcrumbs, { props: { items } });
    const trigger = screen.getByRole('button', { name: /Docs/ });
    expect(trigger).toHaveAttribute('aria-haspopup', 'menu');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const menu = screen.getByRole('menu', { name: 'Docs menu' });
    expect(trigger).toHaveAttribute('aria-controls', menu.id);
    expect(within(menu).getByRole('menuitem', { name: 'Guides' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(within(menu).getByRole('menuitem', { name: 'API' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(within(menu).getByRole('menuitem', { name: 'Guides' })).toHaveFocus();
    await userEvent.keyboard('{End}');
    expect(within(menu).getByRole('menuitem', { name: 'API' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    expect(trigger).toHaveFocus();
  });

  it(c.axe, async () => {
    const { container } = render(Breadcrumbs, { props: { items: trail, maxItems: 3 } });
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(bi.name, () => {
  it(bi.link, () => {
    render(BreadcrumbItem, { props: { as: 'a', href: '/docs', label: 'Docs' } });
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
  });

  it(bi.button, async () => {
    const onClick = vi.fn();
    render(BreadcrumbItem, { props: { label: 'Docs' }, attrs: { onClick } });
    const btn = screen.getByRole('button', { name: 'Docs' });
    expect(btn).toHaveAttribute('type', 'button');
    await userEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(bi.active, () => {
    render(BreadcrumbItem, { props: { as: 'span', label: 'Billing', active: true } });
    expect(screen.getByText('Billing').closest('[aria-current]')).toHaveAttribute('aria-current', 'page');
  });
});
