import { SETTINGS_KEY, initialLanguage, loadChosenLanguage, saveChosenLanguage } from './languageSetting';
import * as detect from './detectLanguage';

describe('the language setting', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('is nothing until the player chooses', () => {
    expect(loadChosenLanguage()).toBeNull();
  });

  it('remembers what the player chose, apart from the saved game', () => {
    saveChosenLanguage('it');
    expect(loadChosenLanguage()).toBe('it');
    expect(JSON.parse(localStorage.getItem(SETTINGS_KEY))).toEqual({ language: 'it' });
    expect(localStorage.getItem('booker-save')).toBeNull();
  });

  it('ignores a language the game no longer has, or a broken setting', () => {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify({ language: 'xx' }));
    expect(loadChosenLanguage()).toBeNull();
    localStorage.setItem(SETTINGS_KEY, '{not json');
    expect(loadChosenLanguage()).toBeNull();
  });

  it("starts in the player's choice over the device's language", () => {
    const detected = vi.spyOn(detect, 'detectLanguage').mockReturnValue('en');
    try {
      expect(initialLanguage()).toBe('en');
      saveChosenLanguage('it');
      expect(initialLanguage()).toBe('it');
    } finally {
      detected.mockRestore();
    }
  });
});
