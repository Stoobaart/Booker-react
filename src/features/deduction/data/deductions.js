import { sackedColleague } from "../../scenes/greatPortlandStreetUnderground/data/greatPortlandStreetUndergroundObjects";
import { missingTablets, victim } from "../../scenes/victimsFlatLivingRoom/data/victim";

// A deduction is Frank's hand-written post-it, put on a board by the string between two nodes (`from` and `to`, either way round),
// which can be another deduction's post-it. One with `and` takes a third: strings between the three must join them all.
// Cutting that string takes it off again, but Frank still remembers making it (selectHasMadeDeduction).
const deductions = [
  {
    id: "derek-knew-sacked-worker",
    boardId: "great-portland-street",
    text: `Did Derek know the sacked Tube worker, ${sackedColleague.firstName}?`,
    from: "note:newspaper-sacked-tube-worker",
    to: "note:derek-station-worker",
  },
  {
    id: "derek-fears-ending-up-like-clive",
    boardId: "great-portland-street",
    // Built on the first post-it, so Frank has read Derek's name tag by now
    text: `Derek fears ending up like ${sackedColleague.firstName}, but respected him`,
    from: "deduction:derek-knew-sacked-worker",
    to: "note:derek-fears-blame",
  },
  {
    id: "tablets-unaccounted-for",
    boardId: "victims-flat",
    // Says how many are gone, not who took them, when, or why
    text: `${missingTablets} missing pills`,
    from: "note:flat-living-room-prescription",
    to: "note:flat-living-room-tablets",
  },
  {
    id: "victim-linked-to-theft",
    boardId: "victims-flat",
    text: `He worked at ${victim.employer} as a night guard.`,
    from: "note:flat-living-room-browser-history",
    to: "note:flat-living-room-security-pass",
  },
  {
    id: "financial-hardship",
    boardId: "victims-flat",
    text: "Financial hardship",
    from: "note:flat-kitchen-cupboards",
    to: "note:flat-hallway-bills",
  },
  {
    id: "unexplained-spending",
    boardId: "victims-flat",
    text: "Unexplained spending",
    from: "note:flat-kitchen-birthday-cake",
    to: "note:flat-bedroom-computer",
  },
  {
    id: "possible-suicide",
    boardId: "victims-flat",
    text: "Possible suicide",
    from: "deduction:tablets-unaccounted-for",
    to: "deduction:financial-hardship",
  },
  {
    id: "planning-for-the-future",
    boardId: "victims-flat",
    text: "Planning for the future",
    from: "note:flat-hallway-savings-account",
    to: "note:flat-kitchen-calendar",
  },
  {
    id: "son-matters-most",
    boardId: "victims-flat",
    text: `${victim.son} is the most important person in the victim's life`,
    from: "deduction:planning-for-the-future",
    to: "deduction:unexplained-spending",
    and: "note:flat-kitchen-son-sam",
  },
  {
    id: "innocent-neighbour",
    boardId: "victims-flat",
    text: "Innocent neighbour?",
    from: "note:flat-kitchen-neighbours-pills",
    to: "deduction:tablets-unaccounted-for",
  },
];

export const deductionsById = Object.fromEntries(deductions.map((deduction) => [deduction.id, deduction]));

export default deductions;
