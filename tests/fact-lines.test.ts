import { describe, expect, it } from 'vitest';
import { factLines } from '@/components/club-site/evening/fact-lines';

describe('factLines', () => {
  it('puts one language on a line, with her level aside', () => {
    expect(factLines('Portuguese (first language), Spanish (fluent)')).toEqual([{ text: 'Portuguese', aside: 'first language' }, { text: 'Spanish', aside: 'fluent' }]);
  });
  it('keeps brackets and decimal numbers whole', () => {
    expect(factLines('German (basic, learning), 1,63 m')).toEqual([{ text: 'German', aside: 'basic, learning' }, { text: '1,63 m' }]);
  });
  it('leaves a single value as it is', () => {
    expect(factLines('Brazil')).toEqual([{ text: 'Brazil' }]);
  });
});
