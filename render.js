/**
 * render.js — Canvas draw calls for Classic Pong.
 *
 * render(state, ctx) is the single public export. All internal draw helpers
 * are module-private so tests assert on the canvas draw-call sequence, not
 * on the helpers directly.
 */

/**
 * Fills the entire canvas with a solid black background.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
function drawBackground(ctx, canvasWidth, canvasHeight) {
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);
}

/**
 * Draws a dashed white center line from top to bottom.
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} canvasWidth
 * @param {number} canvasHeight
 */
function drawNet(ctx, canvasWidth, canvasHeight) {
  ctx.setLineDash([10, 10]);
  ctx.strokeStyle = '#fff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(canvasWidth / 2, 0);
  ctx.lineTo(canvasWidth / 2, canvasHeight);
  ctx.stroke();
  ctx.setLineDash([]);
}

/**
 * Draws both paddles as white filled rectangles.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
function drawPaddles(state, ctx) {
  const { paddle1, paddle2 } = state;
  ctx.fillStyle = '#fff';
  ctx.fillRect(paddle1.x, paddle1.y, paddle1.width, paddle1.height);
  ctx.fillRect(paddle2.x, paddle2.y, paddle2.width, paddle2.height);
}

/**
 * Draws the ball as a white filled circle using arc.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
function drawBall(state, ctx) {
  const { ball } = state;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draws the current score centered near the top of the canvas.
 * Format: "p1Score  p2Score"
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
function drawScore(state, ctx) {
  const { score, canvasWidth } = state;
  ctx.fillStyle = '#fff';
  ctx.font = '48px monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${score.p1}  ${score.p2}`, canvasWidth / 2, 60);
}

/**
 * Draws a semi-transparent overlay with a start prompt or winner message.
 * Only called when state.phase !== 'playing'.
 * @param {object} state
 * @param {CanvasRenderingContext2D} ctx
 */
function drawOverlay(state, ctx) {
  const { phase, winner, canvasWidth, canvasHeight } = state;

  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';

  if (phase === 'gameover') {
    const winnerLabel = winner === 'p1' ? 'Player 1' : 'Player 2';
    ctx.font = '48px monospace';
    ctx.fillText(`${winnerLabel} wins!`, canvasWidth / 2, canvasHeight / 2 - 20);
    ctx.font = '24px monospace';
    ctx.fillText('Press Space to play again', canvasWidth / 2, canvasHeight / 2 + 30);
  } else {
    // 'start' phase
    ctx.font = '48px monospace';
    ctx.fillText('Classic Pong', canvasWidth / 2, canvasHeight / 2 - 20);
    ctx.font = '24px monospace';
    ctx.fillText('Press Space to start', canvasWidth / 2, canvasHeight / 2 + 30);
  }
}

/**
 * Main render entry point. Draws the complete frame in order:
 *   background → net → paddles → ball → score → overlay (if not playing)
 *
 * @param {object} state - Canonical game state object.
 * @param {CanvasRenderingContext2D} ctx - Canvas 2D rendering context.
 */
export function render(state, ctx) {
  drawBackground(ctx, state.canvasWidth, state.canvasHeight);
  drawNet(ctx, state.canvasWidth, state.canvasHeight);
  drawPaddles(state, ctx);
  drawBall(state, ctx);
  drawScore(state, ctx);
  if (state.phase !== 'playing') {
    drawOverlay(state, ctx);
  }
}
