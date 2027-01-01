import streetLamps from "../../../../assets/images/backgrounds/residential-street-lamps.png";
import residentialStreetNPCs from "./residentialStreetNPCs";

export const STREET_WIDTH = 5760;

export const GROUND_TOP = 572;

// Frank's size at the front of the walk area, and at the back relative to that
export const FRANK_SCALE = { scale: 0.85, backScale: 0.9 };

export const arrivalFromStation = { x: "5460px", y: "12rem" };

export const arrivalFromFlat = { x: "577px", y: "176px" };

// Text is locale keys (i18n/locales/<lang>/scenes.js)
const K = "scenes.residentialStreet";

export const exits = [
  {
    id: "to-alley",
    name: "The alley",
    position: { x: "0px", y: "0px" },
    size: { width: "6rem", height: "980px" },
    zIndex: 2,
    walkTo: { x: "48px", y: "640px" },
    blockedLines: [{ character: "frank", mood: "regular", line: `${K}.alley.0` }],
  },
  {
    id: "to-station",
    name: "Great Portland Street",
    description: "Head back to the station",
    position: { x: "5664px", y: "0px" },
    size: { width: "6rem", height: "980px" },
    zIndex: 2,
    walkTo: { x: "5712px", y: "688px" },
    to: "/great-portland-street-exterior",
  },
  {
    id: "to-victims-flat",
    name: "The victim's flat",
    description: "Go into the flat",
    position: { x: "618px", y: "209px" },
    size: { width: "150px", height: "357px" },
    walkTo: { x: "693px", y: "570px" },
    to: "/victims-flat-hallway",
    // Frank says hello to him before he first goes in
    greetedBy: "constable",
  },
];

// The lamps are in front of the pavement, so they're one layer always drawn over Frank
const LAMP_XS = [860, 1340, 2200, 3000, 3800, 4600, 5400];

export const lampsOccluder = {
  id: "street-lamps",
  sprite: streetLamps,
  position: { x: "0px", y: "0px" },
  baseY: 700,
};

const mattressFootprint = { left: 1490, right: 1910, top: 560, bottom: 618 };

export const obstacles = [
  ...LAMP_XS.map((x) => ({ left: x - 26, right: x + 26, top: 676, bottom: 706 })),
  mattressFootprint,
  ...residentialStreetNPCs.filter((npc) => npc.footprint).map((npc) => npc.footprint),
];

// The front doors of the terrace, from residential-street.py (fanlight to steps), left to right
const DOOR_XS = [1136, 1688, 2240, 2792, 3342, 3894, 4446, 4998, 5550];
const DOOR_WIDTH = 132;

// On the pavement below the door, or in front of the mattress if it's in the way
const doorStandAt = (x) => ({
  x: `${x}px`,
  y: `${x > mattressFootprint.left && x < mattressFootprint.right ? mattressFootprint.bottom + 12 : 590}px`,
});

const frankSays = (...keys) => keys.map((key) => ({ character: "frank", mood: "regular", line: `${K}.${key}` }));

// The first, at the run-down end, is boarded up
const doorLines = (i) => (i === 0 ? frankSays("front-door.boardedUp") : frankSays("front-door.wrongAddress"));

// After the doors, so the mattress is clicked, not the door behind it
export const hotspots = [
  ...DOOR_XS.map((x, i) => ({
    id: `front-door-${i + 1}`,
    name: `${K}.front-door.name`,
    position: { x: `${x - 6}px`, y: "180px" },
    size: { width: `${DOOR_WIDTH + 12}px`, height: "385px" },
    standAt: doorStandAt(x + DOOR_WIDTH / 2),
    face: "up",
    lines: doorLines(i),
  })),
  {
    id: "to-let-board",
    name: `${K}.to-let-board.name`,
    position: { x: "3645px", y: "440px" },
    size: { width: "150px", height: "130px" },
    standAt: { x: "3720px", y: "590px" },
    face: "up",
    lines: frankSays("to-let-board.lines.0", "to-let-board.lines.1"),
  },
  {
    id: "cash-machine",
    name: `${K}.cash-machine.name`,
    position: { x: "452px", y: "296px" },
    size: { width: "120px", height: "140px" },
    standAt: { x: "512px", y: "590px" },
    face: "up",
    lines: frankSays("cash-machine.lines.0"),
  },
  // The bin bags (and a box) from residential-street.py, the first two piles from the station end
  {
    id: "rubbish-bags",
    name: `${K}.rubbish-bags.name`,
    position: { x: "2505px", y: "510px" },
    size: { width: "260px", height: "85px" },
    standAt: { x: "2600px", y: "590px" },
    face: "up",
    lines: frankSays("rubbish-bags.lines.0"),
  },
  {
    id: "more-rubbish-bags",
    name: `${K}.more-rubbish-bags.name`,
    position: { x: "1940px", y: "510px" },
    size: { width: "260px", height: "85px" },
    standAt: { x: "2060px", y: "590px" },
    face: "up",
    lines: frankSays("more-rubbish-bags.lines.0"),
  },
  {
    id: "mattress",
    name: `${K}.mattress.name`,
    position: { x: `${mattressFootprint.left}px`, y: "515px" },
    size: { width: `${mattressFootprint.right - mattressFootprint.left}px`, height: "100px" },
    standAt: { x: "1700px", y: `${mattressFootprint.bottom + 12}px` },
    face: "up",
    lines: frankSays("mattress.lines.0", "mattress.lines.1"),
  },
];
