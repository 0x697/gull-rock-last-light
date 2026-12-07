// Boot and the game loop: size the canvas to the window, run the world at a fixed
// step, and draw the painted scene every frame. ?shot=start|talk|crank|end stages a
// deterministic screenshot scene instead of the title screen.
import { FIELD } from './config.js';
import { createAudio } from './audio.js';
import { createInput } from './input.js';
import { drawScene } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const world = createWorld();
const audio = createAudio();
const ui = createInput(canvas, world, audio);

function resize() {
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * window.devicePixelRatio);
  canvas.height = Math.round(FIELD.height * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
}

window.addEventListener('resize', resize);
resize();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, world);
  document.title = `Gull Rock — ${shot}`;
}

let last = performance.now();
let acc = 0;
const STEP = 1 / 60;

function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  acc += dt;
  while (acc >= STEP) {
    world.step(STEP);
    acc -= STEP;
  }
  const t = now / 1000;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
  drawScene(ctx, world, ui, t);
  const s = world.state;
  status.textContent = s.dialogue
    ? `${s.dialogue.speaker}: ${s.dialogue.text}`
    : s.screen === 'title'
      ? 'The Last Light of Gull Rock. Click to begin.'
      : `Lamp room. Inventory: ${s.inventory.length} items. The Merryweather has ${Math.ceil(s.shipLeft)} seconds.`;
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
