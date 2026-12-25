import coffeeTable from "../../../../assets/images/backgrounds/victims-flat-living-room-coffee-table.png";
import armchairLeft from "../../../../assets/images/backgrounds/victims-flat-living-room-armchair-left.png";
import armchairRight from "../../../../assets/images/backgrounds/victims-flat-living-room-armchair-right.png";
import glass from "../../../../assets/images/backgrounds/victims-flat-living-room-glass.png";
import pillBottle from "../../../../assets/images/backgrounds/victims-flat-living-room-pill-bottle.png";
import bedding from "../../../../assets/images/backgrounds/victims-flat-living-room-bedding.png";
import tablets from "../../../../assets/images/backgrounds/victims-flat-living-room-tablets.png";
import idCard from "../../../../assets/images/backgrounds/victims-flat-living-room-id-card.png";
import body from "../../../../assets/images/objects/victim-body.png";

// Clear of the armchair: starting inside an obstacle lets his first walk go through it
export const arrivalFromHallway = { x: "184px", y: "411px" };

export const exits = [
  {
    id: "to-hallway",
    name: "Hallway",
    description: "Back out to the hall",
    position: { x: "94px", y: "186px" },
    size: { width: "215px", height: "727px" },
    walkTo: { x: "290px", y: "835px" },
    to: "/victims-flat-hallway",
  },
];

// The victim, slumped on the sofa's left cushion; drawn before the occluders so the coffee table covers his shins
export const victimBody = {
  id: "victim-body",
  sprite: body,
  position: { x: "792px", y: "362px" },
  baseY: 680,
  footprint: { left: 836, right: 946, top: 655, bottom: 690 },
  alwaysVisible: true,
};

export const occluders = [
  {
    id: "coffee-table",
    sprite: coffeeTable,
    // over the body's legs, which are behind it
    alwaysVisible: true,
    position: { x: "864px", y: "612px" },
    baseY: 729,
    footprint: { left: 851, right: 1068, top: 693, bottom: 773 },
  },
  {
    id: "armchair-left",
    sprite: armchairLeft,
    position: { x: "448px", y: "532px" },
    baseY: 803,
    footprint: { left: 430, right: 730, top: 760, bottom: 870 },
  },
  {
    id: "armchair-right",
    sprite: armchairRight,
    position: { x: "1292px", y: "556px" },
    baseY: 865,
    footprint: { left: 1290, right: 1700, top: 800, bottom: 940 },
  },
];

// Rendered with the room but kept out of its background, so they can be taken away; positions printed by build.sh.
// One with an itemId goes once Frank has picked it up.
export const props = [
  { id: "glass", sprite: glass, position: { x: "900px", y: "620px" }, baseY: 729, alwaysVisible: true },
  { id: "pill-bottle", itemId: "pill-bottle", sprite: pillBottle, position: { x: "708px", y: "524px" }, baseY: 636, alwaysVisible: true },
  { id: "bedding", sprite: bedding, position: { x: "540px", y: "512px" }, baseY: 641, alwaysVisible: true },
  { id: "tablets", sprite: tablets, position: { x: "956px", y: "652px" }, baseY: 729, alwaysVisible: true },
  { id: "id-card", itemId: "work-pass", sprite: idCard, position: { x: "1000px", y: "636px" }, baseY: 729, alwaysVisible: true },
];

export const obstacles = [victimBody, ...occluders].map((o) => o.footprint);

// Text is locale keys (i18n/locales/<lang>/scenes.js)
const K = "scenes.livingRoom";

export const hotspots = [
  {
    id: "victim-body",
    name: `${K}.victim-body.name`,
    position: { x: "830px", y: "420px" },
    size: { width: "130px", height: "180px" },
    standAt: { x: "900px", y: "800px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.victim-body.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.victim-body.lines.1` },
      { character: "frank", mood: "regular", line: `${K}.victim-body.lines.2` },
    ],
  },
  {
    id: "glass",
    name: `${K}.glass.name`,
    position: { x: "896px", y: "612px" },
    size: { width: "32px", height: "44px" },
    standAt: { x: "900px", y: "790px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.glass.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.glass.lines.1` },
    ],
  },
  {
    id: "tablets",
    name: `${K}.tablets.name`,
    position: { x: "950px", y: "640px" },
    size: { width: "62px", height: "26px" },
    standAt: { x: "960px", y: "800px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.tablets.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.tablets.lines.1` },
    ],
    noteId: "flat-living-room-tablets",
  },
  {
    id: "id-card",
    name: `${K}.id-card.name`,
    position: { x: "994px", y: "628px" },
    size: { width: "44px", height: "24px" },
    standAt: { x: "1010px", y: "800px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.id-card.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.id-card.lines.1` },
    ],
    noteId: "flat-living-room-security-pass",
    // Picking it up notes it too, in case he never looked first
    pickup: {
      itemId: "work-pass",
      lines: [{ character: "frank", mood: "regular", line: `${K}.id-card.pickup.0` }],
    },
  },
  {
    id: "pill-bottle",
    name: `${K}.pill-bottle.name`,
    position: { x: "702px", y: "516px" },
    size: { width: "28px", height: "36px" },
    standAt: { x: "700px", y: "690px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.pill-bottle.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.pill-bottle.lines.1` },
      { character: "frank", mood: "regular", line: `${K}.pill-bottle.lines.2` },
      { character: "frank", mood: "regular", line: `${K}.pill-bottle.lines.3` },
    ],
    noteId: "flat-living-room-prescription",
    pickup: {
      itemId: "pill-bottle",
      lines: [
        { character: "frank", mood: "regular", line: `${K}.pill-bottle.pickup.0` },
        { character: "frank", mood: "regular", line: `${K}.pill-bottle.pickup.1` },
      ],
    },
  },
  {
    id: "family-photograph",
    name: `${K}.family-photograph.name`,
    position: { x: "780px", y: "344px" },
    size: { width: "50px", height: "56px" },
    standAt: { x: "805px", y: "690px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.family-photograph.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.family-photograph.lines.1` },
    ],
    // Once the neighbour has named the boy
    linesOnceNoted: {
      noteId: "flat-kitchen-son-sam",
      lines: [
        { character: "frank", mood: "regular", line: `${K}.family-photograph.onceNamed.0` },
        { character: "frank", mood: "regular", line: `${K}.family-photograph.onceNamed.1` },
      ],
    },
  },
  {
    id: "laptop",
    name: `${K}.laptop.name`,
    position: { x: "1355px", y: "472px" },
    size: { width: "40px", height: "56px" },
    standAt: { x: "1190px", y: "700px" },
    face: "right",
    opensLaptop: true,
  },
  {
    id: "bedding",
    name: `${K}.bedding.name`,
    position: { x: "540px", y: "512px" },
    size: { width: "108px", height: "90px" },
    standAt: { x: "600px", y: "690px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.bedding.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.bedding.lines.1` },
    ],
  },
];
