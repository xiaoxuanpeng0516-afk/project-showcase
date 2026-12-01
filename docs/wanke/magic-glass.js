/* MagicBento lighting adapted for the existing exhibition cards.
 * https://reactbits.dev/components/magic-bento
 * Copyright (c) 2026 David Haz. MIT + Commons Clause License Condition v1.0.
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, and distribute the Software as part of
 * an application, website, or product, subject to the following conditions:
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software. The components themselves may
 * not be sold, sublicensed, or redistributed alone, in a bundle, or as a port.
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND. See the full
 * license at https://github.com/DavidHDev/react-bits/blob/main/LICENSE.md.
 */
(() => {
  const glass = ".frosted-surface, .cover-stats > div";
  const evidence = ".practice-layout .hero-copy";
  const cardSelector = `${glass}, .evidence-mode ${evidence}`;
  const blocked = ".opening-splash, dialog";
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const spotlightRadius = 300;
  const waveDuration = 1100;
  const cards = [...document.querySelectorAll(`${glass}, ${evidence}`)].map(card => {
    const layer = document.createElement("span");
    layer.className = "magic-glass-effects";
    layer.setAttribute("aria-hidden", "true");
    card.append(layer);
    return {card, layer};
  });
  let pointer = null;
  let light = null;
  let strength = 0;
  let wave = null;
  let frameId = 0;
  let lastFrame = 0;
  let painted = new Set();

  const visibleCards = () => cards.flatMap(entry => {
    const rect = entry.card.getBoundingClientRect();
    return rect.width && rect.height && entry.card.matches(cardSelector) ? [{...entry, rect}] : [];
  });

  function frame(now) {
    frameId = 0;
    const elapsed = lastFrame ? Math.min(now - lastFrame, 50) : 16;
    lastFrame = now;
    if (pointer && !light) light = {...pointer};
    const follow = reduceMotion.matches ? 1 : 1 - Math.exp(-elapsed / 50);
    if (pointer) {
      light.x += (pointer.x - light.x) * follow;
      light.y += (pointer.y - light.y) * follow;
    }
    const targetStrength = pointer ? 1 : 0;
    const fade = reduceMotion.matches ? 1 : 1 - Math.exp(-elapsed / (pointer ? 100 : 140));
    strength += (targetStrength - strength) * fade;
    if (Math.abs(strength - targetStrength) < .005) strength = targetStrength;
    if (!strength && !pointer) light = null;

    const progress = wave ? Math.min(1, (now - wave.start) / waveDuration) : 1;
    if (progress >= 1 || reduceMotion.matches) wave = null;
    const nextPainted = new Set();
    const activeCards = light || wave ? visibleCards() : [];
    for (const {card, layer, rect} of activeCards) {
      let near = 0;
      const isSpotlit = pointer?.card === card;
      if (light) {
        const x = light.x - rect.left;
        const y = light.y - rect.top;
        const distance = Math.hypot(Math.max(0, -x, x - rect.width), Math.max(0, -y, y - rect.height));
        near = strength * Math.max(0, 1 - distance / (spotlightRadius / 2));
        if (near || isSpotlit) {
          layer.style.setProperty("--mb-x", `${x.toFixed(1)}px`);
          layer.style.setProperty("--mb-y", `${y.toFixed(1)}px`);
        }
      }
      if (!near && !isSpotlit && !wave) continue;
      layer.classList.toggle("is-spotlit", isSpotlit);
      layer.style.setProperty("--mb-near", near.toFixed(3));
      if (wave) {
        layer.style.setProperty("--mb-wx", `${wave.x - rect.left}px`);
        layer.style.setProperty("--mb-wy", `${wave.y - rect.top}px`);
        layer.style.setProperty("--mb-wr", `${wave.reach * (1 - (1 - progress) ** 2.2)}px`);
      }
      layer.style.setProperty("--mb-wa", wave ? ((1 - progress) ** 1.3).toFixed(3) : "0");
      nextPainted.add(layer);
    }
    for (const layer of painted) {
      if (nextPainted.has(layer)) continue;
      layer.classList.remove("is-spotlit");
      layer.style.setProperty("--mb-near", "0");
      layer.style.setProperty("--mb-wa", "0");
    }
    painted = nextPainted;

    if (wave || strength !== targetStrength || (pointer && Math.hypot(pointer.x - light.x, pointer.y - light.y) > .3)) {
      scheduleFrame();
    } else lastFrame = 0;
  }

  function scheduleFrame() {
    if (!frameId) frameId = requestAnimationFrame(frame);
  }

  function clearPointer() {
    pointer = null;
    if (light) scheduleFrame();
  }

  document.addEventListener("pointermove", event => {
    if (event.pointerType === "touch" || event.target.closest(blocked)) return clearPointer();
    pointer = {x: event.clientX, y: event.clientY, card: event.target.closest(cardSelector)};
    scheduleFrame();
  }, {passive: true});
  document.addEventListener("pointerout", event => {
    if (!event.relatedTarget) clearPointer();
  });
  window.addEventListener("blur", clearPointer);
  window.addEventListener("hashchange", () => {
    wave = null;
    clearPointer();
    scheduleFrame();
  });
  document.addEventListener("scroll", () => {
    if (pointer) {
      pointer.card = document.elementFromPoint(pointer.x, pointer.y)?.closest(cardSelector);
      scheduleFrame();
    }
  }, {capture: true, passive: true});

  document.addEventListener("click", event => {
    const card = event.target.closest(cardSelector);
    if (!card || event.target.closest(blocked) || reduceMotion.matches) return;
    const {left, top, width, height} = card.getBoundingClientRect();
    const x = event.detail ? event.clientX : left + width / 2;
    const y = event.detail ? event.clientY : top + height / 2;
    const reach = Math.max(0, ...visibleCards().map(({rect}) => Math.hypot(
      Math.max(Math.abs(x - rect.left), Math.abs(x - rect.right)),
      Math.max(Math.abs(y - rect.top), Math.abs(y - rect.bottom))
    ))) + 140;
    wave = {x, y, reach, start: performance.now()};
    scheduleFrame();
  }, {capture: true});
})();
