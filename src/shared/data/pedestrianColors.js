// Filters for a pedestrian's grey coat and umbrella layers; the previews in tools/backgrounds/pedestrian-sprites.py match
export const coatColors = [
  "brightness(0.3)", // black
  "sepia(1) hue-rotate(185deg) saturate(3) brightness(0.4)", // navy
  "sepia(1) saturate(0.8) brightness(0.95)", // beige mac
  "brightness(0.75)", // grey
  "sepia(1) hue-rotate(-55deg) saturate(3) brightness(0.45)", // burgundy
  "sepia(1) hue-rotate(35deg) saturate(1.2) brightness(0.6)", // olive
];

export const umbrellaColors = [
  "brightness(0.25)", // black
  "sepia(1) hue-rotate(-50deg) saturate(6) brightness(0.6)", // red
  "sepia(1) hue-rotate(190deg) saturate(4) brightness(0.45)", // navy
  "sepia(1) saturate(3) brightness(1.1)", // yellow
  "brightness(1)", // white
  "sepia(1) hue-rotate(80deg) saturate(2) brightness(0.6)", // green
];

// How often each umbrella colour is picked, in step with umbrellaColors: black is by far the most common
export const umbrellaWeights = [65, 7, 7, 7, 7, 7];
