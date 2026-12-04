import { render, screen } from '@testing-library/vue';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import Badge from '../components/Badge/Badge.vue';
import ContentLabel from '../components/ContentLabel/ContentLabel.vue';
import FlatButton from '../components/FlatButton/FlatButton.vue';
import SegmentedControl from '../components/SegmentedControl/SegmentedControl.vue';
import SkeuomorphicButton from '../components/SkeuomorphicButton/SkeuomorphicButton.vue';
import TooltipTrigger from '../components/Tooltip/TooltipTrigger.vue';
import Drawer from '../components/blocks/overlay/Drawer/Drawer.vue';
import Modal from '../components/blocks/overlay/Modal/Modal.vue';
import badgeStyles from '@orvain/styles/components/Badge/Badge.module.css';
import contentLabelStyles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';
import segmentedStyles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';
import skeuoStyles from '@orvain/styles/components/FlatButton/FlatButtonRaised.module.css';
import drawerStyles from '@orvain/styles/components/blocks/overlay/Drawer/Drawer.module.css';
import modalStyles from '@orvain/styles/components/blocks/overlay/Modal/Modal.module.css';
import SwitchWithLabel from '../components/SwitchWithLabel/SwitchWithLabel.vue';
import TrendIcon from '../components/TrendIcon/TrendIcon.vue';
import iconTileStyles from '@orvain/styles/components/IconTile/IconTile.module.css';
import { sizes as c } from '../../../../tests/cases/Sizes';
import { cls } from './utils';

describe(c.name, () => {
  it(c.tooltipTriggerDefault, () => {
    render(TooltipTrigger, {
      props: { content: 'Copy link', open: true },
      slots: { default: () => h('button', { type: 'button' }, 'Copy') },
    });
    expect(screen.getByRole('tooltip')).toHaveAttribute('data-size', '2xs');
  });

  it(c.badgeSize, () => {
    const keys = { xs: 'sizeXs', sm: 'sizeSm', lg: 'sizeLg' } as const;
    for (const [size, key] of Object.entries(keys)) {
      const { unmount } = render(Badge, { props: { label: size, size: size as keyof typeof keys } });
      const badge = screen.getByText(size).closest('[data-size]');
      expect(badge).toHaveAttribute('data-size', size);
      expect(badge).toHaveClass(cls(badgeStyles, key));
      unmount();
    }
  });

  it(c.contentLabelSize, async () => {
    const { container, rerender } = render(ContentLabel, { props: { label: 'Label', description: 'Description' } });
    expect(container.firstElementChild).not.toHaveClass(cls(contentLabelStyles, 'sizeLarge'));
    await rerender({ label: 'Label', description: 'Description', size: 'lg' });
    expect(container.firstElementChild).toHaveClass(cls(contentLabelStyles, 'sizeLarge'));
  });

  it(c.modalHeaderSize, async () => {
    const { rerender } = render(Modal, { props: { open: false, title: 'Title', headerSize: 'md' } });
    const dialog = () => document.querySelector('dialog');
    expect(dialog()).toHaveClass(cls(modalStyles, 'headerMedium'));
    await rerender({ open: false, title: 'Title', headerSize: 'sm' });
    expect(dialog()).toHaveClass(cls(modalStyles, 'headerSmall'));
    expect(dialog()).not.toHaveClass(cls(modalStyles, 'headerMedium'));
  });

  it(c.drawerHeaderSize, async () => {
    const { rerender } = render(Drawer, { props: { open: false, title: 'Title', headerSize: 'lg' } });
    const header = () => document.querySelector('dialog header');
    expect(header()).toHaveClass(cls(drawerStyles, 'headerLarge'));
    await rerender({ open: false, title: 'Title', headerSize: 'sm' });
    expect(header()).not.toHaveClass(cls(drawerStyles, 'headerLarge'));
  });

  it(c.buttonSize2xs, () => {
    render({
      render: () => [
        h(FlatButton, { label: 'Flat', variant: 'tertiary', size: '2xs' }),
        h(SkeuomorphicButton, { label: 'Fancy', size: '2xs' }),
      ],
    });
    expect(screen.getByRole('button', { name: 'Flat' })).toHaveAttribute('data-size', '2xs');
    expect(screen.getByRole('button', { name: 'Fancy' })).toHaveClass(cls(skeuoStyles, 'sizeXxs'));
  });

  it(c.segmentedControlSize, async () => {
    const items = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
    const { rerender } = render(SegmentedControl, { props: { items }, attrs: { 'aria-label': 'View' } });
    expect(screen.getByRole('radiogroup', { name: 'View' })).toHaveClass(cls(segmentedStyles, 'scaleXxs'));
    await rerender({ items, 'aria-label': 'View', size: 'lg' });
    expect(screen.getByRole('radiogroup', { name: 'View' })).toHaveClass(cls(segmentedStyles, 'scaleLg'));
  });

  it(c.switchWithLabelSize, () => {
    render(SwitchWithLabel, { props: { label: 'Wi-Fi', size: 'sm' } });
    expect(screen.getByRole('switch', { name: 'Wi-Fi' })).toHaveAttribute('data-size', 'sm');
  });

  it(c.trendIconIconSize, () => {
    const { container } = render(TrendIcon, { props: { iconSize: 20 } });
    expect(container.firstElementChild).toHaveClass(cls(iconTileStyles, 'iconSize20'));
  });

});
