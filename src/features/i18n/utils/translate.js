import locales from '../locales';
import storyVars from '../data/storyVars';
import { DEFAULT_LANGUAGE } from '../data/languages';

// A dotted path into a locale: "notes.flat-hallway-bills.title"; array entries by index
export const lookup = (locale, key) => {
  if (typeof key !== 'string') return undefined;
  const value = key.split('.').reduce((node, part) => (node == null ? undefined : node[part]), locale);
  return typeof value === 'string' ? value : undefined;
};

// "{name}" placeholders; one with no value is left as it is, so it shows
export const interpolate = (text, vars) =>
  text.replace(/\{(\w+)\}/g, (match, name) => (vars[name] === undefined ? match : String(vars[name])));

const varsFor = (language) => ({ ...storyVars, ...locales[DEFAULT_LANGUAGE].facts, ...locales[language]?.facts });

// The text for a key in the language, else in English; anything that isn't a key comes back as it is
export const translate = (language, key, vars) => {
  const text = lookup(locales[language], key) ?? lookup(locales[DEFAULT_LANGUAGE], key);
  if (text === undefined) return key;
  return interpolate(text, { ...varsFor(language), ...vars });
};

export const translatorFor = (language) => (key, vars) => translate(language, key, vars);
