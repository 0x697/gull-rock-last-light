// The game's rules and state, with no drawing and no browser in it: Wren's position,
// the inventory, the lamp puzzle (oil, then flint, then crank), Soot's memory, and
// the ship's approach. step() advances time; act() resolves a click on a hotspot.
import { FIELD, SHIP_TIME, WALK } from './config.js';
import { CAT_LINES, HOTSPOTS, LOSE_LINES, USE_LINES, WIN_LINES } from './story.js';

export const ITEM_OIL = 'oil';
export const ITEM_FLINT = 'flint';

export const ITEMS = {
  [ITEM_OIL]: { id: ITEM_OIL, name: 'Brass oil can', color: '#c9a227' },
  [ITEM_FLINT]: { id: ITEM_FLINT, name: 'Flint striker', color: '#8b93a3' },
};

/** Hotspot rectangles in the 1280x720 scene, with the floor spot Wren walks to. */
export const HOTSPOT_RECTS = {
  lens: { x: 545, y: 110, w: 190, h: 330, walkX: 640 },
  oilCan: { x: 128, y: 322, w: 110, h: 92, walkX: 200 },
  flint: { x: 1008, y: 420, w: 96, h: 72, walkX: 1050 },
  crank: { x: 772, y: 428, w: 118, h: 132, walkX: 830 },
  logbook: { x: 250, y: 470, w: 118, h: 74, walkX: 310 },
  cat: { x: 540, y: 556, w: 170, h: 64, walkX: 625 },
  window: { x: 56, y: 84, w: 220, h: 224, walkX: 170 },
  door: { x: 1152, y: 296, w: 96, h: 268, walkX: 1200 },
};

export function createWorld() {
  const state = {
    screen: 'title', // title | play | win | lose
    wren: { x: 640, targetX: 640, walking: false, face: 1, step: 0 },
    inventory: [],
    selected: null,
    oilFilled: false,
    flameLit: false,
    crankFree: false,
    lampLit: false,
    readLogbook: false,
    logbookOpen: false,
    catTalked: false,
    catPetted: false,
    oilTaken: false,
    flintTaken: false,
    shipLeft: SHIP_TIME,
    elapsed: 0,
    beamAngle: 0,
    dialogue: null, // { speaker, text }
    pending: null, // { hotspot } queued while Wren walks
    moves: 0,
    startedAt: 0,
  };

  function say(speaker, text) {
    state.dialogue = { speaker, text };
  }

  function hasItem(id) {
    return state.inventory.includes(id);
  }

  function takeItem(id) {
    if (!hasItem(id)) state.inventory.push(id);
  }

  function start() {
    state.screen = 'play';
    state.startedAt = state.elapsed;
    say('Wren', 'The lamp is dark. The Merryweather is coming. First, the logbook.');
  }

  /** Wren arrives at a hotspot; run the queued action. */
  function arrive() {
    const pending = state.pending;
    state.pending = null;
    if (!pending) return;
    resolve(pending);
  }

  function walkTo(x, then) {
    state.wren.targetX = x;
    state.pending = then;
    if (Math.abs(state.wren.x - x) <= WALK.arrive) {
      state.wren.x = x;
      arrive();
    }
  }

  /** A click on a hotspot, with the selected inventory item (or none). */
  function clickHotspot(id) {
    if (state.screen !== 'play') return;
    state.dialogue = null;
    state.logbookOpen = false;
    const item = state.selected;
    state.selected = null;
    state.moves += 1;
    walkTo(HOTSPOT_RECTS[id].walkX, { hotspot: id, item });
  }

  function resolve({ hotspot, item }) {
    switch (hotspot) {
      case 'oilCan': {
        if (state.oilTaken) { say('Wren', USE_LINES.takeTwice); return; }
        state.oilTaken = true;
        takeItem(ITEM_OIL);
        say('Wren', HOTSPOTS.oilCan.take);
        return;
      }
      case 'flint': {
        if (state.flintTaken) { say('Wren', USE_LINES.takeTwice); return; }
        state.flintTaken = true;
        takeItem(ITEM_FLINT);
        say('Wren', HOTSPOTS.flint.take);
        return;
      }
      case 'logbook': {
        state.readLogbook = true;
        state.logbookOpen = true;
        say("Keeper's log", 'Oil first, then flint, then the crank. And mind the cat.');
        return;
      }
      case 'cat': {
        if (item) { say('Soot', USE_LINES.wrongItemCat); return; }
        if (state.lampLit) { say('Soot', CAT_LINES.lit); return; }
        if (!state.catTalked) {
          state.catTalked = true;
          say('Soot', CAT_LINES.first);
          return;
        }
        if (!state.catPetted) {
          state.catPetted = true;
          say('Soot', CAT_LINES.petted);
          return;
        }
        say('Soot', state.oilFilled ? CAT_LINES.afterOil : CAT_LINES.first);
        return;
      }
      case 'lens': {
        if (state.lampLit) { say('Wren', HOTSPOTS.lens.lookLit); return; }
        if (item === ITEM_OIL) {
          if (state.oilFilled) { say('Wren', USE_LINES.oilOnLensAgain); return; }
          state.oilFilled = true;
          say('Wren', USE_LINES.oilOnLens);
          return;
        }
        if (item === ITEM_FLINT) {
          if (state.flameLit) { say('Wren', USE_LINES.flintAgain); return; }
          if (!state.oilFilled) { say('Wren', USE_LINES.flintNoOil); return; }
          state.flameLit = true;
          say('Wren', USE_LINES.flintOnLens);
          return;
        }
        if (item) { say('Wren', USE_LINES.wrongItemLens); return; }
        say('Wren', state.flameLit ? HOTSPOTS.lens.lookFlame : state.oilFilled ? HOTSPOTS.lens.lookOil : HOTSPOTS.lens.look);
        return;
      }
      case 'crank': {
        if (item === ITEM_OIL) {
          if (state.crankFree) { say('Wren', USE_LINES.oilOnCrankAgain); return; }
          state.crankFree = true;
          say('Wren', USE_LINES.oilOnCrank);
          return;
        }
        if (item) { say('Wren', USE_LINES.wrongItemCrank); return; }
        if (!state.crankFree) { say('Wren', HOTSPOTS.crank.look); return; }
        if (!state.flameLit) { say('Wren', HOTSPOTS.crank.turnDark); return; }
        state.lampLit = true;
        say('Wren', HOTSPOTS.crank.turn);
        return;
      }
      case 'window': {
        if (item) { say('Wren', USE_LINES.wrongItemElse); return; }
        say('Wren', HOTSPOTS.window.look);
        return;
      }
      case 'door': {
        if (item) { say('Wren', USE_LINES.wrongItemElse); return; }
        say('Wren', HOTSPOTS.door.look);
        return;
      }
      default:
        return;
    }
  }

  function clickInventory(id) {
    if (state.screen !== 'play') return;
    state.selected = state.selected === id ? null : id;
  }

  function dismissDialogue() {
    state.dialogue = null;
    state.logbookOpen = false;
  }

  function step(dt) {
    state.elapsed += dt;
    if (state.screen !== 'play') return;
    // Ship pressure: the Merryweather closes on the rocks.
    state.shipLeft = Math.max(0, state.shipLeft - dt);
    if (state.shipLeft <= 0) {
      state.screen = 'lose';
      state.dialogue = { speaker: '', text: LOSE_LINES.join(' ') };
      return;
    }
    // Walking.
    const w = state.wren;
    const dx = w.targetX - w.x;
    if (Math.abs(dx) > WALK.arrive) {
      w.walking = true;
      w.face = dx > 0 ? 1 : -1;
      w.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK.speed * dt);
      w.step += dt * 10;
    } else if (w.walking) {
      w.walking = false;
      w.x = w.targetX;
      arrive();
    }
    // The lit lens turns.
    if (state.lampLit) {
      state.beamAngle += dt * 0.5;
      if (state.beamAngle > Math.PI * 2) state.beamAngle -= Math.PI * 2;
    }
    // Win: the beam is turning and the ship turns away.
    if (state.lampLit && state.beamAngle > 1.2 && state.screen === 'play') {
      state.screen = 'win';
      state.dialogue = { speaker: '', text: WIN_LINES.join(' ') };
    }
  }

  function restart() {
    state.screen = 'play';
    state.wren.x = 640;
    state.wren.targetX = 640;
    state.wren.walking = false;
    state.inventory = [];
    state.selected = null;
    state.oilFilled = false;
    state.flameLit = false;
    state.crankFree = false;
    state.lampLit = false;
    state.readLogbook = false;
    state.logbookOpen = false;
    state.catTalked = false;
    state.catPetted = false;
    state.oilTaken = false;
    state.flintTaken = false;
    state.shipLeft = SHIP_TIME;
    state.beamAngle = 0;
    state.pending = null;
    state.moves = 0;
    say('Wren', 'Again, faster this time. Oil, flint, crank.');
  }

  return {
    state,
    start,
    clickHotspot,
    clickInventory,
    dismissDialogue,
    step,
    restart,
    hasItem,
  };
}
