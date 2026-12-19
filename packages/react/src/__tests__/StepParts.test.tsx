import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { StepConnector } from '../components/StepConnector';
import { StepCopy } from '../components/StepCopy';
import connectorStyles from '@orvain/styles/components/StepConnector/StepConnector.module.css';
import textStyles from '@orvain/styles/components/Text/Text.module.css';
import { stepParts as c } from '../../../../tests/cases/StepParts';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.connector, () => {
    const { container, rerender } = render(<StepConnector />);
    const line = container.firstElementChild!;
    expect(line).toHaveAttribute('aria-hidden', 'true');
    expect(line).toHaveClass(cls(connectorStyles, 'horizontal'));
    rerender(<StepConnector orientation="vertical" />);
    expect(container.firstElementChild).toHaveClass(cls(connectorStyles, 'vertical'));
  });

  it(c.copyLabel, () => {
    const { rerender } = render(<StepCopy label="Account" description="Create your login" />);
    expect(screen.getByText('Account')).toBeInTheDocument();
    expect(screen.getByText('Create your login')).toBeInTheDocument();
    rerender(<StepCopy label="Account" description="Create your login" summary="Jane Doe" />);
    expect(screen.getByText('Jane Doe')).toHaveClass(cls(textStyles, 'clamp'));
    expect(screen.queryByText('Create your login')).toBeNull();
  });

  it(c.copyState, () => {
    const { rerender } = render(<StepCopy label="Account" />);
    expect(screen.getByText('Account')).toHaveClass(cls(textStyles, 'tone-secondary'));
    rerender(<StepCopy label="Account" state="current" />);
    expect(screen.getByText('Account')).toHaveClass(cls(textStyles, 'tone-primary'));
    rerender(<StepCopy label="Account" state="error" />);
    expect(screen.getByText('Account')).toHaveClass(cls(textStyles, 'tone-error'));
  });

  it(c.axe, async () => {
    const { container } = render(
      <div>
        <StepCopy label="Account" description="Create your login" />
        <StepConnector />
      </div>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});
