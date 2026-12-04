import { describe, expect, it } from 'vitest';
import { faqCodeLines } from './faq';

describe('faqCodeLines', () => {
  it('splits the coloured runs into one row per line, a final newline adding no empty row', () => {
    expect(faqCodeLines('npm install "orvain"\n\ncd app\n')).toEqual([
      [
        { content: 'npm', type: 'keyword' },
        { content: ' install ', type: 'plain' },
        { content: '"orvain"', type: 'string' },
      ],
      [],
      [{ content: 'cd', type: 'keyword' }, { content: ' app', type: 'plain' }],
    ]);
  });
});
