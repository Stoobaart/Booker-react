import constableSprite from "../../../../assets/images/sprites/constable.png";
import bartletPortrait from "../../../../assets/images/portraits/portrait-bartlet.png";
import bartletBitePortrait from "../../../../assets/images/portraits/portrait-bartlet-bite.png";

// Text is locale keys (i18n/locales/<lang>/npcs.js)
const residentialStreetNPCs = [
  {
    id: "constable",
    name: "npcs.constable.name",
    sprite: constableSprite,
    inspectLines: [{ character: "frank", mood: "regular", line: "npcs.constable.inspect.0" }],
    // He and Frank know each other: a welcome, also played the first time Frank makes for the flat's door
    script: [
      { speaker: "frank", text: "npcs.constable.script.0" },
      { speaker: "npc", text: "npcs.constable.script.1" },
    ],
    scriptSetsStoryFlag: "greetedBartlet",
    // from build.sh portraits
    portrait: bartletPortrait,
    portraitEyes: [
      { x: 19, y: 47, width: 5, height: 3 },
      { x: 31, y: 47, width: 8, height: 3 },
    ],
    // now and then, a bite of his sandwich
    portraitAction: {
      src: bartletBitePortrait,
      frames: 19,
      duration: 3400,
      every: [7000, 15000],
    },
    speechColor: "#9cc2ff",
    // On the far side of him from the flat, clear of his footprint
    talkPosition: { x: "940px", y: "640px" },
    spriteSheet: {
      columns: 8,
      rows: 4,
      width: "15.125rem",
      height: "27.25rem",
      idle: { name: "breathe", row: 0, frames: 8, duration: 3200 },
      actions: [
        { name: "look-at-sandwich", row: 1, frames: 8, duration: 2000 },
        { name: "adjust-sandwich", row: 2, frames: 8, duration: 1600 },
        { name: "bite", row: 3, frames: 8, duration: 2400 },
      ],
      idleLoops: [1, 3],
    },
    // The bottom of his frame; his boots stand a little above it
    position: { x: "820px", y: "635px" },
    // Deep, as his body fills the pavement on screen; still leaves gaps before the lamp and behind him
    footprint: { left: 780, right: 860, top: 584, bottom: 660 },
  },
];

export default residentialStreetNPCs;
