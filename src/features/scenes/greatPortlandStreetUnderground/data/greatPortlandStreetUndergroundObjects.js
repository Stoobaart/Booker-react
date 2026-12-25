import newspaper from "../../../../assets/images/objects/newspaper.png";

// Derek's key: the paper must be the only place the player can learn this name
export const sackedColleague = { firstName: "Clive", surname: "Hargreaves" };

// Text is locale keys (i18n/locales/<lang>/scenes.js)
const K = "scenes.platform";

const notRelevant = [{ character: "frank", mood: "regular", line: `${K}.newspaper.notRelevant` }];

const greatPortlandStreetUndergroundObjects = [
  {
    id: "newspaper-1",
    name: `${K}.newspaper.name`,
    description: `${K}.newspaper.description`,
    sprite: newspaper,
    spriteWidth: "108px",
    position: { x: "520px", y: "624px" },
    standAt: { x: "574px", y: "800px" },
    face: "up",
    collectable: false,
    modal: {
      type: "newspaper",
      props: {
        title: `${K}.newspaper.title`,
        date: `${K}.newspaper.date`,
        articles: [
          { headline: `${K}.newspaper.housing.headline`, body: `${K}.newspaper.housing.body`, lines: notRelevant },
          { headline: `${K}.newspaper.cyber.headline`, body: `${K}.newspaper.cyber.body`, lines: notRelevant },
          {
            headline: `${K}.newspaper.sacked.headline`,
            body: `${K}.newspaper.sacked.body`,
            lines: [{ character: "frank", mood: "regular", line: `${K}.newspaper.thisStation` }],
            noteId: "newspaper-sacked-tube-worker",
          },
        ],
      },
    },
  },
];

// Painted into the background
export const hotspots = [
  {
    id: "broken-camera",
    name: `${K}.broken-camera.name`,
    position: { x: "630px", y: "70px" },
    size: { width: "110px", height: "120px" },
    standAt: { x: "685px", y: "800px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: `${K}.broken-camera.lines.0` },
      { character: "frank", mood: "regular", line: `${K}.broken-camera.lines.1` },
    ],
  },
  {
    id: "litter-poster",
    name: `${K}.litter-poster.name`,
    position: { x: "1015px", y: "372px" },
    size: { width: "133px", height: "213px" },
    standAt: { x: "1081px", y: "800px" },
    face: "up",
    lines: [{ character: "frank", mood: "regular", line: `${K}.litter-poster.lines.0` }],
  },
  {
    id: "mind-the-gap-poster",
    name: `${K}.mind-the-gap-poster.name`,
    position: { x: "1150px", y: "372px" },
    size: { width: "125px", height: "213px" },
    standAt: { x: "1212px", y: "800px" },
    face: "up",
    lines: [{ character: "frank", mood: "regular", line: `${K}.mind-the-gap-poster.lines.0` }],
  },
  {
    id: "far-posters",
    name: `${K}.far-posters.name`,
    position: { x: "1555px", y: "372px" },
    size: { width: "310px", height: "213px" },
    standAt: { x: "1710px", y: "800px" },
    face: "up",
    lines: [{ character: "frank", mood: "regular", line: `${K}.far-posters.lines.0` }],
  },
];

// The platform wall right of the stairs (the notch in the walk area's clip-path), so he steps down off them before crossing
export const platformWall = { left: 230, right: 1980, top: 600, bottom: 774 };

export const obstacles = [platformWall];

export default greatPortlandStreetUndergroundObjects;
