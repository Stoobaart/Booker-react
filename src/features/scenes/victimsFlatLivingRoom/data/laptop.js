import adBank from "../../../../assets/images/laptop/ad-bank.png";
import adBroadband from "../../../../assets/images/laptop/ad-broadband.png";
import adCar from "../../../../assets/images/laptop/ad-car.png";
import adHoliday from "../../../../assets/images/laptop/ad-holiday.png";
import adLoan from "../../../../assets/images/laptop/ad-loan.png";
import adLotto from "../../../../assets/images/laptop/ad-lotto.png";
import adPhone from "../../../../assets/images/laptop/ad-phone.png";
import adSofa from "../../../../assets/images/laptop/ad-sofa.png";
import adUmbrella from "../../../../assets/images/laptop/ad-umbrella.png";
import photoCashScreen from "../../../../assets/images/laptop/photo-cash-screen.png";
import photoLoginScreen from "../../../../assets/images/laptop/photo-login-screen.png";
import photoFootball from "../../../../assets/images/laptop/photo-football.png";
import photoOffice from "../../../../assets/images/laptop/photo-office.png";
import photoPoliceAppeal from "../../../../assets/images/laptop/photo-police-appeal.png";
import photoServerRoom from "../../../../assets/images/laptop/photo-server-room.png";
import photoShareChart from "../../../../assets/images/laptop/photo-share-chart.png";
import photoTv from "../../../../assets/images/laptop/photo-tv.png";
import weatherCloud from "../../../../assets/images/laptop/weather-cloud.png";
import weatherHeavyRain from "../../../../assets/images/laptop/weather-heavy-rain.png";
import weatherRain from "../../../../assets/images/laptop/weather-rain.png";
import weatherSunCloud from "../../../../assets/images/laptop/weather-sun-cloud.png";
import weatherWind from "../../../../assets/images/laptop/weather-wind.png";

export const OS_NAME = "Gates";
export const BROWSER_NAME = "Wayfarer";
export const CLOCK = "23:41";

// Days, titles and bodies are locale keys (i18n/locales/<lang>/scenes.js); sites are web addresses, the same in every language
const K = "scenes.laptop";
const HEADLINE = `${K}.theftHeadline`;
const body = (id) => `${K}.articles.${id}`;

// The ads on the pages (pictures by tools/backgrounds/laptop-pages.py); brands are made up, and the same in every language.
// None of them can be clicked: they're only there to make the pages look real
export const ads = {
  bank: { brand: "Ashby & Crane", picture: adBank, text: `${K}.ads.bank` },
  holiday: { brand: "SunAway Holidays", picture: adHoliday, text: `${K}.ads.holiday` },
  lotto: { brand: "Lucky Stars", picture: adLotto, text: `${K}.ads.lotto` },
  sofa: { brand: "Settee Barn", picture: adSofa, text: `${K}.ads.sofa` },
  loan: { brand: "FastFunds", picture: adLoan, text: `${K}.ads.loan` },
  car: { brand: "SureDrive", picture: adCar, text: `${K}.ads.car` },
  phone: { brand: "Kestrel Mobile", picture: adPhone, text: `${K}.ads.phone` },
  broadband: { brand: "Zipline Broadband", picture: adBroadband, text: `${K}.ads.broadband` },
  umbrella: { brand: "Brolly & Co", picture: adUmbrella, text: `${K}.ads.umbrella` },
};

// Each site's look (Laptop.scss), masthead (a proper name, the same in every language), where its pages live and its ads
export const sites = {
  "londonherald.co.uk": { look: "herald", masthead: "The London Herald", section: "news", ads: ["bank", "holiday"] },
  "dailycourier.co.uk": { look: "courier", masthead: "Daily Courier", section: "news", ads: ["lotto", "sofa", "loan"] },
  "capitalpost.co.uk": { look: "capital", masthead: "The Capital Post", section: "companies", ads: ["bank", "car"] },
  "uknewsnow.com": { look: "news-now", masthead: "UK News Now", section: "uk", ads: ["phone", "broadband", "loan"] },
  "weatherline.co.uk": { look: "weatherline", masthead: "Weatherline", section: "forecast", ads: ["umbrella", "holiday"] },
};

// The Capital Post's share prices along its masthead: codes and numbers, the same in every language
export const ticker = [
  { code: "HLDN", change: "-18.4%" },
  { code: "FTSE 100", change: "+0.3%" },
  { code: "FTSE 250", change: "-0.2%" },
  { code: "GBP/USD", change: "1.5312" },
  { code: "XAU", change: "+1.1%" },
  { code: "BRENT", change: "-0.6%" },
];

// Weatherline's five days from Wednesday 3 March, highs in °C
export const forecast = [
  { day: `${K}.weekdays.wed`, icon: weatherRain, high: 7 },
  { day: `${K}.weekdays.thu`, icon: weatherHeavyRain, high: 6 },
  { day: `${K}.weekdays.fri`, icon: weatherWind, high: 7 },
  { day: `${K}.weekdays.sat`, icon: weatherCloud, high: 5 },
  { day: `${K}.weekdays.sun`, icon: weatherSunCloud, high: 8 },
];

// The notebook-only notes the theft stories give, shared between the ones that say the same (investigationNotes.js)
const N = "flat-laptop-theft";
const TRANSFERS = `${N}-transfers`;
const NO_HACK = `${N}-no-hack`;
const NO_ARRESTS = `${N}-no-arrests`;
const MONEY_GONE = `${N}-money-gone`;

const visit = (id, time, title, site, picture, extra) => ({ id, time, title, site, picture, body: body(id), ...extra });

// Newest first. Ordinary reading: the news, and the theft at his work again and again
export const browserHistory = [
  {
    day: `${K}.3-march.day`,
    visits: [
      visit("no-arrests", "23:12", `${K}.3-march.noArrests`, "londonherald.co.uk", photoPoliceAppeal, { noteId: NO_ARRESTS }),
      visit("police-appeal", "22:58", `${K}.3-march.appeal`, "dailycourier.co.uk", photoPoliceAppeal, { noteId: MONEY_GONE }),
      visit("weather", "19:30", `${K}.3-march.weather`, "weatherline.co.uk"),
    ],
  },
  {
    day: `${K}.28-february.day`,
    visits: [
      visit("how-was-it-taken", "01:44", `${K}.28-february.howTaken`, "capitalpost.co.uk", photoLoginScreen, { noteId: NO_HACK }),
      visit("what-we-know", "01:20", `${K}.28-february.whatWeKnow`, "londonherald.co.uk", photoOffice, { noteId: NO_HACK }),
      visit("football", "00:52", `${K}.28-february.football`, "dailycourier.co.uk", photoFootball),
    ],
  },
  {
    day: `${K}.24-february.day`,
    visits: [
      visit("insurers", "02:15", `${K}.24-february.insurers`, "capitalpost.co.uk", photoShareChart, { noteId: MONEY_GONE }),
      visit("staff-questioned", "02:03", `${K}.24-february.staffQuestioned`, "uknewsnow.com", photoOffice, { noteId: NO_ARRESTS }),
    ],
  },
  {
    day: `${K}.16-february.day`,
    visits: [
      visit("theft-reported", "23:47", HEADLINE, "londonherald.co.uk", photoServerRoom, { noteId: TRANSFERS }),
      visit("gone-overnight", "23:40", `${K}.16-february.overnight`, "uknewsnow.com", photoServerRoom, { noteId: TRANSFERS }),
      visit("click-of-a-mouse", "23:31", HEADLINE, "dailycourier.co.uk", photoCashScreen, { noteId: TRANSFERS, exclusive: true }),
      visit("tv-listings", "21:05", `${K}.16-february.tvListings`, "uknewsnow.com", photoTv),
    ],
  },
];

// Each visit with the day it was made, by id
export const visitById = Object.fromEntries(browserHistory.flatMap(({ day, visits }) => visits.map((v) => [v.id, { ...v, day }])));
