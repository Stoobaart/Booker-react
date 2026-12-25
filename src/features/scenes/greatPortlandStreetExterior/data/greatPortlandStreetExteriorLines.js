// Locale keys (i18n/locales/<lang>/scenes.js)
const frank = (key) => ({ character: "frank", mood: "regular", line: `scenes.exterior.${key}` });

export const firstExitLines = [frank("firstExit.0"), frank("firstExit.1"), frank("firstExit.2"), frank("firstExit.3")];

export const wrongWayLines = [frank("wrongWay.0")];
