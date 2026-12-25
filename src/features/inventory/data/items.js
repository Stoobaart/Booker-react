import banana from "../../../assets/images/objects/banana.png";
import beer from "../../../assets/images/objects/beer.png";
import toyCar from "../../../assets/images/objects/toy-car.png";
import cassette from "../../../assets/images/objects/cassette.png";
import key from "../../../assets/images/objects/key.png";
import lighter from "../../../assets/images/objects/lighter.png";
import pillBottle from "../../../assets/images/objects/pill-bottle.png";
import workPass from "../../../assets/images/objects/work-pass.png";

// Names and descriptions are locale keys (i18n/locales/<lang>/items.js).
// From the living room. investigationId keeps evidence to its own investigation's deductions board, as with notes
const evidence = [
  {
    id: "pill-bottle",
    investigationId: "victims-flat",
    name: "items.pill-bottle.name",
    description: "items.pill-bottle.description",
    sprite: pillBottle,
  },
  {
    id: "work-pass",
    investigationId: "victims-flat",
    name: "items.work-pass.name",
    description: "items.work-pass.description",
    sprite: workPass,
  },
];

// Nothing gives these out yet; names and descriptions are placeholders
const placeholders = [
  {
    id: "banana",
    name: "items.banana.name",
    description: "items.banana.description",
    sprite: banana,
  },
  {
    id: "beer",
    name: "items.beer.name",
    description: "items.beer.description",
    sprite: beer,
  },
  {
    id: "toy-car",
    name: "items.toy-car.name",
    description: "items.toy-car.description",
    sprite: toyCar,
  },
  {
    id: "cassette",
    name: "items.cassette.name",
    description: "items.cassette.description",
    sprite: cassette,
  },
  {
    id: "key",
    name: "items.key.name",
    description: "items.key.description",
    sprite: key,
  },
  {
    id: "lighter",
    name: "items.lighter.name",
    description: "items.lighter.description",
    sprite: lighter,
  },
];

const items = [...evidence, ...placeholders];

export const inventoryItems = Object.fromEntries(items.map((item) => [item.id, item]));
