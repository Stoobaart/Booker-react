import derekSprite from "../../../../assets/images/sprites/derek.png";
import derekPortrait from "../../../../assets/images/portraits/portrait-derek.png";
// Text is locale keys (i18n/locales/<lang>/npcs.js)
const K = "npcs.station-worker";

const greatPortlandStreetTicketHallNPCs = [
  {
    id: "station-worker",
    name: `${K}.name`,
    // Shown in the chat until Frank has read his name tag
    unknownName: `${K}.unknownName`,
    nameNoteId: "derek-station-worker",
    sprite: derekSprite,
    // Sized to match Frank (1.35x in this scene) where Derek stands
    spriteSheet: {
      columns: 16,
      rows: 3,
      width: "16.875rem",
      height: "30.5rem",
      idle: { name: "breathe", row: 0, frames: 8, duration: 3200 },
      actions: [
        { name: "check-watch", row: 1, frames: 16, duration: 2400 },
        { name: "scratch-chin", row: 2, frames: 16, duration: 2400 },
      ],
      idleLoops: [1, 3],
    },
    portrait: derekPortrait,
    portraitEyes: [
      { x: 18, y: 42, width: 6, height: 5 },
      { x: 32, y: 42, width: 9, height: 6 },
    ],
    speechColor: "#ff9933",
    position: { x: "1095px", y: "672px" },
    footprint: { left: 1050, right: 1140, top: 615, bottom: 690 },
    inspectLines: [
      { character: "frank", mood: "regular", line: `${K}.inspect.0` },
    ],
    inspectNoteId: "derek-station-worker",
    talkPosition: { x: "881px", y: "634px" },
    // Frank says the line, then the NPC says each reply, one click each; noteId is noted at the end
    talkOptions: [
      {
        id: "good-evening",
        line: `${K}.good-evening.line`,
        replies: [`${K}.good-evening.replies.0`],
      },
      {
        id: "barriers",
        line: `${K}.barriers.line`,
        replies: [`${K}.barriers.replies.0`, `${K}.barriers.replies.1`],
        requiresStoryFlag: "triedBarrier",
        hiddenByStoryFlag: "barrierReleased",
        noteId: "derek-fears-blame",
      },
      {
        id: "ask-about-clive",
        line: `${K}.ask-about-clive.line`,
        replies: [`${K}.ask-about-clive.replies.0`],
        requiresDeduction: "derek-knew-sacked-worker",
      },
      {
        id: "what-would-clive-do",
        line: `${K}.what-would-clive-do.line`,
        replies: [`${K}.what-would-clive-do.replies.0`],
        requiresHeard: "ask-about-clive",
        requiresDeduction: "derek-fears-ending-up-like-clive",
        hiddenByStoryFlag: "barrierReleased",
        // Closes the chat; the scene opens the gate, then Derek says releasedLines
        setsStoryFlag: "barrierReleased",
        noteId: "derek-opened-barrier",
        ends: true,
      },
      {
        id: "goodbye",
        line: `${K}.goodbye.line`,
        replies: [`${K}.goodbye.replies.0`],
        ends: true,
      },
    ],
    releasedLines: [{ speaker: "npc", text: `${K}.released.0` }],
  },
];

export default greatPortlandStreetTicketHallNPCs;
