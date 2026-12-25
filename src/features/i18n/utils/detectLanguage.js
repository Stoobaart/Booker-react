import { DEFAULT_LANGUAGE, isSupportedLanguage } from '../data/languages';

// By language, not region: "it-IT" and "it" are both Italian
export const languageOf = (tag) => (typeof tag === 'string' ? tag.split(/[-_]/)[0].toLowerCase() : null);

// The device's locale (all a page can see of the system's), then the browser's languages in the user's order
const preferredTags = () => {
  const device = typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().locale : null;
  const browser = typeof navigator !== 'undefined' ? [...(navigator.languages ?? []), navigator.language] : [];
  return [device, ...browser];
};

// The first of them the game has; English if none
export const detectLanguage = (tags = preferredTags()) =>
  tags.map(languageOf).find(isSupportedLanguage) ?? DEFAULT_LANGUAGE;
