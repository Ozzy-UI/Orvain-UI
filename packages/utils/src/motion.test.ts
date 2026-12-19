/* eslint-disable @typescript-eslint/no-explicit-any -- token JSON is read untyped */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { MOTION_FALLBACK, changedDigits, motionDir, timeToMs } from './motion';

const here = dirname(fileURLToPath(import.meta.url));
const tokens: any = JSON.parse(readFileSync(resolve(here, '../../tokens/src/motion.json'), 'utf8')).motion;
const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

describe('motion helpers', () => {
  it('keeps every fallback in step with the motion tokens', () => {
    for (const [name, value] of Object.entries(MOTION_FALLBACK)) {
      const [group, key] = name.split(/-(.+)/) as [string, string];
      const camel = key.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
      expect(tokens[group][camel]?.value, name).toBe(value);
    }
    for (const step of Object.keys(tokens.duration)) expect(MOTION_FALLBACK).toHaveProperty(`duration-${kebab(step)}`);
    for (const curve of Object.keys(tokens.easing)) expect(MOTION_FALLBACK).toHaveProperty(`easing-${kebab(curve)}`);
  });

  it('reads CSS times in ms', () => {
    expect(timeToMs('250ms')).toBe(250);
    expect(timeToMs('0.25s')).toBe(250);
    expect(timeToMs('')).toBeNaN();
  });

  it('marks only the digits that changed, from the right', () => {
    expect(changedDigits('$1,240', '$1,250')).toEqual([false, false, false, false, true, false]);
    expect(changedDigits('99', '100')).toEqual([true, true, true]);
  });

  it('points the motion the way the value moved', () => {
    expect(motionDir(5, 3)).toBe(1);
    expect(motionDir(2, 3)).toBe(-1);
  });
});
