import { act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderWithProviders } from '../../test/renderWithProviders';
import { buildSaveData } from '../../shared/utils/saveGame';
import NPCDialogueModal from '../../shared/components/NPCDialogueModal';
import Laptop from '../scenes/victimsFlatLivingRoom/components/Laptop';
import DeductionBoard from '../deduction/components/DeductionBoard';
import victimsFlatKitchenNPCs from '../scenes/victimsFlatKitchen/data/victimsFlatKitchenNPCs';
import { inventoryItems } from '../inventory/data/items';
import LanguageProvider from './context/LanguageProvider';
import locales from './locales';
import { lookup } from './utils/translate';

// Where words and the game's logic meet (the neighbour's chat, the laptop, the board), played by ids alone in each
// language: the saves must come out the same. The language changes what's read, never what's done.
// e2e/localisation.spec.js checks the same in the browser, for the layout and for switching language mid-game.

const neighbour = victimsFlatKitchenNPCs.find((npc) => npc.id === 'neighbour');
const item = (id) => ({ ...inventoryItems[id], quantity: 1 });
const notesState = (ids) => ({ discoveredNoteIds: ids, isNotebookOpen: false, newNoteIds: [] });

const playIn = async (language, ui, play, preloadedState) => {
  const view = renderWithProviders(<LanguageProvider language={language}>{ui}</LanguageProvider>, { preloadedState });
  await play(language);
  const save = buildSaveData(view.store.getState());
  view.unmount();
  return save;
};

const playedInBoth = async (ui, play, preloadedState) => {
  const english = await playIn('en', ui, play, preloadedState);
  const italian = await playIn('it', ui, play, preloadedState);
  expect(italian).toEqual(english);
  return english;
};

const shows = (language, selector, key) =>
  expect(document.querySelector(selector)).toHaveTextContent(lookup(locales[language], key).replace(/\{\w+\}/g, '').trim().split(' ')[0]);

describe('played by ids in English and in Italian', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const game = document.createElement('div');
    game.id = 'game-container';
    document.body.appendChild(game);
  });

  afterEach(() => {
    document.getElementById('game-container').remove();
    vi.useRealTimers();
  });

  describe("the neighbour's chat", () => {
    // Clicks through her lines until the box is back, or her last line has closed the chat
    const clickThrough = async () => {
      for (let i = 0; i < 60 && document.querySelector('.npc-dialogue-portraits__speech'); i++) {
        await act(() => vi.advanceTimersByTimeAsync(2000));
        fireEvent.click(document.querySelector('.npc-dialogue-overlay'));
      }
    };
    const choose = async (optionId) => {
      fireEvent.click(document.querySelector(`[data-option-id="${optionId}"]`));
      await clickThrough();
    };

    const ask = (approach) => async (language) => {
      await clickThrough();
      shows(language, '[data-option-id="work"]', 'npcs.neighbour.work.line');
      for (const topic of ['their-friendship', 'recent-behaviour', 'work', 'family']) {
        await choose(topic);
        await choose(`${topic}:${approach}`);
      }
      await choose('show-pill-bottle');
      await choose(`show-pill-bottle:${approach}`);
    };
    const carryingTheBottle = { inventory: { items: [item('pill-bottle')], isOpen: false } };

    it("won round, she names the boy the same way in both", async () => {
      const save = await playedInBoth(<NPCDialogueModal npc={neighbour} onClose={() => {}} />, ask('nice'), carryingTheBottle);
      expect(save.game.storyProgress).toMatchObject({ samNameRevealed: true, neighbourClosedUp: true });
      expect(save.investigation.discoveredNoteIds).toContain('flat-kitchen-son-sam');
    });

    it("pressed too hard, she closes up without naming him in both", async () => {
      const save = await playedInBoth(<NPCDialogueModal npc={neighbour} onClose={() => {}} />, ask('pressing'), carryingTheBottle);
      expect(save.game.storyProgress.neighbourClosedUp).toBe(true);
      expect(save.game.storyProgress.samNameRevealed).toBeFalsy();
    });
  });

  it("unlocks the laptop with the boy's name, and its history gives the same notes, in both", async () => {
    const save = await playedInBoth(<Laptop onClose={() => {}} />, async (language) => {
      await userEvent.type(document.querySelector('.laptop__password'), 'Sam');
      await userEvent.click(document.querySelector('.laptop__login-button'));
      await userEvent.click(document.querySelector('.laptop__icon'));
      await userEvent.type(document.querySelector('.laptop__search'), 'halden{Enter}');
      await userEvent.click(document.querySelector('.laptop__no-connection .laptop__history-button'));
      shows(language, '.laptop__history-header', 'ui.laptop.history');
      for (const id of ['weather', 'what-we-know', 'theft-reported', 'staff-questioned', 'insurers']) {
        await userEvent.click(document.querySelector(`[data-visit-id="${id}"]`));
        await userEvent.click(document.querySelector('.laptop__toolbar .laptop__history-button'));
      }
    }, { game: { storyProgress: { samNameRevealed: true } } });
    expect(save.game.storyProgress.laptopUnlocked).toBe(true);
    expect(save.investigation.discoveredNoteIds).toHaveLength(5);
  });

  it("makes every one of the flat's deductions from the same strings in both", async () => {
    const cards = [
      'item:pill-bottle', 'note:flat-living-room-tablets', 'note:flat-living-room-browser-history', 'item:work-pass',
      'note:flat-kitchen-cupboards', 'note:flat-hallway-bills', 'note:flat-kitchen-birthday-cake', 'note:flat-bedroom-computer',
      'note:flat-hallway-savings-account', 'note:flat-kitchen-calendar', 'note:flat-kitchen-son-sam', 'note:flat-kitchen-neighbours-pills',
    ];
    const nodes = cards.map((id, i) => {
      const [kind, refId] = id.split(':');
      return { id, kind, refId, x: 0.14 + (i % 4) * 0.24, y: 0.24 + Math.floor(i / 4) * 0.26 };
    });
    const strings = [
      ['item:pill-bottle', 'note:flat-living-room-tablets'],
      ['note:flat-living-room-browser-history', 'item:work-pass'],
      ['note:flat-kitchen-cupboards', 'note:flat-hallway-bills'],
      ['note:flat-kitchen-birthday-cake', 'note:flat-bedroom-computer'],
      ['deduction:financial-hardship', 'deduction:unexplained-spending'],
      ['deduction:tablets-unaccounted-for', 'deduction:financial-hardship'],
      ['note:flat-hallway-savings-account', 'note:flat-kitchen-calendar'],
      ['deduction:planning-for-the-future', 'deduction:unexplained-spending'],
      ['deduction:unexplained-spending', 'note:flat-kitchen-son-sam'],
      ['note:flat-kitchen-neighbours-pills', 'deduction:tablets-unaccounted-for'],
      // one that makes nothing
      ['note:flat-bedroom-computer', 'note:flat-hallway-bills'],
    ];
    const press = (selector) => fireEvent.pointerDown(document.querySelector(selector), { button: 0 });

    const save = await playedInBoth(<DeductionBoard />, async (language) => {
      shows(language, '.deduction-board__label', 'investigations.victims-flat.name');
      for (const [from, to] of strings) {
        press('.string-spool');
        press(`[data-node-id="${from}"]`);
        press(`[data-node-id="${to}"]`);
      }
    }, {
      game: { currentScene: 'victims-flat-living-room', storyProgress: {} },
      investigation: notesState(cards.filter((id) => id.startsWith('note:')).map((id) => id.slice(5))),
      inventory: { items: [item('pill-bottle'), item('work-pass')], isOpen: false },
      deduction: { isBoardOpen: true, boards: { 'victims-flat': { nodes, connections: [] } } },
    });
    expect(save.deduction.madeDeductionIds).toEqual(expect.arrayContaining([
      'tablets-unaccounted-for', 'victim-linked-to-theft', 'financial-hardship', 'unexplained-spending', 'saving-for-gifts',
      'possible-suicide', 'planning-for-the-future', 'son-matters-most', 'innocent-neighbour',
    ]));
  });
});
