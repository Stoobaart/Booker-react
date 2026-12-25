// A deduction is Frank's hand-written post-it, put on a board by the string between two nodes (`from` and `to`, either way round),
// which can be another deduction's post-it. One with `and` takes a third: strings between the three must join them all.
// Cutting that string takes it off again, but Frank still remembers making it (selectHasMadeDeduction).
// `text` is a locale key (i18n/locales/<lang>/deductions.js).
const deductions = [
  {
    id: "derek-knew-sacked-worker",
    boardId: "great-portland-street",
    text: "deductions.derek-knew-sacked-worker",
    from: "note:newspaper-sacked-tube-worker",
    to: "note:derek-station-worker",
  },
  {
    id: "derek-fears-ending-up-like-clive",
    boardId: "great-portland-street",
    // Built on the first post-it, so Frank has read Derek's name tag by now
    text: "deductions.derek-fears-ending-up-like-clive",
    from: "deduction:derek-knew-sacked-worker",
    to: "note:derek-fears-blame",
  },
  {
    id: "tablets-unaccounted-for",
    boardId: "victims-flat",
    // Says how many are gone, not who took them, when, or why
    text: "deductions.tablets-unaccounted-for",
    from: "item:pill-bottle",
    to: "note:flat-living-room-tablets",
  },
  {
    id: "victim-linked-to-theft",
    boardId: "victims-flat",
    text: "deductions.victim-linked-to-theft",
    from: "note:flat-living-room-browser-history",
    to: "item:work-pass",
  },
  {
    id: "financial-hardship",
    boardId: "victims-flat",
    text: "deductions.financial-hardship",
    from: "note:flat-kitchen-cupboards",
    to: "note:flat-hallway-bills",
  },
  {
    id: "unexplained-spending",
    boardId: "victims-flat",
    text: "deductions.unexplained-spending",
    from: "note:flat-kitchen-birthday-cake",
    to: "note:flat-bedroom-computer",
  },
  {
    id: "saving-for-gifts",
    boardId: "victims-flat",
    // A question, not a verdict: he was broke, yet spent big
    text: "deductions.saving-for-gifts",
    from: "deduction:financial-hardship",
    to: "deduction:unexplained-spending",
  },
  {
    id: "possible-suicide",
    boardId: "victims-flat",
    text: "deductions.possible-suicide",
    from: "deduction:tablets-unaccounted-for",
    to: "deduction:financial-hardship",
  },
  {
    id: "planning-for-the-future",
    boardId: "victims-flat",
    text: "deductions.planning-for-the-future",
    from: "note:flat-hallway-savings-account",
    to: "note:flat-kitchen-calendar",
  },
  {
    id: "son-matters-most",
    boardId: "victims-flat",
    text: "deductions.son-matters-most",
    from: "deduction:planning-for-the-future",
    to: "deduction:unexplained-spending",
    and: "note:flat-kitchen-son-sam",
  },
  {
    id: "innocent-neighbour",
    boardId: "victims-flat",
    text: "deductions.innocent-neighbour",
    from: "note:flat-kitchen-neighbours-pills",
    to: "deduction:tablets-unaccounted-for",
  },
];

export const deductionsById = Object.fromEntries(deductions.map((deduction) => [deduction.id, deduction]));

export default deductions;
