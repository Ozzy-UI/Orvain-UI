import { describe, expect, it } from 'vitest';
import { tableDate, tableFileSize, tableSlug, tableUploadLine, tableUploadStep } from '@orvain/utils';

describe('file helpers of the table engine', () => {
  it('formats dates, sizes and link slugs', () => {
    expect(tableDate('2026-10-12')).toBe('12 Oct 2026');
    expect(tableDate('2026-01-03')).toBe('3 Jan 2026');
    expect(tableFileSize(1.84)).toBe('1.8 MB');
    expect(tableFileSize(0.64)).toBe('640 KB');
    expect(tableFileSize(0)).toBe('1 KB');
    expect(tableSlug('Q3 financial report, final!')).toBe('q3-financial-report-final');
    expect(tableSlug('A'.repeat(60)).length).toBe(40);
  });

  it('writes the uploading line with one unit', () => {
    expect(tableUploadLine([{ mb: 3, pct: 50 }, { mb: 5, pct: 38 }])).toBe('Uploading 2 files · 3.4 of 8 MB');
    expect(tableUploadLine([{ mb: 0.5, pct: 40 }])).toBe('Uploading 1 file · 200 of 500 KB');
  });

  it('steps an upload forward, slower for big files, and stops at 100', () => {
    expect(tableUploadStep(0, 1, 0)).toBe(6);
    expect(tableUploadStep(0, 0.01, 1)).toBeGreaterThan(tableUploadStep(0, 400, 1));
    expect(tableUploadStep(98, 1, 1)).toBe(100);
  });
});
