import { createRef } from 'react';
import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { iconClock } from '@orvain/icons';
import { KeyValueItem, KeyValueList } from '../components/KeyValueList';
import styles from '@orvain/styles/components/KeyValueList/KeyValueList.module.css';
import { keyValueList as c } from '../../../../tests/cases/KeyValueList';

const PAIRS = [
  { label: 'Gate', value: 'B12' },
  { label: 'Seat', value: '14A' },
  { label: 'Boarding', value: '09:40' },
];

describe(c.name, () => {
  it(c.semantics, () => {
    const { container } = render(
      <KeyValueList>
        <KeyValueItem label="Gate">B12</KeyValueItem>
      </KeyValueList>,
    );
    const dl = container.querySelector('dl')!;
    const item = dl.firstElementChild!;
    expect(item.tagName).toBe('DIV');
    expect([...item.children].map((e) => e.tagName)).toEqual(['DT', 'DD']);
    expect(item.querySelector('dt')).toHaveTextContent('Gate');
    expect(item.querySelector('dd')).toHaveTextContent('B12');
  });

  it(c.defaults, () => {
    const { container } = render(<KeyValueList items={PAIRS} />);
    const dl = container.querySelector('dl')!;
    expect(dl).toHaveClass(styles.root!, styles.stacked!, styles.md!);
    expect(dl).not.toHaveClass(styles.valueFirst!);
  });

  it(c.props, () => {
    const { container, rerender } = render(<KeyValueList layout="table" size="sm" items={PAIRS} />);
    expect(container.querySelector('dl')).toHaveClass(styles.table!, styles.sm!);
    rerender(<KeyValueList size="lg" valueFirst columns={3} items={PAIRS} />);
    expect(container.querySelector('dl')).toHaveClass(styles.stacked!, styles.lg!, styles.valueFirst!, styles.cols3!);
    rerender(<KeyValueList columns="auto" items={PAIRS} />);
    expect(container.querySelector('dl')).toHaveClass(styles.colsAuto!);
  });

  it(c.items, () => {
    const { container } = render(<KeyValueList layout="inline" items={PAIRS} />);
    expect([...container.querySelectorAll('dt')].map((e) => (e.firstElementChild?.firstElementChild ?? e).textContent)).toEqual(['Gate', 'Seat', 'Boarding']);
    expect([...container.querySelectorAll('dd')].map((e) => e.textContent)).toEqual(['B12', '14A', '09:40']);
  });

  it(c.icon, () => {
    const { container } = render(
      <KeyValueList layout="table">
        <KeyValueItem icon={iconClock} label="Time">10:30</KeyValueItem>
        <KeyValueItem label="Room">4B</KeyValueItem>
      </KeyValueList>,
    );
    const [withIcon, plain] = [...container.querySelectorAll('dt')];
    expect(withIcon).toHaveClass(styles.withIcon!);
    expect(withIcon!.querySelector('svg')).not.toBeNull();
    expect(withIcon).toHaveTextContent('Time');
    expect(plain).not.toHaveClass(styles.withIcon!);
    expect(plain!.querySelector('svg')).toBeNull();
  });

  it(c.richLabel, () => {
    const { container } = render(
      <KeyValueList>
        <KeyValueItem
          label={
            <>
              <b>Serves</b> people
            </>
          }
        >
          4
        </KeyValueItem>
      </KeyValueList>,
    );
    const dt = container.querySelector('dt')!;
    expect(dt.querySelector('b')).toHaveTextContent('Serves');
    expect(dt).toHaveTextContent('Serves people');
  });

  it(c.passThrough, () => {
    const { container } = render(
      <KeyValueList className="mine" data-list="">
        <KeyValueItem className="row" data-bad="" label="Tests">
          3 failing
        </KeyValueItem>
      </KeyValueList>,
    );
    const dl = container.querySelector('dl')!;
    expect(dl).toHaveClass('mine', styles.root!);
    expect(dl).toHaveAttribute('data-list');
    const item = dl.firstElementChild!;
    expect(item).toHaveClass('row', styles.item!);
    expect(item).toHaveAttribute('data-bad');
  });

  it(c.sizeXl, () => {
    const { container } = render(<KeyValueList size="xl" valueFirst items={PAIRS} />);
    expect(container.querySelector('dl')).toHaveClass(styles.xl!, styles.valueFirst!);
  });

  it(c.loading, () => {
    const { container, rerender } = render(<KeyValueList loading items={PAIRS} />);
    const dl = container.querySelector('dl')!;
    expect(dl).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('dd [data-shape="text"]')).toHaveLength(3);
    expect(container.querySelector('dd')).not.toHaveTextContent('B12');
    rerender(<KeyValueList items={PAIRS} />);
    expect(dl).not.toHaveAttribute('aria-busy');
    expect(container.querySelector('[data-shape="text"]')).toBeNull();
  });

  it(c.empty, () => {
    const { container, rerender } = render(
      <KeyValueList>
        <KeyValueItem label="A">{null}</KeyValueItem>
        <KeyValueItem label="B">{''}</KeyValueItem>
        <KeyValueItem label="C">0</KeyValueItem>
      </KeyValueList>,
    );
    const [a, b, z] = [...container.querySelectorAll('dd')];
    expect(a).toHaveTextContent('—');
    expect(a).toHaveClass(styles.empty!);
    expect(b).toHaveTextContent('—');
    expect(z).toHaveTextContent('0');
    expect(z).not.toHaveClass(styles.empty!);
    rerender(<KeyValueList emptyValue="n/a" items={[{ label: 'A', value: undefined }]} />);
    expect(container.querySelector('dd')).toHaveTextContent('n/a');
  });

  it(c.richSlots, () => {
    const { container } = render(
      <KeyValueList items={[{ label: <b>Rich</b>, value: <i>value</i> }]} />,
    );
    expect(container.querySelector('dt b')).toHaveTextContent('Rich');
    expect(container.querySelector('dd i')).toHaveTextContent('value');
  });

  it(c.keyFallback, () => {
    const { container } = render(
      <KeyValueList items={[{ label: <b>One</b>, value: '1' }, { label: <b>Two</b>, value: '2' }]} />,
    );
    expect(container.querySelectorAll('dt')).toHaveLength(2);
  });

  it(c.expose, () => {
    const ref = createRef<HTMLDListElement>();
    const { container } = render(<KeyValueList ref={ref} items={PAIRS} />);
    expect(ref.current).toBe(container.querySelector('dl'));
  });
});
