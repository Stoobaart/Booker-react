import { investigations } from "../../investigation/data/investigations";
import { investigationNotes } from "../../investigation/data/investigationNotes";
import { inventoryItems } from "../../inventory/data/items";
import { deductionsById } from "./deductions";

// One board per investigation, sharing its id
export const boards = investigations.map(({ id, name, scenes }) => ({ id, name, scenes }));

// The board that opens in a scene: its investigation's, else the first of those available
export const boardForScene = (scene, available = boards) =>
  available.find((board) => board.scenes?.includes(scene)) ?? available[0] ?? boards[0];

const investigationOf = { note: investigationNotes, item: inventoryItems };

// A note or piece of evidence only goes on its own investigation's board (one with no investigation goes on any);
// a deduction only on its own board
export const canPinOn = (boardId, kind, refId) => {
  if (kind === 'deduction') return deductionsById[refId]?.boardId === boardId;
  if (kind === 'note' && investigationNotes[refId]?.pinnable === false) return false;
  const investigationId = investigationOf[kind]?.[refId]?.investigationId;
  return !investigationId || investigationId === boardId;
};
