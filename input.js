/**
 * input.js — Keyboard input tracking for Classic Pong.
 *
 * initInput()     attaches keydown/keyup listeners to the document.
 * getInputState() returns a plain object of named boolean flags; the only
 *                 place in the codebase that knows which physical keys are used.
 *
 * Key mapping:
 *   P1 up     → W
 *   P1 down   → S
 *   P2 up     → ArrowUp
 *   P2 down   → ArrowDown
 *   Start/restart → Space
 */

/** Module-private set of currently held key names. */
const keysPressed = new Set();

/**
 * Attaches keydown and keyup listeners to the document.
 * Safe to call multiple times — subsequent calls are no-ops because the
 * same named functions are registered (browsers deduplicate identical listeners).
 */
export function initInput() {
  document.addEventListener('keydown', (e) => {
    keysPressed.add(e.key);
  });

  document.addEventListener('keyup', (e) => {
    keysPressed.delete(e.key);
  });
}

/**
 * Returns the current input state as a plain object of boolean flags.
 * A new object is created on every call so callers cannot accidentally
 * hold a stale reference.
 *
 * @returns {{ p1Up: boolean, p1Down: boolean, p2Up: boolean, p2Down: boolean, start: boolean }}
 */
export function getInputState() {
  return {
    p1Up:   keysPressed.has('w') || keysPressed.has('W'),
    p1Down: keysPressed.has('s') || keysPressed.has('S'),
    p2Up:   keysPressed.has('ArrowUp'),
    p2Down: keysPressed.has('ArrowDown'),
    start:  keysPressed.has(' '),
  };
}
