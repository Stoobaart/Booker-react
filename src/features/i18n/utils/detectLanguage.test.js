import { detectLanguage, languageOf } from './detectLanguage';

describe('detectLanguage', () => {
  it.each([
    [['it'], 'it'],
    [['it-IT'], 'it'],
    [['it_CH'], 'it'],
    [['en'], 'en'],
    [['en-GB'], 'en'],
    [['en-US'], 'en'],
    [['IT-it'], 'it'],
  ])('matches %j by its language, whatever the region', (tags, language) => {
    expect(detectLanguage(tags)).toBe(language);
  });

  it("goes with the device's locale over the browser's languages", () => {
    expect(detectLanguage(['it-IT', 'en-GB', 'en'])).toBe('it');
    expect(detectLanguage(['en-GB', 'it-IT'])).toBe('en');
  });

  it('passes over languages the game lacks to the next one it has', () => {
    expect(detectLanguage(['de-DE', 'fr', 'it'])).toBe('it');
  });

  it('is English when it has none of them', () => {
    expect(detectLanguage(['de-DE', 'zh-Hans-CN'])).toBe('en');
    expect(detectLanguage([null, undefined])).toBe('en');
    expect(detectLanguage([])).toBe('en');
  });

  it("reads the device's locale, then the browser's languages", () => {
    const resolvedOptions = vi.spyOn(Intl.DateTimeFormat.prototype, 'resolvedOptions').mockReturnValue({ locale: 'fr-FR' });
    const languages = vi.spyOn(navigator, 'languages', 'get').mockReturnValue(['de', 'it-IT']);
    try {
      expect(detectLanguage()).toBe('it');
    } finally {
      resolvedOptions.mockRestore();
      languages.mockRestore();
    }
  });

  it('takes the language from a tag', () => {
    expect(languageOf('zh-Hans-CN')).toBe('zh');
    expect(languageOf(undefined)).toBeNull();
  });
});
