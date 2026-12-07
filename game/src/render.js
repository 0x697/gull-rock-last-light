// Every pixel of the game: the painted lamp room, Wren, the lens and its beam, the
// dialogue box and the inventory strip. Pure drawing from world state; input and
// rules live elsewhere. The scene is 1280x720 and scaled to the canvas.
import { FIELD, FONT, FONT_UI, PALETTE } from './config.js';
import { HOTSPOT_RECTS, ITEMS } from './world.js';
import { LOGBOOK, TITLE, SUBTITLE } from './story.js';

function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(20261206);
const STARS = Array.from({ length: 60 }, () => ({
  x: rand() * FIELD.width, y: rand() * 240, r: 0.5 + rand() * 1.4, p: rand() * 6.28,
}));
const GRAIN = Array.from({ length: 900 }, () => ({
  x: rand() * FIELD.width, y: rand() * FIELD.height, a: 0.02 + rand() * 0.05,
}));

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

function glint(ctx, x, y, t, color) {
  const s = 5 + 2 * Math.sin(t * 2 + x);
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.6;
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(-s, 0); ctx.lineTo(s, 0);
  ctx.moveTo(0, -s); ctx.lineTo(0, s);
  ctx.stroke();
  ctx.restore();
}

function drawWindow(ctx, s, t, x, y, w, h) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const sea = ctx.createLinearGradient(0, y, 0, y + h);
  sea.addColorStop(0, '#0a1626');
  sea.addColorStop(0.55, PALETTE.sea);
  sea.addColorStop(1, PALETTE.seaLight);
  ctx.fillStyle = sea;
  ctx.fillRect(x, y, w, h);
  // Moonlit wave strokes.
  ctx.strokeStyle = 'rgba(160, 200, 235, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const wy = y + 90 + i * 28;
    ctx.beginPath();
    for (let px = x; px <= x + w; px += 12) {
      const yy = wy + Math.sin(px * 0.03 + t * 1.4 + i * 2) * 5;
      if (px === x) ctx.moveTo(px, yy); else ctx.lineTo(px, yy);
    }
    ctx.stroke();
  }
  // The Merryweather, small and close, riding the swell.
  const shipX = x + w * 0.62;
  const shipY = y + 150 + Math.sin(t * 1.1) * 4;
  ctx.fillStyle = '#0d0d12';
  ctx.beginPath();
  ctx.moveTo(shipX - 26, shipY); ctx.lineTo(shipX + 26, shipY);
  ctx.lineTo(shipX + 18, shipY + 10); ctx.lineTo(shipX - 18, shipY + 10);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(shipX - 3, shipY - 22, 3, 22);
  ctx.fillStyle = 'rgba(255, 210, 122, 0.9)';
  ctx.fillRect(shipX + 2, shipY - 20, 12, 9);
  // Rain streaks.
  ctx.strokeStyle = PALETTE.rain;
  ctx.lineWidth = 1;
  for (let i = 0; i < 26; i += 1) {
    const rx = x + ((i * 47 + t * 260) % (w + 40)) - 20;
    const ry = y + ((i * 89 + t * 420) % (h + 30)) - 15;
    ctx.beginPath();
    ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18);
    ctx.stroke();
  }
  ctx.restore();
  // Frame and mullions.
  ctx.strokeStyle = '#141824';
  ctx.lineWidth = 10;
  ctx.strokeRect(x, y, w, h);
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2);
  ctx.stroke();
}

function drawLens(ctx, s, t) {
  const cx = 640; const cy = 300;
  const lit = s.lampLit;
  const flame = s.flameLit;
  // Glow behind the glass.
  if (lit || flame) {
    const glow = ctx.createRadialGradient(cx, cy, 10, cx, cy, 260);
    glow.addColorStop(0, lit ? 'rgba(255, 220, 130, 0.55)' : 'rgba(255, 180, 90, 0.30)');
    glow.addColorStop(1, 'rgba(255, 200, 100, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
  }
  // The beam, sweeping out of the window when the lamp turns.
  if (lit) {
    const a = s.beamAngle - Math.PI / 2;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(a);
    const beam = ctx.createLinearGradient(0, 0, -560, 0);
    beam.addColorStop(0, 'rgba(255, 236, 170, 0.5)');
    beam.addColorStop(1, 'rgba(255, 236, 170, 0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(0, -26);
    ctx.lineTo(-560, -150);
    ctx.lineTo(-560, 150);
    ctx.lineTo(0, 26);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Brass housing.
  ctx.fillStyle = '#6b5316';
  ctx.fillRect(cx - 108, cy - 178, 216, 18);
  ctx.fillRect(cx - 108, cy + 160, 216, 18);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 98, cy - 164, 196, 10);
  ctx.fillRect(cx - 98, cy + 154, 196, 10);
  // Glass panels.
  const glass = ctx.createLinearGradient(cx - 95, cy, cx + 95, cy);
  glass.addColorStop(0, lit ? '#ffe9a8' : '#5d7ea6');
  glass.addColorStop(0.5, lit ? '#fff3c4' : PALETTE.lensGlass);
  glass.addColorStop(1, lit ? '#ffd27a' : '#4a6a8c');
  ctx.fillStyle = glass;
  ctx.fillRect(cx - 95, cy - 154, 190, 308);
  ctx.strokeStyle = PALETTE.brass;
  ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i += 1) {
    ctx.beginPath();
    ctx.moveTo(cx + i * 38 - 19, cy - 154);
    ctx.lineTo(cx + i * 38 - 19, cy + 154);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(cx - 95, cy); ctx.lineTo(cx + 95, cy);
  ctx.stroke();
  // Diagonal light streaks so the glass reads as painted, not flat.
  ctx.fillStyle = 'rgba(255, 255, 255, 0.10)';
  ctx.beginPath();
  ctx.moveTo(cx - 80, cy - 154); ctx.lineTo(cx - 30, cy - 154);
  ctx.lineTo(cx - 80, cy + 154); ctx.lineTo(cx - 95, cy + 154);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
  ctx.beginPath();
  ctx.moveTo(cx + 20, cy - 154); ctx.lineTo(cx + 50, cy - 154);
  ctx.lineTo(cx + 0, cy + 154); ctx.lineTo(cx - 30, cy + 154);
  ctx.closePath(); ctx.fill();
  // The wick and its flame.
  ctx.fillStyle = '#2e1f16';
  ctx.fillRect(cx - 14, cy + 118, 28, 36);
  if (flame || lit) {
    const fh = lit ? 34 : 20 + Math.sin(t * 9) * 4;
    const fl = ctx.createRadialGradient(cx, cy + 108, 2, cx, cy + 108, fh);
    fl.addColorStop(0, '#fff6cf');
    fl.addColorStop(0.6, '#ffb84d');
    fl.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = fl;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 108, 12, fh, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Pedestal.
  ctx.fillStyle = '#3a2c1e';
  ctx.fillRect(cx - 60, cy + 178, 120, 26);
  ctx.fillStyle = PALETTE.brass;
  ctx.fillRect(cx - 70, cy + 172, 140, 8);
}

function drawWren(ctx, s, t) {
  const w = s.wren;
  const x = w.x;
  const bob = w.walking ? Math.abs(Math.sin(w.step)) * 3 : Math.sin(t * 1.6) * 1.2;
  const y = FIELD.floorY - bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w.face, 1);
  // Shadow.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
  ctx.beginPath();
  ctx.ellipse(0, 2, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs.
  ctx.strokeStyle = '#1c2438';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const legSwing = w.walking ? Math.sin(w.step) * 9 : 0;
  ctx.beginPath(); ctx.moveTo(-4, -34); ctx.lineTo(-4 + legSwing, 0); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(5, -34); ctx.lineTo(5 - legSwing, 0); ctx.stroke();
  // Coat.
  ctx.fillStyle = PALETTE.coat;
  ctx.beginPath();
  ctx.moveTo(-16, -78); ctx.lineTo(16, -78);
  ctx.lineTo(22, -30); ctx.lineTo(-22, -30);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#1a2540';
  ctx.fillRect(-16, -78, 32, 6);
  // Scarf, blowing a little.
  ctx.fillStyle = PALETTE.scarf;
  ctx.fillRect(-13, -82, 26, 8);
  ctx.beginPath();
  ctx.moveTo(10, -78);
  ctx.quadraticCurveTo(26 + Math.sin(t * 3) * 4, -72, 30, -64);
  ctx.quadraticCurveTo(20, -62, 12, -70);
  ctx.closePath(); ctx.fill();
  // Head, hair bun, face.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath(); ctx.arc(0, -92, 13, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PALETTE.hair;
  ctx.beginPath(); ctx.arc(-1, -98, 13, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -106, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#141824';
  ctx.beginPath(); ctx.arc(5, -93, 1.8, 0, Math.PI * 2); ctx.fill();
  // Arm reaching toward what she faces.
  ctx.strokeStyle = PALETTE.coat;
  ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(8, -72); ctx.lineTo(22, -58); ctx.stroke();
  ctx.restore();
}

function drawCat(ctx, s, t) {
  const x = 625; const y = 588;
  const purr = s.catPetted ? Math.sin(t * 8) * 1.5 : 0;
  ctx.save();
  ctx.translate(x, y + purr);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
  ctx.beginPath(); ctx.ellipse(0, 4, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Curled body.
  ctx.fillStyle = PALETTE.cat;
  ctx.beginPath(); ctx.ellipse(-6, -8, 42, 20, -0.15, 0, Math.PI * 2); ctx.fill();
  // Tail wrapped around.
  ctx.strokeStyle = PALETTE.cat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(8, -4, 26, -0.6, 1.5);
  ctx.stroke();
  // Head with ears.
  ctx.fillStyle = PALETTE.catLight;
  ctx.beginPath(); ctx.arc(34, -20, 15, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(24, -30); ctx.lineTo(28, -40); ctx.lineTo(33, -31); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(38, -32); ctx.lineTo(43, -41); ctx.lineTo(47, -31); ctx.closePath(); ctx.fill();
  // One open eye when talked to.
  ctx.fillStyle = s.catTalked ? '#f2c94c' : '#141824';
  ctx.beginPath(); ctx.arc(38, -21, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'oil') {
    ctx.fillStyle = PALETTE.brass;
    roundRect(ctx, -size * 0.42, -size * 0.3, size * 0.84, size * 0.62, 4);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassBright;
    ctx.fillRect(-size * 0.42, -size * 0.3, size * 0.84, 5);
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(size * 0.2, -size * 0.3); ctx.lineTo(size * 0.42, -size * 0.52); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-size * 0.42, -size * 0.1); ctx.lineTo(-size * 0.55, -size * 0.34); ctx.stroke();
  } else {
    ctx.fillStyle = '#9aa2b0';
    ctx.beginPath();
    ctx.moveTo(-size * 0.4, size * 0.3);
    ctx.lineTo(-size * 0.1, -size * 0.42);
    ctx.lineTo(size * 0.42, size * 0.1);
    ctx.lineTo(size * 0.2, size * 0.38);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c7ccd6';
    ctx.beginPath();
    ctx.moveTo(-size * 0.1, -size * 0.42);
    ctx.lineTo(size * 0.18, -size * 0.1);
    ctx.lineTo(-size * 0.02, size * 0.05);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

function drawInventory(ctx, s, ui) {
  const y = 648; const h = 62;
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, y, FIELD.width, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(FIELD.width, y); ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 13px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 24, y + 24);
  ctx.font = `13px ${FONT_UI}`;
  ctx.fillStyle = s.selected ? PALETTE.brassBright : PALETTE.muted;
  ctx.fillText(s.selected ? `Using: ${ITEMS[s.selected].name} — click a hotspot` : 'Click an item, then click where to use it', 24, y + 46);
  s.inventory.forEach((id, i) => {
    const x = 400 + i * 130;
    const selected = s.selected === id;
    ctx.fillStyle = selected ? 'rgba(242, 201, 76, 0.22)' : 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, x, y + 8, 120, 46, 8);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.brassBright : PALETTE.panelEdge;
    ctx.lineWidth = selected ? 2.5 : 1.5;
    roundRect(ctx, x, y + 8, 120, 46, 8);
    ctx.stroke();
    drawItemIcon(ctx, id, x + 24, y + 31, 30);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `12px ${FONT_UI}`;
    ctx.textAlign = 'left';
    ctx.fillText(ITEMS[id].name.split(' ')[0], x + 44, y + 27);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(ITEMS[id].name.split(' ').slice(1).join(' '), x + 44, y + 43);
  });
  for (let i = s.inventory.length; i < 2; i += 1) {
    const x = 400 + i * 130;
    ctx.strokeStyle = 'rgba(169, 176, 194, 0.35)';
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    roundRect(ctx, x, y + 8, 120, 46, 8);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  // Ship meter, top right of the strip.
  const shipW = 220;
  const sx = FIELD.width - shipW - 24;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `600 12px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText('MERRYWEATHER', sx, y + 22);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
  roundRect(ctx, sx, y + 28, shipW, 10, 5);
  ctx.fill();
  const frac = Math.max(0, s.shipLeft / 240);
  ctx.fillStyle = frac > 0.4 ? '#7fb069' : frac > 0.18 ? PALETTE.brassBright : PALETTE.danger;
  roundRect(ctx, sx, y + 28, shipW * frac, 10, 5);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT_UI}`;
  ctx.fillText(frac > 0 ? 'closing on the rocks…' : 'too late', sx, y + 54);
}

function drawDialogue(ctx, s) {
  if (!s.dialogue) return;
  const y = 14; const h = 100;
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, 180, y, 920, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  roundRect(ctx, 180, y, 920, h, 12);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.beginPath();
  ctx.moveTo(180, y + 16); ctx.lineTo(196, y + 28); ctx.lineTo(180, y + 40);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 14px ${FONT_UI}`;
  ctx.textAlign = 'left';
  ctx.fillText(s.dialogue.speaker || '—', 210, y + 28);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `19px ${FONT}`;
  const lines = wrapText(ctx, s.dialogue.text, 860);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 210, y + 56 + i * 24);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `12px ${FONT_UI}`;
  ctx.textAlign = 'right';
  ctx.fillText('click to continue', 1080, y + 88);
}

function drawLogbook(ctx) {
  ctx.fillStyle = 'rgba(5, 7, 15, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = '#efe3c2';
  roundRect(ctx, 340, 110, 600, 400, 10);
  ctx.fill();
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  roundRect(ctx, 340, 110, 600, 400, 10);
  ctx.stroke();
  ctx.fillStyle = '#3a2c1e';
  ctx.font = `700 24px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText("Keeper's Logbook", 640, 160);
  ctx.font = `18px ${FONT}`;
  ctx.textAlign = 'left';
  let y = 200;
  for (const line of LOGBOOK) {
    for (const part of wrapText(ctx, line, 520)) {
      ctx.fillText(part, 380, y);
      y += 26;
    }
    y += 12;
  }
  ctx.fillStyle = '#8a6d3b';
  ctx.font = `italic 15px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText('click anywhere to close', 640, 478);
}

function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(5, 7, 15, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.lampWarm;
  ctx.font = `700 54px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(TITLE, 640, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `italic 22px ${FONT}`;
  ctx.fillText(SUBTITLE, 640, 292);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `17px ${FONT_UI}`;
  ctx.fillText('Click to walk. Click a hotspot to look, take, or use. Read the logbook first.', 640, 350);
  const pulse = 0.65 + 0.35 * Math.sin(t * 3);
  ctx.fillStyle = `rgba(242, 201, 76, ${pulse})`;
  ctx.font = `700 22px ${FONT_UI}`;
  ctx.fillText('CLICK TO BEGIN', 640, 430);
}

function drawEnd(ctx, s, won) {
  ctx.fillStyle = won ? 'rgba(10, 20, 8, 0.55)' : 'rgba(20, 6, 6, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = won ? PALETTE.lampWarm : PALETTE.danger;
  ctx.font = `700 46px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(won ? 'The Light Is Lit' : 'Too Late', 640, 250);
  ctx.fillStyle = PALETTE.text;
  ctx.font = `20px ${FONT}`;
  const lines = wrapText(ctx, s.dialogue ? s.dialogue.text : '', 760);
  lines.forEach((line, i) => ctx.fillText(line, 640, 300 + i * 30));
  const mins = Math.floor((s.elapsed - s.startedAt) / 60);
  const secs = Math.floor((s.elapsed - s.startedAt) % 60);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = `16px ${FONT_UI}`;
  ctx.fillText(
    won
      ? `Lit in ${mins}:${String(secs).padStart(2, '0')} · ${s.moves} moves · ${s.catPetted ? 'Soot approves.' : 'Soot watched it all.'}`
      : 'The storm keeps the rocks. Try again, faster.',
    640, 380,
  );
  ctx.fillStyle = PALETTE.brassBright;
  ctx.font = `700 20px ${FONT_UI}`;
  ctx.fillText(won ? 'CLICK TO PLAY AGAIN' : 'CLICK TO TRY AGAIN', 640, 440);
}

export function drawScene(ctx, world, ui, t) {
  const s = world.state;
  // Night wall.
  const wall = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  wall.addColorStop(0, PALETTE.night);
  wall.addColorStop(0.55, PALETTE.wall);
  wall.addColorStop(1, PALETTE.wallWarm);
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Stars through the high round window.
  ctx.fillStyle = 'rgba(220, 230, 255, 0.7)';
  for (const star of STARS) {
    ctx.globalAlpha = 0.3 + 0.4 * Math.abs(Math.sin(t * 0.7 + star.p));
    ctx.fillRect(star.x, star.y, star.r, star.r);
  }
  ctx.globalAlpha = 1;
  // Windows with the storm.
  drawWindow(ctx, s, t, 56, 84, 220, 224);
  drawWindow(ctx, s, t, 1004, 84, 220, 224);
  // Wall panelling.
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 340); ctx.lineTo(FIELD.width, 340);
  ctx.stroke();
  // Floor.
  ctx.fillStyle = PALETTE.floor;
  ctx.fillRect(0, FIELD.floorY, FIELD.width, FIELD.height - FIELD.floorY);
  ctx.fillStyle = PALETTE.floorDark;
  for (let x = 0; x < FIELD.width; x += 90) {
    ctx.fillRect(x, FIELD.floorY, 3, FIELD.height - FIELD.floorY);
  }
  ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
  ctx.fillRect(0, FIELD.floorY, FIELD.width, 6);
  // Rug.
  ctx.fillStyle = PALETTE.rug;
  ctx.beginPath(); ctx.ellipse(625, 592, 190, 26, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = PALETTE.rugEdge;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(625, 592, 170, 20, 0, 0, Math.PI * 2); ctx.stroke();
  // Shelf with the oil can.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(120, 408, 150, 10);
  if (!s.oilTaken) drawItemIcon(ctx, 'oil', 183, 392, 46);
  ctx.fillStyle = '#4a3a22';
  ctx.fillRect(120, 322, 150, 8);
  // Workbench with the flint.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(990, 486, 160, 12);
  ctx.fillRect(998, 498, 12, 102);
  ctx.fillRect(1130, 498, 12, 102);
  if (!s.flintTaken) drawItemIcon(ctx, 'flint', 1056, 470, 40);
  // Desk with the logbook.
  ctx.fillStyle = '#241a10';
  ctx.fillRect(238, 538, 150, 12);
  ctx.fillRect(246, 550, 12, 50);
  ctx.fillRect(368, 550, 12, 50);
  ctx.fillStyle = '#efe3c2';
  ctx.save();
  ctx.translate(310, 522);
  ctx.rotate(-0.06);
  ctx.fillRect(-34, -12, 68, 24);
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(-34, -12, 68, 24);
  ctx.beginPath(); ctx.moveTo(0, -12); ctx.lineTo(0, 12); ctx.stroke();
  ctx.restore();
  // Stair door.
  ctx.fillStyle = '#2b2015';
  ctx.fillRect(1152, 296, 96, 304);
  ctx.strokeStyle = '#4a3a22';
  ctx.lineWidth = 2;
  ctx.strokeRect(1152, 296, 96, 304);
  ctx.beginPath();
  ctx.moveTo(1152, 400); ctx.lineTo(1248, 400);
  ctx.moveTo(1152, 500); ctx.lineTo(1248, 500);
  ctx.stroke();
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(1232, 448, 6, 0, Math.PI * 2); ctx.fill();
  // Crank wheel.
  ctx.save();
  ctx.translate(830, 492);
  ctx.strokeStyle = s.crankFree ? PALETTE.brassBright : '#8a6d3b';
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  const rot = s.crankFree ? t * 0.4 : 0.5;
  for (let i = 0; i < 4; i += 1) {
    const a = rot + (i * Math.PI) / 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 42, Math.sin(a) * 42);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.brass;
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  if (!s.crankFree) glint(ctx, 872, 452, t, 'rgba(200, 120, 60, 0.9)');
  // The lens, the room's heart.
  drawLens(ctx, s, t);
  // Hotspot glints so the usable things read as usable.
  if (s.screen === 'play') {
    if (!s.oilTaken) glint(ctx, 183, 360, t, PALETTE.hotspot);
    if (!s.flintTaken) glint(ctx, 1056, 438, t, PALETTE.hotspot);
    glint(ctx, 310, 500, t, PALETTE.hotspot);
    glint(ctx, 640, 130, t, PALETTE.hotspot);
  }
  // Hover highlight.
  if (ui.hover && s.screen === 'play') {
    const r = HOTSPOT_RECTS[ui.hover];
    ctx.strokeStyle = 'rgba(242, 201, 76, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.setLineDash([6, 5]);
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  drawCat(ctx, s, t);
  drawWren(ctx, s, t);
  // Hover label near the cursor.
  if (ui.hover && s.screen === 'play' && ui.mouse) {
    const names = {
      lens: 'Fresnel lens', oilCan: 'Brass oil can', flint: 'Flint striker',
      crank: 'Crank wheel', logbook: "Keeper's logbook", cat: 'Soot the cat',
      window: 'Storm window', door: 'Stair door',
    };
    const label = s.selected
      ? `${ITEMS[s.selected].name} → ${names[ui.hover]}`
      : names[ui.hover];
    ctx.font = `600 14px ${FONT_UI}`;
    const w = ctx.measureText(label).width + 20;
    const lx = Math.min(ui.mouse.x + 14, FIELD.width - w - 8);
    const ly = Math.max(ui.mouse.y - 34, 8);
    ctx.fillStyle = 'rgba(8, 10, 20, 0.9)';
    roundRect(ctx, lx, ly, w, 26, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.fillText(label, lx + 10, ly + 18);
  }
  if (s.screen === 'play') drawDialogue(ctx, s);
  drawInventory(ctx, s, ui);
  // Grain and vignette.
  ctx.fillStyle = '#ffffff';
  for (const g of GRAIN) {
    ctx.globalAlpha = g.a;
    ctx.fillRect(g.x, g.y, 1.4, 1.4);
  }
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(640, 360, 300, 640, 360, 760);
  vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
  vig.addColorStop(1, 'rgba(0, 0, 0, 0.42)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  if (s.logbookOpen) drawLogbook(ctx);
  if (s.screen === 'title') drawTitle(ctx, t);
  if (s.screen === 'win') drawEnd(ctx, s, true);
  if (s.screen === 'lose') drawEnd(ctx, s, false);
}
