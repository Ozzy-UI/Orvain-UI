import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { h } from 'vue';
import Popover from '../components/blocks/overlay/Popover/Popover.vue';
import { PopoverBody, PopoverFoot, PopoverHead, PopoverInfoFooter, PopoverFooterButton } from '../components/blocks/overlay/Popover/popoverParts';
import { popoverParts as c } from '../../../../tests/cases/PopoverParts';

describe(c.name, () => {
  it(c.head, async () => {
    const { rerender } = render(PopoverHead, { props: { id: 't', title: 'Impressions', sub: 'Tuesday 17 February' } });
    expect(screen.getByText('Impressions')).toHaveAttribute('id', 't');
    expect(screen.getByText('Tuesday 17 February')).toBeInTheDocument();
    expect(screen.queryByRole('button')).toBeNull();
    const onClose = vi.fn();
    await rerender({ title: 'Impressions', onClose });
    await userEvent.click(screen.getByRole('button', { name: 'Close' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it(c.headClose, async () => {
    render(Popover, {
      props: { open: true },
      attrs: { 'aria-label': 'Card' },
      slots: {
        trigger: () => h('button', { type: 'button' }, 'Open'),
        default: () => [h(PopoverHead, { title: 'Card' }), h(PopoverBody, () => 'Body')],
      },
    });
    expect(await screen.findByRole('dialog', { name: 'Card' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Close' })).toHaveAttribute('data-action', 'close');
  });

  it(c.foot, async () => {
    const onClick = vi.fn();
    render(PopoverFoot, {
      props: { meta: 'Step 1 of 4' },
      slots: { default: () => h(PopoverFooterButton, { variant: 'primary', action: 'go', onClick }, () => 'Go') },
    });
    expect(screen.getByText('Step 1 of 4')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Go' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.infoFooter, async () => {
    const onAction = vi.fn();
    render(PopoverInfoFooter, {
      props: { step: '1 of 2', onAction },
      slots: { dismissLabel: () => 'Close', actionLabel: () => 'Analytics' },
    });
    expect(screen.getByText('1 of 2')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Analytics' }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });
});
