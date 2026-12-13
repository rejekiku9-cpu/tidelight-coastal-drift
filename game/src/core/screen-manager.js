import { createRun, applyGear, sellCatch, endDaySummary } from '../run/run-state.js';
import { createDayClock, phaseBiteMultiplier } from '../sea/day-clock.js';
import { spawnSchool, updateFishList, fishNearLure } from '../fish/fish-schools.js';
import { buildShopStock } from '../shop/shop-catalog.js';
import { createLedger, recordCatch } from '../shop/day-ledger.js';
import { BALANCE } from '../config/balance.js';
import { FISH_CATALOG } from '../fish/fish-catalog.js';
import { SEA_ZONES } from '../sea/sea-zones.js';
import { rodTipPosition, lureScreenPosition, WATER_Y } from '../screens/sea-screen.js';
import { startCast, stepCastProjectile, lureDrift } from '../angling/cast-physics.js';
import { createBiteCycle, updateBiteCycle, strikeWindowOpen, biteCycleFinished } from '../angling/bite-timing.js';
import { createFight, updateFight, fightOutcome } from '../angling/line-tension.js';
import { spawnSplash } from '../render/particle-splash.js';
import { paintTitle } from '../screens/title-screen.js';
import { paintSea } from '../screens/sea-screen.js';
import { paintLedger } from '../screens/ledger-screen.js';
import { paintShop } from '../screens/shop-screen.js';
import { paintDayEnd } from '../screens/gameover-screen.js';

export function createScreenManager() {
  let currentScreen = 'title';
  let screenData = {};
  let run = null;
  let shopStock = [];
  let elapsedMs = 0;

  const DAY_END_MS = 95000;

  function setupDay(day) {
    run.day = day;
    run.coins = 0;
    run.ledger = createLedger();
    run.clock = createDayClock(run.day);
    run.fish = [];
    for (const zone of SEA_ZONES) {
      const zoneFish = spawnSchool(zone, run.clock.phase, run.rng, 12, FISH_CATALOG);
      run.fish.push(...zoneFish);
    }
    run.lure = null;
    run.fight = null;
    run.biteCycle = null;
    run.splashList = [];
    run.coinPopList = [];
    run.casting = false;
    run.castPower = 0;
    run.aimAngle = 0;
    
    shopStock = buildShopStock(run.day, Object.values(run.ownedGear), run.rng);
    currentScreen = 'sea';
    screenData = {};
  }

  function initRun(seed) {
    run = createRun(seed);
    run.clock = createDayClock(run.day);
    run.fish = [];
    for (const zone of SEA_ZONES) {
      const zoneFish = spawnSchool(zone, run.clock.phase, run.rng, 12, FISH_CATALOG);
      run.fish.push(...zoneFish);
    }
    shopStock = buildShopStock(run.day, Object.values(run.ownedGear), run.rng);
  }

  function updateSplashes(list, dtMs) {
    for (let i = list.length - 1; i >= 0; i--) {
      const s = list[i];
      s.age += dtMs;
      if (s.age >= s.life) {
        list.splice(i, 1);
      }
    }
  }

  function updateCoinPops(list, dtMs) {
    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i];
      c.age += dtMs;
      c.y = c.y + c.vy * dtMs * 0.001;
      c.x = c.x + c.vx * dtMs * 0.001;
      if (c.age >= c.life) {
        list.splice(i, 1);
      }
    }
  }

  // Creates a coin pop visual effect for catching fish
  function spawnCoinPop(list, x, y, text) {
    list.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 50,
      vy: -Math.random() * 80 - 30,
      text: text,
      life: 800,
      age: 0
    });
  }

  function updateSea(dtMs, events, ctx) {
    const keys = events.key?.down || {};
    const mouse = events.mouse || {};

    const speed = BALANCE.BOAT_SPEED || 220;

    if (keys['a'] || keys['ArrowLeft']) {
      run.boat.vx = -speed;
    } else if (keys['d'] || keys['ArrowRight']) {
      run.boat.vx = speed;
    }

    if (keys['s'] || keys['Anchor']) {
      run.boat.anchored = true;
      run.boat.vx = 0;
    } else {
      run.boat.anchored = false;
    }

    if (!run.boat.anchored) {
      run.boat.vx *= 0.9;
    }

    run.boat.x += run.boat.vx * dtMs * 0.001;
    run.boat.x = Math.max(0, Math.min(0.95, run.boat.x));
    run.boat.bobPhase += dtMs * 0.002;

    run.clock.currentMs += dtMs;
    const totalMs = run.clock.currentMs;

    if (totalMs >= DAY_END_MS) {
      run.clock.phase = 'night';
      const summary = endDaySummary(run.day, run.ledger);
      currentScreen = 'dayend';
      screenData = summary;
      return;
    }

    if (totalMs < 30000) {
      run.clock.phase = 'dawn';
    } else if (totalMs < 50000) {
      run.clock.phase = 'morning';
    } else if (totalMs < 75000) {
      run.clock.phase = 'noon';
    } else {
      run.clock.phase = 'dusk';
    }

    const nearDock = run.boat.x > 0.85;
    const mouseJustPressed = events.mousePressed;
    const spaceJustPressed = events.pressedSnapshot?.[' '];
    const mouseDown = mouse.down;
    const mouseDownOrSpace = mouse.down || keys[' '];

    if (!run.fight && !run.casting) {
      if (mouseDown) {
        run.casting = true;
        run.castPower = 0;
      }
    } else if (run.casting && mouseDown) {
      run.castPower = Math.min(1, run.castPower + dtMs / 1400);
    }

    if (!mouseDown && run.casting && run.castPower > 0) {
      const rodTip = rodTipPosition(run, elapsedMs);
      // Determine aim direction: use mouse movement when available, otherwise default up-right cast direction
      let aimX = 0.93, aimY = -0.36;
      if (mouse.moved) {
        const aimDir = Math.atan2(
          (mouse.y / 720) - 0.5,
          (mouse.x / 1280) - run.boat.x
        );
        aimX = Math.cos(aimDir);
        aimY = Math.sin(aimDir);
      }
      run.lure = startCast(run.castPower, aimX, aimY, rodTip);
      run.casting = false;
      run.castPower = 0;
    }

    if (('e' in keys || 'q' in keys) && nearDock && currentScreen === 'sea') {
      currentScreen = 'shop';
    }

    if ('l' in keys && currentScreen === 'sea') {
      currentScreen = 'ledger';
    }

    if (run.lure) {
      if (!run.lure.floating) {
        const splash = stepCastProjectile(run.lure, dtMs, WATER_Y);
        if (splash) {
          const splashList = run.splashList || [];
          spawnSplash(splashList, splash.x, splash.y, 1);
          run.splashList = splashList;
        }
      } else {
        lureDrift(run.lure, dtMs);

        updateFishList(run.fish, dtMs, run.boat.x, run.lure);

        if (run.fish.some(f => f.state === 'interested')) {
          if (!run.biteCycle) {
            const interestedFish = run.fish.find(f => f.state === 'interested');
            if (interestedFish) {
              run.biteCycle = createBiteCycle(run.rng, phaseBiteMultiplier(run.clock.phase), FISH_CATALOG.find(f => f.id === interestedFish.speciesId));
            }
          }
        }

        if (run.biteCycle) {
          updateBiteCycle(run.biteCycle, run.lure, true, dtMs);
          if (biteCycleFinished(run.biteCycle)) {
            // no strike in time: every interested fish loses interest
            for (const f of run.fish) {
              if (f.state === 'interested') { f.state = 'swim'; f.interestTimer = 0; }
            }
            run.biteCycle = null;
          }
        }

        if ((mouseJustPressed || spaceJustPressed) && run.biteCycle && strikeWindowOpen(run.biteCycle)) {
          const hookedFish = run.fish.find(f => f.state === 'interested');
          if (hookedFish) {
            hookedFish.state = 'hooked';
            run.fight = createFight(hookedFish, null, null);
            run.biteCycle = null;
          } else {
            run.biteCycle = null;
          }
        }
      }
    }

    if (run.fight) {
      const reeling = mouseDownOrSpace;
      updateFight(run.fight, reeling, dtMs);

      const outcome = fightOutcome(run.fight);
      if (outcome === 'landed') {
        const fish = run.fight.fish;
        const catalogEntry = FISH_CATALOG.find(f => f.id === fish.speciesId);
        const value = Math.round(fish.weightKg * (catalogEntry?.valuePerKg || 10) * phaseBiteMultiplier(run.clock.phase) * (1 + run.day * 0.1));
        recordCatch(run.ledger, { name: catalogEntry?.name || 'Fish', weightKg: fish.weightKg, value, speciesId: fish.speciesId }, value);
        const lureX = run.lure ? run.lure.x * 1280 : 640;
        const splashList = run.splashList || [];
        spawnSplash(splashList, lureX, WATER_Y, 1);
        run.splashList = splashList;
        run.coinPopList = run.coinPopList || [];
        spawnCoinPop(run.coinPopList, lureX, 480, '+' + value + 'c');
        run.lure = null;
        run.fight = null;
        run.fish = run.fish.filter(f => f.id !== fish.id);
      } else if (outcome === 'snapped') {
        run.lastMessage = 'Line snapped!'; run.lastMessageUntil = elapsedMs + 1600;
        run.lure = null;
        run.fight = null;
        run.biteCycle = null;
      } else if (outcome === 'escaped') {
        run.lastMessage = 'It got away...'; run.lastMessageUntil = elapsedMs + 1600;
        run.lure = null;
        run.fight = null;
        run.biteCycle = null;
      }
    }

    if (run.lastMessage && elapsedMs > run.lastMessageUntil) run.lastMessage = null;
    if (run.splashList) {
      updateSplashes(run.splashList, dtMs);
    }
    if (run.coinPopList) {
      updateCoinPops(run.coinPopList, dtMs);
    }
  }

  const api = {
    setScreen: (name, data) => {
      currentScreen = name;
      screenData = data || {};
    },

    getRun: () => run,

    getShopStock: () => shopStock,

    update: (dtMs, events, ctx) => {
      elapsedMs += dtMs;
      if (!run) return;

      if (currentScreen === 'title') {
        if (events.pressedSnapshot?.['enter']) {
          setupDay(run.day);
        }
      } else if (currentScreen === 'sea') {
        updateSea(dtMs, events, ctx);
      } else if (currentScreen === 'ledger') {
        if (events.pressedSnapshot?.['l']) currentScreen = 'sea';
      } else if (currentScreen === 'shop') {
        if (events.pressedSnapshot?.['e'] || events.pressedSnapshot?.['q']) currentScreen = 'sea';
      } else if (currentScreen === 'dayend') {
        if (events.pressedSnapshot?.['enter']) setupDay(run.day + 1);
      }
    },

    paint: (ctx) => {
      if (currentScreen === 'title') {
        paintTitle(ctx, elapsedMs);
      } else if (currentScreen === 'sea') {
        paintSea(ctx, run, elapsedMs);
        const splashList = run.splashList || [];
        updateSplashes(splashList, 16.67);
        const coinPopList = run.coinPopList || [];
        updateCoinPops(coinPopList, 16.67);
        if (coinPopList.length > 0) {
          ctx.fillStyle = '#f2c14e';
          ctx.font = '16px sans-serif';
          ctx.textAlign = 'center';
          for (const c of coinPopList) {
            ctx.globalAlpha = Math.max(0, 1 - c.age / c.life);
            ctx.fillText(c.text, c.x, c.y);
          }
          ctx.globalAlpha = 1;
        }
        if (run.lastMessage) {
          ctx.fillStyle = run.lastMessage.includes('snapped') || run.lastMessage.includes('away') ? '#e06060' : '#efe8d8';
          ctx.font = '700 22px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(run.lastMessage, 640, 300);
        }
      } else if (currentScreen === 'ledger') {
        paintLedger(ctx, run, elapsedMs);
      } else if (currentScreen === 'shop') {
        paintShop(ctx, run, shopStock, elapsedMs);
      } else if (currentScreen === 'dayend') {
        paintDayEnd(ctx, run, screenData, elapsedMs);
      }
    },

    init: (seed) => {
      initRun(seed);
    }
  };

  return api;
}