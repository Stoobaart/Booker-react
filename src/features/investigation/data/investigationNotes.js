import { sackedColleague } from "../../scenes/greatPortlandStreetUnderground/data/greatPortlandStreetUndergroundObjects";
import { fullName, neighbourName, prescription, theft, victim } from "../../scenes/victimsFlatLivingRoom/data/victim";

// A note's text never changes: new information is a new id. `pinnable: false` keeps it off the deductions board.
// The victim's flat notes are placeholders.
const notes = [
  {
    id: "flat-hallway-bills",
    investigationId: "victims-flat",
    roomId: "hallway",
    title: "Unpaid bills",
    text: "A week of post on the hall table, none of it opened: overdue bills, two of them final demands in red, one threatening to cut off the electric.",
  },
  {
    id: "flat-hallway-savings-account",
    investigationId: "victims-flat",
    roomId: "hallway",
    title: "A child's savings account",
    text: "A building society letter confirming a child's savings account he'd just opened, passbook and all. Money put by for a kid, while his own bills went unpaid.",
  },
  {
    id: "flat-living-room-prescription",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "The prescription",
    // The bottle goes on the board, as evidence, with the label on it
    pinnable: false,
    text: `${prescription.medicine}, made out to ${prescription.owner}, not to him. Dispensed by ${prescription.pharmacy} on ${prescription.dispensed}: ${prescription.quantity} tablets.`,
  },
  {
    id: "flat-living-room-tablets",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "The tablets left",
    text: `${prescription.inBottle} tablets left in the bottle and ${prescription.loose} loose on the coffee table, the same pills: ${prescription.remaining} in all.`,
  },
  {
    id: "flat-living-room-security-pass",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: "His work pass",
    // The pass itself goes on the board, as evidence
    pinnable: false,
    text: `${fullName}, ${victim.jobTitle}, ${victim.employer}. Staff number ${victim.staffNumber}, and a photo of him looking like he'd just come off a night shift.`,
  },
  {
    id: "flat-living-room-browser-history",
    investigationId: "victims-flat",
    roomId: "living-room",
    title: `Interest in ${victim.employer} robbery`,
    text: `His laptop's history is mostly the news. Again and again, the same story: the ${theft.amount} stolen from ${victim.employer}, where he worked. He read every article he could find.`,
  },
  {
    id: "flat-kitchen-neighbours-pills",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "The neighbour's pills",
    text: `The sleeping pills were ${neighbourName}'s. ${victim.firstName} couldn't sleep, so she gave him the whole bottle, unopened, thinking he'd take one now and then.`,
  },
  {
    id: "flat-kitchen-son-sam",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: `His son, ${victim.son}`,
    text: `Upset over the pills, the neighbour let slip his son's name: ${victim.son}. She shut down the moment she heard herself say it.`,
  },
  {
    id: "flat-kitchen-birthday-cake",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "Expensive birthday cake",
    text: "A boutique birthday cake in the fridge: two tiers iced in blue and red, gold piping, a gold star on top, candles ready. Bought from a proper cake shop, not cheap, and for his son's birthday by the look of it. Next to nothing else in there.",
  },
  {
    id: "flat-kitchen-calendar",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "Upcoming family commitments",
    text: "The kitchen calendar, in his hand: \"S. home from Nan and Grandad's\", his son due back from his grandparents, and later in the month \"Parents' evening, 7pm\". One date ringed in red. He'd been putting things in for the coming weeks.",
  },
  {
    id: "flat-kitchen-cupboards",
    investigationId: "victims-flat",
    roomId: "kitchen",
    title: "Cheap food items",
    text: "The kitchen cupboards hold supermarket own-brand basics: tinned beans, teabags, a jar of jam, long-life milk, a bag of rice. The same few cheap things, bought to last.",
  },
  {
    id: "flat-bedroom-computer",
    investigationId: "victims-flat",
    roomId: "bedroom",
    title: "The computer",
    text: "A brand new computer in the corner, a couple of grand's worth, its screensaver still running. Too much money for a flat like this.",
  },
  {
    id: "newspaper-sacked-tube-worker",
    investigationId: "great-portland-street",
    roomId: "platform",
    title: "Sacked Tube worker",
    text: `${sackedColleague.firstName} ${sackedColleague.surname}, nineteen years on the Underground, sacked for opening the ticket barriers by hand when they broke down and letting stranded passengers out. In the Evening Standard, Thursday 4 March 2010.`,
  },
  {
    id: "ticket-barrier-rejected",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "Broken ticket barriers",
    pinnable: false,
    text: "The barriers keep spitting Frank's travel card back out, and they're the only way out of the station to the street.",
  },
  {
    id: "derek-station-worker",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "Derek, the station worker",
    text: "Derek works the ticket hall at Great Portland Street. Twenty-odd years in, and it shows.",
  },
  {
    id: "derek-fears-blame",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "The station worker is afraid to open the barriers manually",
    text: "The station worker won't override the barrier by hand: if anything goes wrong, it's his neck on the line. Maybe I can persuade him somehow.",
  },
  {
    id: "derek-opened-barrier",
    investigationId: "great-portland-street",
    roomId: "ticket-hall",
    title: "Derek opened the barrier",
    pinnable: false,
    text: `Derek opened the gate for me in the end. Reminding him what ${sackedColleague.firstName} would have done did the trick, though he'd rather nobody heard about it.`,
  },
];

export const investigationNotes = Object.fromEntries(notes.map((note) => [note.id, note]));
