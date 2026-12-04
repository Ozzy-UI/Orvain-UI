import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Accordion, AccordionSection } from '../components/Accordion';
import { iconLock } from '@orvain/icons';
import styles from '@orvain/styles/components/Accordion/Accordion.module.css';
import { accordion as c } from '../../../../tests/cases/Accordion';

const ITEMS = [
  { id: 'a', title: 'Alpha', body: 'First answer' },
  { id: 'b', title: 'Beta', body: ['Second', 'answer'] },
  { id: 'c', title: 'Gamma', body: 'Third', disabled: true, note: 'On Business' },
];

const header = (name: string) => screen.getByRole('button', { name: new RegExp(name) });

describe(c.name, () => {
  it(c.semantics, () => {
    const { container } = render(<Accordion items={ITEMS} />);
    const h3 = container.querySelector('h3')!;
    const button = h3.querySelector('button')!;
    expect(button).toHaveAttribute('aria-expanded', 'false');
    const region = container.querySelector(`#${CSS.escape(button.getAttribute('aria-controls')!)}`)!;
    expect(region).toHaveAttribute('role', 'region');
    expect(region).toHaveAttribute('aria-labelledby', button.id);
  });

  it(c.defaults, () => {
    const { container } = render(<Accordion items={ITEMS} />);
    expect(container.querySelectorAll('[aria-expanded="true"]')).toHaveLength(0);
    expect(container.firstElementChild).not.toHaveClass(styles.plus!);
    fireEvent.click(header('Alpha'));
    fireEvent.click(header('Beta'));
    expect(container.querySelectorAll('[aria-expanded="true"]')).toHaveLength(2);
  });

  it(c.toggle, () => {
    render(<Accordion items={ITEMS} />);
    fireEvent.click(header('Alpha'));
    expect(header('Alpha')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(header('Alpha'));
    expect(header('Alpha')).toHaveAttribute('aria-expanded', 'false');
  });

  it(c.single, () => {
    render(<Accordion items={ITEMS} type="single" />);
    fireEvent.click(header('Alpha'));
    fireEvent.click(header('Beta'));
    expect(header('Alpha')).toHaveAttribute('aria-expanded', 'false');
    expect(header('Beta')).toHaveAttribute('aria-expanded', 'true');
  });

  it(c.defaultOpen, () => {
    render(<Accordion items={ITEMS} defaultOpen={['b']} />);
    expect(header('Beta')).toHaveAttribute('aria-expanded', 'true');
    expect(header('Alpha')).toHaveAttribute('aria-expanded', 'false');
  });

  it(c.controlled, () => {
    const onChange = vi.fn();
    const { rerender } = render(<Accordion items={ITEMS} open={['a']} onChange={onChange} />);
    fireEvent.click(header('Beta'));
    expect(onChange).toHaveBeenCalledWith(['a', 'b']);
    expect(header('Beta')).toHaveAttribute('aria-expanded', 'false');
    rerender(<Accordion items={ITEMS} open={['a', 'b']} onChange={onChange} />);
    expect(header('Beta')).toHaveAttribute('aria-expanded', 'true');
  });

  it(c.disabled, () => {
    render(<Accordion items={ITEMS} />);
    const gamma = header('Gamma');
    expect(gamma).toHaveTextContent('On Business');
    expect(gamma).toHaveAttribute('aria-disabled', 'true');
    expect(gamma).not.toBeDisabled();
    fireEvent.click(gamma);
    expect(gamma).toHaveAttribute('aria-expanded', 'false');
  });

  it(c.keyboard, () => {
    render(<Accordion items={ITEMS} />);
    header('Alpha').focus();
    fireEvent.keyDown(header('Alpha'), { key: 'ArrowDown' });
    expect(header('Beta')).toHaveFocus();
    fireEvent.keyDown(header('Beta'), { key: 'End' });
    expect(header('Gamma')).toHaveFocus();
    fireEvent.keyDown(header('Gamma'), { key: 'Home' });
    expect(header('Alpha')).toHaveFocus();
    fireEvent.keyDown(header('Alpha'), { key: 'ArrowUp' });
    expect(header('Gamma')).toHaveFocus();
  });

  it(c.plusMark, () => {
    const { container } = render(<Accordion items={ITEMS} mark="plus" />);
    expect(container.firstElementChild).toHaveClass(styles.plus!);
    expect(container.querySelector(`.${styles.plusMinus}`)).not.toBeNull();
    expect(container.querySelector(`.${styles.chevron}`)).toBeNull();
  });

  it(c.paragraphs, () => {
    const { container } = render(<Accordion items={ITEMS} defaultOpen={['b']} />);
    expect([...container.querySelectorAll(`.${styles.para}`)].map((p) => p.textContent).slice(1, 3)).toEqual(['Second', 'answer']);
  });

  it(c.sections, () => {
    const onChange = vi.fn();
    render(
      <Accordion type="single" defaultOpen={['one']} onChange={onChange}>
        <AccordionSection value="one" title="One">First</AccordionSection>
        <AccordionSection value="two" title="Two">Second</AccordionSection>
      </Accordion>,
    );
    expect(header('One')).toHaveAttribute('aria-expanded', 'true');
    fireEvent.click(header('Two'));
    expect(onChange).toHaveBeenCalledWith(['two']);
    expect(header('One')).toHaveAttribute('aria-expanded', 'false');
    expect(header('Two')).toHaveAttribute('aria-expanded', 'true');
    header('One').focus();
    fireEvent.keyDown(header('One'), { key: 'ArrowDown' });
    expect(header('Two')).toHaveFocus();
  });

  it(c.slots, () => {
    const { container } = render(
      <AccordionSection title="Billing" lead={<i data-testid="lead" />} meta={<b>3 min read</b>} trailing={<em>$12</em>} defaultOpen>
        <table>
          <tbody>
            <tr>
              <td>Rich</td>
            </tr>
          </tbody>
        </table>
      </AccordionSection>,
    );
    const button = header('Billing');
    expect(button.querySelector(`.${styles.lead} [data-testid="lead"]`)).not.toBeNull();
    expect(button.querySelector(`.${styles.meta}`)).toHaveTextContent('3 min read');
    expect(button.querySelector(`.${styles.trailing}`)).toHaveTextContent('$12');
    expect(container.querySelector(`.${styles.content} table`)).not.toBeNull();
    expect(container.querySelector(`.${styles.para}`)).toBeNull();
  });

  it(c.marks, () => {
    const { container, rerender } = render(<AccordionSection title="A" mark="plusMinus" markFace="soft" />);
    expect(container.querySelector(`.${styles.mark}`)).toHaveClass(styles.soft!);
    expect(container.querySelector(`.${styles.plusMinus}`)).toHaveClass(styles.turn!);
    expect(container.firstElementChild).not.toHaveClass(styles.round!);
    rerender(<AccordionSection title="A" mark="none" />);
    expect(container.querySelector(`.${styles.mark}`)).toBeNull();
    rerender(<AccordionSection title="A" mark="none" markIcon={iconLock} />);
    expect(container.querySelector(`.${styles.mark} svg`)).not.toBeNull();
    expect(container.querySelector(`.${styles.chevron}`)).toBeNull();
  });

  it(c.markStart, () => {
    const { container } = render(<AccordionSection title="A" mark="plusMinus" markPosition="start" />);
    const button = container.querySelector('button')!;
    expect(button.firstElementChild).toHaveClass(styles.lead!);
    expect(button.firstElementChild!.querySelector(`.${styles.mark}`)).not.toBeNull();
    expect(button.lastElementChild).toHaveClass(styles.text!);
  });

  it(c.rail, () => {
    const { container } = render(<AccordionSection title="A" rail lead="1" />);
    const item = container.firstElementChild!;
    expect(item).toHaveClass(styles.rail!);
    expect(item).toHaveClass(styles.alignStart!);
    expect(container.querySelector(`.${styles.lead} > .${styles.node}`)).toHaveTextContent('1');
    expect(item.lastElementChild).toHaveClass(styles.thread!);
    expect(item.lastElementChild).toHaveAttribute('aria-hidden', 'true');
  });

  it(c.standalone, () => {
    const onToggle = vi.fn();
    const { rerender } = render(<AccordionSection title="Own" onToggle={onToggle} />);
    fireEvent.click(header('Own'));
    expect(onToggle).toHaveBeenCalledWith(true);
    expect(header('Own')).toHaveAttribute('aria-expanded', 'true');
    rerender(<AccordionSection title="Own" open={false} onToggle={onToggle} />);
    expect(header('Own')).toHaveAttribute('aria-expanded', 'false');
    fireEvent.click(header('Own'));
    expect(onToggle).toHaveBeenLastCalledWith(true);
    expect(header('Own')).toHaveAttribute('aria-expanded', 'false');
  });

  it(c.elements, () => {
    const { container } = render(<AccordionSection as="article" headingLevel={4} title="A" headerProps={{ 'data-faq-header': '', 'aria-description': 'Two minutes' }} divider={false} />);
    expect(container.firstElementChild!.tagName).toBe('ARTICLE');
    expect(container.firstElementChild).toHaveClass(styles.flat!);
    const button = container.querySelector('h4 > button')!;
    expect(button).toHaveAttribute('data-faq-header', '');
    expect(button).toHaveAttribute('aria-description', 'Two minutes');
    expect(button).toHaveAttribute('data-accordion-header', '');
  });

  it(c.customHeader, () => {
    const { container } = render(
      <AccordionSection open headerId="own-h" panelId="own-p" header={<button type="button" id="own-h" aria-expanded aria-controls="own-p">Own header</button>}>
        Body
      </AccordionSection>,
    );
    expect(container.querySelectorAll('button')).toHaveLength(1);
    expect(container.querySelector('h3 > #own-h')).not.toBeNull();
    const region = container.querySelector('#own-p')!;
    expect(region).toHaveAttribute('role', 'region');
    expect(region).toHaveAttribute('aria-labelledby', 'own-h');
  });
});
