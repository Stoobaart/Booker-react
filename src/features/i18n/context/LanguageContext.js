import { createContext } from 'react';
import { DEFAULT_LANGUAGE } from '../data/languages';
import { translatorFor } from '../utils/translate';

// Kept out of Redux, so the game's state and save are the same in every language.
// Without a provider (unit tests) it's English.
const LanguageContext = createContext({
  language: DEFAULT_LANGUAGE,
  t: translatorFor(DEFAULT_LANGUAGE),
  chooseLanguage: () => {},
});

export default LanguageContext;
