import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Spinner, type SpinnerSize } from '../components/Spinner';
import { spinner as c } from '../../../../tests/cases/Spinner';

const SIZES: SpinnerSize[] = [8, 12, 14, 16, 18, 20, 24, 40];

describe(c.name, () => {

  it(c.sizes, () => {
    for (const type of ['line', 'dots', 'ring', 'arc', 'stopwatch'] as const) {
      const { unmount } = render(<Spinner type={type} label="Loading" />);
      const status = screen.getByRole('status', { name: 'Loading' });
      expect(status).toHaveAttribute('data-type', type);
      expect(status).toHaveAttribute('data-shape', type);
      expect(status).toHaveAttribute('data-size', '16');
      unmount();
      for (const size of SIZES) {
        const r = render(<Spinner type={type} size={size} label="Loading" />);
        expect(screen.getByRole('status')).toHaveAttribute('data-size', String(size));
        r.unmount();
      }
    }
  });

  it(c.line, () => {
    const { container } = render(<Spinner label="Loading" />);
    expect(screen.getByRole('status')).toHaveAttribute('data-shape', 'line');
    expect(container.querySelectorAll('.lineSvg rect')).toHaveLength(8);
    expect(container.querySelectorAll('.lineHead')).toHaveLength(1);
  });

  it(c.tone, () => {
    const { rerender } = render(<Spinner type="ring" label="Loading" />);
    expect(screen.getByRole('status')).toHaveAttribute('data-tone', 'brand');
    rerender(<Spinner type="ring" tone="inherit" label="Loading" />);
    expect(screen.getByRole('status')).toHaveAttribute('data-tone', 'inherit');
  });

  it(c.aliases, () => {
    render(<Spinner type="icon" size={20} label="Working" />);
    expect(screen.getByRole('status', { name: 'Working' })).toHaveAttribute('data-shape', 'stopwatch');
  });

  it(c.arc, () => {
    const { container, rerender } = render(<Spinner type="arc" label="Loading" />);
    expect(container.querySelectorAll('circle')).toHaveLength(1);
    expect(container.querySelector('.arcHead')).not.toBeNull();
    rerender(<Spinner type="arc" track label="Loading" />);
    expect(container.querySelectorAll('circle')).toHaveLength(2);
    expect(container.querySelector('.arcTrack')).not.toBeNull();
    expect(screen.getByRole('status')).toHaveClass('track');
  });

  it(c.ringTrack, () => {
    const { rerender } = render(<Spinner type="ring" label="Loading" />);
    expect(screen.getByRole('status')).not.toHaveClass('track');
    rerender(<Spinner type="ring" track label="Loading" />);
    expect(screen.getByRole('status')).toHaveClass('track');
  });

  it(c.dots, () => {
    const { container } = render(<Spinner type="dots" size={24} label="Typing" />);
    expect(container.querySelectorAll('.dot')).toHaveLength(3);
    expect(screen.getByRole('status', { name: 'Typing' })).toHaveClass('type-dots');
  });

  it(c.icon, () => {
    const { container, rerender } = render(<Spinner type="icon" size={20} label="Working" />);
    expect(container.querySelector('.iconSpin svg')).not.toBeNull();
    rerender(<Spinner type="icon" size={20} label="Working" swapIcon={<b data-testid="glyph" />} />);
    expect(screen.getByTestId('glyph').closest('.iconSpin')).not.toBeNull();
  });

  it(c.decorative, () => {
    const { container } = render(<Spinner type="ring" aria-hidden="true" />);
    expect(screen.queryByRole('status')).toBeNull();
    expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    expect(container.firstElementChild).not.toHaveAttribute('aria-live');
  });

});
