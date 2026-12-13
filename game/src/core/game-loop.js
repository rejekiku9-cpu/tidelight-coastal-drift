export function startLoop(tickFn) {
  let last = performance.now();
  let accumulating = false;
  let accDt = 0;
  
  function frame(now) {
    if (!accumulating) {
      last = now;
      accumulating = true;
      requestAnimationFrame(frame);
      return;
    }
    
    const dt = Math.min(16.67, now - last);
    last = now;
    accDt += dt;
    accDt = Math.min(100, accDt);
    
    tickFn(accDt);
    accDt = 0;
    accumulating = false;
    
    requestAnimationFrame(frame);
  }
  
  requestAnimationFrame(frame);
}