/**
 * state.js — Canonical game state shape and reset logic.
 *
 * createState()  returns a fresh state object with all default values.
 * resetBall()    centers the ball and sets velocity toward the given side.
 * resetGame()    full reset: zeroed score, phase='start', ball centered.
 */

export function createState() {
  return {
    ball: { x: 400, y: 300, vx: 300, vy: 150, radius: 8 },
    paddle1: { x: 10, y: 250, width: 12, height: 80, velocity: 0 },
    paddle2: { x: 778, y: 250, width: 12, height: 80, velocity: 0 },
    score: { p1: 0, p2: 0 },
    phase: 'start',   // 'start' | 'playing' | 'gameover'
    winner: null,     // 'p1' | 'p2' | null
    canvasWidth: 800,
    canvasHeight: 600,
  };
}

/**
 * Centers the ball and launches it toward towardSide ('p1' = left, 'p2' = right).
 * Mutates state in place.
 */
export function resetBall(state, towardSide) {
  state.ball.x = state.canvasWidth / 2;
  state.ball.y = state.canvasHeight / 2;
  state.ball.vx = towardSide === 'p1' ? -300 : 300;
  state.ball.vy = 150;
}

/**
 * Full game reset: zero scores, phase='start', winner=null, ball centered.
 * Mutates state in place.
 */
export function resetGame(state) {
  state.score.p1 = 0;
  state.score.p2 = 0;
  state.phase = 'start';
  state.winner = null;
  resetBall(state, 'p2');
}
