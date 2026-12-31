import neighbourSprite from "../../../../assets/images/sprites/neighbour.png";
import neighbourPortrait from "../../../../assets/images/portraits/portrait-neighbour.png";
import neighbourDragPortrait from "../../../../assets/images/portraits/portrait-neighbour-drag.png";

// What it takes for her to let slip the boy's name: most of Frank's five approaches nice, and no more than two pressing
export const REVEAL_RAPPORT = 3;
export const REVEAL_MAX_DEFENSIVENESS = 2;

// Text is locale keys (i18n/locales/<lang>/npcs.js)
const K = "npcs.neighbour";

// Frank's three ways to put a question, and her reply to each: nice ones win her round, pressing ones put her on guard
const approaches = (optionId) => [
  { id: "nice", line: `${K}.${optionId}.nice.line`, replies: [`${K}.${optionId}.nice.reply`], effect: { rapport: 1 } },
  { id: "neutral", line: `${K}.${optionId}.neutral.line`, replies: [`${K}.${optionId}.neutral.reply`] },
  { id: "pressing", line: `${K}.${optionId}.pressing.line`, replies: [`${K}.${optionId}.pressing.reply`], effect: { defensiveness: 1 } },
];

const victimsFlatKitchenNPCs = [
  {
    id: "neighbour",
    name: `${K}.name`,
    sprite: neighbourSprite,
    portrait: neighbourPortrait,
    portraitEyes: [
      { x: 21, y: 42, width: 5, height: 4 },
      { x: 31, y: 42, width: 9, height: 4 },
    ],
    portraitAction: {
      src: neighbourDragPortrait,
      frames: 20,
      duration: 3200,
      every: [6000, 14000],
    },
    speechColor: "#e3a6c0",
    // 52x84 frames at 5x; drawn by tools/backgrounds/neighbour-sprite.py
    spriteSheet: {
      columns: 8,
      rows: 2,
      width: "16.25rem",
      height: "26.25rem",
      idle: { name: "lean", row: 0, frames: 1, duration: 1000 },
      // a drag on her cigarette every few seconds
      actions: [{ name: "drag", row: 1, frames: 8, duration: 2400 }],
      idleLoops: [3, 6],
    },
    // Leaning back against the counter under the window, left of the sink
    position: { x: "844px", y: "706px" },
    footprint: { left: 840, right: 910, top: 666, bottom: 718 },
    talkPosition: { x: "950px", y: "745px" },
    // Her account plays the first time Frank talks to her; then four topics, each asked one of three ways.
    // Nice ones win her round, pressing ones put her on guard. With all four asked, and the bottle in his pocket,
    // he can show it to her: whether she lets slip the boy's name rests on how he's treated her.
    talkOptions: [
      {
        id: "shut-down",
        auto: true,
        requiresStoryFlag: "neighbourClosedUp",
        ends: true,
        lines: [{ speaker: "npc", text: `${K}.shut-down.0` }],
      },
      {
        id: "account",
        auto: true,
        lines: [
          { speaker: "frank", text: `${K}.account.0` },
          { speaker: "npc", text: `${K}.account.1` },
          { speaker: "npc", text: `${K}.account.2` },
          { speaker: "npc", text: `${K}.account.3` },
          { speaker: "npc", text: `${K}.account.4` },
          { speaker: "npc", text: `${K}.account.5` },
          { speaker: "npc", text: `${K}.account.6` },
          { speaker: "npc", text: `${K}.account.7` },
        ],
        noteIds: ["flat-kitchen-neighbours-key", "flat-kitchen-found-him"],
      },
      {
        id: "their-friendship",
        line: `${K}.their-friendship.line`,
        approaches: approaches("their-friendship"),
        then: {
          lines: [
            { speaker: "npc", text: `${K}.their-friendship.then.0` },
            { speaker: "npc", text: `${K}.their-friendship.then.1` },
          ],
        },
      },
      {
        id: "recent-behaviour",
        line: `${K}.recent-behaviour.line`,
        approaches: approaches("recent-behaviour"),
        // She says more to someone she's warmed to, and the note says what she said
        then: {
          outcomes: [
            {
              when: { minRapport: 1, maxDefensiveness: 1 },
              lines: [
                { speaker: "npc", text: `${K}.recent-behaviour.then.onEdge` },
                { speaker: "npc", text: `${K}.recent-behaviour.then.jumpy` },
                { speaker: "npc", text: `${K}.recent-behaviour.then.askedStraight` },
              ],
              noteId: "flat-kitchen-on-edge-over-work",
            },
            {
              lines: [
                { speaker: "npc", text: `${K}.recent-behaviour.then.onEdge` },
                { speaker: "npc", text: `${K}.recent-behaviour.then.askedBriefly` },
              ],
              noteId: "flat-kitchen-on-edge",
            },
          ],
        },
      },
      {
        id: "work",
        line: `${K}.work.line`,
        approaches: approaches("work"),
        then: {
          lines: [
            { speaker: "npc", text: `${K}.work.then.0` },
            { speaker: "npc", text: `${K}.work.then.1` },
          ],
          noteId: "flat-kitchen-nights-in-the-city",
        },
      },
      {
        id: "family",
        line: `${K}.family.line`,
        approaches: approaches("family"),
        then: {
          lines: [
            { speaker: "npc", text: `${K}.family.then.0` },
            { speaker: "npc", text: `${K}.family.then.1` },
            { speaker: "npc", text: `${K}.family.then.2` },
          ],
        },
      },
      // With all four asked and the bottle on him; she shuts down after, either way, so it's shown once
      {
        id: "show-pill-bottle",
        requiresHeard: ["their-friendship", "recent-behaviour", "work", "family"],
        requiresItem: "pill-bottle",
        hiddenByStoryFlag: "neighbourClosedUp",
        line: `${K}.show-pill-bottle.line`,
        lines: [
          { speaker: "frank", text: `${K}.show-pill-bottle.lines.0` },
          { speaker: "npc", text: `${K}.show-pill-bottle.lines.1` },
          { speaker: "npc", text: `${K}.show-pill-bottle.lines.2` },
          { speaker: "npc", text: `${K}.show-pill-bottle.lines.3` },
          { speaker: "npc", text: `${K}.show-pill-bottle.lines.4` },
          { speaker: "frank", text: `${K}.show-pill-bottle.lines.5` },
        ],
        noteId: "flat-kitchen-neighbours-pills",
        setsStoryFlag: "neighbourShownBottle",
        then: {
          approaches: approaches("show-pill-bottle"),
          then: {
            outcomes: [
              // Won round, she lets her guard down
              {
                when: { minRapport: REVEAL_RAPPORT, maxDefensiveness: REVEAL_MAX_DEFENSIVENESS },
                lines: [
                  { speaker: "npc", text: `${K}.show-pill-bottle.revealed.0` },
                  { speaker: "npc", text: `${K}.show-pill-bottle.revealed.1` },
                  { speaker: "frank", text: `${K}.show-pill-bottle.revealed.2` },
                  { speaker: "npc", text: `${K}.show-pill-bottle.revealed.3` },
                ],
                noteId: "flat-kitchen-son-sam",
                setsStoryFlag: ["samNameRevealed", "neighbourClosedUp"],
                ends: true,
              },
              {
                lines: [
                  { speaker: "npc", text: `${K}.show-pill-bottle.closedUp.0` },
                  { speaker: "npc", text: `${K}.show-pill-bottle.closedUp.1` },
                ],
                setsStoryFlag: "neighbourClosedUp",
                ends: true,
              },
            ],
          },
        },
      },
    ],
  },
];

export const npcFootprints = victimsFlatKitchenNPCs.map((npc) => npc.footprint);

export default victimsFlatKitchenNPCs;
