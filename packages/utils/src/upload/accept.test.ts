import { describe, expect, it } from 'vitest';
import { fileMatchesAccept } from './accept';

const file = (name: string, type: string) => ({ name, type });

describe('fileMatchesAccept', () => {
  it('allows everything without an accept string', () => {
    expect(fileMatchesAccept(file('a.exe', ''), undefined)).toBe(true);
    expect(fileMatchesAccept(file('a.exe', ''), ' , ')).toBe(true);
  });

  it('matches extensions, wildcards and exact types, ignoring case', () => {
    expect(fileMatchesAccept(file('Report.PDF', ''), '.pdf')).toBe(true);
    expect(fileMatchesAccept(file('a.png', 'image/png'), 'image/*')).toBe(true);
    expect(fileMatchesAccept(file('a.mp4', 'video/mp4'), 'image/*, video/mp4')).toBe(true);
    expect(fileMatchesAccept(file('a.mp3', 'audio/mpeg'), 'image/*,.pdf')).toBe(false);
  });
});
