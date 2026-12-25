// In tab order; rooms in the order their notes are grouped. Names are locale keys (i18n/locales/<lang>/investigations.js).
// A tab shows once its investigation is opened (from the start if `openAtStart`) or has a note.
// The notebook opens on the tab whose `scenes` has the one Frank is in, else on General.
export const investigations = [
  {
    id: "great-portland-street",
    name: "investigations.great-portland-street.name",
    openAtStart: true,
    scenes: ["great-portland-street", "great-portland-street-ticket-hall"],
    rooms: [
      { id: "platform", name: "investigations.great-portland-street.rooms.platform" },
      { id: "ticket-hall", name: "investigations.great-portland-street.rooms.ticket-hall" },
    ],
  },
  {
    id: "victims-flat",
    name: "investigations.victims-flat.name",
    scenes: ["victims-flat-hallway", "victims-flat-living-room", "victims-flat-kitchen", "victims-flat-bedroom"],
    rooms: [
      { id: "hallway", name: "investigations.victims-flat.rooms.hallway" },
      { id: "living-room", name: "investigations.victims-flat.rooms.living-room" },
      { id: "kitchen", name: "investigations.victims-flat.rooms.kitchen" },
      { id: "bedroom", name: "investigations.victims-flat.rooms.bedroom" },
    ],
  },
];

export const GENERAL_TAB = { id: "general", name: "investigations.general.name" };
