import { describe, expect, it } from 'vitest';
import { figureParts } from '@orvain/utils';
import { tableCells as c } from '../../../../tests/cases/TableCells';

describe(c.name, () => {
  it(c.figureParts, () => {
    expect(figureParts(-1284.5, { currency: 'USD' })).toEqual({ sign: '−', direction: -1, prefix: '$', whole: '1,284', fraction: '.50', suffix: '' });
    expect(figureParts(1284, { signed: true })).toMatchObject({ sign: '+', whole: '1,284', fraction: '' });
    expect(figureParts('$1,284.00')).toMatchObject({ sign: '', prefix: '$', whole: '1,284', fraction: '.00' });
    expect(figureParts('-4.2%')).toMatchObject({ sign: '−', whole: '4', fraction: '.2', suffix: '%' });
    expect(figureParts('+4.2%')).toMatchObject({ sign: '+', direction: 1 });
    expect(figureParts('5.8 mmol/L')).toMatchObject({ whole: '5', fraction: '.8', suffix: ' mmol/L' });
    expect(figureParts(12480.32, { locale: 'fr-FR', currency: 'EUR' })).toMatchObject({ fraction: ',32', direction: 1 });
    expect(figureParts(0, { signed: true })).toMatchObject({ sign: '', direction: 0 });
    expect(figureParts('n/a')).toMatchObject({ prefix: 'n/a', whole: '', direction: 0 });
  });

});
