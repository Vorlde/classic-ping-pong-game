/**
 * physics.js — All simulation logic for Classic Pong.
 *
 * update()              orchestrates all sub-steps each game tick
 * movePaddles()         applies paddle velocity from inputState, clamps to canvas bounds
 * moveBall()            applies ball vx/vy * dt
 * checkWallCollisions() negates vy if ball hits top or bottom wall
 * checkPaddleCollisions() AABB overlap + zone-based angle deflection
 * checkScoring()        awards a point and resets ball when it exits left/right
 * checkWinCondition()   sets phase='gameover' when a player reaches 11 with a 2-pt lead
 * aabbCollides()        pure rectangle-overlap boolean helper
 */

import { resetBall } from './state.js';

/** Paddle movement speed in pixels per second. */
const PADDLE_SPEED = 300;

/**
 * Orchestrates one simulation tick. Does nothing unless phase is 'playing'.
 * @param {object} state     - Canonical game state object.
 * @param {object} inputState - { p1Up, p1Down, p2Up, p2Down, start } booleans.
 * @param {number} dt        - Elapsed time in seconds for this tick.
 */
export function update(state, inputState, dt) {
  if (state.phase !== 'playing') return;
  movePaddles(state, inputState, dt);
  moveBall(state, dt);
  checkWallCollisions(state);
  checkPaddleCollisions(state);
  checkScoring(state);
  checkWinCondition(state);
}

/**
 * Moves both paddles according to inputState and clamps them inside the canvas.
 */
export function movePaddles(state, inputState, dt) {
  const { paddle1, paddle2, canvasHeight } = state;

  if (inputState.p1Up)   paddle1.y -= PADDLE_SPEED * dt;
  if (inputState.p1Down) paddle1.y += PADDLE_SPEED * dt;
  if (inputState.p2Up)   paddle2.y -= PADDLE_SPEED * dt;
  if (inputState.p2Down) paddle2.y += PADDLE_SPEED * dt;

  // Clamp both paddles to remain fully within the canvas vertically.
  paddle1.y = Math.max(0, Math.min(canvasHeight - paddle1.height, paddle1.y));
  paddle2.y = Math.max(0, Math.min(canvasHeight - paddle2.height, paddle2.y));
}

/**
 * Advances the ball position by one tick.
 */
export function moveBall(state, dt) {
  state.ball.x += state.ball.vx * dt;
  state.ball.y += state.ball.vy * dt;
}

/**
 * Reflects the ball's vy when it contacts the top or bottom wall.
 * Pushes the ball back to the wall surface to prevent tunnelling.
 */
export function checkWallCollisions(state) {
  const { ball, canvasHeight } = state;

  if (ball.y - ball.radius <= 0) {
    ball.vy = Math.abs(ball.vy); // bounce downward
    ball.y = ball.radius;
  }

  if (ball.y + ball.radius >= canvasHeight) {
    ball.vy = -Math.abs(ball.vy); // bounce upward
    ball.y = canvasHeight - ball.radius;
  }
}

/**
 * Tests for AABB collision with each paddle and performs angle deflection.
 *
 * Deflection zones (based on hit position relative to paddle centre):
 *   top third    (hitPos < -0.33 * paddleHalfHeight) → vy -= 80
 *   bottom third (hitPos >  0.33 * paddleHalfHeight) → vy += 80
 *   middle third                                      → vy unchanged
 *
 * After zone adjustment: vx is reflected and ball speed increases by 5 px/s.
 */
export function checkPaddleCollisions(state) {
  const { ball, paddle1, paddle2 } = state;

  const ballRect = {
    x: ball.x - ball.radius,
    y: ball.y - ball.radius,
    width: ball.radius * 2,
    height: ball.radius * 2,
  };

  // Left paddle — only deflect when ball is moving toward it (vx < 0).
  if (aabbCollides(ballRect, paddle1) && ball.vx < 0) {
    const halfH = paddle1.height / 2;
    const hitPos = ball.y - (paddle1.y + halfH);
    const zone = halfH * 0.33;

    if (hitPos < -zone) {
      ball.vy -= 80; // top-third → push upward
    } else if (hitPos > zone) {
      ball.vy += 80; // bottom-third → push downward
    }

    ball.vx = -ball.vx; // reflect horizontally
    ball.vx += ball.vx > 0 ? 5 : -5; // increase speed in the new direction

    // Eject ball from paddle to prevent sticking.
    ball.x = paddle1.x + paddle1.width + ball.radius;
  }

  // Right paddle — only deflect when ball is moving toward it (vx > 0).
  if (aabbCollides(ballRect, paddle2) && ball.vx > 0) {
    const halfH = paddle2.height / 2;
    const hitPos = ball.y - (paddle2.y + halfH);
    const zone = halfH * 0.33;

    if (hitPos < -zone) {
      ball.vy -= 80;
    } else if (hitPos > zone) {
      ball.vy += 80;
    }

    ball.vx = -ball.vx;
    ball.vx += ball.vx > 0 ? 5 : -5;

    ball.x = paddle2.x - ball.radius;
  }
}

/**
 * Awards a point when the ball exits the left or right edge, then resets the ball.
 * The ball is reset toward the player who just conceded (the loser receives the serve).
 */
export function checkScoring(state) {
  const { ball, score, canvasWidth } = state;

  if (ball.x < 0) {
    score.p2++;
    resetBall(state, 'p1'); // serve toward the player who missed
  } else if (ball.x > canvasWidth) {
    score.p1++;
    resetBall(state, 'p2');
  }
}

/**
 * Declares a winner when a player reaches 11 points with at least a 2-point lead.
 * Sets state.phase = 'gameover' and state.winner = 'p1' | 'p2'.
 */
export function checkWinCondition(state) {
  const { score } = state;

  if (score.p1 >= 11 && score.p1 - score.p2 >= 2) {
    state.phase = 'gameover';
    state.winner = 'p1';
  } else if (score.p2 >= 11 && score.p2 - score.p1 >= 2) {
    state.phase = 'gameover';
    state.winner = 'p2';
  }
}

/**
 * Pure rectangle-overlap test (AABB).
 * @param {{ x: number, y: number, width: number, height: number }} a
 * @param {{ x: number, y: number, width: number, height: number }} b
 * @returns {boolean}
 */
export function aabbCollides(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}
