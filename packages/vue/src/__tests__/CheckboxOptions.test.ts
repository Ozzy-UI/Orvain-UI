import { render, screen } from '@testing-library/vue';
import userEvent from '@testing-library/user-event';
import { defineComponent, h } from 'vue';
import { describe, expect, it } from 'vitest';
import Checkbox from '../components/Checkbox/Checkbox.vue';
import styles from '@orvain/styles/components/Checkbox/Checkbox.module.css';
import { checkboxOptions as c } from '../../../../tests/cases/CheckboxOptions';
import { axe } from './utils';

describe(c.name, () => {
  it(c.size18, () => {
    render(Checkbox, { props: { size: 18, brand: true }, attrs: { 'aria-label': 'Pick' } });
    const root = screen.getByRole('checkbox').parentElement!;
    expect(root).toHaveAttribute('data-size', '18');
    expect(root.querySelector(`.${styles.glyph18}`)).not.toBeNull();
    expect(root.querySelector(`.${styles.iconCheck}`)).toBeNull();
  });

  it(c.decorative, () => {
    const { container } = render(Checkbox, {
      props: { decorative: true, size: 18, brand: true, checked: true, disabled: true, readOnly: true },
    });
    expect(container.querySelector('input')).toBeNull();
    expect(screen.queryByRole('checkbox')).toBeNull();
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute('aria-hidden', 'true');
    expect(root).toHaveAttribute('data-decorative', 'true');
    expect(root).toHaveAttribute('data-checked', 'true');
    expect(root).toHaveAttribute('data-disabled', 'true');
    expect(root).toHaveAttribute('data-readonly', 'true');
    expect(root).not.toHaveAttribute('tabindex');
  });

  it(c.decorativeMixed, () => {
    const { container } = render(Checkbox, { props: { decorative: true, checked: true, indeterminate: true } });
    const root = container.firstElementChild!;
    expect(root).toHaveAttribute('data-indeterminate', 'true');
    expect(root).not.toHaveAttribute('data-checked');
  });

  it(c.decorative16, () => {
    const Host = defineComponent({
      render: () =>
        h('div', { role: 'listbox', 'aria-label': 'Pick' }, [
          h('div', { role: 'option', 'aria-selected': 'true', tabindex: -1 }, [
            h(Checkbox, { decorative: true, brand: true, checked: true }),
            'One',
          ]),
        ]),
    });
    render(Host);
    const root = screen.getByRole('option').firstElementChild!;
    expect(root).toHaveAttribute('data-decorative', 'true');
    expect(root).not.toHaveAttribute('data-size');
    expect(root).toHaveAttribute('data-checked', 'true');
    expect(root.querySelector(`.${styles.iconCheck}`)).not.toBeNull();
  });

  it(c.readOnly, async () => {
    const { emitted } = render(Checkbox, {
      props: { readOnly: true, defaultChecked: true },
      attrs: { 'aria-label': 'Locked' },
    });
    const box = screen.getByRole('checkbox');
    expect(box).toHaveAttribute('aria-readonly', 'true');
    expect(box).not.toBeDisabled();
    await userEvent.click(box);
    expect(box).toBeChecked();
    expect(emitted('update:checked')).toBeUndefined();
  });

  it(c.hitArea, () => {
    render(Checkbox, { props: { hitArea: 'large', size: 18, indeterminate: true }, attrs: { 'aria-label': 'Select row' } });
    const root = screen.getByRole('checkbox').parentElement!;
    expect(root).toHaveAttribute('data-hit-area', 'large');
    expect(screen.getByRole('checkbox')).toBePartiallyChecked();
  });

  it(c.label, async () => {
    render(Checkbox, { props: { label: 'Email me' } });
    const box = screen.getByRole('checkbox', { name: 'Email me' });
    await userEvent.click(screen.getByText('Email me'));
    expect(box).toBeChecked();
  });

  it(c.description, () => {
    render(Checkbox, { props: { label: 'Digest', description: 'Once a week', ariaDescribedby: 'extra' } });
    const box = screen.getByRole('checkbox', { name: 'Digest' });
    const ids = box.getAttribute('aria-describedby')!.split(' ');
    expect(ids[0]).toBe('extra');
    expect(document.getElementById(ids[1]!)).toHaveTextContent('Once a week');
  });

  it(c.labelPlacement, () => {
    const { container } = render(Checkbox, { props: { label: 'Left', labelPlacement: 'start' } });
    expect(container.firstElementChild).toHaveAttribute('data-label-placement', 'start');
  });

  it(c.axe, async () => {
    const Host = defineComponent({
      render: () =>
        h('div', { role: 'group', 'aria-label': 'Options' }, [
          h(Checkbox, { size: 18, defaultChecked: true, 'aria-label': 'Eighteen' }),
          h(Checkbox, { hitArea: 'large', 'aria-label': 'Row' }),
          h(Checkbox, { readOnly: true, defaultChecked: true, 'aria-label': 'Locked' }),
          h(Checkbox, { label: 'Labelled', description: 'With a description' }),
          h('div', { role: 'checkbox', 'aria-checked': 'true', tabindex: 0, 'aria-label': 'Row with mark' }, [
            h(Checkbox, { decorative: true, size: 18, brand: true, checked: true }),
          ]),
        ]),
    });
    const { container } = render(Host);
    expect(await axe(container)).toHaveNoViolations();
  });
});
