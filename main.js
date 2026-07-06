/**
 * main.js — Game loop and wiring for Classic Pong.
 *
 * startGame()    initialises state, grabs the canvas context, hooks up input,
 *                and kicks off the requestAnimationFrame loop.
 *
 * gameLoop(ts)   fixed-timestep accumulator loop:
 *                  - clamps dt to [0, 50 ms] to avoid spiral-of-death on tab blur
 *                  - drains the accumulator in FIXED_STEP increments
 *                  - handles Space-key phase transitions
 *                  - renders once per frame
 */

import { createState, resetGame } from './state.js';
import { update }                 from './physics.js';
import { render }                 from './render.js';
import { initInput, getInputState } from './input.js';

/** Fixed simulation step in milliseconds (≈ 60 Hz). */
const FIXED_STEP = 1000 / 60; // 16.67 ms

/** Maximum dt to accept per frame — prevents spiral-of-death on tab focus return. */
const MAX_DT = 50; // ms

let state;
let ctx;
let lastTime = null;
let accumulator = 0;

/**
 * Initialises the game and starts the rAF loop.
 * Called once on page load via the module entry point below.
 */
function startGame() {
  const canvas = document.getElementById('pong');
  ctx = canvas.getContext('2d');

  state = createState();
  initInput();

  requestAnimationFrame(gameLoop);
}

/**
 * Main loop — called by the browser once per display frame.
 *
 * @param {number} ts - Timestamp in milliseconds (from rAF).
 */
function gameLoop(ts) {
  // Bootstrap: seed lastTime on the very first frame.
  if (lastTime === null) {
    lastTime = ts;
  }

  const rawDt = ts - lastTime;
  lastTime = ts;

  // Clamp to prevent a massive jump after a tab is in the background.
  const dt = Math.min(rawDt, MAX_DT);
  accumulator += dt;

  const inputState = getInputState();

  // --- Phase transitions triggered by Space ---------------------------------
  if (inputState.start) {
    if (state.phase === 'start') {
      state.phase = 'playing';
    } else if (state.phase === 'gameover') {
      resetGame(state);
      // resetGame sets phase='start'; player must press Space again to serve.
    }
  }

  // --- Fixed-timestep simulation drain -------------------------------------
  while (accumulator >= FIXED_STEP) {
    update(state, inputState, FIXED_STEP / 1000); // physics expects seconds
    accumulator -= FIXED_STEP;
  }

  // --- Render --------------------------------------------------------------
  render(state, ctx);

  requestAnimationFrame(gameLoop);
}

// Kick off the game as soon as the module is parsed by the browser.
startGame();
