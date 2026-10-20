import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { FlatButton } from '../components/FlatButton';
import { LinkButton } from '../components/LinkButton';
import { CloseButton } from '../internal/CloseButton';
import styles from '@orvain/styles/components/FlatButton/FlatButton.module.css';
import linkStyles from '@orvain/styles/components/LinkButton/LinkButton.module.css';
import { closeButton as x, flatButton as c, linkButton as l } from '../../../../tests/cases/FlatButton';
import { axe, cls } from './utils';

describe(c.name, () => {
  it(c.role, () => {
    render(<FlatButton label="Save" />);
    const button = screen.getByRole('button', { name: 'Save' });
    expect(button).toHaveAttribute('type', 'button');
  });

  it(c.variant, () => {
    render(<FlatButton label="Go" variant="secondary" intent="error" pill size="sm" />);
    const button = screen.getByRole('button', { name: 'Go' });
    expect(button).toHaveClass(cls(styles, 'variantSecondary'), cls(styles, 'intentError'), cls(styles, 'pill'));
    expect(button).not.toHaveClass(cls(styles, 'variantPrimary'));
    expect(button).toHaveAttribute('data-size', 'sm');
  });

  it(c.iconOnly, () => {
    render(<FlatButton label="Open menu" iconOnly />);
    const button = screen.getByRole('button', { name: 'Open menu' });
    expect(button).toHaveClass(cls(styles, 'iconOnly'));
    expect(button).not.toHaveTextContent('Open menu');
  });

  it(c.click, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(c.keyboard, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" onClick={onClick} />);
    await userEvent.tab();
    expect(screen.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard(' ');
    expect(onClick).toHaveBeenCalledTimes(2);
  });

  it(c.disabled, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" disabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toBeDisabled();
    // The stylesheet sets pointer-events: none; skip that check to prove native disabled blocks the click too.
    await userEvent.setup({ pointerEventsCheck: 0 }).click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.loading, async () => {
    const onClick = vi.fn();
    render(<FlatButton label="Save" loading onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).not.toBeDisabled();
    await userEvent.tab();
    expect(button).toHaveFocus();
    fireEvent.click(button);
    await userEvent.keyboard('{Enter}');
    expect(onClick).not.toHaveBeenCalled();
  });

  it(c.elementRef, () => {
    const button = createRef<HTMLButtonElement>();
    const link = createRef<HTMLButtonElement>();
    render(
      <>
        <FlatButton ref={button} label="Save" />
        <FlatButton ref={link} label="Docs" href="/docs" />
      </>,
    );
    expect(button.current).toBe(screen.getByRole('button'));
    expect(link.current).toBe(screen.getByRole('link'));
  });

  it(c.axe, async () => {
    const { container } = render(
      <>
        <FlatButton label="Save" />
        <FlatButton label="Menu" iconOnly />
        <FlatButton label="Busy" loading />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(l.name, () => {
  it(l.asButton, () => {
    render(<LinkButton label="Learn more" />);
    expect(screen.getByRole('button', { name: 'Learn more' })).toHaveAttribute('type', 'button');
  });

  it(l.asLink, () => {
    render(<LinkButton label="Docs" href="/docs" />);
    expect(screen.getByRole('link', { name: 'Docs' })).toHaveAttribute('href', '/docs');
  });

  it(l.click, async () => {
    const onClick = vi.fn();
    render(<LinkButton label="Learn more" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it(l.disabledButton, async () => {
    const onClick = vi.fn();
    render(<LinkButton label="Learn more" disabled onClick={onClick} />);
    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAttribute('tabindex', '-1');
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(l.disabledLink, async () => {
    const onClick = vi.fn();
    render(<LinkButton label="Docs" href="/docs" disabled onClick={onClick} />);
    const link = screen.getByRole('link', { name: 'Docs' });
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    fireEvent.click(link);
    expect(onClick).not.toHaveBeenCalled();
  });

  it(l.intent, () => {
    render(<LinkButton label="Delete" intent="error" defaultUnderline />);
    expect(screen.getByRole('button')).toHaveClass(cls(linkStyles, 'intentError'), cls(linkStyles, 'underline'));
  });

  it(l.elementRef, () => {
    const button = createRef<HTMLButtonElement | HTMLAnchorElement>();
    const link = createRef<HTMLButtonElement | HTMLAnchorElement>();
    render(
      <>
        <LinkButton ref={button} label="More" />
        <LinkButton ref={link} label="Docs" href="/docs" />
      </>,
    );
    expect(button.current).toBe(screen.getByRole('button'));
    expect(link.current).toBe(screen.getByRole('link'));
  });

  it(l.axe, async () => {
    const { container } = render(
      <>
        <LinkButton label="Action" />
        <LinkButton label="Docs" href="/docs" />
        <LinkButton label="Off" href="/docs" disabled />
      </>,
    );
    expect(await axe(container)).toHaveNoViolations();
  });
});

describe(x.name, () => {
  it(x.elementRef, () => {
    const close = createRef<HTMLButtonElement>();
    render(<CloseButton ref={close} />);
    expect(close.current).toBe(screen.getByRole('button', { name: 'Close' }));
  });
});
