import pedestrianManSprite from "../../../../assets/images/sprites/pedestrian-man.png";
import pedestrianWomanSprite from "../../../../assets/images/sprites/pedestrian-woman.png";
import { FRANK_SCALE, STREET_WIDTH, obstacles } from "./residentialStreetObjects";
import residentialStreetNPCs from "./residentialStreetNPCs";

// Behind an NPC they'd be drawn over them, so an NPC's footprint reaches to the back of the pavement: they go round
// the front, as they do the mattress
const npcFootprints = new Set(residentialStreetNPCs.map((npc) => npc.footprint));

// stride: sheet pixels walked in one cycle of its frames; scale: their size next to Frank's
export const pedestrianTypes = [
  { id: "man", sprite: pedestrianManSprite, frames: 8, frameWidth: 60, frameHeight: 96, stride: 64, scale: 0.92 },
  { id: "woman", sprite: pedestrianWomanSprite, frames: 8, frameWidth: 60, frameHeight: 96, stride: 64, scale: 0.88 },
];

export const pedestrianStreet = {
  width: STREET_WIDTH,
  offstage: 200,
  // From the back of the pavement to just above the lamps
  lane: [570, 672],
  // With no floor behind the mattress and the NPCs, they go round the front
  bounds: { top: 565, bottom: 674 },
  obstacles: obstacles.map((rect) => (npcFootprints.has(rect) ? { ...rect, top: 0 } : rect)),
  speed: [0.17, 0.23],
  // ms between crossings
  rest: [2000, 9000],
  // The walk area as WalkArea.scss places it, with Frank's scales
  depth: { top: 565, bottom: 692, ...FRANK_SCALE },
};

// Each is one person crossing the street again and again; their delays stagger them along it
export const pedestrians = [
  { id: "pedestrian-1", delay: 500 },
  { id: "pedestrian-2", delay: 3500 },
  { id: "pedestrian-3", delay: 7000 },
  { id: "pedestrian-4", delay: 11000 },
  { id: "pedestrian-5", delay: 15000 },
  { id: "pedestrian-6", delay: 19000 },
];
