/**
 * physics.test.js — Unit tests for all physics.js exported helpers.
 *
 * 14 test seams, each using a fresh createState() call for isolation.
 * No shared state between tests.
 */

import { createState } from './state.js';
import {
  moveBall,
  movePaddles,
  checkWallCollisions,
  checkPaddleCollisions,
  checkScoring,
  checkWinCondition,
  aabbCollides,
} from './physics.js';

/** Fixed timestep matching the game loop (1/60 s ≈ 16.67 ms). */
const DT = 1 / 60;

/** Neutral input — no keys held. */
const NO_INPUT = { p1Up: false, p1Down: false, p2Up: false, p2Down: false, start: false };

// ---------------------------------------------------------------------------
// moveBall
// ---------------------------------------------------------------------------

describe('moveBall', () => {
  test('ball moves vx*dt and vy*dt each step', () => {
    const state = createState();
    const { vx, vy, x: x0, y: y0 } = state.ball;

    moveBall(state, DT);

    expect(state.ball.x).toBeCloseTo(x0 + vx * DT);
    expect(state.ball.y).toBeCloseTo(y0 + vy * DT);
  });
});

// ---------------------------------------------------------------------------
// checkWallCollisions
// ---------------------------------------------------------------------------

describe('checkWallCollisions', () => {
  test('top wall negates vy when ball hits the top edge', () => {
    const state = createState();
    state.ball.y = 0;    // centre above top wall → top surface at -8
    state.ball.vy = -150; // moving upward

    checkWallCollisions(state);

    expect(state.ball.vy).toBeGreaterThan(0); // bounced downward
  });

  test('bottom wall negates vy when ball hits the bottom edge', () => {
    const state = createState();
    state.ball.y = state.canvasHeight; // centre below bottom → bottom surface at 608
    state.ball.vy = 150;              // moving downward

    checkWallCollisions(state);

    expect(state.ball.vy).toBeLessThan(0); // bounced upward
  });
});

// ---------------------------------------------------------------------------
// checkPaddleCollisions
// ---------------------------------------------------------------------------

describe('checkPaddleCollisions', () => {
  test('paddle collision reflects vx when ball overlaps paddle1', () => {
    const state = createState();
    // Place ball so its rect overlaps paddle1 (x:10, y:250, w:12, h:80).
    // Ball centre at x=18, y=290 (centre of paddle) → ballRect x=10..26, paddle x=10..22 → overlap.
    state.ball.x = 18;
    state.ball.y = 290;
    state.ball.vx = -300; // moving toward paddle1

    checkPaddleCollisions(state);

    expect(state.ball.vx).toBeGreaterThan(0); // reflected rightward
  });

  test('top-third hit boosts vy upward (reduces vy by 80)', () => {
    const state = createState();
    // Ball at the top third of paddle1: hitPos must be < -0.33 * 40 = -13.2.
    // paddle1.y=250, half=40, centre=290.
    // ball.y = 255 → hitPos = 255 - 290 = -35  < -13.2  ✓
    state.ball.x = 18;
    state.ball.y = 255;
    state.ball.vx = -300;
    state.ball.vy = 0; // neutral starting vy for a clear before/after comparison

    checkPaddleCollisions(state);

    expect(state.ball.vy).toBeLessThan(0); // vy decreased below initial 0 → upward boost
  });
});

// ---------------------------------------------------------------------------
// checkScoring
// ---------------------------------------------------------------------------

describe('checkScoring', () => {
  test('awards a point to p2 when ball exits the left edge', () => {
    const state = createState();
    state.ball.x = -1; // past left boundary

    checkScoring(state);

    expect(state.score.p2).toBe(1);
    expect(state.score.p1).toBe(0);
  });

  test('awards a point to p1 when ball exits the right edge', () => {
    const state = createState();
    state.ball.x = state.canvasWidth + 1; // past right boundary

    checkScoring(state);

    expect(state.score.p1).toBe(1);
    expect(state.score.p2).toBe(0);
  });

  test('ball resets to centre of canvas after a score', () => {
    const state = createState();
    state.ball.x = -1;

    checkScoring(state);

    expect(state.ball.x).toBe(state.canvasWidth / 2);
    expect(state.ball.y).toBe(state.canvasHeight / 2);
  });
});

// ---------------------------------------------------------------------------
// checkWinCondition
// ---------------------------------------------------------------------------

describe('checkWinCondition', () => {
  test('declares p1 winner at 11 pts with a 2-pt lead (11-9)', () => {
    const state = createState();
    state.score.p1 = 11;
    state.score.p2 = 9;

    checkWinCondition(state);

    expect(state.phase).toBe('gameover');
    expect(state.winner).toBe('p1');
  });

  test('does NOT declare a winner at deuce (11-10)', () => {
    const state = createState();
    state.score.p1 = 11;
    state.score.p2 = 10;

    checkWinCondition(state);

    expect(state.phase).not.toBe('gameover');
    expect(state.winner).toBeNull();
  });
});

// ---------------------------------------------------------------------------
// movePaddles
// ---------------------------------------------------------------------------

describe('movePaddles', () => {
  test('p1Up: true moves paddle1 upward', () => {
    const state = createState();
    const initialY = state.paddle1.y;

    movePaddles(state, { ...NO_INPUT, p1Up: true }, DT);

    expect(state.paddle1.y).toBeLessThan(initialY);
  });

  test('paddle1 is clamped at top boundary when p1Up while at y=0', () => {
    const state = createState();
    state.paddle1.y = 0; // already at top

    movePaddles(state, { ...NO_INPUT, p1Up: true }, DT);

    expect(state.paddle1.y).toBeGreaterThanOrEqual(0);
  });
});

// ---------------------------------------------------------------------------
// aabbCollides
// ---------------------------------------------------------------------------

describe('aabbCollides', () => {
  test('returns true when two rectangles overlap', () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    const b = { x: 5, y: 5, width: 10, height: 10 };

    expect(aabbCollides(a, b)).toBe(true);
  });

  test('returns false when two rectangles do not overlap', () => {
    const a = { x: 0, y: 0, width: 10, height: 10 };
    const b = { x: 20, y: 20, width: 10, height: 10 };

    expect(aabbCollides(a, b)).toBe(false);
  });
});
