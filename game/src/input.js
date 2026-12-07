// Keyboard and mouse: which keys and buttons are held, which went down this frame, and where the
// mouse points on the view.

const BLOCKED = new Set(['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight']);

/**
 * Listen on the window and the canvas. `toView(clientX, clientY)` turns a mouse position into view
 * coordinates. Mouse buttons are reported as the codes Mouse0 (left) and Mouse2 (right).
 */
export function createInput(canvas, toView) {
  const input = {
    held: new Set(),
    pressed: new Set(),
    mouse: { x: 0, y: 0, lastMoved: -Infinity },
    isDown(...codes) {
      return codes.some((code) => input.held.has(code));
    },
    wasPressed(...codes) {
      return codes.some((code) => input.pressed.has(code));
    },
    /** Forget this frame's presses once a step has read them. */
    endFrame() {
      input.pressed.clear();
    },
  };
  const down = (code) => {
    if (!input.held.has(code)) input.pressed.add(code);
    input.held.add(code);
  };
  window.addEventListener('keydown', (event) => {
    if (BLOCKED.has(event.code)) event.preventDefault();
    if (!event.repeat) down(event.code);
  });
  window.addEventListener('keyup', (event) => input.held.delete(event.code));
  window.addEventListener('blur', () => input.held.clear());
  const point = (event) => {
    const spot = toView(event.clientX, event.clientY);
    input.mouse.x = spot.x;
    input.mouse.y = spot.y;
  };
  canvas.addEventListener('mousemove', (event) => {
    point(event);
    input.mouse.lastMoved = performance.now();
  });
  canvas.addEventListener('mousedown', (event) => {
    point(event);
    input.mouse.lastMoved = performance.now();
    down(`Mouse${event.button}`);
  });
  window.addEventListener('mouseup', (event) => input.held.delete(`Mouse${event.button}`));
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());
  return input;
}
