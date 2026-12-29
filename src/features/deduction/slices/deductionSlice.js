import { createSlice } from '@reduxjs/toolkit';
import { startNewGame } from '../../game/slices/gameSlice';
import deductions from '../data/deductions';
import { canPinOn } from '../data/boards';
import { connectionIdFor, deductionInputs, looseStrings, stringMaking } from '../utils/deductionStrings';

// A node is a note or an item pinned to a board; x and y are its centre, as fractions of the board.
// A connection is a string between two nodes' pins; it has no direction.
// madeDeductionIds: every deduction Frank has made, kept even once its post-it comes off the board.
const initialState = {
  isBoardOpen: false,
  boards: {},
  madeDeductionIds: [],
};

export const nodeIdFor = (kind, refId) => `${kind}:${refId}`;

export { connectionIdFor };

const boardFor = (state, boardId) => {
  state.boards[boardId] ??= { nodes: [], connections: [] };
  state.boards[boardId].connections ??= [];
  return state.boards[boardId];
};

// How far below its string a new post-it goes, as a fraction of the board
const POST_IT_DROP = 0.2;
const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const postItSpot = (board, deduction) => {
  const inputs = deductionInputs(deduction).map((id) => board.nodes.find((n) => n.id === id));
  const x = inputs.reduce((sum, n) => sum + n.x, 0) / inputs.length;
  const y = inputs.reduce((sum, n) => sum + n.y, 0) / inputs.length;
  const below = y + POST_IT_DROP;
  return { x: clamp(x, 0.1, 0.9), y: below <= 0.85 ? below : Math.max(0.15, y - POST_IT_DROP) };
};

const tiedOn = (board, boardId) => deductions
  .filter((deduction) => deduction.boardId === boardId && stringMaking(deduction, board.connections) !== null);

// Pins a post-it for each deduction strings join the inputs of that `isNew` picks, and records it made.
// Once up, a post-it is a card like any other: only its own X takes it off.
// A new post-it needsSpot until the board, which can measure the cards, moves it into free space (settleNode).
const pinDeductions = (state, boardId, isNew) => {
  const board = state.boards[boardId];
  state.madeDeductionIds ??= [];
  tiedOn(board, boardId).filter(isNew).forEach((deduction) => {
    const id = nodeIdFor('deduction', deduction.id);
    if (board.nodes.some((n) => n.id === id)) return;
    board.nodes.push({ id, kind: 'deduction', refId: deduction.id, ...postItSpot(board, deduction), needsSpot: true });
    if (!state.madeDeductionIds.includes(deduction.id)) state.madeDeductionIds.push(deduction.id);
  });
};

const deductionSlice = createSlice({
  name: 'deduction',
  initialState,
  reducers: {
    toggleBoard: (state) => {
      state.isBoardOpen = !state.isBoardOpen;
    },
    openBoard: (state) => {
      state.isBoardOpen = true;
    },
    closeBoard: (state) => {
      state.isBoardOpen = false;
    },
    // Ignores something already on the board, a note from another investigation, and a deduction not yet made
    placeNode: (state, action) => {
      const { boardId, kind, refId, x, y } = action.payload;
      if (!canPinOn(boardId, kind, refId)) return;
      if (kind === 'deduction' && !state.madeDeductionIds?.includes(refId)) return;
      const board = boardFor(state, boardId);
      const id = nodeIdFor(kind, refId);
      if (board.nodes.some((node) => node.id === id)) return;
      board.nodes.push({ id, kind, refId, x, y });
    },
    // Brings it to the end, so the last node dropped is drawn on top
    moveNode: (state, action) => {
      const { boardId, nodeId, x, y } = action.payload;
      const nodes = state.boards[boardId]?.nodes;
      const index = nodes?.findIndex((n) => n.id === nodeId) ?? -1;
      if (index === -1) return;
      const [node] = nodes.splice(index, 1);
      nodes.push({ ...node, x, y });
      delete nodes.at(-1).needsSpot;
    },
    // Where the board found room for a new post-it; it keeps its place in the drawing order
    settleNode: (state, action) => {
      const { boardId, nodeId, x, y } = action.payload;
      const node = state.boards[boardId]?.nodes.find((n) => n.id === nodeId);
      if (!node) return;
      node.x = x;
      node.y = y;
      delete node.needsSpot;
    },
    // Off the board, so it's back in the sidebar, and its strings with it; any post-it it made stays
    removeNode: (state, action) => {
      const { boardId, nodeId } = action.payload;
      const board = state.boards[boardId];
      if (!board) return;
      board.nodes = board.nodes.filter((n) => n.id !== nodeId);
      board.connections = (board.connections ?? []).filter((c) => c.from !== nodeId && c.to !== nodeId);
    },
    // Ignores a node to itself, one not on the board, and a pair already connected
    connectNodes: (state, action) => {
      const { boardId, from, to } = action.payload;
      const board = boardFor(state, boardId);
      const id = connectionIdFor(from, to);
      const onBoard = (nodeId) => board.nodes.some((n) => n.id === nodeId);
      if (from === to || !onBoard(from) || !onBoard(to) || board.connections.some((c) => c.id === id)) return;
      const tiedBefore = new Set(tiedOn(board, boardId).map((d) => d.id));
      board.connections.push({ id, from, to });
      pinDeductions(state, boardId, (deduction) => !tiedBefore.has(deduction.id));
    },
    disconnectNodes: (state, action) => {
      const { boardId, connectionId } = action.payload;
      const board = state.boards[boardId];
      if (!board?.connections) return;
      board.connections = board.connections.filter((c) => c.id !== connectionId);
    },
    // Cuts every string that doesn't make a deduction
    removeLooseStrings: (state, action) => {
      const { boardId } = action.payload;
      const board = state.boards[boardId];
      if (!board?.connections) return;
      const loose = new Set(looseStrings(deductions, board.connections).map((c) => c.id));
      board.connections = board.connections.filter((c) => !loose.has(c.id));
    },
    // Replaces every board with the saved ones; a board saved before strings gets none.
    // A note saved on another investigation's board (from before there was one each) goes back to the sidebar.
    // Restore the deductions made first: a board saved before post-its gets those its strings make, and they're
    // recorded; one made and taken off since stays off.
    restoreBoards: (state, action) => {
      const saved = action.payload ?? {};
      state.boards = Object.fromEntries(
        Object.entries(saved).map(([id, board]) => {
          const nodes = (board?.nodes ?? []).filter((node) => canPinOn(id, node.kind, node.refId));
          const kept = new Set(nodes.map((node) => node.id));
          const connections = (board?.connections ?? []).filter((c) => kept.has(c.from) && kept.has(c.to));
          return [id, { nodes, connections }];
        }),
      );
      Object.keys(state.boards).forEach((id) => {
        pinDeductions(state, id, (deduction) => !state.madeDeductionIds?.includes(deduction.id));
      });
    },
    restoreMadeDeductions: (state, action) => {
      state.madeDeductionIds = action.payload ?? [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(startNewGame, () => initialState);
  },
});

export const {
  toggleBoard,
  openBoard,
  closeBoard,
  placeNode,
  moveNode,
  settleNode,
  removeNode,
  connectNodes,
  disconnectNodes,
  removeLooseStrings,
  restoreBoards,
  restoreMadeDeductions,
} = deductionSlice.actions;

const NO_NODES = [];
const NO_CONNECTIONS = [];
export const selectBoardNodes = (state, boardId) => state.deduction?.boards?.[boardId]?.nodes ?? NO_NODES;
export const selectBoardConnections = (state, boardId) =>
  state.deduction?.boards?.[boardId]?.connections ?? NO_CONNECTIONS;

// For the dialogue to offer what Frank has worked out
export const selectHasMadeDeduction = (state, deductionId) =>
  Boolean(state.deduction?.madeDeductionIds?.includes(deductionId));

export default deductionSlice.reducer;
