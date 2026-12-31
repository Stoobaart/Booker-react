import { chooseOutcome } from '../../../dialogue/utils/talkOptions';
import { investigationNotes } from '../../../investigation/data/investigationNotes';
import victimsFlatKitchenNPCs from './victimsFlatKitchenNPCs';

const neighbour = victimsFlatKitchenNPCs.find((npc) => npc.id === 'neighbour');
const outcomes = neighbour.talkOptions.find((option) => option.id === 'show-pill-bottle').then.then.outcomes;
const namesSam = (rapport, defensiveness) => chooseOutcome(outcomes, { rapport, defensiveness }).noteId === 'flat-kitchen-son-sam';

describe("the neighbour letting slip the son's name", () => {
  it('needs at least three nice approaches', () => {
    expect(namesSam(5, 0)).toBe(true);
    expect(namesSam(3, 0)).toBe(true);
    expect(namesSam(2, 0)).toBe(false);
  });

  it('allows up to two pressing ones', () => {
    expect(namesSam(3, 2)).toBe(true);
    expect(namesSam(4, 3)).toBe(false);
    expect(namesSam(2, 3)).toBe(false);
  });
});

// Every note anywhere in a part of her chat (its options, approaches, follow-ons and outcomes)
const notesIn = (part) => {
  if (!part || typeof part !== 'object') return [];
  const own = [].concat(part.noteId ?? [], part.noteIds ?? []);
  return [...own, ...Object.values(part).flatMap((value) => (Array.isArray(value) ? value.flatMap(notesIn) : notesIn(value)))];
};
const option = (id) => neighbour.talkOptions.find((talk) => talk.id === id);

describe("the neighbour's account as notes", () => {
  it('gives only notes that exist, all on the flat\'s case', () => {
    const ids = notesIn(neighbour.talkOptions);
    expect(ids.length).toBeGreaterThan(0);
    ids.forEach((id) => expect(investigationNotes[id], id).toMatchObject({ investigationId: 'victims-flat' }));
  });

  it('notes her key and her finding him from her account', () => {
    expect(option('account').noteIds).toEqual(['flat-kitchen-neighbours-key', 'flat-kitchen-found-him']);
  });

  it('notes what she said about him being on edge: more, if Frank has warmed her up', () => {
    const { outcomes } = option('recent-behaviour').then;
    const noted = (rapport, defensiveness) => chooseOutcome(outcomes, { rapport, defensiveness }).noteId;
    expect(noted(0, 0)).toBe('flat-kitchen-on-edge');
    expect(noted(1, 1)).toBe('flat-kitchen-on-edge-over-work');
    expect(noted(2, 2)).toBe('flat-kitchen-on-edge');
  });

  it('notes his nights in the City from asking about his work', () => {
    expect(option('work').then.noteId).toBe('flat-kitchen-nights-in-the-city');
  });

  it('keeps her key and his being on edge for the board, the rest in the notebook', () => {
    const pinnable = (id) => investigationNotes[id].pinnable !== false;
    expect(['flat-kitchen-neighbours-key', 'flat-kitchen-on-edge', 'flat-kitchen-on-edge-over-work'].every(pinnable)).toBe(true);
    expect(['flat-kitchen-found-him', 'flat-kitchen-nights-in-the-city'].some(pinnable)).toBe(false);
  });
});
