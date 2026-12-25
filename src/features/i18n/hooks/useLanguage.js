import { useContext } from 'react';
import LanguageContext from '../context/LanguageContext';

// { language, t, chooseLanguage }
export const useLanguage = () => useContext(LanguageContext);

// t(key, vars): the text for a locale key in the player's language
export const useT = () => useContext(LanguageContext).t;
