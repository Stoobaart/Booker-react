import { sackedColleague } from '../../scenes/greatPortlandStreetUnderground/data/greatPortlandStreetUndergroundObjects';
import { fullName, missingTablets, neighbour, neighbourName, prescription, victim } from '../../scenes/victimsFlatLivingRoom/data/victim';

// The same in every language: names, numbers, what's printed on things. A locale's text puts them in as {name}.
// What does change with the language (dates, sums of money, job titles) is in each locale's `facts`.
const storyVars = {
  victimFirstName: victim.firstName,
  victimFullName: fullName,
  son: victim.son,
  sonCaps: victim.son.toUpperCase(),
  employer: victim.employer,
  employerShort: victim.employerShort,
  staffNumber: victim.staffNumber,
  neighbourFirstName: neighbour.firstName,
  neighbourName,
  medicine: prescription.medicine,
  pharmacy: prescription.pharmacy,
  prescriptionOwner: prescription.owner,
  quantity: prescription.quantity,
  inBottle: prescription.inBottle,
  loose: prescription.loose,
  remaining: prescription.remaining,
  missingTablets,
  clive: sackedColleague.firstName,
  cliveSurname: sackedColleague.surname,
};

export default storyVars;
