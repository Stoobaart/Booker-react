export const OS_NAME = "Gates";
export const BROWSER_NAME = "Wayfarer";
export const CLOCK = "23:41";

// Days and titles are locale keys (i18n/locales/<lang>/scenes.js); sites are web addresses, the same in every language
const K = "scenes.laptop";
const HEADLINE = `${K}.theftHeadline`;

// Newest first. Ordinary reading: the news, and the theft at his work again and again
export const browserHistory = [
  {
    day: `${K}.3-march.day`,
    visits: [
      { time: "23:12", title: `${K}.3-march.noArrests`, site: "londonherald.co.uk" },
      { time: "22:58", title: `${K}.3-march.appeal`, site: "dailycourier.co.uk" },
      { time: "19:30", title: `${K}.3-march.weather`, site: "weatherline.co.uk" },
    ],
  },
  {
    day: `${K}.28-february.day`,
    visits: [
      { time: "01:44", title: `${K}.28-february.howTaken`, site: "capitalpost.co.uk" },
      { time: "01:20", title: `${K}.28-february.whatWeKnow`, site: "londonherald.co.uk" },
      { time: "00:52", title: `${K}.28-february.football`, site: "dailycourier.co.uk" },
    ],
  },
  {
    day: `${K}.24-february.day`,
    visits: [
      { time: "02:15", title: `${K}.24-february.insurers`, site: "capitalpost.co.uk" },
      { time: "02:03", title: `${K}.24-february.staffQuestioned`, site: "uknewsnow.com" },
    ],
  },
  {
    day: `${K}.16-february.day`,
    visits: [
      { time: "23:47", title: HEADLINE, site: "londonherald.co.uk" },
      { time: "23:40", title: `${K}.16-february.overnight`, site: "uknewsnow.com" },
      { time: "23:31", title: HEADLINE, site: "dailycourier.co.uk" },
      { time: "21:05", title: `${K}.16-february.tvListings`, site: "uknewsnow.com" },
    ],
  },
];
