const PLATFORM = "great-portland-street";
const TICKET_HALL = "great-portland-street-ticket-hall";
const DEREK = '[data-id="station-worker"]';
const DEREK_MENU = '[data-menu-for="station-worker"]';

const hasNote = (id) => (state) => Boolean(state.investigation?.discoveredNoteIds?.includes(id));
const heard = (optionId) => (state) => Boolean(state.dialogue?.heardTalkOptions?.["station-worker"]?.includes(optionId));
const flag = (name) => (state) => Boolean(state.game?.storyProgress?.[name]);
const madeDeduction = (id) => (state) => Boolean(state.deduction?.madeDeductionIds?.includes(id));
const onBoard = (nodeId) => (state) =>
  Boolean(state.deduction?.boards?.[PLATFORM]?.nodes?.some((node) => node.id === nodeId));
const isBoardOpen = (state) => Boolean(state.deduction?.isBoardOpen);
const isChatOpen = (state) => (state.dialogue?.openChats ?? 0) > 0;
const isNotebookOpen = (state) => Boolean(state.investigation?.isNotebookOpen);

const BOARD_BUTTON = ".deduction-board-button";
const BOARD_AREA = [".board-sidebar", ".deduction-board__cork"];
const NEWSPAPER_NODE = "note:newspaper-sacked-tube-worker";
const DEREK_NODE = "note:derek-station-worker";
// A sidebar entry to pin, while it's not on the board
const pinIfMissing = (nodeId, text) =>
  ({ selector: BOARD_AREA, ring: `[data-ref-id="${nodeId}"]`, when: (state) => isBoardOpen(state) && !onBoard(nodeId)(state), text });
const SPOOL = ".string-spool";
// Tying a string: the spool is on the ledge, under the cork
const CORK_AND_SPOOL = [".deduction-board__cork", SPOOL];

// Tips are locale keys (i18n/locales/<lang>/tutorial.js)
const T = "tutorial";

// Talking to Derek, from wherever the player is: the chat's option, his menu's mouth, or Derek himself
const askDerek = (optionId, stepId) => [
  { selector: `[data-option-id="${optionId}"]`, text: `${T}.${stepId}.chat` },
  { selector: `${DEREK_MENU} .talk-icon`, text: `${T}.${stepId}.mouth` },
  { selector: DEREK, text: `${T}.${stepId}.derek` },
];

const closeBoardFirst = { selector: ".deduction-board__close", when: isBoardOpen, text: `${T}.closeBoardFirst` };
const openBoard = { selector: BOARD_BUTTON, text: `${T}.openBoard` };

// In order. A step's targets are tried in turn: the first whose `when` passes and that is on screen is highlighted.
// `info` steps wait for Next; `action` ones for `doneWhen` (checked while it's the current step) or `doneOn` (a tutorial action).
// `passedWhen` is a lasting fact that means the player is past this step, so a save made mid-way picks up after it.
// `needs` is a window (notebook, chat, board) a step shows things in: while it's shut (none is open after a reload) the
// step that opens it, `from`, is shown instead, and this one carries on once it's open.
const tutorialSteps = [
  {
    id: "welcome",
    scene: PLATFORM,
    kind: "info",
    targets: [{ text: `${T}.welcome` }],
  },
  {
    id: "walk",
    scene: PLATFORM,
    kind: "action",
    targets: [{ selector: "#walk-area", text: `${T}.walk` }],
    doneOn: "walk",
  },
  {
    id: "click-newspaper",
    scene: PLATFORM,
    kind: "action",
    targets: [{ selector: '[data-id="newspaper-1"]', text: `${T}.click-newspaper` }],
    doneOn: "menu:newspaper-1",
  },
  {
    id: "inspect-newspaper",
    scene: PLATFORM,
    kind: "action",
    targets: [
      { selector: '[data-menu-for="newspaper-1"] .inspect-icon', text: `${T}.inspect-newspaper.icon` },
      { selector: '[data-id="newspaper-1"]', text: `${T}.inspect-newspaper.paper` },
    ],
    passedWhen: hasNote("newspaper-sacked-tube-worker"),
  },
  {
    id: "note-toast",
    scene: PLATFORM,
    kind: "action",
    holdsToast: true,
    targets: [
      { selector: ".note-toast", text: `${T}.note-toast.toast` },
      { selector: ".notebook-button", text: `${T}.note-toast.button` },
    ],
    doneWhen: isNotebookOpen,
  },
  {
    id: "notebook-page",
    needs: { open: isNotebookOpen, from: "note-toast" },
    scene: PLATFORM,
    kind: "info",
    targets: [{ selector: ".notebook__page", text: `${T}.notebook-page` }],
  },
  {
    id: "notebook-tabs",
    needs: { open: isNotebookOpen, from: "note-toast" },
    scene: PLATFORM,
    kind: "info",
    targets: [{ selector: ".notebook__tabs", text: `${T}.notebook-tabs` }],
  },
  {
    id: "close-notebook",
    scene: PLATFORM,
    kind: "action",
    targets: [{ selector: ".notebook__close", text: `${T}.close-notebook` }],
    doneWhen: (state) => !isNotebookOpen(state),
  },
  {
    id: "notebook-button",
    scene: PLATFORM,
    kind: "info",
    targets: [{ selector: ".notebook-button", text: `${T}.notebook-button` }],
  },
  {
    id: "to-ticket-hall",
    scene: PLATFORM,
    kind: "action",
    targets: [{ selector: "#to-ticket-hall", text: `${T}.to-ticket-hall` }],
    passedWhen: (state) => state.game?.currentScene === TICKET_HALL || flag("triedBarrier")(state),
  },
  {
    id: "try-barrier",
    scene: TICKET_HALL,
    kind: "action",
    targets: [{ selector: "#to-street", text: `${T}.try-barrier` }],
    passedWhen: flag("triedBarrier"),
  },
  {
    id: "click-derek",
    scene: TICKET_HALL,
    kind: "action",
    targets: [{ selector: DEREK, text: `${T}.click-derek` }],
    doneOn: "menu:station-worker",
  },
  {
    id: "inspect-derek",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      { selector: `${DEREK_MENU} .inspect-icon`, text: `${T}.inspect-derek.icon` },
      { selector: DEREK, text: `${T}.inspect-derek.derek` },
    ],
    passedWhen: hasNote("derek-station-worker"),
  },
  {
    id: "talk-derek",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      { selector: `${DEREK_MENU} .talk-icon`, text: `${T}.talk-derek.icon` },
      { selector: DEREK, text: `${T}.talk-derek.derek` },
    ],
    doneWhen: isChatOpen,
  },
  {
    id: "ask-barriers",
    scene: TICKET_HALL,
    kind: "action",
    targets: askDerek("barriers", "ask-barriers"),
    passedWhen: heard("barriers"),
  },
  {
    id: "talk-notes",
    needs: { open: isChatOpen, from: "talk-derek" },
    scene: TICKET_HALL,
    kind: "info",
    holdsToast: true,
    targets: [{ selector: ".note-toast", text: `${T}.talk-notes` }],
  },
  {
    id: "say-goodbye",
    scene: TICKET_HALL,
    kind: "action",
    targets: [{ selector: '[data-option-id="goodbye"]', text: `${T}.say-goodbye` }],
    doneWhen: (state) => !isChatOpen(state),
  },
  {
    id: "open-board",
    scene: TICKET_HALL,
    kind: "action",
    targets: [{ selector: BOARD_BUTTON, text: `${T}.open-board` }],
    doneWhen: isBoardOpen,
  },
  {
    id: "board-sidebar",
    needs: { open: isBoardOpen, from: "open-board" },
    scene: TICKET_HALL,
    kind: "info",
    targets: [{ selector: ".board-sidebar", text: `${T}.board-sidebar` }],
  },
  {
    id: "pin-newspaper",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      { selector: BOARD_AREA, ring: `[data-ref-id="${NEWSPAPER_NODE}"]`, when: isBoardOpen, text: `${T}.pin-newspaper` },
      openBoard,
    ],
    passedWhen: onBoard(NEWSPAPER_NODE),
  },
  {
    id: "pin-derek",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      { selector: BOARD_AREA, ring: `[data-ref-id="${DEREK_NODE}"]`, when: isBoardOpen, text: `${T}.pin-derek` },
      openBoard,
    ],
    // both: pinning Derek first mustn't skip pinning the newspaper
    passedWhen: (state) => onBoard(DEREK_NODE)(state) && onBoard(NEWSPAPER_NODE)(state),
  },
  {
    id: "tie-string",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      // either taken off again: back to the sidebar for it, as the string has nothing to join
      pinIfMissing(NEWSPAPER_NODE, `${T}.pin-newspaper`),
      pinIfMissing(DEREK_NODE, `${T}.pin-derek`),
      { selector: CORK_AND_SPOOL, ring: SPOOL, when: isBoardOpen, text: `${T}.tie-string` },
      openBoard,
    ],
    passedWhen: madeDeduction("derek-knew-sacked-worker"),
  },
  {
    id: "post-it",
    needs: { open: isBoardOpen, from: "open-board" },
    scene: TICKET_HALL,
    kind: "info",
    targets: [{
      selector: '[data-node-id="deduction:derek-knew-sacked-worker"]',
      text: `${T}.post-it`,
    }],
  },
  {
    id: "close-board",
    scene: TICKET_HALL,
    kind: "action",
    targets: [{ selector: ".deduction-board__close", text: `${T}.close-board` }],
    doneWhen: (state) => !isBoardOpen(state),
  },
  {
    id: "ask-about-clive",
    scene: TICKET_HALL,
    kind: "action",
    targets: [closeBoardFirst, ...askDerek("ask-about-clive", "ask-about-clive")],
    passedWhen: heard("ask-about-clive"),
  },
  {
    id: "chain-deduction",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      { selector: '[data-option-id="goodbye"]', when: isChatOpen, text: `${T}.chain-deduction.goodbye` },
      {
        selector: BOARD_AREA,
        ring: '[data-ref-id="note:derek-fears-blame"]',
        when: (state) => isBoardOpen(state) && !onBoard("note:derek-fears-blame")(state),
        text: `${T}.chain-deduction.pin`,
      },
      {
        selector: BOARD_AREA,
        ring: '[data-ref-id="deduction:derek-knew-sacked-worker"]',
        when: (state) => isBoardOpen(state) && !onBoard("deduction:derek-knew-sacked-worker")(state),
        text: `${T}.chain-deduction.pin-post-it`,
      },
      {
        selector: CORK_AND_SPOOL,
        ring: '[data-node-id="deduction:derek-knew-sacked-worker"]',
        when: isBoardOpen,
        text: `${T}.chain-deduction.string`,
      },
      { selector: BOARD_BUTTON, text: `${T}.chain-deduction.open` },
    ],
    passedWhen: madeDeduction("derek-fears-ending-up-like-clive"),
  },
  {
    id: "persuade-derek",
    scene: TICKET_HALL,
    kind: "action",
    targets: [
      closeBoardFirst,
      ...askDerek("what-would-clive-do", "persuade-derek"),
      // Only after a reload: until then the gate is still --opening and Derek's lines are to come
      { selector: "#to-street", unless: ".ticket-gate--opening", when: flag("barrierReleased"), text: `${T}.persuade-derek.gate` },
    ],
    doneOn: "released-lines-heard",
    passedWhen: flag("leftStation"),
  },
  {
    id: "finish",
    scene: TICKET_HALL,
    kind: "info",
    targets: [{ text: `${T}.finish` }],
    // A save from before the tutorial that's already past the gate never sees it
    passedWhen: (state) => flag("leftStation")(state) || (flag("barrierReleased")(state) && !state.tutorial?.doneStepId),
  },
];

export const tutorialStepIds = tutorialSteps.map((step) => step.id);

export default tutorialSteps;
