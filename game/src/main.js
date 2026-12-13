import { createInputRouter } from './input/input-router.js';
import { startLoop } from './core/game-loop.js';
import { createScreenManager } from './core/screen-manager.js';
import { BALANCE } from './config/balance.js';
import { PALETTE } from './palette.js';
import { FISH_CATALOG } from './fish/fish-catalog.js';

const canvas = document.getElementById('tidelight-canvas');
const ctx = canvas.getContext('2d');

let inputRouter = null;
let screenManager = null;

window.FISH_CATALOG = FISH_CATALOG;
window.BALANCE = BALANCE;
window.PALETTE = PALETTE;

function init() {
  inputRouter = createInputRouter(canvas);
  screenManager = createScreenManager();
  screenManager.init(12345);
  startLoop(onTick);
}

function onTick(dtMs) {
  window.__tick = (window.__tick || 0) + 1;
  const events = inputRouter.pollEvents();
  screenManager.update(dtMs, events, ctx);
  screenManager.paint(ctx);
}

init();