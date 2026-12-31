// Who the victim was, and what's written on things in his flat: the same in every language (i18n/data/storyVars.js).
// His job title, the date on the bottle and the sum stolen are written per language, in each locale's `facts`.
export const victim = {
  firstName: "Martin",
  surname: "Doyle",
  son: "Sam",
  employer: "Halden Group",
  // what people call it for short
  employerShort: "Halden",
  staffNumber: "HG-04471",
};

export const fullName = `${victim.firstName} ${victim.surname}`;

// Across the landing; she had a key to his flat
export const neighbour = { title: "Mrs", firstName: "Maureen", surname: "Kelly" };

export const neighbourName = `${neighbour.title} ${neighbour.firstName} ${neighbour.surname}`;

// Her sleeping pills, not his: she gave him some when he couldn't sleep. What's left is in the bottle and loose on the table
const inBottle = 4;
const loose = 3;

export const prescription = {
  owner: neighbourName,
  medicine: "Somnoral 50mg",
  pharmacy: "Pearce's Chemist, Marylebone",
  quantity: 60,
  inBottle,
  loose,
  remaining: inBottle + loose,
};

export const missingTablets = prescription.quantity - prescription.remaining;

export const LAPTOP_PASSWORD = victim.son;
