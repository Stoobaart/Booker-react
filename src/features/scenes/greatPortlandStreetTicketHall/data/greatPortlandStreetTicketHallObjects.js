import leftPillar from "../../../../assets/images/backgrounds/great-portland-street-ticket-hall-left-pillar.png";
import rightPillar from "../../../../assets/images/backgrounds/great-portland-street-ticket-hall-right-pillar.png";
import greatPortlandStreetTicketHallNPCs from "./greatPortlandStreetTicketHallNPCs";

// The stairs are off screen, past the side walls' TRAINS signs and behind us: down both sides and along the bottom,
// over the walk area (zIndex 2) so the whole of each is clickable
export const platformExits = [
  {
    id: "to-platform",
    position: { x: "103.375rem", y: "8rem" },
    size: { width: "15.625rem", height: "53.25rem" },
  },
  {
    id: "to-platform-left",
    position: { x: "1rem", y: "8rem" },
    size: { width: "15.625rem", height: "53.25rem" },
  },
  {
    id: "to-platform-behind",
    position: { x: "0rem", y: "58.25rem" },
    size: { width: "120rem", height: "3rem" },
    walkToClick: true,
  },
];

export const streetDoorway = {
  position: { x: "852px", y: "236px" },
  size: { width: "132px", height: "224px" },
};

// Said, and noted, when Frank tries the shut barrier; lines are locale keys (i18n/locales/<lang>/scenes.js)
export const barrierLocked = {
  lines: [
    { character: "frank", mood: "angry", line: "scenes.ticketHall.barrierLocked.0" },
    { character: "frank", mood: "regular", line: "scenes.ticketHall.barrierLocked.1" },
  ],
  noteId: "ticket-barrier-rejected",
};

export const occluders = [
  {
    id: "left-pillar",
    sprite: leftPillar,
    // positions from tools/backgrounds/build.sh ticket-hall
    position: { x: "480px", y: "0px" },
    baseY: 740,
    footprint: { left: 488, right: 692, top: 680, bottom: 756 },
  },
  {
    id: "right-pillar",
    sprite: rightPillar,
    position: { x: "1168px", y: "0px" },
    baseY: 745,
    // Derek stands behind it: shown always, and drawn after the NPCs, it covers him
    alwaysVisible: true,
    footprint: { left: 1164, right: 1370, top: 685, bottom: 762 },
  },
];

// The front of the gate line (build.sh ticket-hall), so walks go round it
const gateLine = { left: 560, right: 1291, top: 560, bottom: 631 };

export const obstacles = [
  gateLine,
  ...occluders.map((occluder) => occluder.footprint),
  ...greatPortlandStreetTicketHallNPCs.filter((npc) => npc.footprint).map((npc) => npc.footprint),
];
