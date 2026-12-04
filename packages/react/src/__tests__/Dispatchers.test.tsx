import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';
import { BreadcrumbItem } from '../components/BreadcrumbItem';
import { Tag } from '../components/Tag';
import { TextArea } from '../components/TextArea';
import { dispatchers as c } from '../../../../tests/cases/Dispatchers';

const cases: Array<[string, ReactElement]> = [
  ['TextArea v1', <TextArea variant="v1" aria-label="Note" />],
  ['TextArea v2', <TextArea variant="v2" aria-label="Note" />],
  ['TextArea v3', <TextArea variant="v3" aria-label="Note" />],
  ['Tag v1', <Tag variant="v1">Tag</Tag>],
  ['BreadcrumbItem v2', <BreadcrumbItem variant="v2" label="Home" />],
];

describe(c.name, () => {
  it.each(cases)(`${c.noDiscriminatorAttr} (%s)`, (_name, element) => {
    const { container } = render(element);
    expect(container.firstElementChild).not.toBeNull();
    expect(container.querySelector('[variant], [kind], [orientation]')).toBeNull();
  });

});
