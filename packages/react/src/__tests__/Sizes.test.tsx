import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Badge } from '../components/Badge';
import { ContentLabel } from '../components/ContentLabel';
import { FlatButton } from '../components/FlatButton';
import { SegmentedControl } from '../components/SegmentedControl';
import { SkeuomorphicButton } from '../components/SkeuomorphicButton';
import { TooltipTrigger } from '../components/Tooltip';
import { Drawer } from '../components/blocks/overlay/Drawer';
import { Modal } from '../components/blocks/overlay/Modal';
import badgeStyles from '@orvain/styles/components/Badge/Badge.module.css';
import contentLabelStyles from '@orvain/styles/components/ContentLabel/ContentLabel.module.css';
import segmentedStyles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';
import skeuoStyles from '@orvain/styles/components/FlatButton/FlatButtonRaised.module.css';
import drawerStyles from '@orvain/styles/components/blocks/overlay/Drawer/Drawer.module.css';
import modalStyles from '@orvain/styles/components/blocks/overlay/Modal/Modal.module.css';
import { SwitchWithLabel } from '../components/SwitchWithLabel';
import { TrendIcon } from '../components/TrendIcon';
import iconTileStyles from '@orvain/styles/components/IconTile/IconTile.module.css';
import { sizes as c } from '../../../../tests/cases/Sizes';
import { cls } from './utils';

const noop = () => {};

describe(c.name, () => {
  it(c.tooltipTriggerDefault, () => {
    render(
      <TooltipTrigger content="Copy link" open>
        <button type="button">Copy</button>
      </TooltipTrigger>,
    );
    expect(screen.getByRole('tooltip')).toHaveAttribute('data-size', '2xs');
  });

  it(c.badgeSize, () => {
    const keys = { xs: 'sizeXs', sm: 'sizeSm', lg: 'sizeLg' } as const;
    for (const [size, key] of Object.entries(keys)) {
      const { unmount } = render(<Badge label={size} size={size as keyof typeof keys} />);
      const badge = screen.getByText(size).closest('[data-size]');
      expect(badge).toHaveAttribute('data-size', size);
      expect(badge).toHaveClass(cls(badgeStyles, key));
      unmount();
    }
  });

  it(c.contentLabelSize, () => {
    const { container, rerender } = render(<ContentLabel label="Label" description="Description" />);
    expect(container.firstElementChild).not.toHaveClass(cls(contentLabelStyles, 'sizeLarge'));
    rerender(<ContentLabel label="Label" description="Description" size="lg" />);
    expect(container.firstElementChild).toHaveClass(cls(contentLabelStyles, 'sizeLarge'));
  });

  it(c.modalHeaderSize, () => {
    const { container, rerender } = render(<Modal open={false} onOpenChange={noop} title="Title" headerSize="md" />);
    const dialog = () => container.querySelector('dialog');
    expect(dialog()).toHaveClass(cls(modalStyles, 'headerMedium'));
    rerender(<Modal open={false} onOpenChange={noop} title="Title" headerSize="sm" />);
    expect(dialog()).toHaveClass(cls(modalStyles, 'headerSmall'));
    expect(dialog()).not.toHaveClass(cls(modalStyles, 'headerMedium'));
  });

  it(c.drawerHeaderSize, () => {
    const { container, rerender } = render(<Drawer open={false} onOpenChange={noop} title="Title" headerSize="lg" />);
    const header = () => container.querySelector('header');
    expect(header()).toHaveClass(cls(drawerStyles, 'headerLarge'));
    rerender(<Drawer open={false} onOpenChange={noop} title="Title" headerSize="sm" />);
    expect(header()).not.toHaveClass(cls(drawerStyles, 'headerLarge'));
  });

  it(c.buttonSize2xs, () => {
    render(
      <>
        <FlatButton label="Flat" variant="tertiary" size="2xs" />
        <SkeuomorphicButton label="Fancy" size="2xs" />
      </>,
    );
    expect(screen.getByRole('button', { name: 'Flat' })).toHaveAttribute('data-size', '2xs');
    expect(screen.getByRole('button', { name: 'Fancy' })).toHaveClass(cls(skeuoStyles, 'sizeXxs'));
  });

  it(c.segmentedControlSize, () => {
    const items = [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }];
    const { rerender } = render(<SegmentedControl items={items} aria-label="View" />);
    expect(screen.getByRole('radiogroup', { name: 'View' })).toHaveClass(cls(segmentedStyles, 'scaleXxs'));
    rerender(<SegmentedControl items={items} aria-label="View" size="lg" />);
    expect(screen.getByRole('radiogroup', { name: 'View' })).toHaveClass(cls(segmentedStyles, 'scaleLg'));
  });

  it(c.switchWithLabelSize, () => {
    render(<SwitchWithLabel label="Wi-Fi" size="sm" />);
    expect(screen.getByRole('switch', { name: 'Wi-Fi' })).toHaveAttribute('data-size', 'sm');
  });

  it(c.trendIconIconSize, () => {
    const { container } = render(<TrendIcon iconSize={20} />);
    expect(container.firstElementChild).toHaveClass(cls(iconTileStyles, 'iconSize20'));
  });

});
