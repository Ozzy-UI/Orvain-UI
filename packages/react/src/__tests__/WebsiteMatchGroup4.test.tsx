import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SegmentedControl } from '../components/SegmentedControl';
import { MessageComposer } from '../components/MessageComposer';
import { ProgressBar } from '../components/ProgressBar';
import gtbStyles from '@orvain/styles/components/SegmentedControl/SegmentedControl.module.css';
import ta2Styles from '@orvain/styles/components/MessageComposer/MessageComposer.module.css';
import pbStyles from '@orvain/styles/components/ProgressBar/ProgressBar.module.css';
import { websiteMatchGroup4 as c } from '../../../../tests/cases/WebsiteMatchGroup4';
import { cls } from './utils';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe(c.name, () => {

  it(c.gtbMobileColumns, () => {
    render(
      <SegmentedControl
        aria-label="View"
        mobileColumns={2}
        items={[
          { value: 'a', label: 'A' },
          { value: 'b', label: 'B' },
        ]}
      />,
    );
    const group = screen.getByRole('radiogroup', { name: 'View' });
    expect(group).toHaveClass(cls(gtbStyles, 'mobileWrap'));
    expect(group.style.getPropertyValue('--gtb-mobile-cols')).toBe('2');
  });

  it(c.mentions, () => {
    const { container } = render(
      <MessageComposer aria-label="Message" mentions={['Michael Scott']} defaultValue="Ask @Michael Scott today" />,
    );
    const mention = container.querySelector(`.${cls(ta2Styles, 'mention')}`);
    expect(mention).toHaveTextContent('@Michael Scott');
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveClass(cls(ta2Styles, 'mentionInput'));
  });

  it(c.segments, () => {
    render(<ProgressBar value={24} segments={20} aria-label="Report" />);
    const bar = screen.getByRole('progressbar', { name: 'Report' });
    expect(bar).toHaveClass(cls(pbStyles, 'segmented'));
    expect(bar.children).toHaveLength(20);
    expect(bar.querySelectorAll(`.${cls(pbStyles, 'segmentOn')}`)).toHaveLength(5);
  });

});
