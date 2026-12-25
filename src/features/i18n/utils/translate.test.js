import { interpolate, lookup, translate } from './translate';
import locales from '../locales';

describe('translate', () => {
  it('finds a key in the language asked for', () => {
    expect(translate('en', 'ui.splash.newGame')).toBe('New Game');
    expect(translate('it', 'ui.splash.newGame')).toBe('Nuova partita');
  });

  it('follows array indexes in a key', () => {
    expect(translate('en', 'scenes.platform.broken-camera.lines.1')).toBe("The Underground ain't what it used to be.");
  });

  it('falls back to English for a key a language lacks', () => {
    const saved = locales.it.ui.splash.newGame;
    delete locales.it.ui.splash.newGame;
    try {
      expect(translate('it', 'ui.splash.newGame')).toBe('New Game');
    } finally {
      locales.it.ui.splash.newGame = saved;
    }
  });

  it('falls back to English for a language the game lacks', () => {
    expect(translate('de', 'ui.splash.newGame')).toBe('New Game');
  });

  it('gives back anything that is not a key as it is', () => {
    expect(translate('it', 'Frank')).toBe('Frank');
    expect(translate('it', 'ui.no.such.key')).toBe('ui.no.such.key');
    expect(translate('it', undefined)).toBeUndefined();
  });

  it("puts in the story's facts, in that language's words", () => {
    expect(translate('en', 'notes.flat-living-room-prescription.text')).toBe(
      'Somnoral 50mg, made out to Mrs Maureen Kelly, not to him. Dispensed by Pearce\'s Chemist, Marylebone on Monday 1 February 2010: 60 tablets.'
    );
    expect(translate('it', 'notes.flat-living-room-prescription.text')).toBe(
      'Somnoral 50mg, intestato a Mrs Maureen Kelly, non a lui. Dispensato da Pearce\'s Chemist, Marylebone in data lunedì 1 febbraio 2010: 60 compresse.'
    );
    expect(translate('en', 'deductions.tablets-unaccounted-for')).toBe('53 missing pills');
    expect(translate('it', 'deductions.tablets-unaccounted-for')).toBe('53 pillole mancanti');
  });

  it('puts in values the caller gives, over the facts', () => {
    expect(translate('it', 'ui.interaction.inspect', { name: 'Il frigo' })).toBe('Esamina: Il frigo');
  });

  it("doesn't look into anything that isn't a string", () => {
    expect(lookup(locales.en, 'notes')).toBeUndefined();
  });

  it('leaves a placeholder with no value showing', () => {
    expect(interpolate('Hello {who}', {})).toBe('Hello {who}');
  });
});
