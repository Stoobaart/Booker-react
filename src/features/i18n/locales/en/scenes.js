// What Frank finds and says in each scene, by the ids in the scene's data/ files.
// A hotspot's `name` is what a screen reader calls it; its `lines` are what Frank says on inspecting it.
export default {
  platform: {
    newspaper: {
      name: "Newspaper",
      description: "A folded newspaper, left on the bench",
      title: "The Evening Standard",
      date: "Thursday, 4 March 2010",
      housing: {
        headline: "MAYOR PROMISES THOUSANDS OF NEW HOMES",
        body: "The Mayor of London has pledged to build thousands of new homes across the capital, as soaring house prices put a place of their own beyond most Londoners and the number sleeping rough climbs again. 'Nobody should be priced out of the city they grew up in,' the Mayor said. Housing charities welcomed the promise, but asked when the building would start.",
      },
      cyber: {
        headline: "CITY FIRMS POUR MILLIONS INTO CYBER SECURITY",
        body: "Banks and investment houses in the Square Mile are spending more than ever on protecting their computer systems, after a year of increasingly bold online attacks. Industry figures expect budgets to double by 2012. 'The modern bank robber doesn't need a mask,' said one analyst. 'He needs a laptop and a quiet afternoon.'",
      },
      sacked: {
        headline: "TUBE WORKER SACKED FOR LETTING STRANDED PASSENGERS GO",
        body: "A London Underground employee has been dismissed for opening the ticket barriers at Great Portland Street station by hand when they broke down, letting the passengers trapped inside out without paying. {clive} {cliveSurname}, who had worked for the Underground for 19 years, said he 'wasn't going to leave people stuck down there all night'. Management said rules were rules, and the matter was now closed.",
      },
      notRelevant: "Interesting, but not particularly relevant.",
      thisStation: "That happened in this station.",
    },
    "broken-camera": {
      name: "Broken security camera",
      lines: ["Looks out of action.", "The Underground ain't what it used to be."],
    },
    "litter-poster": { name: "Litter poster", lines: ["I guess no one looks at these."] },
    "mind-the-gap-poster": { name: "Mind the gap poster", lines: ["Mind the gap."] },
    "far-posters": { name: "Posters", lines: ["Nothing interesting."] },
  },

  ticketHall: {
    barrierLocked: [
      "Barrier's spat my travel card back out.",
      "That bloke in the uniform might be able to let me through.",
    ],
  },

  exterior: {
    firstExit: [
      "Another wet night in London.",
      "I've been assigned a suspicious death. Male victim, found at his flat.",
      "The first officers on scene want a detective to take a look.",
      "It's not far. Let's get this over with.",
    ],
    wrongWay: ["As much as I'd like a walk through Regent's Park, the crime scene is the other way."],
  },

  residentialStreet: {
    alley: ["No reason to go this way, the crime scene is right here."],
    "front-door": {
      name: "Front door",
      boardedUp: "Dereliction. Another cancer in London.",
      wrongAddress: "This isn't the right address.",
    },
    "to-let-board": {
      name: "The TO LET board",
      lines: ["Another empty property.", "When will they learn that people can't afford these rents anymore?"],
    },
    "cash-machine": { name: "The cash machine", lines: ["Makes no difference to me either way."] },
    "rubbish-bags": { name: "Rubbish bags", lines: ["Rubbish."] },
    "more-rubbish-bags": { name: "More rubbish bags", lines: ["Yet more rubbish."] },
    mattress: {
      name: "The mattress",
      lines: ["Fly tipping, we don't have time to prioritise this.", "Maybe someone will benefit."],
    },
  },

  hallway: {
    "hall-table-post": {
      name: "The post on the hall table",
      lines: [
        "A week's post. Overdue bills, two of them final demands in red.",
        "And on top, a building society letter about a child's savings account, passbook and all.",
        "Funny thing to keep paying into when you can't pay the electric.",
      ],
    },
  },

  livingRoom: {
    "victim-body": {
      name: "The body",
      lines: [
        "Slumped back on the sofa, head lolled to one side. Like he nodded off watching the telly.",
        "No marks on him that I can see. No bruising, nothing torn.",
        "Nothing knocked over either. If there was a struggle, it wasn't in here.",
      ],
    },
    glass: {
      name: "The glass",
      lines: ["A glass of water, nearly empty.", "Right next to the tablets. Something to wash them down with."],
    },
    tablets: {
      name: "The tablets",
      lines: [
        "Tablets. {loose} loose on the table, little white ones.",
        "Same as in that bottle by his hand: {inBottle} left in there. {remaining}, all told.",
      ],
    },
    "id-card": {
      name: "The work pass",
      lines: [
        "A work pass. {victimFullName}, {jobTitle}, {employer}.",
        "His photo's on it. Same face as on the sofa, only less grey.",
      ],
      pickup: ["{victimFullName}'s work pass. I'll hang on to this."],
    },
    "pill-bottle": {
      name: "The pill bottle",
      lines: [
        "A prescription bottle, right by his hand. A few still rattling about in it.",
        "{medicine}, from {pharmacy}. Made out to {prescriptionOwner}.",
        "That's not his name.",
        "{quantity} tablets, dispensed {dispensed}.",
      ],
      pickup: ["{medicine}, made out to {prescriptionOwner}. Not his name.", "This is coming with me."],
    },
    "family-photograph": {
      name: "The family photograph",
      lines: [
        "Him and a lad, out in a park somewhere, both grinning.",
        "Same lad's in the school photos. His son, I'd say. He kept him where he could see him.",
      ],
      // Once the neighbour has named the boy
      onceNamed: ["Him and {son}, out in a park somewhere, both grinning.", "He kept the lad where he could see him."],
    },
    laptop: { name: "The laptop" },
    bedding: {
      name: "The bedding",
      lines: [
        "A duvet and a pillow, rolled up in the corner.",
        "Someone's been sleeping on that sofa. Him, I'd bet, not a guest.",
      ],
    },
  },

  // The victim's browser history, newest first, by day
  laptop: {
    theftHeadline: "£4.2m stolen from {employer} overnight",
    "3-march": {
      day: "Wednesday 3 March",
      noArrests: "{employer} theft: still no arrests, three weeks on",
      appeal: "Police renew appeal over {employer} raid",
      weather: "London weather: rain all week",
    },
    "28-february": {
      day: "Sunday 28 February",
      howTaken: "How did {theftAmount} vanish from a City firm?",
      whatWeKnow: "{employer} raid: what we know so far",
      football: "Saturday's football: results and reports",
    },
    "24-february": {
      day: "Wednesday 24 February",
      insurers: "{employer} insurers to pay out after cyber theft",
      staffQuestioned: "{employer} theft: police question staff",
    },
    "16-february": {
      day: "Tuesday 16 February",
      overnight: "{theftAmount} gone from {employer} overnight",
      tvListings: "TV listings: tonight",
    },
    // What each page in the history says, by visit id (data/laptop.js)
    // Each site's own wording, round its articles (data/laptop.js)
    sites: {
      herald: { tagline: "Since 1868", sections: ["News", "Politics", "Business", "Comment"] },
      courier: { strap: "Britain's brightest paper!", kicker: "Exclusive" },
      capital: { tagline: "Business · Markets · Money" },
      "news-now": { breaking: "Breaking", tabs: ["Home", "UK", "World", "Money", "Weather"], mostRead: "Most read" },
      weatherline: { title: "London: the next five days" },
    },
    weekdays: { wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" },
    ads: {
      label: "Advertisement",
      bank: "Private banking for those who expect a little more.",
      holiday: "Escape the rain! A week in Tenerife from £199.",
      lotto: "Scratch and win up to £250,000!",
      sofa: "Massive sofa sale! Nothing to pay until 2011.",
      loan: "Short of cash? Up to £1,000 in your account today. Representative APR 1,737%.",
      car: "Car insurance quotes in two minutes.",
      phone: "The new slider phone. Free on a two-year contract!",
      broadband: "Broadband up to 8Mb. Never be offline again!",
      umbrella: "Umbrellas built for a London March.",
    },
    articles: {
      "no-arrests": "Three weeks after {theftAmount} vanished from {employer}'s accounts, police have made no arrests and the money has not been traced. A source close to the inquiry admitted: 'We're no further on than the morning it happened.'",
      "police-appeal": "Detectives have renewed their appeal over the {theftAmount} taken from {employer}. The money was sent abroad through a chain of accounts within hours and has not been recovered. Police want to hear from anyone who was near the firm's City offices in the early hours of Tuesday 16 February.",
      weather: "Rain all week, heavy at times, with a cold wind off the river. Highs of 7°C. A dry spell is possible on Sunday, but don't count on it.",
      "how-was-it-taken": "Security experts are baffled. {employer}'s payment systems sit behind some of the tightest defences in the City, and not one of them was breached from outside. 'Whoever did this didn't break in,' said one former fraud detective. 'They logged in.'",
      "what-we-know": "Overnight on Monday 15 February, {theftAmount} left {employer}'s accounts in a string of electronic transfers. They were made from inside the firm's own network, with a genuine log-in. There was no sign of an outside hack, and no alarm was raised until staff arrived the next morning.",
      football: "A dramatic afternoon in the capital: a late equaliser in north London, and a goalless draw across town that pleased nobody. Full reports and the tables inside.",
      insurers: "{employer}'s insurers have agreed to cover the {theftAmount} moved out of its accounts, the firm said. Its chief executive thanked staff for 'staying calm and professional' and promised a review of its computer security from top to bottom.",
      "staff-questioned": "Detectives investigating the {theftAmount} theft from {employer} have spoken to a number of the firm's employees, police said. No one has been arrested, and officers stress that staff are helping with their enquiries.",
      "theft-reported": "{theftAmount} has been stolen from the City firm {employer} in an overnight cyber theft. The money was found to be missing when staff logged on this morning. Police are at the firm's offices.",
      "gone-overnight": "{employer} confirmed today that {theftAmount} was moved out of its accounts some time overnight. A spokesman said the firm's systems had been shut down while police investigate.",
      "click-of-a-mouse": "In one of the biggest thefts London has seen in years, {theftAmount} has vanished from {employer} at the click of a mouse. No masks, no guns, no getaway car: just a string of transfers in the dead of night. The firm's shares crashed on the news.",
      "tv-listings": "Tonight: a cookery contest, a new hospital drama, the late news and a western to see you to bed. Full listings for every channel.",
    },
  },

  kitchen: {
    "pedal-bin": {
      name: "The pedal bin",
      lines: ["Two empty bottles of Scotch, the cheap stuff.", "And a photograph, torn up small. Someone meant it."],
    },
    fridge: {
      name: "The fridge",
      lines: [
        "Next to nothing in here but a birthday cake. Not from a supermarket, either.",
        "Two tiers, blue and red, a gold star on top, candles waiting. That's from a proper cake shop.",
        "For his lad, I'd say. Somebody spent real money on this.",
      ],
    },
    cupboards: {
      name: "The cupboards",
      lines: [
        "A tin of beans, some teabags and a jar of jam. Supermarket own-brand, every one.",
        "Things that keep. Nothing bought for the pleasure of it.",
      ],
    },
    calendar: {
      name: "The calendar",
      lines: [
        "A calendar. One date ringed in red, and a couple of things in biro.",
        "\"S. home from Nan and Grandad's.\" And later on, \"Parents' evening, 7pm.\"",
        "He was writing things in for the weeks ahead, anyway.",
      ],
    },
  },

  bedroom: {
    computer: {
      name: "The computer",
      lines: ["A brand new computer, screensaver still going.", "That's a couple of grand, in a flat like this."],
    },
    posters: {
      name: "The posters",
      lines: ["Football, a band, a film.", "A kid's room. Or somebody who never grew out of one."],
    },
    certificate: {
      name: "The certificate",
      lines: ["A certificate, framed. Outstanding achievement, it says.", "Somebody was proud of that."],
    },
    drawings: {
      name: "The drawings",
      lines: ["Crayon drawings. A house, and a man holding a boy's hand.", "Someone's kept these."],
    },
    schoolwork: {
      name: "The schoolwork",
      lines: ["Exercise books. Sums, ticked in red, all the way down the page.", "Somebody's homework."],
    },
  },
};
