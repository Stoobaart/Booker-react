import { test, expect, readSave, dismissSpeech, arrivedAtStationSave, barrierReleasedSave, SAVE_KEY } from './fixtures';
import en from '../src/features/i18n/locales/en/index.js';
import it from '../src/features/i18n/locales/it/index.js';

// Each investigation is played in English, then in Italian (and switching half-way), by ids and classes alone,
// never by the words on screen; then the saves are compared. The language changes what's read, never what's done.
const LOCALES = { en, it };
const SETTINGS_KEY = 'booker-settings';

const words = (language, key, vars = { clive: 'Clive' }) =>
  key.split('.').reduce((node, part) => node[part], LOCALES[language]).replace(/\{(\w+)\}/g, (_, name) => vars[name]);

// Its own browser, with the language chosen, and the same check for page errors as the fixtures' page
const inLanguage = async (browser, language, save, play) => {
  const context = await browser.newContext({ viewport: { width: 1920, height: 980 } });
  await context.addInitScript(([key, value]) => {
    if (!sessionStorage.getItem('seeded')) {
      sessionStorage.setItem('seeded', '1');
      localStorage.clear();
      if (value.save) localStorage.setItem(key, JSON.stringify(value.save));
      if (value.language) localStorage.setItem('booker-settings', JSON.stringify({ language: value.language }));
    }
  }, [SAVE_KEY, { save, language }]);
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (err) => errors.push(err));
  try {
    await play(page);
    return await readSave(page);
  } finally {
    expect(errors, 'uncaught page errors').toEqual([]);
    await context.close();
  }
};

const withoutDefaults = (object) => Object.fromEntries(Object.entries(object ?? {}).filter(([, value]) => value !== false && value !== null));

// Where Frank stood when it saved isn't gameplay. Continue fills in a flag's false and the tutorial's null where
// a save lacks them, which the game reads the same as missing.
// Post-its go in the free space round cards sized by their text, so where they land depends on the language
const withoutPostItSpots = (boards = {}) => Object.fromEntries(Object.entries(boards).map(([id, board]) => [id, {
  ...board,
  nodes: board.nodes.map(({ x, y, ...node }) => (node.kind === 'deduction' ? node : { ...node, x, y })),
}]));

const gameplayOf = (save) => {
  const { playerPosition: _position, playerDirection: _direction, ...game } = save.game;
  return {
    ...save,
    game: { ...game, storyProgress: withoutDefaults(game.storyProgress) },
    tutorial: withoutDefaults(save.tutorial),
    deduction: save.deduction && { ...save.deduction, boards: withoutPostItSpots(save.deduction.boards) },
  };
};

// --- Playing, by ids alone ---

const inspect = async (page, hotspotId, { speaks = true } = {}) => {
  await page.locator(`[data-hotspot="${hotspotId}"] .hotspot__area`).click();
  await page.locator(`[data-hotspot="${hotspotId}"] .inspect-icon`).click();
  if (speaks) await dismissSpeech(page);
};

const pickUp = async (page, hotspotId) => {
  await page.locator(`[data-hotspot="${hotspotId}"] .hotspot__area`).click();
  await page.locator(`[data-hotspot="${hotspotId}"] .collect-icon`).click();
  await dismissSpeech(page);
};

const goTo = async (page, room) => {
  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await page.locator(`#to-${room}`).click();
  await expect(page).toHaveURL(new RegExp(`/victims-flat-${room}$`), { timeout: 20_000 });
};

// Clicks through a chat's lines until its options are back or it has closed
const clickThroughChat = async (page) => {
  const speech = page.locator('.npc-dialogue-portraits__speech');
  await expect(speech).toBeVisible({ timeout: 15_000 });
  for (let i = 0; i < 40 && (await page.locator('.npc-dialogue').count()) === 0 && (await page.locator('.npc-dialogue-overlay').count()) > 0; i++) {
    await page.locator('.npc-dialogue-overlay').click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
};

const talkTo = async (page, npcId) => {
  await page.locator(`[data-id="${npcId}"]`).click();
  await page.locator(`[data-id="${npcId}"] .talk-icon`).click();
};

const choose = async (page, optionId) => {
  await page.locator(`[data-option-id="${optionId}"]`).click();
  await clickThroughChat(page);
};

const openLaptop = async (page) => {
  await inspect(page, 'laptop', { speaks: false });
  await expect(page.locator('.laptop')).toBeVisible({ timeout: 20_000 });
};

const closeModal = async (page) => {
  await page.locator('.game-modal__close').click();
  await expect(page.locator('.game-modal')).toHaveCount(0);
};

const centreOf = async (locator) => {
  await locator.scrollIntoViewIfNeeded();
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const boardPoint = (board, fx, fy) =>
  board.evaluate((el, [fx, fy]) => {
    const rect = el.getBoundingClientRect();
    const scale = rect.width / el.offsetWidth;
    return { x: rect.left + (el.clientLeft + el.clientWidth * fx) * scale, y: rect.top + (el.clientTop + el.clientHeight * fy) * scale };
  }, [fx, fy]);

const pin = async (page, refId, fx, fy) => {
  const board = page.locator('.deduction-board__cork');
  const [kind] = refId.split(':');
  await page.locator('.board-sidebar__tab').nth(kind === 'item' ? 1 : 0).click();
  const from = await centreOf(page.locator(`.board-sidebar [data-ref-id="${refId}"]`));
  const to = await boardPoint(board, fx, fy);
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
  await expect(board.locator(`[data-node-id="${refId}"]`)).toBeVisible();
};

// Ties a string between two nodes; pressed straight on each, as post-its can land over other cards
const string = async (page, a, b) => {
  await page.locator('.string-spool').click();
  for (const nodeId of [a, b]) await page.locator(`[data-node-id="${nodeId}"]`).dispatchEvent('pointerdown');
  await expect(page.locator('.string-spool')).toHaveAttribute('aria-pressed', 'false');
};

// --- The station: the tutorial and Derek's barrier, as a new player plays it ---

const playStation = (language) => async (page) => {
  const say = (key) => words(language, `tutorial.${key}`);
  const tip = page.locator('.tutorial-tip');
  const tipSays = (key) => expect(tip).toContainText(say(key), { timeout: 15_000 });
  const next = async (key) => {
    await tipSays(key);
    await expect(page.locator('.tutorial-tip__untyped')).toHaveText('', { timeout: 15_000 });
    await page.locator('.tutorial-tip__next').click();
    await expect(tip.filter({ hasText: say(key) })).toHaveCount(0);
  };
  const skipLines = async () => {
    const speech = page.locator('.npc-dialogue-portraits__speech');
    await expect(speech).toBeVisible({ timeout: 15_000 });
    for (let i = 0; i < 20 && (await speech.count()) > 0; i++) {
      await page.locator('.npc-dialogue-overlay').click({ timeout: 2_000 }).catch(() => {});
    }
    await expect(speech).toHaveCount(0);
  };
  const chooseOption = async (optionId) => {
    await page.locator(`[data-option-id="${optionId}"]`).click();
    await skipLines();
  };
  const board = page.locator('.deduction-board__cork');

  await page.goto('/great-portland-street');
  await next('welcome');
  await tipSays('walk');
  const floor = await page.locator('#walk-area').boundingBox();
  await page.mouse.click(floor.x + floor.width * 0.3, floor.y + floor.height * 0.6);
  await tipSays('click-newspaper');
  await page.locator('[data-id="newspaper-1"] .pickup-sprite').click();
  await tipSays('inspect-newspaper.icon');
  await page.locator('[data-id="newspaper-1"] .inspect-icon').click();
  await expect(page.locator('.newspaper-content__title')).toHaveText(words(language, 'scenes.platform.newspaper.title'), { timeout: 15_000 });
  await page.locator('.newspaper-content__article').nth(2).click();
  await dismissSpeech(page);
  await closeModal(page);

  await tipSays('note-toast.toast');
  await expect(page.locator('.note-toast')).toContainText(words(language, 'notes.newspaper-sacked-tube-worker.title'));
  await page.locator('.note-toast').click();
  await next('notebook-page');
  await next('notebook-tabs');
  await tipSays('close-notebook');
  await page.locator('.notebook__close').click();
  await next('notebook-button');
  await tipSays('to-ticket-hall');
  await page.locator('#to-ticket-hall').click();
  await expect(page).toHaveURL(/ticket-hall$/, { timeout: 15_000 });

  await tipSays('try-barrier');
  await page.locator('#to-street').click();
  await dismissSpeech(page);
  await tipSays('click-derek');
  await page.locator('[data-id="station-worker"]').click();
  await tipSays('inspect-derek.icon');
  await page.locator('[data-id="station-worker"] .inspect-icon').click();
  await dismissSpeech(page);
  await tipSays('talk-derek.derek');
  await page.locator('[data-id="station-worker"]').click();
  await page.locator('[data-id="station-worker"] .talk-icon').click();
  await tipSays('ask-barriers.chat');
  await expect(page.locator('.npc-dialogue__name')).toHaveText(words(language, 'npcs.station-worker.name'));
  await chooseOption('barriers');
  await next('talk-notes');
  await tipSays('say-goodbye');
  await chooseOption('goodbye');

  await tipSays('open-board');
  await page.locator('.deduction-board-button').click();
  await next('board-sidebar');
  await tipSays('pin-newspaper');
  await pin(page, 'note:newspaper-sacked-tube-worker', 0.25, 0.3);
  await tipSays('pin-derek');
  await pin(page, 'note:derek-station-worker', 0.75, 0.3);
  await tipSays('tie-string');
  await page.locator('.string-spool').click();
  await board.locator('[data-node-id="note:newspaper-sacked-tube-worker"]').click();
  await board.locator('[data-node-id="note:derek-station-worker"]').click();
  await expect(board.locator('[data-node-id="deduction:derek-knew-sacked-worker"]').locator('.board-node__title'))
    .toHaveText(words(language, 'deductions.derek-knew-sacked-worker'));
  await next('post-it');
  await tipSays('close-board');
  await page.locator('.deduction-board__close').click();

  await tipSays('ask-about-clive.derek');
  await talkTo(page, 'station-worker');
  await chooseOption('ask-about-clive');
  await tipSays('chain-deduction.goodbye');
  await chooseOption('goodbye');
  await tipSays('chain-deduction.open');
  await page.locator('.deduction-board-button').click();
  await tipSays('chain-deduction.pin');
  await pin(page, 'note:derek-fears-blame', 0.3, 0.75);
  await tipSays('chain-deduction.string');
  await page.locator('.string-spool').click();
  await board.locator('[data-node-id="deduction:derek-knew-sacked-worker"]').click();
  await board.locator('[data-node-id="note:derek-fears-blame"]').click();
  await expect(board.locator('.board-node--deduction')).toHaveCount(2);
  await tipSays('closeBoardFirst');
  await page.locator('.deduction-board__close').click();
  await tipSays('persuade-derek.derek');
  await talkTo(page, 'station-worker');
  await chooseOption('what-would-clive-do');
  await skipLines();

  await next('finish');
  await page.locator('#to-street').click();
  await expect(page).toHaveURL(/great-portland-street-exterior$/, { timeout: 15_000 });
  await expect(page.locator('.talk-overlay')).toContainText(words(language, 'scenes.exterior.firstExit.0'), { timeout: 15_000 });
  await dismissSpeech(page);
};

// --- The victim's flat: everything in it, the neighbour won round, the laptop, and every deduction ---

const atTheFlatSave = {
  ...barrierReleasedSave,
  game: {
    ...barrierReleasedSave.game,
    currentScene: 'residential-street',
    storyProgress: { ...barrierReleasedSave.game.storyProgress, leftStation: true },
  },
};

// Up to asking the neighbour everything nicely: the bottle isn't shown yet
const flatFirstHalf = (language) => async (page) => {
  await page.goto('/victims-flat-hallway');
  await inspect(page, 'hall-table-post');
  await expect(page.locator('.notebook-button')).toHaveAttribute('aria-label', words(language, 'ui.hud.notebook'));

  await page.locator('#to-living-room').click();
  await expect(page).toHaveURL(/living-room$/, { timeout: 20_000 });
  // His rundown, whenever he's standing still
  const soco = page.locator('[data-id="soco"]');
  await expect(async () => {
    await expect(soco.locator('.npc__sprite')).toHaveAttribute('data-animation', 'still');
    const frame = await soco.locator('.npc__sprite-frame').boundingBox();
    await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height * 0.4);
    await soco.locator('.talk-icon').click({ timeout: 2_000 });
  }).toPass({ timeout: 45_000 });
  await expect(page.locator('.npc-dialogue-portraits__speech--frank')).toHaveText(words(language, 'npcs.soco.script.0'), { timeout: 15_000 });
  await clickThroughChat(page);
  for (const id of ['victim-body', 'glass', 'tablets', 'family-photograph', 'bedding']) await inspect(page, id);
  await pickUp(page, 'pill-bottle');
  await pickUp(page, 'id-card');
  await openLaptop(page);
  await expect(page.locator('.laptop__password')).toBeDisabled();
  await expect(page.locator('.laptop__frank-says')).toHaveText(words(language, 'ui.laptop.noClue'));
  await closeModal(page);

  await goTo(page, 'kitchen');
  for (const id of ['pedal-bin', 'fridge', 'cupboards', 'calendar']) await inspect(page, id);
  await talkTo(page, 'neighbour');
  await clickThroughChat(page);
  await expect(page.locator('.npc-dialogue__name')).toHaveText(words(language, 'npcs.neighbour.name'));
  for (const topic of ['their-friendship', 'recent-behaviour', 'work', 'family']) {
    await page.locator(`[data-option-id="${topic}"]`).click();
    await choose(page, `${topic}:nice`);
  }
  await page.locator('.npc-dialogue__close').click();
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);
};

const flatSecondHalf = (language) => async (page) => {
  await talkTo(page, 'neighbour');
  await expect(page.locator('[data-option-id="show-pill-bottle"]')).toHaveText(words(language, 'npcs.neighbour.show-pill-bottle.line'), { timeout: 15_000 });
  await choose(page, 'show-pill-bottle');
  await choose(page, 'show-pill-bottle:nice');
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);
  // she says no more
  await talkTo(page, 'neighbour');
  await clickThroughChat(page);
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);

  await goTo(page, 'bedroom');
  for (const id of ['computer', 'posters', 'certificate', 'drawings', 'schoolwork']) await inspect(page, id);

  await goTo(page, 'living-room');
  await openLaptop(page);
  // The password is the boy's name in every language
  await page.locator('.laptop__password').fill('Sam');
  await page.locator('.laptop__login-button').click();
  await page.locator('.laptop__icon').click();
  await page.locator('.laptop__history-button').click();
  await expect(page.locator('.laptop__history-day').first()).toHaveText(words(language, 'scenes.laptop.3-march.day'));
  await page.locator('[data-visit-id="what-we-know"]').click();
  await expect(page.locator('.laptop__masthead')).toHaveText('The London Herald');
  await closeModal(page);

  await page.locator('.deduction-board-button').click();
  await expect(page.locator('.deduction-board__label')).toHaveText(words(language, 'investigations.victims-flat.name'));
  const cards = [
    'item:pill-bottle', 'note:flat-living-room-tablets', 'note:flat-living-room-browser-history', 'item:work-pass',
    'note:flat-kitchen-cupboards', 'note:flat-hallway-bills', 'note:flat-kitchen-birthday-cake', 'note:flat-bedroom-computer',
    'note:flat-hallway-savings-account', 'note:flat-kitchen-calendar', 'note:flat-kitchen-son-sam', 'note:flat-kitchen-neighbours-pills',
  ];
  // Clear of the edges: a card dropped at one is kept on the board by its size, and cards are taller in some languages
  for (const [i, refId] of cards.entries()) await pin(page, refId, 0.14 + (i % 4) * 0.24, 0.24 + Math.floor(i / 4) * 0.26);

  await string(page, 'item:pill-bottle', 'note:flat-living-room-tablets');
  await string(page, 'note:flat-living-room-browser-history', 'item:work-pass');
  await string(page, 'note:flat-kitchen-cupboards', 'note:flat-hallway-bills');
  await string(page, 'note:flat-kitchen-birthday-cake', 'note:flat-bedroom-computer');
  await string(page, 'deduction:financial-hardship', 'deduction:unexplained-spending');
  await string(page, 'deduction:tablets-unaccounted-for', 'deduction:financial-hardship');
  await string(page, 'note:flat-hallway-savings-account', 'note:flat-kitchen-calendar');
  await string(page, 'deduction:planning-for-the-future', 'deduction:unexplained-spending');
  await string(page, 'deduction:unexplained-spending', 'note:flat-kitchen-son-sam');
  await string(page, 'note:flat-kitchen-neighbours-pills', 'deduction:tablets-unaccounted-for');
  // One that makes nothing, in any language
  await string(page, 'note:flat-bedroom-computer', 'note:flat-hallway-bills');
  await expect(page.locator('.deduction-board__cork .board-node--deduction')).toHaveCount(9);
  await expect(page.locator('[data-node-id="deduction:son-matters-most"]').locator('.board-node__title')).toHaveText(words(language, 'deductions.son-matters-most', { sonCaps: 'SAM' }));
  await page.locator('.deduction-board__close').click();
};

const FLAT_DEDUCTIONS = [
  'tablets-unaccounted-for', 'victim-linked-to-theft', 'financial-hardship', 'unexplained-spending', 'saving-for-gifts',
  'possible-suicide', 'planning-for-the-future', 'son-matters-most', 'innocent-neighbour',
];

// Pressed hard all the way: she closes up without naming the boy, and the laptop stays locked
const flatPressed = () => async (page) => {
  await page.goto('/victims-flat-living-room');
  await pickUp(page, 'pill-bottle');
  await goTo(page, 'kitchen');
  await talkTo(page, 'neighbour');
  await clickThroughChat(page);
  for (const topic of ['their-friendship', 'recent-behaviour', 'work', 'family']) {
    await page.locator(`[data-option-id="${topic}"]`).click();
    await choose(page, `${topic}:pressing`);
  }
  await choose(page, 'show-pill-bottle');
  await choose(page, 'show-pill-bottle:pressing');
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);
  await goTo(page, 'living-room');
  await openLaptop(page);
  await expect(page.locator('.laptop__password')).toBeDisabled();
  await closeModal(page);
};

test.describe('played in English and in Italian', () => {
  test('the station: the tutorial and the barrier puzzle end in the same state', async ({ browser }) => {
    test.setTimeout(420_000);
    const fresh = { ...arrivedAtStationSave, tutorial: { doneStepId: null, skipped: false } };
    const english = await inLanguage(browser, 'en', fresh, playStation('en'));
    const italian = await inLanguage(browser, 'it', fresh, playStation('it'));
    expect(english.game.storyProgress).toMatchObject({ barrierReleased: true, leftStation: true });
    expect(english.deduction.madeDeductionIds).toEqual(['derek-knew-sacked-worker', 'derek-fears-ending-up-like-clive']);
    expect(gameplayOf(italian)).toEqual(gameplayOf(english));
  });

  test("the victim's flat: every clue, the neighbour, the laptop and every deduction, the same in both, and when switching half-way", async ({ browser }) => {
    test.setTimeout(900_000);
    const playAll = (language) => async (page) => {
      await flatFirstHalf(language)(page);
      await flatSecondHalf(language)(page);
    };
    const english = await inLanguage(browser, 'en', atTheFlatSave, playAll('en'));
    expect(english.deduction.madeDeductionIds).toEqual(expect.arrayContaining(FLAT_DEDUCTIONS));
    expect(english.game.storyProgress).toMatchObject({ samNameRevealed: true, neighbourClosedUp: true, laptopUnlocked: true });
    expect(english.investigation.discoveredNoteIds).toEqual(expect.arrayContaining([
      'flat-hallway-bills', 'flat-hallway-savings-account', 'flat-living-room-prescription', 'flat-living-room-tablets',
      'flat-living-room-security-pass', 'flat-living-room-browser-history', 'flat-kitchen-neighbours-pills', 'flat-kitchen-son-sam',
      'flat-kitchen-birthday-cake', 'flat-kitchen-calendar', 'flat-kitchen-cupboards', 'flat-bedroom-computer',
      'flat-laptop-theft-no-hack',
    ]));
    expect(english.inventory.items.map((item) => item.id)).toEqual(['pill-bottle', 'work-pass']);

    const italian = await inLanguage(browser, 'it', atTheFlatSave, playAll('it'));
    expect(gameplayOf(italian)).toEqual(gameplayOf(english));

    // Half in English, back to the title screen, Italian chosen, Continue, the rest in Italian
    const switched = await inLanguage(browser, 'en', atTheFlatSave, async (page) => {
      await flatFirstHalf('en')(page);
      const before = await readSave(page);
      await page.goto('/');
      await page.locator('.public-service-announcement_container .menu-btn').click();
      await page.locator('.logo_overlay').click();
      await page.getByRole('button', { name: 'Italiano' }).click();
      await expect(page.locator('.btns-container .menu-btn')).toHaveText(['Continua', 'Nuova partita']);
      expect(await readSave(page)).toEqual(before);
      expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)), SETTINGS_KEY)).toEqual({ language: 'it' });
      await page.getByRole('button', { name: 'Continua' }).click();
      await expect(page).toHaveURL(/victims-flat-kitchen$/, { timeout: 15_000 });
      await flatSecondHalf('it')(page);
    });
    expect(gameplayOf(switched)).toEqual(gameplayOf(english));
  });

  test('the neighbour pressed too hard closes up the same way in both', async ({ browser }) => {
    test.setTimeout(420_000);
    const english = await inLanguage(browser, 'en', atTheFlatSave, flatPressed());
    const italian = await inLanguage(browser, 'it', atTheFlatSave, flatPressed());
    expect(english.game.storyProgress.neighbourClosedUp).toBe(true);
    expect(english.game.storyProgress.samNameRevealed).toBeUndefined();
    expect(english.investigation.discoveredNoteIds).not.toContain('flat-kitchen-son-sam');
    expect(gameplayOf(italian)).toEqual(gameplayOf(english));
  });
});

test.describe('the language at the start', () => {
  const titleScreen = async (page) => {
    await page.goto('/');
    await page.locator('.public-service-announcement_container .menu-btn').click();
    await page.locator('.logo_overlay').click();
  };

  for (const [locale, enter, language] of [['it-IT', 'CONTINUA', 'it'], ['en-GB', 'CONTINUE', 'en'], ['de-DE', 'CONTINUE', 'en']]) {
    test(`follows a ${locale} device until the player chooses`, async ({ browser }) => {
      const context = await browser.newContext({ locale, viewport: { width: 1920, height: 980 } });
      const page = await context.newPage();
      await page.goto('/');
      await expect(page.locator('.public-service-announcement_container .menu-btn')).toHaveText(enter);
      await expect(page.locator('html')).toHaveAttribute('lang', language);
      await context.close();
    });
  }

  test("keeps the player's choice over the device's language, through reloads and a new game", async ({ browser }) => {
    const context = await browser.newContext({ locale: 'it-IT', viewport: { width: 1920, height: 980 } });
    const page = await context.newPage();
    await titleScreen(page);
    await expect(page.getByRole('button', { name: 'Italiano' })).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'English' }).click();
    await expect(page.locator('.btns-container .menu-btn')).toHaveText('New Game');

    await page.reload();
    await expect(page.locator('.public-service-announcement_container .menu-btn')).toHaveText('CONTINUE');
    await page.locator('.public-service-announcement_container .menu-btn').click();
    await page.locator('.logo_overlay').click();
    await page.locator('.btns-container .menu-btn').click();
    await expect(page).toHaveURL(/\/great-portland-street$/);
    await expect(page.locator('.tutorial-tip')).toContainText(words('en', 'tutorial.welcome'), { timeout: 20_000 });
    await context.close();
  });
});
