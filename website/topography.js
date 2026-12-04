const canvas = document.querySelector(".topography-canvas");

if (canvas) {
  const context = canvas.getContext("2d", { alpha: true });
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const settings = {
    color: [79, 124, 255],
    lineWidth: 1.9,
    majorLines: true,
    elevation: 1.6,
    foreground: 0.56,
    scale: 1.85,
    detail: 0.67,
    tilt: 60,
    speed: 1.16,
    direction: "forward",
    morph: 0.64,
    glow: 1.2,
    depthOfField: 0.69,
    fog: 0.64,
    brightness: 1.4,
    opacity: 1,
  };
  const pointer = { x: 0.5, y: 0.45, active: false };
  const pulse = { x: 0.5, y: 0.5, started: -Infinity };
  const state = { width: 0, height: 0, frame: 0, last: 0, time: 0 };
  const tilt = Math.sin((settings.tilt * Math.PI) / 180);

  const resize = () => {
    const ratio = Math.min(window.devicePixelRatio || 1, 1.6);
    state.width = window.innerWidth;
    state.height = window.innerHeight;
    canvas.width = Math.floor(state.width * ratio);
    canvas.height = Math.floor(state.height * ratio);
    canvas.style.width = `${state.width}px`;
    canvas.style.height = `${state.height}px`;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
  };

  const field = (x, y, time) => {
    const drift = reducedMotion.matches ? 0 : time * settings.speed;
    const direction = settings.direction === "forward" ? 1 : -1;
    const wave =
      Math.sin(x * 0.009 * settings.scale + drift * 0.00024 * direction) * 0.9 +
      Math.sin(y * 0.013 * settings.scale - drift * 0.00018 * direction) *
        0.72 +
      Math.sin((x + y * tilt) * 0.006 * settings.scale + drift * 0.00014) *
        (0.48 + settings.detail * 0.28) +
      Math.cos((x - y) * 0.0045 * settings.scale - drift * 0.0002) * 0.38;
    const morphWave =
      Math.sin((x - y) * 0.014 + drift * 0.0003) * settings.morph * 0.28;
    return (wave + morphWave) * settings.elevation;
  };

  const draw = (now) => {
    const elapsed = Math.min(48, now - state.last || 16);
    state.last = now;
    state.time += elapsed;
    const { width, height } = state;
    const columns = Math.ceil(width / 26) + 1;
    const rows = Math.ceil(height / 26) + 1;
    const stepX = width / columns;
    const stepY = height / rows;
    const levels = Math.round(17 + settings.detail * 7);
    const hoverLift = pointer.active
      ? (0.5 - pointer.y) * 16 * settings.foreground
      : 0;
    const pulseAge = now - pulse.started;
    const pulseStrength =
      pulseAge >= 0 && pulseAge < 1100 ? 1 - pulseAge / 1100 : 0;

    context.clearRect(0, 0, width, height);
    context.lineWidth = settings.lineWidth;
    context.lineJoin = "round";
    context.shadowBlur = settings.glow * 3.2;
    context.shadowColor = `rgba(${settings.color.join(",")}, ${
      0.12 * settings.glow
    })`;

    for (let level = 0; level < levels; level += 1) {
      const threshold = -3.1 + (level / (levels - 1)) * 6.2;
      const major = settings.majorLines && level % 4 === 0;
      const depth = level / (levels - 1);
      const foregroundFade = 1 - depth * settings.depthOfField * 0.6;
      const fogFade = 1 - settings.fog * (0.22 + depth * 0.6);
      const alpha = Math.max(
        0.018,
        0.075 *
          settings.brightness *
          settings.opacity *
          foregroundFade *
          fogFade +
          (major ? 0.06 : 0),
      );
      context.lineWidth = major
        ? settings.lineWidth * 1.35
        : settings.lineWidth;
      context.strokeStyle = `rgba(${settings.color.join(",")}, ${alpha})`;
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
            value += Math.max(0, 1.1 - distance * 2.6) * pulseStrength;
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

    context.shadowBlur = 0;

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
