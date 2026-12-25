// Each named in its own language, as the start screen offers them. The first is the fallback.
export const LANGUAGES = [
  { id: 'en', name: 'English' },
  { id: 'it', name: 'Italiano' },
];

export const DEFAULT_LANGUAGE = LANGUAGES[0].id;

export const isSupportedLanguage = (id) => LANGUAGES.some((language) => language.id === id);
