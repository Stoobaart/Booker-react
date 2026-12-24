import { connectionIdFor, deductionInputs, looseStrings, makesDeduction, stringMaking } from './deductionStrings';

const strings = (...pairs) => pairs.map(([a, b]) => ({ id: connectionIdFor(a, b), from: a, to: b }));
const two = { from: 'note:a', to: 'note:b' };
const three = { from: 'note:a', to: 'note:b', and: 'note:c' };

describe('deductionStrings', () => {
  it('names the same string whichever way round', () => {
    expect(connectionIdFor('note:b', 'note:a')).toBe(connectionIdFor('note:a', 'note:b'));
  });

  it("lists a deduction's inputs, with its third", () => {
    expect(deductionInputs(two)).toEqual(['note:a', 'note:b']);
    expect(deductionInputs(three)).toEqual(['note:a', 'note:b', 'note:c']);
  });

  it('hangs a two-input post-it from the string between them, and none without it', () => {
    expect(stringMaking(two, strings(['note:b', 'note:a']))).toBe(connectionIdFor('note:a', 'note:b'));
    expect(stringMaking(two, strings(['note:a', 'note:c']))).toBeNull();
  });

  it('makes a three-input one once strings join all three, hanging from the one between from and to', () => {
    expect(stringMaking(three, strings(['note:a', 'note:b']))).toBeNull();
    expect(stringMaking(three, strings(['note:a', 'note:c'], ['note:a', 'note:b']))).toBe(connectionIdFor('note:a', 'note:b'));
  });

  it('hangs it from another of its strings when from and to are joined through the third', () => {
    expect(stringMaking(three, strings(['note:a', 'note:c'], ['note:c', 'note:b']))).toBe(connectionIdFor('note:a', 'note:c'));
  });

  it('counts only strings between its own inputs', () => {
    expect(stringMaking(three, strings(['note:a', 'note:b'], ['note:c', 'note:x'], ['note:x', 'note:a']))).toBeNull();
  });

  describe('looseStrings', () => {
    const made = [{ id: 'three', ...three }, { id: 'unmade', from: 'note:x', to: 'note:y' }];
    const nodes = ['note:a', 'note:b', 'note:c', 'note:x', 'note:y', 'deduction:three'].map((id) => ({ id }));
    const ids = (cs) => cs.map((c) => c.id);

    it("lists the strings that aren't between the inputs of a deduction on the board", () => {
      const all = strings(['note:a', 'note:b'], ['note:b', 'note:c'], ['note:a', 'note:c'], ['note:c', 'note:x'], ['note:x', 'deduction:three']);
      expect(ids(looseStrings(made, nodes, all))).toEqual(ids(strings(['note:c', 'note:x'], ['note:x', 'deduction:three'])));
    });

    it("counts a deduction's strings only while its post-it is on the board", () => {
      const all = strings(['note:a', 'note:b']);
      expect(ids(looseStrings(made, nodes.filter((n) => n.id !== 'deduction:three'), all))).toEqual(ids(all));
    });
  });

  describe('makesDeduction', () => {
    const [ab, bc, ax, cx] = strings(['note:a', 'note:b'], ['note:b', 'note:c'], ['note:a', 'note:x'], ['note:c', 'note:x']);

    it('is true for the string between the two things of a deduction', () => {
      expect(makesDeduction([two], [], ab)).toBe(true);
    });

    it("is false for a string between things that make nothing", () => {
      expect(makesDeduction([two], [], ax)).toBe(false);
    });

    it('is false for the first strings towards a deduction of three things, true for the one that joins them all', () => {
      expect(makesDeduction([three], [], ab)).toBe(false);
      expect(makesDeduction([three], [ab], bc)).toBe(true);
    });

    it("is false for another string between the things of a deduction already up", () => {
      expect(makesDeduction([three], [ab, bc], cx)).toBe(false);
      expect(makesDeduction([three], [ab, bc], strings(['note:a', 'note:c'])[0])).toBe(false);
    });
  });
});
