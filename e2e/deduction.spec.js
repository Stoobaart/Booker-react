import { test, expect, seedSave, arrivedAtStationSave, continueGame, readSave } from './fixtures';

const withCluesSave = {
  ...arrivedAtStationSave,
  inventory: { items: [{ id: 'key', name: 'Door key', quantity: 1 }] },
  investigation: { discoveredNoteIds: ['newspaper-sacked-tube-worker', 'derek-station-worker', 'flat-kitchen-calendar'] },
};

const centreOf = async (locator) => {
  const box = await locator.boundingBox();
  return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
};

const drag = async (page, from, to) => {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move((from.x + to.x) / 2, (from.y + to.y) / 2, { steps: 5 });
  await page.mouse.move(to.x, to.y, { steps: 5 });
  await page.mouse.up();
};

// Where a point a fraction of the way across and down the board, inside its frame, is on screen
const boardPoint = (board, fx, fy) =>
  board.evaluate((el, [fx, fy]) => {
    const rect = el.getBoundingClientRect();
    const scale = rect.width / el.offsetWidth;
    return {
      x: rect.left + (el.clientLeft + el.clientWidth * fx) * scale,
      y: rect.top + (el.clientTop + el.clientHeight * fy) * scale,
    };
  }, [fx, fy]);

// Clicks a quarter of the way along a string, measured just before each try (on a slow machine its rope can
// still be swinging), then cuts it with its X
const cutString = async (page, cutName, index = 0) => {
  const cut = page.getByRole('button', { name: cutName });
  await expect(async () => {
    const point = await page.locator('.board-strings__hit').nth(index).evaluate((path) => {
      const p = path.getPointAtLength(path.getTotalLength() / 4);
      const ctm = path.getScreenCTM();
      return { x: p.x * ctm.a + ctm.e, y: p.y * ctm.d + ctm.f };
    });
    await page.mouse.click(point.x, point.y);
    await expect(cut).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await cut.click();
};

// Every pair of cards on the board, by their titles, that are drawn over each other
const overlappingCards = (board) =>
  board.locator('.board-node').evaluateAll((cards) => {
    const boxes = cards.map((card) => ({ title: card.textContent, box: card.getBoundingClientRect() }));
    return boxes.flatMap((a, i) => boxes.slice(i + 1)
      .filter((b) => a.box.left < b.box.right && b.box.left < a.box.right && a.box.top < b.box.bottom && b.box.top < a.box.bottom)
      .map((b) => [a.title, b.title]));
  });

const expectNear = (point, expected) => {
  expect(point.x).toBeCloseTo(expected.x, 0);
  expect(point.y).toBeCloseTo(expected.y, 0);
};

test.describe('the deductions board', () => {
  test.beforeEach(async ({ page }) => {
    await seedSave(page, withCluesSave);
    await page.goto('/great-portland-street');
    await page.getByRole('button', { name: 'Deductions' }).click();
  });

  test('pins notes and evidence dragged onto it, and takes them off the list', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    const sidebar = dialog.locator('.board-sidebar');

    await expect(sidebar.getByRole('heading')).toHaveText(['Great Portland St']);
    await drag(page, await centreOf(sidebar.getByRole('listitem', { name: 'Derek, the station worker' })), await boardPoint(board, 0.3, 0.4));
    await expect(board.locator('.board-node')).toHaveCount(1);
    await expect(board.locator('.board-node')).toContainText('Derek, the station worker');
    await expect(sidebar.getByRole('listitem', { name: 'Derek, the station worker' })).toHaveCount(0);
    expectNear(await centreOf(board.locator('.board-node')), await boardPoint(board, 0.3, 0.4));

    await dialog.getByRole('tab', { name: 'Evidence' }).click();
    await drag(page, await centreOf(sidebar.getByRole('listitem', { name: 'Door key' })), await boardPoint(board, 0.7, 0.6));
    await expect(board.locator('.board-node--item')).toContainText('Door key');
    await expect(sidebar).toContainText('Everything is on the board');
  });

  test('draws the node dropped last on top of any it overlaps', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    const topNodeAt = (point) =>
      page.evaluate(({ x, y }) => document.elementFromPoint(x, y)?.closest('.board-node')?.querySelector('.board-node__title').textContent, point);

    await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Derek, the station worker' })), await boardPoint(board, 0.3, 0.5));
    await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Sacked Tube worker' })), await boardPoint(board, 0.6, 0.5));
    const derek = board.locator('.board-node', { hasText: 'Derek, the station worker' });
    const mugs = board.locator('.board-node', { hasText: 'Sacked Tube worker' });

    // Derek's card dropped half over the mugs
    await drag(page, await centreOf(derek), await boardPoint(board, 0.5, 0.5));
    expect(await topNodeAt(await boardPoint(board, 0.55, 0.5))).toBe('Derek, the station worker');

    await drag(page, await centreOf(mugs), await boardPoint(board, 0.55, 0.5));
    expect(await topNodeAt(await boardPoint(board, 0.5, 0.5))).toBe('Sacked Tube worker');
  });

  test('takes a node off the board with its X, and it can go back on', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    const entry = dialog.getByRole('listitem', { name: 'Sacked Tube worker' });

    await drag(page, await centreOf(entry), await boardPoint(board, 0.5, 0.5));
    const node = board.locator('.board-node');
    const remove = node.getByRole('button', { name: 'Take Sacked Tube worker off the board' });
    await page.mouse.move(5, 5);
    await expect(remove).toHaveCSS('opacity', '0');
    await node.hover();
    await expect(remove).toHaveCSS('opacity', '1');
    await remove.click();

    await expect(node).toHaveCount(0);
    await expect(entry).toBeVisible();
    await expect(dialog).toBeVisible();
    await drag(page, await centreOf(entry), await boardPoint(board, 0.4, 0.4));
    await expect(node).toContainText('Sacked Tube worker');
  });

  test("drops nothing let go of off the board, and drags pinned nodes about it", async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    const entry = dialog.getByRole('listitem', { name: 'Sacked Tube worker' });

    const start = await centreOf(entry);
    await drag(page, start, { x: start.x, y: start.y + 40 });
    await expect(entry).toBeVisible();
    await expect(board.locator('.board-node')).toHaveCount(0);
    await expect(dialog).toBeVisible();

    await drag(page, await centreOf(entry), await boardPoint(board, 0.5, 0.5));
    const node = board.locator('.board-node');
    await drag(page, await centreOf(node), await boardPoint(board, 0.25, 0.75));
    expectNear(await centreOf(node), await boardPoint(board, 0.25, 0.75));

    // Dragged right off the bottom right corner, it stays on the board
    await drag(page, await centreOf(node), await boardPoint(board, 1.2, 1.2));
    const nodeBox = await node.boundingBox();
    const boardBox = await board.boundingBox();
    expect(nodeBox.x + nodeBox.width).toBeLessThanOrEqual(boardBox.x + boardBox.width + 1);
    expect(nodeBox.y + nodeBox.height).toBeLessThanOrEqual(boardBox.y + boardBox.height + 1);
  });

  test("has a board for the victim's flat, which only takes the flat's notes", async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const sidebar = dialog.locator('.board-sidebar');
    await expect(sidebar.getByRole('listitem', { name: 'Upcoming family commitments' })).toHaveCount(0);

    await dialog.getByRole('tab', { name: "The victim's flat" }).click();
    const board = dialog.getByLabel("The victim's flat board");
    await expect(sidebar.getByRole('heading')).toHaveText(["The victim's flat"]);
    await expect(sidebar.getByRole('listitem', { name: 'Derek, the station worker' })).toHaveCount(0);
    await drag(page, await centreOf(sidebar.getByRole('listitem', { name: 'Upcoming family commitments' })), await boardPoint(board, 0.5, 0.5));
    await expect(board.locator('.board-node')).toContainText('Upcoming family commitments');

    await dialog.getByRole('tab', { name: 'Great Portland St' }).click();
    await expect(dialog.getByLabel('Great Portland St board').locator('.board-node')).toHaveCount(0);
    await expect.poll(async () => (await readSave(page)).deduction?.boards?.['victims-flat']?.nodes?.map((n) => n.id))
      .toEqual(['note:flat-kitchen-calendar']);
  });

  test.describe('strings', () => {
    const pinNote = async (page, name, fx, fy) => {
      const dialog = page.getByRole('dialog', { name: 'Deductions' });
      const board = dialog.getByLabel('Great Portland St board');
      await drag(page, await centreOf(dialog.getByRole('listitem', { name, exact: true })), await boardPoint(board, fx, fy));
      return board.locator('.board-node--note', { hasText: name });
    };

    // How far each string's ends are from the nearest card's pin, on screen
    const endsOffPins = (page) =>
      page.evaluate(() => {
        const pins = [...document.querySelectorAll('.deduction-board__cork .board-node')].map((el) => {
          const r = el.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top };
        });
        return [...document.querySelectorAll('.board-strings [data-connection-id]')].flatMap((g) =>
          [...g.parentElement.querySelectorAll('.board-strings__pin')].map((pin) => {
            const r = pin.getBoundingClientRect();
            const centre = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
            return Math.min(...pins.map((p) => Math.hypot(p.x - centre.x, p.y - centre.y)));
          }));
      });

    test('ties a string between two cards, which stays on their pins as they move', async ({ page }) => {
      const derek = await pinNote(page, 'Derek, the station worker', 0.25, 0.4);
      const paper = await pinNote(page, 'Sacked Tube worker', 0.7, 0.6);
      const strings = page.locator('.board-strings [data-connection-id]');

      await page.getByRole('button', { name: 'Red string' }).click();
      await derek.click();
      await page.mouse.move(600, 300, { steps: 5 });
      await expect(strings).toHaveCount(0);
      await paper.click();
      await expect(strings).toHaveCount(1);
      await expect.poll(async () => (await endsOffPins(page)).length).toBe(2);
      await expect.poll(async () => Math.max(...(await endsOffPins(page)))).toBeLessThan(4);

      const board = page.getByLabel('Great Portland St board');
      await drag(page, await centreOf(paper), await boardPoint(board, 0.5, 0.2));
      await expect.poll(async () => Math.max(...(await endsOffPins(page)))).toBeLessThan(4);
      await drag(page, await centreOf(derek), await boardPoint(board, 0.8, 0.8));
      await expect.poll(async () => Math.max(...(await endsOffPins(page)))).toBeLessThan(4);
    });

    test('takes string off a spool on the ledge, over any card in the corner, whose loose end goes while held', async ({ page }) => {
      const spool = page.getByRole('button', { name: 'Red string' });
      const cork = await page.getByLabel('Great Portland St board').boundingBox();
      const box = await spool.boundingBox();
      expect(box.y).toBeLessThan(cork.y + cork.height);
      expect(box.y + box.height).toBeGreaterThan(cork.y + cork.height);

      // A card dropped in the corner goes under it
      const inSpool = { x: box.x + box.width / 2, y: (box.y + cork.y + cork.height) / 2 };
      await pinNote(page, 'Derek, the station worker', (inSpool.x - cork.x) / cork.width, (inSpool.y - cork.y) / cork.height);
      const hit = await page.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('.string-spool'), inSpool);
      expect(hit).toBe(true);
      const art = spool.locator('img');
      await expect(art).toHaveAttribute('src', /string-spool\./);

      await spool.click();
      await expect(spool).toHaveAttribute('aria-pressed', 'true');
      await expect(art).toHaveAttribute('src', /string-spool-held/);
      await spool.click();
      await expect(spool).toHaveAttribute('aria-pressed', 'false');
      await expect(art).toHaveAttribute('src', /string-spool\./);
    });

    test('lets go of a string tied to one card when the cork is clicked', async ({ page }) => {
      const derek = await pinNote(page, 'Derek, the station worker', 0.25, 0.4);
      const paper = await pinNote(page, 'Sacked Tube worker', 0.7, 0.6);
      const spool = page.getByRole('button', { name: 'Red string' });

      await spool.click();
      await derek.click();
      const board = page.getByLabel('Great Portland St board');
      const empty = await boardPoint(board, 0.5, 0.9);
      await page.mouse.click(empty.x, empty.y);
      await expect(spool).toHaveAttribute('aria-pressed', 'false');
      await paper.click();
      await expect(page.locator('.board-strings [data-connection-id]')).toHaveCount(0);
      await expect(page.getByRole('dialog', { name: 'Deductions' })).toBeVisible();
    });

    test('shows a red X on the middle of a string that makes nothing, which grows and fades, and keeps the string', async ({ page }) => {
      const derek = await pinNote(page, 'Derek, the station worker', 0.2, 0.3);
      const dialog = page.getByRole('dialog', { name: 'Deductions' });
      const board = dialog.getByLabel('Great Portland St board');
      await dialog.getByRole('tab', { name: 'Evidence' }).click();
      await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Door key' })), await boardPoint(board, 0.8, 0.3));
      await page.getByRole('button', { name: 'Red string' }).click();
      await derek.click();
      await board.locator('.board-node', { hasText: 'Door key' }).click();

      const cross = page.locator('.board-strings__miss');
      // On the first frame it shows, as it only lasts a second and a half: where it is against the string's middle,
      // and its animation, paused and sampled, so a slow machine can't miss it
      const measured = await page.waitForFunction(() => {
        const el = document.querySelector('.board-strings__miss');
        if (!el || getComputedStyle(el).visibility !== 'visible') return null;
        const path = document.querySelector('.board-strings__hit');
        // The rope's middle as the board works it out, from the points the path is drawn through (rounded to px)
        const points = path.getAttribute('d').match(/-?[\d.]+ -?[\d.]+/g).map((xy) => xy.split(' ').map(Number));
        const before = points[Math.ceil(points.length / 2) - 1];
        const after = points[Math.floor(points.length / 2)];
        const p = { x: (before[0] + after[0]) / 2, y: (before[1] + after[1]) / 2 };
        const ctm = path.getScreenCTM();
        const box = el.getBoundingClientRect();
        const [animation] = el.getAnimations();
        animation.pause();
        const at = (time) => {
          animation.currentTime = time;
          const style = getComputedStyle(el);
          return { scale: new DOMMatrix(style.transform).a, opacity: Number(style.opacity) };
        };
        const samples = { start: at(0), grown: at(600), end: at(1500) };
        animation.play();
        return {
          off: Math.hypot(box.left + box.width / 2 - (p.x * ctm.a + ctm.e), box.top + box.height / 2 - (p.y * ctm.d + ctm.f)),
          duration: animation.effect.getComputedTiming().duration,
          ...samples,
        };
      }, null, { polling: 'raf' });
      const seen = await measured.jsonValue();
      expect(seen.off).toBeLessThan(3);
      expect(seen.duration).toBe(1500);
      expect(seen.grown.scale).toBeGreaterThan(seen.start.scale);
      expect(seen.start.opacity).toBe(1);
      expect(seen.end.opacity).toBe(0);

      await expect(cross).toHaveCount(0, { timeout: 5_000 });
      await expect(page.locator('.board-strings [data-connection-id]')).toHaveCount(1);
    });

    test('shows no X on a string that makes a deduction', async ({ page }) => {
      const derek = await pinNote(page, 'Derek, the station worker', 0.2, 0.3);
      const paper = await pinNote(page, 'Sacked Tube worker', 0.8, 0.3);
      await page.getByRole('button', { name: 'Red string' }).click();
      await derek.click();
      await paper.click();
      await expect(page.locator('.board-node--deduction')).toHaveCount(1);
      await page.waitForTimeout(300);
      await expect(page.locator('.board-strings__miss')).toHaveCount(0);
    });

    test('cuts a string clicked on, with its X', async ({ page }) => {
      const derek = await pinNote(page, 'Derek, the station worker', 0.2, 0.3);
      const paper = await pinNote(page, 'Sacked Tube worker', 0.8, 0.3);
      await page.getByRole('button', { name: 'Red string' }).click();
      await derek.click();
      await paper.click();

      await cutString(page, 'Cut the string between Derek, the station worker and Sacked Tube worker');
      await expect(page.locator('.board-strings [data-connection-id]')).toHaveCount(0);
    });
  });

  test('pins a post-it tied to the string between the paper and Derek, which stays when a card comes off', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    const pin = async (name, fx, fy) => {
      await drag(page, await centreOf(dialog.getByRole('listitem', { name, exact: true })), await boardPoint(board, fx, fy));
      return board.locator('.board-node--note', { hasText: name });
    };
    const paper = await pin('Sacked Tube worker', 0.2, 0.3);
    const derek = await pin('Derek, the station worker', 0.8, 0.3);
    await page.getByRole('button', { name: 'Red string' }).click();
    await paper.click();
    await derek.click();

    const postIt = board.locator('.board-node--deduction');
    await expect(postIt.locator('.board-node__title')).toHaveText('Did Derek know the sacked Tube worker, Clive?');
    await expect(page.locator('.board-strings__rope--fixed')).toHaveCount(1);
    await expect.poll(async () => (await readSave(page)).deduction?.madeDeductionIds).toEqual(['derek-knew-sacked-worker']);

    // Its string's knot sits on the middle of the string that made it
    await page.waitForTimeout(1000);
    const [knot, middle] = await page.evaluate(() => {
      const box = document.querySelector('.board-strings__knot').getBoundingClientRect();
      const path = document.querySelector('.board-strings__hit');
      const point = path.getPointAtLength(path.getTotalLength() / 2);
      const ctm = path.getScreenCTM();
      return [{ x: box.left + box.width / 2, y: box.top + box.height / 2 }, { x: point.x * ctm.a + ctm.e, y: point.y * ctm.d + ctm.f }];
    });
    expect(Math.hypot(knot.x - middle.x, knot.y - middle.y)).toBeLessThan(20);
    await page.screenshot({ path: 'test-results/deduction-post-it.png' });

    // Clearing space: Derek comes off, the post-it stays, loose
    await derek.getByRole('button', { name: 'Take Derek, the station worker off the board' }).click();
    await expect(postIt).toBeVisible();
    await expect(page.locator('.board-strings__rope--fixed')).toHaveCount(0);
    await expect(paper).toBeVisible();
    await expect(dialog.getByRole('listitem', { name: 'Derek, the station worker' })).toBeVisible();

    // The post-it comes off with its own X, waits under Deductions in the sidebar, and goes back on
    await postIt.hover();
    await postIt.getByRole('button', { name: 'Take Did Derek know the sacked Tube worker, Clive? off the board' }).click();
    await expect(postIt).toHaveCount(0);
    const entry = dialog.getByRole('listitem', { name: 'Did Derek know the sacked Tube worker, Clive?' });
    await drag(page, await centreOf(entry), await boardPoint(board, 0.5, 0.7));
    await expect(postIt).toBeVisible();
    await expect(entry).toHaveCount(0);
    expect((await readSave(page)).deduction.madeDeductionIds).toEqual(['derek-knew-sacked-worker']);

    // Derek tied back on: its string to the post-it is back, and there's still only the one
    await pin('Derek, the station worker', 0.8, 0.3);
    await page.getByRole('button', { name: 'Red string' }).click();
    await paper.click();
    await derek.click();
    await expect(postIt).toHaveCount(1);
    await expect(page.locator('.board-strings__rope--fixed')).toHaveCount(1);
  });

  test('puts post-its in free space, off the cards that made them and each other', async ({ page }) => {
    await seedSave(page, {
      ...withCluesSave,
      investigation: { discoveredNoteIds: [...withCluesSave.investigation.discoveredNoteIds, 'derek-fears-blame'] },
    });
    await page.goto('/great-portland-street');
    await page.getByRole('button', { name: 'Deductions' }).click();
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    const pin = async (name, fx, fy) => {
      await drag(page, await centreOf(dialog.getByRole('listitem', { name, exact: true })), await boardPoint(board, fx, fy));
      return board.locator('.board-node--note', { hasText: name });
    };
    const paper = await pin('Sacked Tube worker', 0.3, 0.3);
    const derek = await pin('Derek, the station worker', 0.5, 0.3);
    // Where the first post-it would go, under the middle of their string
    const blame = await pin('The station worker is afraid to open the barriers manually', 0.4, 0.6);
    const tie = async (a, b) => {
      await page.getByRole('button', { name: 'Red string' }).click();
      await a.click();
      await b.click();
    };

    await tie(paper, derek);
    const first = board.locator('.board-node--deduction', { hasText: 'Clive?' });
    await expect(first).toBeVisible();
    await tie(first, blame);
    await expect(board.locator('.board-node--deduction')).toHaveCount(2);
    expect(await overlappingCards(board)).toEqual([]);

    await expect.poll(async () => (await readSave(page)).deduction.boards['great-portland-street'].nodes
      .filter((n) => n.kind === 'deduction').map((n) => n.needsSpot ?? false)).toEqual([false, false]);
  });

  test('puts a card the edge pushes back onto the board beside the one there, not on it', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Derek, the station worker' })), await boardPoint(board, 0, 0.5));
    await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Sacked Tube worker' })), await boardPoint(board, 0, 0.5));
    await expect(board.locator('.board-node')).toHaveCount(2);
    expect(await overlappingCards(board)).toEqual([]);

    // Dragged from the middle into the corner, onto the same card
    const derek = board.locator('.board-node', { hasText: 'Derek, the station worker' });
    await drag(page, await centreOf(derek), await boardPoint(board, 0.5, 0.2));
    await drag(page, await centreOf(derek), await boardPoint(board, 0, 0.5));
    expect(await overlappingCards(board)).toEqual([]);
  });

  test('keeps the cards, where they are, and their strings, through a save and Continue', async ({ page }) => {
    const dialog = page.getByRole('dialog', { name: 'Deductions' });
    const board = dialog.getByLabel('Great Portland St board');
    await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Derek, the station worker' })), await boardPoint(board, 0.3, 0.4));
    await dialog.getByRole('tab', { name: 'Evidence' }).click();
    await drag(page, await centreOf(dialog.getByRole('listitem', { name: 'Door key' })), await boardPoint(board, 0.7, 0.6));
    await page.getByRole('button', { name: 'Red string' }).click();
    await board.locator('.board-node', { hasText: 'Derek, the station worker' }).click();
    await board.locator('.board-node', { hasText: 'Door key' }).click();

    await expect.poll(async () => (await readSave(page)).deduction?.boards?.['great-portland-street']?.connections).toEqual([
      { id: 'item:key~note:derek-station-worker', from: 'note:derek-station-worker', to: 'item:key' },
    ]);
    const saved = (await readSave(page)).deduction;
    expect(saved).not.toHaveProperty('isBoardOpen');
    expect(saved.boards['great-portland-street'].nodes.map((n) => n.id)).toEqual(['note:derek-station-worker', 'item:key']);

    await continueGame(page);
    await expect(page).toHaveURL(/\/great-portland-street$/);
    await expect(page.getByRole('dialog', { name: 'Deductions' })).toHaveCount(0);
    await page.getByRole('button', { name: 'Deductions' }).click();

    await expect(board.locator('.board-node__title')).toHaveText(['Derek, the station worker', 'Door key']);
    expectNear(await centreOf(board.locator('.board-node', { hasText: 'Derek, the station worker' })), await boardPoint(board, 0.3, 0.4));
    expectNear(await centreOf(board.locator('.board-node', { hasText: 'Door key' })), await boardPoint(board, 0.7, 0.6));
    await expect(page.locator('.board-strings [data-connection-id]')).toHaveCount(1);
    await expect(dialog.getByRole('listitem', { name: 'Derek, the station worker' })).toHaveCount(0);
  });
});
