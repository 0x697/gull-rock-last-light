// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical
// area; the renderer scales it to the window, so no rule depends on the screen size.
export const FIELD = { width: 1280, height: 720, floorY: 600 };

export const WALK = { speed: 260, arrive: 6 };

/** The ship reaches the rocks when this runs out (seconds of play). */
export const SHIP_TIME = 240;

export const PALETTE = {
  night: '#0b1026',
  nightDeep: '#05070f',
  wall: '#1c2438',
  wallWarm: '#2a2f45',
  floor: '#3a2c1e',
  floorDark: '#2b2015',
  brass: '#c9a227',
  brassBright: '#f2c94c',
  copper: '#b87333',
  lensGlass: '#9fc4e8',
  lampWarm: '#ffd27a',
  lampHot: '#fff3c4',
  text: '#f2ead8',
  muted: '#a9b0c2',
  panel: 'rgba(8, 10, 20, 0.82)',
  panelEdge: '#4a5468',
  rug: '#7a2e2e',
  rugEdge: '#5c2222',
  coat: '#27355c',
  scarf: '#f2c94c',
  skin: '#e8b88a',
  hair: '#2e1f16',
  cat: '#3a3a44',
  catLight: '#55555f',
  sea: '#12283e',
  seaLight: '#1e4a66',
  rain: 'rgba(180, 200, 230, 0.35)',
  hotspot: 'rgba(242, 201, 76, 0.9)',
  danger: '#e5534b',
};

export const FONT = '"Georgia", "Times New Roman", serif';
export const FONT_UI = 'system-ui, -apple-system, "Segoe UI", sans-serif';
