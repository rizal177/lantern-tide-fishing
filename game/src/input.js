// Unified keyboard and mouse input controller for Lantern Tide.

import { CANVAS_HEIGHT, CANVAS_WIDTH } from './config.js';

export function createInputController(canvas, handlers) {
  const state = {
    actionHeld: false,
    pointerDragging: false,
    pointerX: CANVAS_WIDTH * 0.5,
    pointerY: CANVAS_HEIGHT * 0.5,
  };

  function toCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
    };
  }

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    const pos = toCanvasCoords(event);
    state.pointerX = pos.x;
    state.pointerY = pos.y;
    state.pointerDragging = true;
    state.actionHeld = true;
    handlers.onActionPress();
  });

  window.addEventListener('pointermove', (event) => {
    if (!state.pointerDragging) return;
    const pos = toCanvasCoords(event);
    state.pointerX = pos.x;
    state.pointerY = pos.y;
  });

  window.addEventListener('pointerup', () => {
    if (!state.pointerDragging) return;
    state.pointerDragging = false;
    state.actionHeld = false;
    handlers.onActionRelease();
  });

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      event.preventDefault();
      state.actionHeld = true;
      handlers.onActionPress();
    } else if (event.key === '1') {
      handlers.onSelectSpot('shallows');
    } else if (event.key === '2') {
      handlers.onSelectSpot('bamboo');
    } else if (event.key === '3') {
      handlers.onSelectSpot('caldera');
    } else if (event.key === 'b' || event.key === 'B') {
      handlers.onTogglePanel();
    } else if (event.key === 'm' || event.key === 'M') {
      handlers.onToggleMute();
    } else if (event.key === 'Escape') {
      handlers.onEscape();
    }
  });

  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space' || event.code === 'Enter') {
      state.actionHeld = false;
      handlers.onActionRelease();
    }
  });

  return state;
}
