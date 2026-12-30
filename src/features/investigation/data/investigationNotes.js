// A note's text never changes: new information is a new id. `pinnable: false` keeps it off the deductions board.
// Titles and text are locale keys (i18n/locales/<lang>/notes.js). The victim's flat notes are placeholders.
const notes = [
  {
    // Frank's briefing outside the station, in case the player missed where he's going
    id: "head-to-victims-flat",
    title: "notes.head-to-victims-flat.title",
    pinnable: false,
    text: "notes.head-to-victims-flat.text",
  },
  {
    id: "flat-hallway-bills",
    investigationId: "victims-flat",
    roomId: "hallway",
    title: "notes.flat-hallway-bills.title",
    text: "notes.flat-hallway-bills.text",
  },
  {
    id: "flat-hallway-savings-account",
    investigationId: "victims-flat",
    roomId: "hallway",
    title: "notes.flat-hallway-savings-account.title",
    text: "notes.flat-hallway-savings-account.text",
  },
  {
    id: "flat-living-room-prescription",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-living-room-prescription.title",
    // The bottle goes on the board, as evidence, with the label on it
    pinnable: false,
    text: "notes.flat-living-room-prescription.text",
  },
  {
    id: "flat-living-room-tablets",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-living-room-tablets.title",
    text: "notes.flat-living-room-tablets.text",
  },
  {
    id: "flat-living-room-security-pass",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-living-room-security-pass.title",
    // The pass itself goes on the board, as evidence
    pinnable: false,
    text: "notes.flat-living-room-security-pass.text",
  },
  {
    id: "flat-living-room-browser-history",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-living-room-browser-history.title",
    text: "notes.flat-living-room-browser-history.text",
  },
  {
    id: "flat-laptop-theft-transfers",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-laptop-theft-transfers.title",
    // What the papers say about the theft: background for the notebook, not the board
    pinnable: false,
    text: "notes.flat-laptop-theft-transfers.text",
  },
  {
    id: "flat-laptop-theft-no-hack",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-laptop-theft-no-hack.title",
    // What the papers say about the theft: background for the notebook, not the board
    pinnable: false,
    text: "notes.flat-laptop-theft-no-hack.text",
  },
  {
    id: "flat-laptop-theft-no-arrests",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-laptop-theft-no-arrests.title",
    // What the papers say about the theft: background for the notebook, not the board
    pinnable: false,
    text: "notes.flat-laptop-theft-no-arrests.text",
  },
  {
    id: "flat-laptop-theft-money-gone",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "notes.flat-laptop-theft-money-gone.title",
    // What the papers say about the theft: background for the notebook, not the board
    pinnable: false,
    text: "notes.flat-laptop-theft-money-gone.text",
  },
  {
    id: "flat-kitchen-neighbours-pills",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "notes.flat-kitchen-neighbours-pills.title",
    text: "notes.flat-kitchen-neighbours-pills.text",
  },
  {
    id: "flat-kitchen-son-sam",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "notes.flat-kitchen-son-sam.title",
    text: "notes.flat-kitchen-son-sam.text",
  },
  {
    id: "flat-kitchen-birthday-cake",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "notes.flat-kitchen-birthday-cake.title",
    text: "notes.flat-kitchen-birthday-cake.text",
  },
  {
    id: "flat-kitchen-calendar",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "notes.flat-kitchen-calendar.title",
    text: "notes.flat-kitchen-calendar.text",
  },
  {
    id: "flat-kitchen-cupboards",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "notes.flat-kitchen-cupboards.title",
    text: "notes.flat-kitchen-cupboards.text",
  },
  {
    id: "flat-bedroom-computer",
    investigationId: "victims-flat",
    roomId: "bedroom",
    title: "notes.flat-bedroom-computer.title",
    text: "notes.flat-bedroom-computer.text",
  },
  {
    id: "newspaper-sacked-tube-worker",
    investigationId: "great-portland-street",
    roomId: "platform",
    title: "notes.newspaper-sacked-tube-worker.title",
    text: "notes.newspaper-sacked-tube-worker.text",
  },
  {
    id: "ticket-barrier-rejected",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "notes.ticket-barrier-rejected.title",
    pinnable: false,
    text: "notes.ticket-barrier-rejected.text",
  },
  {
    id: "derek-station-worker",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "notes.derek-station-worker.title",
    text: "notes.derek-station-worker.text",
  },
  {
    id: "derek-fears-blame",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "notes.derek-fears-blame.title",
    text: "notes.derek-fears-blame.text",
  },
  {
    id: "derek-opened-barrier",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "notes.derek-opened-barrier.title",
    pinnable: false,
    text: "notes.derek-opened-barrier.text",
  },
];

export const investigationNotes = Object.fromEntries(notes.map((note) => [note.id, note]));
