import deductions, { deductionsById } from './deductions';
import { boards } from './boards';
import { investigationNotes } from '../../investigation/data/investigationNotes';
import { inventoryItems } from '../../inventory/data/items';
import { missingTablets } from '../../scenes/victimsFlatLivingRoom/data/victim';
import { deductionInputs } from '../utils/deductionStrings';
import { en } from '../../../test/english';
import { translate } from '../../i18n/utils/translate';
import { LANGUAGES } from '../../i18n/data/languages';

const exists = (nodeId) => {
  const [kind, refId] = nodeId.split(':');
  return { note: investigationNotes, item: inventoryItems, deduction: deductionsById }[kind]?.[refId] !== undefined;
};

describe('deductions', () => {
  it.each(deductions)('$id is on a board, made from different things that exist', (deduction) => {
    expect(boards.map((b) => b.id)).toContain(deduction.boardId);
    const inputs = deductionInputs(deduction);
    inputs.forEach((id) => expect(exists(id)).toBe(true));
    expect(new Set(inputs).size).toBe(inputs.length);
  });

  it('makes at most one deduction from each set of things', () => {
    const sets = deductions.map((d) => deductionInputs(d).sort().join('|'));
    expect(new Set(sets).size).toBe(sets.length);
  });

  it.each(deductions.flatMap(deductionInputs).filter((id) => id.startsWith('note:')))(
    '%s can be pinned',
    (nodeId) => {
      expect(investigationNotes[nodeId.slice('note:'.length)].pinnable).not.toBe(false);
    }
  );

  it('works out how many pills are missing from the prescription and what was left', () => {
    expect(missingTablets).toBe(53);
    expect(en(deductionsById['tablets-unaccounted-for'].text)).toBe('53 missing pills');
  });

  it.each(LANGUAGES.map(({ id }) => id))("doesn't name Derek in what Frank can learn before reading his name tag (%s)", (language) => {
    const { title, text } = investigationNotes['derek-fears-blame'];
    expect(`${translate(language, title)} ${translate(language, text)}`).not.toMatch(/Derek/);
  });

  it('builds on post-its from its own board', () => {
    deductions.flatMap((d) => deductionInputs(d).filter((id) => id.startsWith('deduction:')).map((id) => [d, id.slice('deduction:'.length)]))
      .forEach(([deduction, refId]) => {
        expect(refId).not.toBe(deduction.id);
        expect(deductionsById[refId].boardId).toBe(deduction.boardId);
      });
  });

  it('has unique ids', () => {
    expect(Object.keys(deductionsById)).toHaveLength(deductions.length);
  });
});
