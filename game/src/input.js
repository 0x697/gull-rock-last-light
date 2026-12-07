// Pointer and keyboard input: hover tracking, click-to-walk, inventory selection,
// dialogue dismissal. Converts screen pixels to the 1280x720 scene and answers
// which hotspot (if any) a point is over.
import { FIELD } from './config.js';
import { HOTSPOT_RECTS } from './world.js';

export function createInput(canvas, world, audio) {
  const ui = { hover: null, mouse: null };

  function toScene(event) {
    const rect = canvas.getBoundingClientRect();
    const scale = Math.min(rect.width / FIELD.width, rect.height / FIELD.height);
    const ox = (rect.width - FIELD.width * scale) / 2;
    const oy = (rect.height - FIELD.height * scale) / 2;
    return {
      x: (event.clientX - rect.left - ox) / scale,
      y: (event.clientY - rect.top - oy) / scale,
    };
  }

  function hotspotAt(p) {
    if (!p) return null;
    for (const [id, r] of Object.entries(HOTSPOT_RECTS)) {
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) return id;
    }
    return null;
  }

  function inventoryAt(p) {
    if (!p || p.y < 656) return null;
    const s = world.state;
    for (let i = 0; i < s.inventory.length; i += 1) {
      const x = 400 + i * 130;
      if (p.x >= x && p.x <= x + 120 && p.y >= 656 && p.y <= 702) return s.inventory[i];
    }
    return null;
  }

  function onMove(event) {
    const p = toScene(event);
    ui.mouse = p;
    ui.hover = world.state.screen === 'play' ? hotspotAt(p) : null;
    canvas.style.cursor = ui.hover || inventoryAt(p) ? 'pointer' : 'default';
  }

  function onClick(event) {
    const s = world.state;
    const p = toScene(event);
    audio.unlock();
    if (s.screen === 'title') {
      audio.click();
      world.start();
      return;
    }
    if (s.screen === 'win' || s.screen === 'lose') {
      audio.click();
      world.restart();
      return;
    }
    if (s.logbookOpen) {
      world.dismissDialogue();
      return;
    }
    const item = inventoryAt(p);
    if (item) {
      audio.click();
      world.clickInventory(item);
      return;
    }
    if (s.dialogue && p.y >= 14 && p.y <= 114 && p.x >= 180 && p.x <= 1100) {
      world.dismissDialogue();
      return;
    }
    const hot = hotspotAt(p);
    if (hot) {
      audio.click();
      world.clickHotspot(hot);
    }
  }

  function onKey(event) {
    const s = world.state;
    if (event.key === 'm' || event.key === 'M') audio.toggleMute();
    if (event.key === 'Escape' && s.dialogue) world.dismissDialogue();
    if ((event.key === ' ' || event.key === 'Enter') && s.screen === 'title') world.start();
  }

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKey);
  return ui;
}
