import { isSupportedLanguage } from '../data/languages';
import { detectLanguage } from './detectLanguage';

// Apart from the save, so New Game, Continue and start points never touch it
export const SETTINGS_KEY = 'booker-settings';

// The language the player chose on the start screen, if they have
export const loadChosenLanguage = () => {
  try {
    const language = JSON.parse(localStorage.getItem(SETTINGS_KEY))?.language;
    return isSupportedLanguage(language) ? language : null;
  } catch {
    return null;
  }
};

export const saveChosenLanguage = (language) => {
  try {
    const settings = JSON.parse(localStorage.getItem(SETTINGS_KEY)) ?? {};
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ ...settings, language }));
  } catch {
    // localStorage full or unavailable: the choice lasts until the page closes
  }
};

// Their choice, else the device's or browser's language
export const initialLanguage = () => loadChosenLanguage() ?? detectLanguage();
