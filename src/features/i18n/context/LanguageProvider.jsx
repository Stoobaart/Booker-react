import { useEffect, useMemo, useState } from 'react';
import LanguageContext from './LanguageContext';
import { translatorFor } from '../utils/translate';
import { initialLanguage, saveChosenLanguage } from '../utils/languageSetting';

// `language` fixes it, for tests; otherwise the player's choice, else the device's or browser's
const LanguageProvider = ({ children, language: fixed }) => {
  const [language, setLanguage] = useState(() => fixed ?? initialLanguage());

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const value = useMemo(() => ({
    language,
    t: translatorFor(language),
    chooseLanguage: (id) => {
      saveChosenLanguage(id);
      setLanguage(id);
    },
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export default LanguageProvider;
