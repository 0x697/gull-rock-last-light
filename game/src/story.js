// Every word in the game: hotspot names, examine lines, dialogue, the logbook and the
// endings. Nothing here knows about drawing or input; world.js decides when each line
// is shown. All names, places and the ship are invented for this game.
export const TITLE = 'The Last Light of Gull Rock';
export const SUBTITLE = 'a point and click tale in one stormy night';

export const INTRO = [
  'Gull Rock lighthouse, midnight. The lamp has gone dark, and out in the storm the Merryweather is making for the rocks.',
  'Wren, the keeper\'s apprentice, is alone in the lamp room. The logbook on the desk knows how the lamp is lit. Read it.',
];

export const LOGBOOK = [
  'Keeper\'s log, in a careful hand:',
  '"The lamp wants three things, in their order. Oil in the reservoir first, or a spark has nothing to catch."',
  '"Then flint on the wick. And the crank must turn, or the light stands still and no ship will see it."',
  '"The crank seizes in the salt air. Oil frees it. Mind the cat; Soot has never once been wrong about a storm."',
];

export const HOTSPOTS = {
  lens: {
    name: 'Fresnel lens',
    look: 'The great lens, dark as a held breath. Its wick waits below, dry.',
    lookOil: 'The reservoir glugs full of oil. The wick drinks it up.',
    lookFlame: 'A small flame shivers on the wick, but the lens stands still.',
    lookLit: 'The lens turns, and the light goes out across the storm like a slow, sure hand.',
  },
  oilCan: {
    name: 'Brass oil can',
    look: 'A brass oil can, heavy and full. It smells of lamp oil and old summers.',
    take: 'Wren takes the brass oil can. It sloshes, promising.',
  },
  flint: {
    name: 'Flint striker',
    look: 'A flint striker on the workbench, its edge bright from use.',
    take: 'Wren pockets the flint striker. One good strike is all it takes.',
  },
  crank: {
    name: 'Crank wheel',
    look: 'The crank wheel that turns the lens. Salt has eaten the axle; it will not budge.',
    lookOiled: 'The crank turns smooth as a mill wheel now.',
    useOil: 'Wren works oil into the axle, a drop at a time, until the wheel gives a rusty sigh.',
    turn: 'Wren leans on the crank. The lens begins its slow turn.',
    turnDark: 'The crank turns, but the lamp is dark. Oil and flint first, the logbook says.',
  },
  logbook: {
    name: "Keeper's logbook",
    look: 'The logbook lies open on the desk, its pages full of the keeper\'s careful hand.',
  },
  cat: {
    name: 'Soot the cat',
    look: 'Soot, the lighthouse cat, curled on the rug. One eye opens. She is judging the storm.',
  },
  window: {
    name: 'Storm window',
    look: 'Rain lashes the glass. Somewhere out there, the Merryweather is coming in too close.',
  },
  door: {
    name: 'Stair door',
    look: 'The door down to the stairs. The storm drums on it, but the lamp room is where Wren is needed.',
  },
};

export const CAT_LINES = {
  first: 'Soot: "Mrrp." She looks pointedly at the logbook, then at the lamp. Cats know.',
  petted: 'Soot purrs like a small engine and butts her head against Wren\'s hand. The storm can wait a moment.',
  afterOil: 'Soot sniffs the oil can and sneezes, unimpressed. The lamp is what matters, her tail says.',
  lit: 'Soot sits in the turning beam, gold from nose to tail, and purrs at the whole wet world.',
};

export const USE_LINES = {
  oilOnLens: 'Wren pours oil into the reservoir until it glugs full. The wick darkens as it drinks.',
  oilOnLensAgain: 'The reservoir is already full. No more will go in.',
  flintNoOil: 'A spark jumps and dies. Nothing here will catch; the reservoir is dry.',
  flintOnLens: 'The flint strikes. A flame catches on the wick and holds, small and brave.',
  flintAgain: 'The flame is already lit. It needs the lens to turn now.',
  oilOnCrank: HOTSPOTS.crank.useOil,
  oilOnCrankAgain: 'The axle is already oiled and turning smooth.',
  wrongItemLens: 'That will not help the lamp. Oil, then flint, then the crank, the logbook says.',
  wrongItemCrank: 'The crank wants oil in its axle, nothing else.',
  wrongItemCat: 'Soot ignores that entirely. She has standards.',
  wrongItemElse: 'Nothing about that wants this.',
  takeTwice: 'Already in hand.',
};

export const WIN_LINES = [
  'The beam sweeps out across the black water, once, twice, and far off the Merryweather turns her bow away from the rocks.',
  'Gull Rock is lit again. Wren stands in the turning light and laughs, once, out loud.',
];

export const LOSE_LINES = [
  'Too late. Far off in the storm, the Merryweather strikes the rocks, and the night swallows the sound.',
  'The lamp is still dark. Wren starts over, faster this time.',
];

export const HINT_IDLE = 'The Merryweather is coming in. The logbook on the desk knows how the lamp is lit.';
