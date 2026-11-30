(() => {
  "use strict";

  const canvas = document.querySelector(".cover-galaxy");
  const context = canvas.getContext("2d");
  if (!context) return;

  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const colors = ["255, 238, 173", "230, 255, 210", "242, 251, 255"];
  const dust = colors.map(color => makeSprite(color, false));
  const glints = colors.map(color => makeSprite(color, true));
  const stars = Array.from({length: 430}, (_, index) => {
    const scattered = index % 7 === 0;
    const glint = index % 17 === 0;

    return {
      radius: .44 + .68 * Math.random(),
      angle: (index % 2) * Math.PI + (Math.random() + Math.random() - 1) * (scattered ? 1.68 : .32),
      phase: Math.random() * 2 * Math.PI,
      speed: .75 + Math.random() * 1.45,
      brightness: .57 + Math.random() * .43,
      size: glint ? 20 + Math.random() * 14 : 4.5 + Math.random() ** 2 * 7,
      sprite: (glint ? glints : dust)[index % colors.length],
    };
  });

  let width = 0;
  let height = 0;
  let frame = 0;
  let lastTime = 0;
  let elapsed = 0;

  function makeSprite(color, glint) {
    const sprite = document.createElement("canvas");
    const size = 48;
    const center = size / 2;
    sprite.width = sprite.height = size;
    const paint = sprite.getContext("2d");
    const glow = paint.createRadialGradient(center, center, 0, center, center, center);
    glow.addColorStop(0, "#fffef5");
    glow.addColorStop(.22, `rgba(${color}, .94)`);
    glow.addColorStop(.31, `rgba(${color}, .63)`);
    glow.addColorStop(.49, "rgba(107, 131, 66, .24)");
    glow.addColorStop(1, "rgba(107, 131, 66, 0)");
    paint.fillStyle = glow;
    paint.fillRect(0, 0, size, size);

    if (glint) {
      paint.fillStyle = `rgb(${color})`;
      paint.beginPath();
      paint.moveTo(24, 2);
      paint.quadraticCurveTo(26, 22, 43, 24);
      paint.quadraticCurveTo(26, 26, 24, 46);
      paint.quadraticCurveTo(22, 26, 5, 24);
      paint.quadraticCurveTo(22, 22, 24, 2);
      paint.strokeStyle = "rgba(101, 124, 66, .55)";
      paint.lineWidth = 1.6;
      paint.stroke();
      paint.fill();
      paint.fillStyle = "#fffef4";
      paint.fillRect(22, 22, 4, 4);
    }

    return sprite;
  }

  function draw(time) {
    context.clearRect(0, 0, width, height);
    const drift = Math.sin(time * .17) * .12;
    const narrow = width < 650;
    const count = narrow ? 245 : stars.length;

    for (let index = 0; index < count; index++) {
      const star = stars[index];
      const angle = star.angle - 2.35 + star.radius * 1.86 + drift;
      const x = Math.cos(angle) * star.radius;
      const y = Math.sin(angle) * star.radius;
      const flicker = ((1 + Math.sin(time * star.speed + star.phase)) / 2) ** 3;
      const distanceFromCopy = Math.hypot(x / .69, y / .62);
      const edgeLight = Math.min(1, .18 + distanceFromCopy ** 2 * .64);
      const size = star.size * (narrow ? .78 : 1) * (.88 + .12 * flicker);

      context.globalAlpha = edgeLight * star.brightness * (.34 + .66 * flicker);
      context.drawImage(star.sprite, width * (.5 + x * .54) - size / 2,
        height * (.5 + y * .5) - size / 2, size, size);
    }

    context.globalAlpha = 1;
  }

  function tick(now) {
    if (lastTime) elapsed += Math.min(now - lastTime, 50) / 1000;
    lastTime = now;
    draw(elapsed);
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    lastTime = 0;
    if (!width || !height || document.hidden) return;
    draw(elapsed);
    if (!reducedMotion.matches) frame = requestAnimationFrame(tick);
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    width = bounds.width;
    height = bounds.height;
    const scale = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(scale, 0, 0, scale, 0, 0);
    sync();
  }

  new ResizeObserver(resize).observe(canvas);
  reducedMotion.addEventListener("change", sync);
  document.addEventListener("visibilitychange", sync);
})();
