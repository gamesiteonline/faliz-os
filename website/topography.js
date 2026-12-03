const canvas = document.querySelector(".topography-canvas");

if (canvas) {
  const context = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const pointer = { x: 0.5, y: 0.45, active: false };
  const pulse = { x: 0.5, y: 0.5, started: -Infinity };
  const state = { width: 0, height: 0, scale: 1, frame: 0, last: 0, time: 0 };

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    state.scale = ratio;
    canvas.width = Math.floor(state.width * ratio);
    canvas.height = Math.floor(state.height * ratio);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const field = (x, y, time) => {
    const drift = reducedMotion.matches ? 0 : time;
    return (
      Math.sin(x * 0.012 + drift * 0.00018) * 0.9 +
      Math.sin(y * 0.016 - drift * 0.00013) * 0.7 +
      Math.sin((x + y) * 0.008 + drift * 0.0001) * 0.55 +
      Math.cos((x - y) * 0.005 - drift * 0.00016) * 0.45
    );
  };

  const draw = (now) => {
    const elapsed = Math.min(48, now - state.last || 16);
    state.last = now;
    state.time += elapsed;
    const { width, height } = state;
    const columns = Math.ceil(width / 30) + 1;
    const rows = Math.ceil(height / 30) + 1;
    const stepX = width / columns;
    const stepY = height / rows;
    const levels = 15;
    const hoverLift = pointer.active ? (0.5 - pointer.y) * 10 : 0;
    const pulseAge = now - pulse.started;
    const pulseStrength =
      pulseAge >= 0 && pulseAge < 1100 ? 1 - pulseAge / 1100 : 0;

    context.clearRect(0, 0, width, height);
    context.lineWidth = 1.05;
    context.lineJoin = "round";

    for (let level = 0; level < levels; level += 1) {
      const threshold = -2.2 + (level / (levels - 1)) * 4.4;
      const alpha = 0.06 + (level % 4 === 0 ? 0.055 : 0);
      context.strokeStyle = `rgba(79, 124, 255, ${alpha})`;
      context.beginPath();

      for (let x = -stepX; x <= width + stepX; x += stepX) {
        let started = false;
        for (let y = -stepY; y <= height + stepY; y += stepY) {
          const localX = x + hoverLift * Math.sin(y * 0.008);
          let value = field(localX, y, state.time);
          if (pulseStrength) {
            const distance = Math.hypot(
              localX / width - pulse.x,
              y / height - pulse.y,
            );
            value += Math.max(0, 0.8 - distance * 2.3) * pulseStrength;
          }
          const nextValue = field(localX, y + stepY, state.time);
          const crosses =
            (value < threshold && nextValue >= threshold) ||
            (value >= threshold && nextValue < threshold);
          if (crosses) {
            const ratio = (threshold - value) / (nextValue - value || 1);
            const pointY = y + ratio * stepY;
            if (!started) {
              context.moveTo(x, pointY);
              started = true;
            } else {
              context.lineTo(x, pointY);
            }
          } else if (started) {
            context.stroke();
            context.beginPath();
            started = false;
          }
        }
        if (started) context.stroke();
      }
    }

    if (!reducedMotion.matches)
      state.frame = window.requestAnimationFrame(draw);
  };

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "pointermove",
    (event) => {
      pointer.x = event.clientX / Math.max(1, window.innerWidth);
      pointer.y = event.clientY / Math.max(1, window.innerHeight);
      pointer.active = true;
    },
    { passive: true },
  );
  window.addEventListener("pointerleave", () => {
    pointer.active = false;
  });
  window.addEventListener(
    "click",
    (event) => {
      pulse.x = event.clientX / Math.max(1, window.innerWidth);
      pulse.y = event.clientY / Math.max(1, window.innerHeight);
      pulse.started = performance.now();
    },
    { passive: true },
  );

  resize();
  draw(0);
  if (reducedMotion.addEventListener) {
    reducedMotion.addEventListener("change", () => {
      window.cancelAnimationFrame(state.frame);
      state.last = 0;
      draw(performance.now());
    });
  }
}
