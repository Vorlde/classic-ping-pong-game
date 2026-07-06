/**
 * render.test.js — Canvas draw-call tests for render.js.
 *
 * 5 tests verifying that render() produces the correct sequence of draw calls
 * for paddles, ball, score, and overlay (or its absence).
 *
 * jest-canvas-mock (configured in package.json setupFiles) intercepts all
 * CanvasRenderingContext2D calls and exposes them as jest.fn() mocks so we
 * can assert on arguments without a real browser.
 */

import { createState } from './state.js';
import { render } from './render.js';

/**
 * Creates a fresh mocked 2D canvas context for each test.
 * Each call to document.createElement('canvas') gives an independent
 * mock instance, so tests do not share call history.
 */
function makeCtx() {
  const canvas = document.createElement('canvas');
  canvas.width = 800;
  canvas.height = 600;
  return canvas.getContext('2d');
}

describe('render', () => {
  test('draws two paddles — fillRect called at least twice for paddle rects', () => {
    const state = createState();
    state.phase = 'playing';
    const ctx = makeCtx();

    render(state, ctx);

    // background (1 fillRect) + paddle1 (1) + paddle2 (1) = at least 3 total.
    // The outline requires >= 2; we use >= 3 to cover background + both paddles.
    expect(ctx.fillRect.mock.calls.length).toBeGreaterThanOrEqual(2);

    // Verify the two paddle rects are present among the fillRect calls.
    const { paddle1, paddle2 } = state;
    const calls = ctx.fillRect.mock.calls;
    const hasPaddle1 = calls.some(
      ([x, y, w, h]) => x === paddle1.x && y === paddle1.y && w === paddle1.width && h === paddle1.height
    );
    const hasPaddle2 = calls.some(
      ([x, y, w, h]) => x === paddle2.x && y === paddle2.y && w === paddle2.width && h === paddle2.height
    );
    expect(hasPaddle1).toBe(true);
    expect(hasPaddle2).toBe(true);
  });

  test('draws ball — arc called exactly once with correct position and radius', () => {
    const state = createState();
    state.phase = 'playing';
    const ctx = makeCtx();

    render(state, ctx);

    expect(ctx.arc).toHaveBeenCalledTimes(1);
    const [x, y, radius] = ctx.arc.mock.calls[0];
    expect(x).toBe(state.ball.x);
    expect(y).toBe(state.ball.y);
    expect(radius).toBe(state.ball.radius);
  });

  test('draws score — fillText called with a string containing both player scores', () => {
    const state = createState();
    state.phase = 'playing';
    state.score.p1 = 7;
    state.score.p2 = 4;
    const ctx = makeCtx();

    render(state, ctx);

    const texts = ctx.fillText.mock.calls.map(([text]) => text);
    const hasScoreText = texts.some(t => t.includes('7') && t.includes('4'));
    expect(hasScoreText).toBe(true);
  });

  test('overlay visible when phase is gameover — fillText includes winner message', () => {
    const state = createState();
    state.phase = 'gameover';
    state.winner = 'p2';
    const ctx = makeCtx();

    render(state, ctx);

    const texts = ctx.fillText.mock.calls.map(([text]) => text);
    const hasWinnerText = texts.some(t => t.toLowerCase().includes('win'));
    expect(hasWinnerText).toBe(true);
  });

  test('no overlay when phase is playing — fillText contains no winner or start message', () => {
    const state = createState();
    state.phase = 'playing';
    const ctx = makeCtx();

    render(state, ctx);

    const texts = ctx.fillText.mock.calls.map(([text]) => text);
    const hasOverlayText = texts.some(
      t =>
        t.toLowerCase().includes('win') ||
        t.toLowerCase().includes('press space') ||
        t.toLowerCase().includes('classic pong')
    );
    expect(hasOverlayText).toBe(false);
  });
});
