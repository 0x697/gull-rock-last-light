// The screenshot scenes behind ?shot=start|talk|crank|end. Each one sets the world
// to a fixed, played state (never a mock render): the cover shows the painted room,
// Wren, three usable hotspots, a dialogue line and two inventory objects; the others
// show the cat conversation, the crank puzzle and the lit lamp. The same query
// always gives the same frame.
import { CAT_LINES, HOTSPOTS } from './story.js';
import { ITEM_FLINT, ITEM_OIL } from './world.js';

/**
 * Stage `world` for the named shot and return the screen to show. Any other name
 * is the cover. Called once at boot when the page carries ?shot=.
 */
export function stageShot(name, world) {
  const s = world.state;
  s.screen = 'play';
  s.wren.x = 640;
  s.wren.targetX = 640;
  s.oilTaken = true;
  s.flintTaken = true;
  s.inventory = [ITEM_OIL, ITEM_FLINT];
  s.readLogbook = true;
  s.shipLeft = 190;

  if (name === 'talk') {
    s.wren.x = 560;
    s.wren.targetX = 560;
    s.wren.face = 1;
    s.catTalked = true;
    s.dialogue = { speaker: 'Soot', text: CAT_LINES.first };
    return s;
  }
  if (name === 'crank') {
    s.wren.x = 830;
    s.wren.targetX = 830;
    s.wren.face = 1;
    s.oilFilled = true;
    s.flameLit = true;
    s.selected = ITEM_OIL;
    s.dialogue = { speaker: 'Wren', text: HOTSPOTS.crank.useOil };
    return s;
  }
  if (name === 'end') {
    s.wren.x = 640;
    s.wren.targetX = 640;
    s.oilFilled = true;
    s.flameLit = true;
    s.crankFree = true;
    s.lampLit = true;
    s.beamAngle = 0.9;
    s.catPetted = true;
    s.screen = 'win';
    s.elapsed = 187;
    s.startedAt = 0;
    s.moves = 12;
    s.dialogue = {
      speaker: '',
      text: 'The beam sweeps out across the black water, and far off the Merryweather turns her bow away from the rocks.',
    };
    return s;
  }
  // Cover: mid-game, lamp room at its richest.
  s.oilFilled = true;
  s.dialogue = { speaker: 'Wren', text: 'Oil in the reservoir. Now the flint, then the crank, and the light will turn.' };
  return s;
}
