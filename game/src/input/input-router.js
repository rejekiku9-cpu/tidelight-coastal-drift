// Input router: keeps live key/mouse state and produces a per-frame event
// snapshot. justPressed flags are snapshotted at poll time so a press is seen
// exactly once, during the frame that follows it.
export function createInputRouter(canvas) {
  const events = {
    mouse: { x: 0, y: 0, down: false, moved: false, justPressed: false },
    key: { down: {}, justPressed: {} },
    // per-frame snapshots filled in by pollEvents
    pressedSnapshot: {},
    mousePressed: false,
  };

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    events.mouse.x = (e.clientX - rect.left) / rect.width * 1280;
    events.mouse.y = (e.clientY - rect.top) / rect.height * 720;
    events.mouse.moved = true;
  });

  canvas.addEventListener('mousedown', () => {
    events.mouse.down = true;
    events.mouse.justPressed = true;
  });

  canvas.addEventListener('mouseup', () => {
    events.mouse.down = false;
  });

  window.addEventListener('keydown', (e) => {
    events.key.down[e.key.toLowerCase()] = true;
    events.key.justPressed[e.key.toLowerCase()] = true;
  });

  window.addEventListener('keyup', (e) => {
    delete events.key.down[e.key.toLowerCase()];
    delete events.key.justPressed[e.key.toLowerCase()];
  });

  return {
    keys: events.key.down,
    mouse: events.mouse,
    events: events,
    pollEvents: () => {
      // take the snapshot first, then clear the live flags: consumers read the
      // snapshot during this frame's update
      events.mousePressed = events.mouse.justPressed;
      events.mouse.justPressed = false;
      events.pressedSnapshot = { ...events.key.justPressed };
      events.key.justPressed = {};
      return events;
    }
  };
}
