import { render, screen } from '@testing-library/react';
import { version } from 'react';
import { describe, expect, it } from 'vitest';
import { inertProps } from '../internal/inert';

describe('inertProps', () => {
  it('React 18 gets the empty-string attribute, React 19 the boolean; off leaves the prop out', () => {
    expect(inertProps(true, '18.3.1')).toEqual({ inert: '' });
    expect(inertProps(true, '19.0.0')).toEqual({ inert: true });
    expect(inertProps(true, '20.1.0-canary')).toEqual({ inert: true });
    expect(inertProps(false, '18.3.1')).toEqual({});
    expect(inertProps(false, '19.0.0')).toEqual({});
  });

  it(`renders the inert attribute on the running React (${version}) and drops it when off`, () => {
    const { rerender } = render(<div data-testid="panel" {...inertProps(true)} />);
    expect(screen.getByTestId('panel')).toHaveAttribute('inert');
    rerender(<div data-testid="panel" {...inertProps(false)} />);
    expect(screen.getByTestId('panel')).not.toHaveAttribute('inert');
  });
});
