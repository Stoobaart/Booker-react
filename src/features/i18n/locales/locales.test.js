import locales from '.';
import storyVars from '../data/storyVars';
import { LANGUAGES } from '../data/languages';
import { lookup } from '../utils/translate';

// Every "a.b.c" path to a string in a locale
const keysOf = (node, prefix = '') =>
  typeof node === 'string'
    ? [prefix]
    : Object.entries(node).flatMap(([key, value]) => keysOf(value, prefix ? `${prefix}.${key}` : key));

const placeholders = (text) => [...text.matchAll(/\{(\w+)\}/g)].map(([, name]) => name).sort();

const english = locales.en;
const englishKeys = keysOf(english).filter((key) => !key.startsWith('facts.'));

// The same in Italian on purpose: names, brands, and words Italian borrows from English
const SAME_IN_ITALIAN = new Set([
  'ui.laptop.password',
  'ui.tutorial.dialog',
  'ui.tutorial.progress',
  'ui.tutorial.no',
  'ui.backgrounds.platform',
  'investigations.great-portland-street.name',
  'items.banana.name',
  'scenes.platform.newspaper.title',
  'scenes.bedroom.computer.name',
  'notes.flat-bedroom-computer.title',
  'npcs.neighbour.show-pill-bottle.revealed.2',
]);

describe.each(LANGUAGES.map(({ id }) => id).filter((id) => id !== 'en'))('the %s locale', (language) => {
  const locale = locales[language];

  it('has every English key, so nothing falls back to English', () => {
    expect(englishKeys.filter((key) => lookup(locale, key) === undefined)).toEqual([]);
  });

  it('has no keys English lacks, which nothing would show', () => {
    expect(keysOf(locale).filter((key) => lookup(english, key) === undefined)).toEqual([]);
  });

  it('puts in the same names and numbers as the English, every one', () => {
    const mismatched = englishKeys.filter((key) => {
      const text = lookup(locale, key);
      return text !== undefined && placeholders(text).join() !== placeholders(lookup(english, key)).join();
    });
    expect(mismatched).toEqual([]);
  });

  it('translates everything but the names and borrowings listed as the same', () => {
    const same = englishKeys.filter((key) => lookup(locale, key) === lookup(english, key) && !SAME_IN_ITALIAN.has(key));
    expect(same).toEqual([]);
  });

  it('writes its own dates, sums and job titles', () => {
    expect(Object.keys(locale.facts).sort()).toEqual(Object.keys(english.facts).sort());
  });
});

describe('the story text', () => {
  // Filled in by the component showing them, not by the story's facts
  const UI_VARS = new Set(['name', 'title', 'from', 'to', 'number', 'total', 'query']);
  const known = new Set([...Object.keys(storyVars), ...Object.keys(english.facts)]);

  it.each(LANGUAGES.map(({ id }) => id))('only puts in facts the story has (%s)', (language) => {
    const unknown = keysOf(locales[language])
      .filter((key) => !key.startsWith('facts.'))
      .flatMap((key) => placeholders(lookup(locales[language], key)).map((name) => [key, name]))
      .filter(([key, name]) => !known.has(name) && !(key.startsWith('ui.') && UI_VARS.has(name)));
    expect(unknown).toEqual([]);
  });

  it('keeps the clue in the boy\'s name: the laptop password and his initial on the calendar', () => {
    for (const { id } of LANGUAGES) {
      expect(lookup(locales[id], 'notes.flat-kitchen-son-sam.title')).toContain('{son}');
      expect(lookup(locales[id], 'scenes.kitchen.calendar.lines.1')).toMatch(/\bS\./);
    }
  });

  it("doesn't let the neighbour name the boy before she's won round", () => {
    const beforeTheSlip = ['account', 'their-friendship', 'recent-behaviour', 'work', 'family'];
    for (const { id } of LANGUAGES) {
      const said = beforeTheSlip.flatMap((option) => keysOf(locales[id].npcs.neighbour[option]).map((key) => lookup(locales[id].npcs.neighbour[option], key)));
      expect(said.join(' ')).not.toMatch(/\{son\}/);
    }
  });
});
