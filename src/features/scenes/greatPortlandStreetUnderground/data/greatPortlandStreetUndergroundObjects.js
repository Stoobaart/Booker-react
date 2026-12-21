import newspaper from "../../../../assets/images/objects/newspaper.png";

// Derek's key: the paper must be the only place the player can learn this name
export const sackedColleague = { firstName: "Clive", surname: "Hargreaves" };

const notRelevant = [{ character: "frank", mood: "regular", line: "Interesting, but not particularly relevant." }];

const greatPortlandStreetUndergroundObjects = [
  {
    id: "newspaper-1",
    name: "Newspaper",
    description: "A folded newspaper, left on the bench",
    sprite: newspaper,
    spriteWidth: "108px",
    position: { x: "520px", y: "624px" },
    standAt: { x: "574px", y: "800px" },
    face: "up",
    collectable: false,
    modal: {
      type: "newspaper",
      props: {
        title: "The Evening Standard",
        date: "Thursday, 4 March 2010",
        articles: [
          {
            headline: "MAYOR PROMISES THOUSANDS OF NEW HOMES",
            body: "The Mayor of London has pledged to build thousands of new homes across the capital, as soaring house prices put a place of their own beyond most Londoners and the number sleeping rough climbs again. 'Nobody should be priced out of the city they grew up in,' the Mayor said. Housing charities welcomed the promise, but asked when the building would start.",
            lines: notRelevant,
          },
          {
            headline: "CITY FIRMS POUR MILLIONS INTO CYBER SECURITY",
            body: "Banks and investment houses in the Square Mile are spending more than ever on protecting their computer systems, after a year of increasingly bold online attacks. Industry figures expect budgets to double by 2012. 'The modern bank robber doesn't need a mask,' said one analyst. 'He needs a laptop and a quiet afternoon.'",
            lines: notRelevant,
          },
          {
            headline: "TUBE WORKER SACKED FOR LETTING STRANDED PASSENGERS GO",
            body: `A London Underground employee has been dismissed for opening the ticket barriers at Great Portland Street station by hand when they broke down, letting the passengers trapped inside out without paying. ${sackedColleague.firstName} ${sackedColleague.surname}, who had worked for the Underground for 19 years, said he 'wasn't going to leave people stuck down there all night'. Management said rules were rules, and the matter was now closed.`,
            lines: [{ character: "frank", mood: "regular", line: "That happened in this station." }],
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
    name: "Broken security camera",
    position: { x: "630px", y: "70px" },
    size: { width: "110px", height: "120px" },
    standAt: { x: "685px", y: "800px" },
    face: "up",
    lines: [
      { character: "frank", mood: "regular", line: "Looks out of action." },
      { character: "frank", mood: "regular", line: "The Underground ain't what it used to be." },
    ],
  },
  {
    id: "litter-poster",
    name: "Litter poster",
    position: { x: "1015px", y: "372px" },
    size: { width: "133px", height: "213px" },
    standAt: { x: "1081px", y: "800px" },
    face: "up",
    lines: [{ character: "frank", mood: "regular", line: "I guess no one looks at these." }],
  },
  {
    id: "mind-the-gap-poster",
    name: "Mind the gap poster",
    position: { x: "1150px", y: "372px" },
    size: { width: "125px", height: "213px" },
    standAt: { x: "1212px", y: "800px" },
    face: "up",
    lines: [{ character: "frank", mood: "regular", line: "Mind the gap." }],
  },
  {
    id: "far-posters",
    name: "Posters",
    position: { x: "1555px", y: "372px" },
    size: { width: "310px", height: "213px" },
    standAt: { x: "1710px", y: "800px" },
    face: "up",
    lines: [{ character: "frank", mood: "regular", line: "Nothing interesting." }],
  },
];

// The platform wall right of the stairs (the notch in the walk area's clip-path), so he steps down off them before crossing
export const platformWall = { left: 230, right: 1980, top: 600, bottom: 774 };

export const obstacles = [platformWall];

export default greatPortlandStreetUndergroundObjects;
