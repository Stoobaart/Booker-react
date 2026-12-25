import { LANGUAGES } from './languages';
import locales from '../locales';
import { lookup } from '../utils/translate';

// Every data file in the game: the text in them must be locale keys, each with words in every language
const modules = import.meta.glob(['/src/features/**/data/*.js', '!/src/**/*.test.js'], { eager: true });

const TEXT_FIELDS = new Set(['line', 'text', 'title', 'name', 'description', 'unknownName', 'headline', 'body', 'day', 'date', 'replies']);
// Not shown to the player: animation names, an exit's labels (NavigationItem never shows them), the dev-only start points.
// Nor the names printed on things (the neighbour's "Mrs"), the same in every language.
const SKIP = new Set(['spriteSheet', 'idle', 'actions', 'photograph', 'walk', 'LANGUAGES', 'neighbour']);
const EXIT_LABELS = new Set(['name', 'description']);

const textIn = (value, field, path, found = [], inExits = false) => {
  if (typeof value === 'string') {
    if (TEXT_FIELDS.has(field) && !(inExits && EXIT_LABELS.has(field))) found.push([path, value]);
  } else if (Array.isArray(value)) {
    value.forEach((item, i) => textIn(item, field, `${path}[${i}]`, found, inExits));
  } else if (value && typeof value === 'object') {
    Object.entries(value).forEach(([key, item]) =>
      !SKIP.has(key) && textIn(item, key, `${path}.${key}`, found, inExits || key === 'exits'));
  }
  return found;
};

const allText = Object.entries(modules)
  .filter(([file]) => !file.includes('/game/data/startPoints'))
  .flatMap(([file, mod]) => textIn({ ...mod }, null, file));

describe('text in the data files', () => {
  it('is all locale keys', () => {
    expect(allText.length).toBeGreaterThan(300);
    expect(allText.filter(([, key]) => lookup(locales.en, key) === undefined)).toEqual([]);
  });

  it.each(LANGUAGES.map(({ id }) => id))('has words for every key in %s', (language) => {
    expect(allText.filter(([, key]) => lookup(locales[language], key) === undefined)).toEqual([]);
  });
});
