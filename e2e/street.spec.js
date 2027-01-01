import { test, expect, seedSave, readSave, dismissSpeech, continueGame, barrierReleasedSave } from './fixtures.js';

test('Frank says why he is here the first time he leaves the station, and only then', async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street-ticket-hall');
  await page.locator('#to-street').click();
  await expect(page).toHaveURL(/\/great-portland-street-exterior$/, { timeout: 15_000 });

  // No way off the street until he's said why he's here
  const exits = page.locator('#to-underground, #to-residential-street, #to-regents-park');
  await expect(exits).toHaveCount(0);
  const overlay = page.locator('.talk-overlay');
  await expect(overlay).toContainText('Another wet night in London.');
  expect((await readSave(page)).game.storyProgress.leftStation).toBeFalsy();
  await expect(exits).toHaveCount(0);
  await dismissSpeech(page);
  await expect(exits).toHaveCount(3);
  // Marked, and where he's going noted, once he's said it all
  await expect.poll(async () => (await readSave(page)).game.storyProgress.leftStation).toBe(true);
  expect((await readSave(page)).investigation.discoveredNoteIds).toContain('head-to-victims-flat');
  await expect(page.locator('.note-toast')).toContainText("Head to the victim's flat");

  await page.locator('#to-underground').click();
  await expect(page).toHaveURL(/\/great-portland-street-ticket-hall$/, { timeout: 15_000 });
  await page.locator('#to-street').click();
  await expect(page).toHaveURL(/\/great-portland-street-exterior$/, { timeout: 15_000 });
  await page.waitForTimeout(1500);
  await expect(overlay).toHaveCount(0);
});

const leftStationSave = {
  ...barrierReleasedSave,
  game: {
    ...barrierReleasedSave.game,
    storyProgress: { ...barrierReleasedSave.game.storyProgress, leftStation: true },
  },
};

test("Frank crosses the two long streets 40% faster than he walks indoors, with the same walk cycle", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  // ms per game px of his first leg, from the transition set as he sets off
  const msPerPx = async (route, x, y) => {
    await page.goto(route);
    await page.waitForTimeout(1500);
    const from = await page.locator('#player-container').evaluate((el) => [el.offsetLeft, el.offsetTop]);
    await page.mouse.click(x, y);
    const { left, top, ms, cycle } = await page.locator('#player-container').evaluate((el) => ({
      left: parseFloat(el.style.left),
      top: parseFloat(el.style.top),
      ms: parseFloat(el.style.transition.match(/top (\d+(?:\.\d+)?)ms/)[1]),
      cycle: getComputedStyle(document.getElementById('player-sprite')).animationDuration,
    }));
    return { rate: ms / (Math.abs(left - from[0]) + Math.abs(top - from[1])), cycle };
  };

  const station = await msPerPx('/great-portland-street-exterior', 1100, 650);
  const residential = await msPerPx('/residential-street', 700, 640);
  const hallway = await msPerPx('/victims-flat-hallway', 900, 760);
  expect(station.rate).toBeCloseTo(4 / 1.4, 1);
  expect(residential.rate).toBeCloseTo(4 / 1.4, 1);
  expect(hallway.rate).toBeCloseTo(4, 1);
  expect(new Set([station.cycle, residential.cycle, hallway.cycle])).toEqual(new Set(['1.2s']));
});

test('clicking anywhere from the jewellers rightwards walks Frank there, and he says it is the wrong way', async ({ page }) => {
  await seedSave(page, leftStationSave);
  await page.goto('/great-portland-street-exterior');
  const overlay = page.locator('.talk-overlay');
  const feet = () =>
    page.locator('#player-container').evaluate((el) => ({ x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight }));

  // The shop sign, the pavement, the road near the screen's edge (left of the fullscreen button in the
  // corner): he always stays on the pavement
  for (const [x, y] of [[1480, 210], [1650, 640], [1780, 950]]) {
    await page.mouse.click(x, y);
    await expect(overlay).toContainText("As much as I'd like", { timeout: 15_000 });
    const at = await feet();
    expect(Math.abs(at.x - x)).toBeLessThan(5);
    expect(at.y).toBeGreaterThan(560);
    expect(at.y).toBeLessThan(700);
    await dismissSpeech(page);
  }

  // Just left of the shop is ordinary pavement
  await page.mouse.click(1400, 640);
  await page.waitForTimeout(2500);
  await expect(overlay).toHaveCount(0);
  await expect(page).toHaveURL(/great-portland-street-exterior$/);
});

test('clicking the pavement at the far left of the street leaves for the residential street', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/great-portland-street-exterior');

  await page.mouse.click(40, 640);
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 15_000 });
});

// clicks through the neighbour's lines till her options come back or she ends the chat; returns all that was said
const clickThroughChat = async (page) => {
  const speech = page.locator('.npc-dialogue-portraits__speech');
  await expect(speech).toBeVisible({ timeout: 15_000 });
  let said = '';
  for (let i = 0; i < 40 && (await page.locator('.npc-dialogue').count()) === 0 && (await page.locator('.npc-dialogue-overlay').count()) > 0; i++) {
    said += ` ${await speech.textContent({ timeout: 500 }).catch(() => '')}`;
    await page.locator('.npc-dialogue-overlay').click({ timeout: 2_000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
  return said;
};

const talkToNeighbour = async (page) => {
  await page.locator('.npc', { has: page.getByAltText('Neighbour') }).click();
  await page.getByRole('button', { name: 'Talk to Neighbour' }).click();
};

// Asks her all four things, each the given way
const askEverything = async (page, approach) => {
  for (const topic of ['their-friendship', 'recent-behaviour', 'work', 'family']) {
    await page.locator(`[data-option-id="${topic}"]`).click();
    await page.locator(`[data-option-id="${topic}:${approach}"]`).click();
    await clickThroughChat(page);
  }
};

const cameraX = (page) => page.evaluate(() =>
  -new DOMMatrix(getComputedStyle(document.querySelector('.scene-world')).transform).m41);

test('the left of the street leads to a long residential street that scrolls with Frank', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/great-portland-street-exterior');

  await page.locator('#to-residential-street').click();
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 15_000 });

  await expect(page.locator('#player-sprite')).toHaveClass(/left/);
  await expect.poll(() => cameraX(page)).toBe(3840);
  expect(await page.locator('.residential-street img').evaluate((img) => img.getBoundingClientRect().width)).toBe(5760);

  await page.mouse.click(100, 640);
  await expect.poll(() => cameraX(page), { timeout: 15_000 }).toBeLessThan(3840);
  await expect.poll(async () => {
    const box = await page.locator('#player-container').boundingBox();
    return Math.round(box.x + box.width / 2 + (await cameraX(page)));
  }, { timeout: 15_000 }).toBeLessThan(4100);

  await page.mouse.click(1700, 640);
  await expect.poll(() => cameraX(page), { timeout: 15_000 }).toBeGreaterThan(3700);
  await page.mouse.click(1700, 640);
  await expect.poll(() => cameraX(page), { timeout: 15_000 }).toBe(3840);
  await page.mouse.click(1880, 640);
  await expect(page).toHaveURL(/\/great-portland-street-exterior$/, { timeout: 15_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '0px');
  await expect(page.locator('#player-sprite')).toHaveClass(/right/);
});

test('Continue puts Frank back where he stopped on the residential street, not at the end he came in', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, { ...leftStationSave, game: { ...leftStationSave.game, currentScene: 'residential-street' } });
  await page.goto('/residential-street');
  const left = () => page.locator('#player-container').evaluate((el) => el.style.left);
  await page.waitForTimeout(1000);
  const cameIn = await left();

  await page.mouse.click(100, 640);
  await expect(page.locator('#player-sprite')).toHaveClass(/walk/);
  await expect(page.locator('#player-sprite')).not.toHaveClass(/walk/, { timeout: 15_000 });
  const stopped = await left();
  expect(stopped).not.toBe(cameIn);
  // Walking changes no state, but where he stopped is saved
  await expect.poll(async () => (await readSave(page)).game.playerPosition?.x).toBe(stopped);

  await continueGame(page);
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 15_000 });
  await expect.poll(left).toBe(stopped);
  await expect.poll(() => cameraX(page)).toBeLessThan(3840);
});

test("the victim's door leads into the flat's hallway, and back out again", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, {
    ...leftStationSave,
    game: {
      ...leftStationSave.game,
      storyProgress: { ...leftStationSave.game.storyProgress, greetedBartlet: true },
      currentScene: 'residential-street', playerPosition: { x: '1100px', y: '180px' }, playerDirection: 'left',
    },
  });
  await page.goto('/residential-street');

  await page.locator('#to-victims-flat').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 15_000 });
  await expect(page.locator('#player-sprite')).toHaveClass(/up/);
  await expect(page.locator('#player-container')).toHaveCSS('left', '790px');

  await page.mouse.click(900, 965);
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 15_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '577px');
  await expect(page.locator('#player-sprite')).toHaveClass(/down/);
});

test('the first time Frank makes for the flat, he and the constable say hello, then he goes in', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, {
    ...leftStationSave,
    game: { ...leftStationSave.game, currentScene: 'residential-street', playerPosition: { x: '1100px', y: '180px' }, playerDirection: 'left' },
  });
  await page.goto('/residential-street');

  await page.locator('#to-victims-flat').click();
  const speech = (who) => page.locator(`.npc-dialogue-portraits__speech--${who}`);
  for (const [who, line] of [['frank', 'Evening, Bartlet.'], ['npc', "Frank! Thought they might send you. Go on up, the SOCO's already inside."]]) {
    await expect(speech(who).locator('.npc-dialogue-portraits__untyped')).toHaveText('', { timeout: 15_000 });
    await expect(speech(who)).toHaveText(line);
    await expect(page).toHaveURL(/\/residential-street$/);
    await page.locator('.npc-dialogue-overlay').click();
  }
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 15_000 });
  expect((await readSave(page)).game.storyProgress.greetedBartlet).toBe(true);
});

test("the hall's second door leads into the living room, and back", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-hallway');

  await page.locator('#to-living-room').click();
  await expect(page).toHaveURL(/\/victims-flat-living-room$/, { timeout: 20_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '184px');
  await expect(page.locator('#player-sprite')).toHaveClass(/right/);

  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '684px');
});

test("the hall's first door leads into the kitchen, and back", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-hallway');

  await page.locator('#to-kitchen').click();
  await expect(page).toHaveURL(/\/victims-flat-kitchen$/, { timeout: 20_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '960px');
  await expect(page.locator('#player-sprite')).toHaveClass(/up/);
  await expect(page.locator('.rainy-window__rain')).toBeVisible();

  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '604px');
  await expect(page.locator('#player-sprite')).toHaveClass(/right/);
});

test("the door at the end of the hall leads into the bedroom, and back", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-hallway');

  await page.locator('#to-bedroom').click();
  await expect(page).toHaveURL(/\/victims-flat-bedroom$/, { timeout: 30_000 });
  await expect(page.locator('#player-container')).toHaveCSS('left', '844px');
  await expect(page.locator('#player-sprite')).toHaveClass(/up/);
  await expect(page.locator('.rainy-window__rain')).toBeVisible();

  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await expect(page.locator('#player-container')).toHaveCSS('top', '201px');
  await expect(page.locator('#player-sprite')).toHaveClass(/down/);
});

test('Frank starts his briefing again after a reload half-way through it', async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street-exterior');
  const overlay = page.locator('.talk-overlay');
  await expect(overlay).toContainText('Another', { timeout: 15_000 });
  await overlay.click();
  await overlay.click();
  await expect(overlay).toContainText('suspicious death', { timeout: 15_000 });

  await page.reload();
  await expect(overlay).toContainText('Another', { timeout: 15_000 });
  expect((await readSave(page)).game.storyProgress.leftStation).toBeFalsy();
  await expect(page.locator('#to-regents-park')).toHaveCount(0);
});

test("Frank's portrait talks only while his line types out, even when he's skipped ahead", async ({ page }) => {
  await seedSave(page, barrierReleasedSave);
  await page.goto('/great-portland-street-exterior');
  const overlay = page.locator('.talk-overlay');
  const portrait = page.locator('#portrait-sprite');
  await expect(overlay).toContainText('Another', { timeout: 15_000 });
  await expect(portrait).toHaveCSS('animation-name', 'talk');

  await overlay.click();
  await expect(overlay).toHaveText('Another wet night in London.');
  await expect(portrait).toHaveCSS('animation-name', 'none');

  await overlay.click();
  await expect(portrait).toHaveCSS('animation-name', 'talk');
  await expect(overlay).toHaveText("I've been assigned a suspicious death. Male victim, found at his flat.", { timeout: 15_000 });
  await expect(portrait).toHaveCSS('animation-name', 'none');
});


test('the victim lies dead on the living room sofa', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-living-room');

  const body = page.locator('#occluder-victim-body');
  await expect(body).toBeVisible();
  // under Frank while he's in front of the sofa
  await expect(body).toHaveCSS('z-index', '2');
});

test('Frank remarks on each thing laid about the living room', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-living-room');

  for (const id of ['glass', 'pill-bottle', 'bedding', 'tablets', 'id-card']) {
    await expect(page.locator(`#occluder-${id}`)).toBeVisible();
  }
  const remarks = {
    'The body': 'Slumped back on the sofa',
    'The glass': 'A glass of water',
    'The tablets': 'Tablets.',
    'The work pass': 'A work pass',
    'The pill bottle': 'A prescription bottle',
    'The bedding': 'A duvet and a pillow',
    'The family photograph': 'Him and a lad',
  };
  for (const [name, line] of Object.entries(remarks)) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.getByRole('button', { name: `Inspect ${name}` }).click();
    await expect(page.locator('.talk-overlay')).toContainText(line, { timeout: 20_000 });
    await dismissSpeech(page);
  }
});

test('Frank remarks on the things in the bedroom', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-bedroom');

  await expect(page.locator('#occluder-schoolwork')).toBeVisible();
  const remarks = {
    'The certificate': 'A certificate',
    'The drawings': 'Crayon drawings',
    'The schoolwork': 'Exercise books',
  };
  for (const [name, line] of Object.entries(remarks)) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.getByRole('button', { name: `Inspect ${name}` }).click();
    await expect(page.locator('.talk-overlay')).toContainText(line, { timeout: 20_000 });
    await dismissSpeech(page);
  }
});

test('Frank finds the overdue bills and the savings account letter in the post, and the front door still lets him out', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-hallway');

  await page.getByRole('button', { name: 'The post on the hall table', exact: true }).click();
  await page.getByRole('button', { name: 'Inspect The post on the hall table' }).click();
  await expect(page.locator('.talk-overlay')).toContainText('Overdue bills', { timeout: 20_000 });
  await dismissSpeech(page);
  await expect(page).toHaveURL(/\/victims-flat-hallway$/);
  await expect.poll(async () => (await readSave(page)).investigation.discoveredNoteIds)
    .toEqual(expect.arrayContaining(['flat-hallway-bills', 'flat-hallway-savings-account']));

  await page.locator('#leave-flat').click();
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 30_000 });
});

test('inspecting the fridge and the cupboards opens them while Frank talks, then shuts them, and he reads the calendar, noting the cake, the cupboards and the calendar', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-kitchen');

  await expect(page.locator('.opening-door')).toHaveCount(0);
  const remarks = { 'The fridge': ['birthday cake', 'fridge'], 'The cupboards': ['A tin of beans', 'cupboards'], 'The calendar': ['A calendar'] };
  for (const [name, [line, opens]] of Object.entries(remarks)) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.getByRole('button', { name: `Inspect ${name}` }).click();
    await expect(page.locator('.talk-overlay')).toContainText(line, { timeout: 20_000 });
    if (opens) {
      await expect(page.locator(`[data-opening="${opens}"][data-state="open"]`)).toHaveCount(2);
      if (opens === 'fridge') await page.screenshot({ path: 'test-results/kitchen-fridge-open.png' });
    }
    await dismissSpeech(page);
    // shut again once he's said his piece
    await expect(page.locator('.opening-door')).toHaveCount(0);
  }
  await expect.poll(async () => (await readSave(page)).investigation.discoveredNoteIds).toEqual(expect.arrayContaining(['flat-kitchen-birthday-cake', 'flat-kitchen-cupboards', 'flat-kitchen-calendar']));
});

test('the neighbour leans at the back of the kitchen smoking, and Frank can talk to her', async ({ page }) => {
  test.setTimeout(60_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-kitchen');

  const sprite = page.getByAltText('Neighbour');
  await expect(sprite).toHaveAttribute('data-animation', 'lean');
  await expect(sprite).toHaveAttribute('data-animation', 'drag', { timeout: 10_000 });
  await page.screenshot({ path: 'test-results/kitchen-neighbour.png' });

  await page.locator('.npc', { has: sprite }).click();
  await page.locator('.interaction-menu .interaction-btn', { has: page.locator('.talk-icon') }).click();
  // her account plays straight off, the first time
  await expect(page.locator('.npc-dialogue-portraits__speech--frank')).toContainText("You're the one", { timeout: 15_000 });
  await expect(page.locator('#player-sprite')).toHaveClass(/left/);
  const said = await clickThroughChat(page);
  expect(said).toContain('rang you lot');
  for (const topic of ['Ask about the two of them', "Ask how he'd been lately", 'Ask about his work', 'Ask about his family']) {
    await expect(page.getByRole('button', { name: topic })).toBeVisible();
  }
  await page.getByRole('button', { name: 'Ask about his family' }).click();
  await expect(page.locator('.npc-dialogue__option')).toHaveText([
    'Was there anyone he was close to? Family?',
    'Did he have any family?',
    "There's a kid's bedroom in there. Whose is it?",
  ]);
});

test('the SOCO can be clicked while he stands still, facing left', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-living-room');

  const soco = page.locator('.npc', { has: page.getByAltText('Scene of crime officer') });
  await expect(soco.getByAltText('Scene of crime officer')).toHaveAttribute('data-animation', 'still');
  await expect(soco).toHaveClass(/npc--facing-left/);
  const frame = await soco.locator('.npc__sprite-frame').boundingBox();
  await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height * 0.4);
  await expect(page.locator('[data-menu-for="soco"] .talk-icon')).toBeVisible();
});

test('the SOCO stands, photographs the body, moves spot every 20 seconds, and stands still to talk', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-living-room');

  const soco = page.locator('.npc', { has: page.getByAltText('Scene of crime officer') });
  // not his portrait in the chat
  const sprite = soco.getByAltText('Scene of crime officer');
  await expect(sprite).toHaveAttribute('data-animation', 'still');
  await expect(sprite).toHaveAttribute('data-animation', 'photograph', { timeout: 5_000 });
  await expect(page.locator('.camera-flash')).toBeAttached();
  await expect(sprite).toHaveAttribute('data-animation', 'still', { timeout: 6_000 });
  const firstSpot = await soco.evaluate((el) => el.style.left);

  await expect(sprite).toHaveAttribute('data-animation', 'walk', { timeout: 20_000 });
  await expect(sprite).toHaveAttribute('data-animation', 'still', { timeout: 10_000 });
  const secondSpot = await soco.evaluate((el) => el.style.left);
  expect(secondSpot).not.toBe(firstSpot);

  await soco.click();
  await page.locator('.interaction-menu .interaction-btn', { has: page.locator('.talk-icon') }).click();
  // his rundown, no questions to choose from
  await expect(page.locator('.npc-dialogue-portraits__speech--frank')).toContainText("What've we got?", { timeout: 15_000 });
  await expect(page.locator('.npc-dialogue')).toHaveCount(0);
  await page.waitForTimeout(21_000);
  await expect(sprite).toHaveAttribute('data-animation', 'still');
  expect(await soco.evaluate((el) => el.style.left)).toBe(secondSpot);
  await expect(page.locator('.camera-flash')).toHaveCount(0);
});

test("clicks on the family photo where the SOCO's head is over it go to the photo, even with Frank behind him", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-living-room');

  const soco = page.locator('.npc', { has: page.getByAltText('Scene of crime officer') });
  const sprite = soco.getByAltText('Scene of crime officer');
  // At his spot in front of the coffee table, his head is in front of the family photo
  await expect.poll(() => soco.evaluate((el) => el.style.left), { timeout: 30_000 }).toBe('790px');
  await expect(sprite).toHaveAttribute('data-animation', 'still', { timeout: 10_000 });

  // By position, as a player clicks: Playwright won't click an element the SOCO's box lies over
  const photo = page.locator('[data-hotspot="family-photograph"]');
  const area = await photo.locator('.hotspot__area').boundingBox();
  const middle = { x: area.x + area.width / 2, y: area.y + area.height / 2 };
  await page.mouse.click(middle.x, middle.y);
  // Looking at it puts Frank behind him, so the SOCO is drawn over Frank
  await page.locator('[data-menu-for="family-photograph"] .inspect-icon').click();
  await dismissSpeech(page);
  await expect(soco).toHaveClass(/npc--over-player/);
  await expect(sprite).toHaveAttribute('data-animation', 'still', { timeout: 10_000 });

  expect(await page.evaluate(({ x, y }) => Boolean(document.elementFromPoint(x, y)?.closest('.npc')), middle)).toBe(true);
  await page.mouse.click(middle.x, middle.y);
  await expect(page.locator('[data-menu-for="family-photograph"] .inspect-icon')).toBeVisible();
  await expect(page.locator('[data-menu-for="soco"] .talk-icon')).toHaveCount(0);

  // He can still be clicked anywhere else on him
  await page.mouse.click(middle.x, middle.y);
  await expect(page.locator('[data-menu-for="family-photograph"] .inspect-icon')).toHaveCount(0);
  const frame = await soco.locator('.npc__sprite-frame').boundingBox();
  await page.mouse.click(frame.x + frame.width / 2, frame.y + frame.height * 0.85);
  await expect(page.locator('[data-menu-for="soco"] .talk-icon')).toBeVisible();
});

test("won round, the neighbour lets slip the son's name, which unlocks the laptop, and she'll say no more", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-living-room');

  const openLaptop = async () => {
    await page.getByRole('button', { name: 'The laptop', exact: true }).click();
    await page.getByRole('button', { name: 'Inspect The laptop' }).click();
    await expect(page.locator('.laptop')).toBeVisible({ timeout: 20_000 });
  };
  const closeLaptop = async () => {
    await page.locator('.laptop .game-modal__close').click();
    await expect(page.locator('.laptop')).toHaveCount(0);
  };
  const goTo = async (room) => {
    await page.locator('#to-hallway').click();
    await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
    await page.locator(`#to-${room}`).click();
    await expect(page).toHaveURL(new RegExp(`/victims-flat-${room}$`), { timeout: 20_000 });
  };

  await openLaptop();
  await expect(page.getByLabel('Password')).toBeDisabled();
  await page.screenshot({ path: 'test-results/laptop-locked.png' });
  await closeLaptop();

  // her account, then all four asked nicely, and nothing to show her yet
  await goTo('kitchen');
  await talkToNeighbour(page);
  await clickThroughChat(page);
  await askEverything(page, 'nice');
  const family = await page.locator('[data-option-id="family"]').getAttribute('class');
  expect(family).toContain('heard');
  await expect(page.getByRole('button', { name: 'Show her the pill bottle' })).toHaveCount(0);
  expect((await readSave(page)).dialogue.standing.neighbour).toEqual({ rapport: 4, defensiveness: 0 });
  await page.locator('.npc-dialogue__close').click();

  // picking them up notes them and takes them out of the room
  await goTo('living-room');
  for (const [name, said, prop, itemId] of [
    ['The pill bottle', 'Not his name', 'pill-bottle', 'pill-bottle'],
    ['The work pass', 'work pass', 'id-card', 'work-pass'],
  ]) {
    await page.getByRole('button', { name, exact: true }).click();
    await page.getByRole('button', { name: `Pick up ${name}` }).click();
    await expect(page.locator('.talk-overlay')).toContainText(said, { timeout: 20_000 });
    await dismissSpeech(page);
    await expect(page.locator(`#occluder-${prop}`)).toHaveCount(0);
    await expect(page.getByRole('button', { name, exact: true })).toHaveCount(0);
    await expect.poll(async () => (await readSave(page)).inventory.items.map((item) => item.id)).toContain(itemId);
  }
  expect((await readSave(page)).investigation.discoveredNoteIds).toEqual(
    expect.arrayContaining(['flat-living-room-prescription', 'flat-living-room-security-pass'])
  );

  // back in the kitchen, her account doesn't play again
  await goTo('kitchen');
  await talkToNeighbour(page);
  await expect(page.locator('.npc-dialogue')).toBeVisible({ timeout: 15_000 });
  await page.getByRole('button', { name: 'Show her the pill bottle' }).click();
  expect(await clickThroughChat(page)).toContain("that's mine");
  await page.locator('[data-option-id="show-pill-bottle:nice"]').click();
  const said = await clickThroughChat(page);
  expect(said).toContain('Sam?');
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);
  const save = await readSave(page);
  expect(save.investigation.discoveredNoteIds).toEqual(expect.arrayContaining([
    'flat-kitchen-neighbours-key', 'flat-kitchen-found-him', 'flat-kitchen-on-edge-over-work', 'flat-kitchen-nights-in-the-city',
    'flat-kitchen-neighbours-pills', 'flat-kitchen-son-sam',
  ]));
  expect(save.investigation.discoveredNoteIds).not.toContain('flat-kitchen-on-edge');
  expect(save.game.storyProgress).toMatchObject({ neighbourShownBottle: true, samNameRevealed: true, neighbourClosedUp: true });

  // she won't talk any more
  await talkToNeighbour(page);
  expect(await clickThroughChat(page)).toContain("I've told you all");
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);

  await goTo('living-room');
  await openLaptop();
  await page.getByLabel('Password').fill('Sam');
  await page.getByRole('button', { name: 'Log in' }).click();
  await page.getByRole('button', { name: 'Wayfarer' }).click();
  await page.getByRole('button', { name: 'History' }).click();
  await expect(page.locator('.laptop__history')).toContainText('Halden Group');
  await page.screenshot({ path: 'test-results/laptop-history.png' });
  await page.locator('[data-visit-id="theft-reported"]').click();
  await expect.poll(async () => (await readSave(page)).investigation.discoveredNoteIds)
    .toContain('flat-living-room-browser-history');
  await closeLaptop();

  await openLaptop();
  await expect(page.getByLabel('Password')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Wayfarer' })).toBeVisible();
});

test("pressed too hard, the neighbour shuts down without naming the son, for good, and the laptop stays locked", async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, {
    ...leftStationSave,
    inventory: { items: [{ id: 'pill-bottle', name: 'Pill bottle', quantity: 1 }] },
  });
  await page.goto('/victims-flat-kitchen');

  // pressed on two things, nice on two
  await talkToNeighbour(page);
  await clickThroughChat(page);
  await page.locator('[data-option-id="work"]').click();
  await page.locator('[data-option-id="work:pressing"]').click();
  expect(await clickThroughChat(page)).toContain('not his boss');
  // nothing to show her till all four are asked, bottle or no bottle
  await expect(page.getByRole('button', { name: 'Show her the pill bottle' })).toHaveCount(0);
  await page.locator('[data-option-id="their-friendship"]').click();
  await page.locator('[data-option-id="their-friendship:pressing"]').click();
  await clickThroughChat(page);
  // on her guard, she says less about how he'd been, even asked nicely
  await page.locator('[data-option-id="recent-behaviour"]').click();
  await page.locator('[data-option-id="recent-behaviour:nice"]').click();
  expect(await clickThroughChat(page)).toContain('He said it was nothing');
  await page.locator('[data-option-id="family"]').click();
  await page.locator('[data-option-id="family:nice"]').click();
  await clickThroughChat(page);

  await page.getByRole('button', { name: 'Show her the pill bottle' }).click();
  await clickThroughChat(page);
  await page.locator('[data-option-id="show-pill-bottle:pressing"]').click();
  const said = await clickThroughChat(page);
  expect(said).toContain('his boy');
  expect(said).not.toContain('Sam');
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);
  const save = await readSave(page);
  expect(save.investigation.discoveredNoteIds).not.toContain('flat-kitchen-son-sam');
  expect(save.investigation.discoveredNoteIds).toEqual(expect.arrayContaining(['flat-kitchen-neighbours-key', 'flat-kitchen-on-edge']));
  expect(save.investigation.discoveredNoteIds).not.toContain('flat-kitchen-on-edge-over-work');
  expect(save.game.storyProgress.neighbourClosedUp).toBe(true);
  expect(save.game.storyProgress.samNameRevealed).toBeFalsy();

  // leaving and coming back doesn't give Frank another go
  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await page.locator('#to-kitchen').click();
  await expect(page).toHaveURL(/\/victims-flat-kitchen$/, { timeout: 20_000 });
  await talkToNeighbour(page);
  expect(await clickThroughChat(page)).toContain("I've told you all");
  await expect(page.locator('.npc-dialogue')).toHaveCount(0);

  await page.locator('#to-hallway').click();
  await expect(page).toHaveURL(/\/victims-flat-hallway$/, { timeout: 20_000 });
  await page.locator('#to-living-room').click();
  await expect(page).toHaveURL(/\/victims-flat-living-room$/, { timeout: 20_000 });
  await page.getByRole('button', { name: 'The laptop', exact: true }).click();
  await page.getByRole('button', { name: 'Inspect The laptop' }).click();
  await expect(page.getByLabel('Password')).toBeDisabled({ timeout: 20_000 });
});

test('on the residential street, Frank turns away from the front doors and grumbles at the TO LET board', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/residential-street');
  const overlay = page.locator('.talk-overlay');

  await page.locator('[data-hotspot="front-door-9"] .hotspot__area').click({ position: { x: 40, y: 200 } });
  await page.getByRole('button', { name: 'Inspect Front door' }).click();
  await expect(overlay).toContainText("This isn't the right address.", { timeout: 15_000 });
  await dismissSpeech(page);

  // Up the street until the camera brings it on screen
  const board = page.locator('[data-hotspot="to-let-board"] .hotspot__area');
  await expect(async () => {
    await page.mouse.click(150, 640);
    await expect(board).toBeInViewport({ ratio: 1, timeout: 4000 });
  }).toPass({ timeout: 40_000 });
  await board.click();
  await page.getByRole('button', { name: 'Inspect The TO LET board' }).click();
  await expect(overlay).toContainText('Another empty property.', { timeout: 20_000 });
  // Once to finish typing, once for the next line
  await expect(async () => {
    await overlay.click();
    await expect(overlay).toContainText("can't afford these rents anymore", { timeout: 1000 });
  }).toPass({ timeout: 10_000 });
  await dismissSpeech(page);
});

test('by the flat, Frank has something to say about the cash machine, the boarded-up door, the mattress and the rubbish', async ({ page }) => {
  test.setTimeout(90_000);
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-hallway');
  await page.locator('#leave-flat').click();
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 15_000 });
  const overlay = page.locator('.talk-overlay');

  // Left to right, as the camera follows him
  const remarks = [
    ['cash-machine', 'The cash machine', ['Makes no difference to me either way.']],
    ['front-door-1', 'Front door', ['Dereliction. Another cancer in London.']],
    ['mattress', 'The mattress', ["Fly tipping, we don't have time to prioritise this.", 'Maybe someone will benefit.']],
    ['more-rubbish-bags', 'More rubbish bags', ['Yet more rubbish.']],
  ];
  for (const [id, name, [first, ...rest]] of remarks) {
    await page.locator(`[data-hotspot="${id}"] .hotspot__area`).click({ position: { x: 40, y: 40 } });
    await page.getByRole('button', { name: `Inspect ${name}` }).click();
    await expect(overlay).toContainText(first, { timeout: 15_000 });
    for (const line of rest) {
      await expect(async () => {
        await overlay.click();
        await expect(overlay).toContainText(line, { timeout: 1000 });
      }).toPass({ timeout: 10_000 });
    }
    await dismissSpeech(page);
  }
});

test('the constable greets Frank, can be inspected, and Frank won\'t go down the alley at the far end', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 980 });
  await seedSave(page, leftStationSave);
  await page.goto('/victims-flat-hallway');
  await page.locator('#leave-flat').click();
  await expect(page).toHaveURL(/\/residential-street$/, { timeout: 15_000 });
  const overlay = page.locator('.talk-overlay');

  const constable = page.locator('[data-id="constable"]');
  const menu = page.locator('[data-menu-for="constable"]');
  await constable.locator('.npc__sprite').click({ position: { x: 100, y: 200 } });
  // Nothing in the scene is drawn over his menu, the lamp post beside him included
  await page.addStyleTag({ content: '.game-container * { pointer-events: auto !important; }' });
  const onTop = await menu.locator('.talk-icon').evaluate((icon) => {
    const { left, top, width, height } = icon.getBoundingClientRect();
    return icon.contains(document.elementFromPoint(left + width / 2, top + height / 2));
  });
  expect(onTop).toBe(true);
  await page.evaluate(() => document.head.lastElementChild.remove());
  await menu.locator('.talk-icon').click();
  const speech = (who) => page.locator(`.npc-dialogue-portraits__speech--${who}`);
  for (const [who, line] of [['frank', 'Evening, Bartlet.'], ['npc', "Frank! Thought they might send you. Go on up, the SOCO's already inside."]]) {
    await expect(speech(who).locator('.npc-dialogue-portraits__untyped')).toHaveText('', { timeout: 15_000 });
    await expect(speech(who)).toHaveText(line);
    await page.locator('.npc-dialogue-overlay').click();
  }
  await expect(page.locator('.npc-dialogue-overlay')).toHaveCount(0);

  await constable.locator('.npc__sprite').click({ position: { x: 100, y: 200 } });
  await menu.locator('.inspect-icon').click();
  await expect(overlay).toContainText("PC Bartlet, he's close to retirement.", { timeout: 15_000 });
  await dismissSpeech(page);

  await page.locator('#to-alley').click({ position: { x: 40, y: 640 } });
  await expect(overlay).toContainText('No reason to go this way, the crime scene is right here.', { timeout: 15_000 });
  await expect(page).toHaveURL(/\/residential-street$/);
  const feet = await page.locator('#player-container').evaluate((el) => el.offsetLeft + el.offsetWidth / 2);
  expect(feet).toBeLessThan(120);
});
