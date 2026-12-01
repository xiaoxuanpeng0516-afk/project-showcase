"use strict";

(() => {
  const root = document.documentElement;
  if (!root.classList.contains("opening-active")) return;

  // The cylinder presentation is based on the React Bits Circular Carousel demo.
  // https://reactbits.dev/components/circular-carousel
  const images = [
    ["07",1800,1012],["13",1440,810],["16",1800,1012],
    ["20",1702,1276],["09",1440,810],["06",1800,1012],
    ["03",1800,1350],["01",1800,895],["11",1702,1276]
  ];
  const splash = document.querySelector(".opening-splash");
  const orbit = splash.querySelector(".opening-orbit");
  const camera = splash.querySelector(".opening-camera");
  const skip = splash.querySelector(".opening-skip");
  const entry = splash.querySelector(".opening-entry");
  const startButton = entry.querySelector(".opening-start");
  const pageElements = [...document.querySelectorAll("body > :is(.skip,.masthead,main)")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 6250;
  const stripCount = 8;
  const radiusToWidth = 1.72;
  const degreesPerStrip = 180 / Math.PI / (radiusToWidth * stripCount);
  const cards = images.map(([photo,width,height]) => {
    const card = document.createElement("div");
    card.className = "opening-photo";
    card.style.setProperty("--opening-image", "url('assets/practice/" + photo + ".webp')");
    card.style.setProperty("--opening-aspect", width / height);
    for (let index = 0; index < stripCount; index++) {
      const position = index + .5 - stripCount / 2;
      const strip = document.createElement("span");
      strip.className = "opening-strip";
      strip.style.setProperty("--strip-angle", position * degreesPerStrip + "deg");
      strip.style.setProperty("--strip-offset", -position / stripCount);
      card.append(strip);
    }
    camera.append(card);
    return card;
  });
  pageElements.forEach(element => { element.inert = true; });
  let frameId;
  let start;
  let ready = false;
  let finished = false;
  let drag;

  function showEntry() {
    if (ready || finished) return;
    ready = true;
    cancelAnimationFrame(frameId);
    drawOrbit(1, 1, 1);
    root.classList.add("opening-ready");
    skip.hidden = true;
    entry.hidden = false;
    splash.setAttribute("aria-label", "进入万课寻质");
    startButton.focus({preventScroll:true});
  }

  function finish(immediate = false) {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frameId);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", onRoute);
    reduceMotion.removeEventListener("change", onMotion);
    function revealTitle() {
      root.classList.remove("opening-active","opening-ready","opening-closing");
      pageElements.forEach(element => { element.inert = false; });
      const activeTitle = document.querySelector(".page:not([hidden]) h1");
      if (activeTitle) {
        activeTitle.tabIndex = -1;
        activeTitle.focus({preventScroll:true});
      }
    }
    if (immediate || reduceMotion.matches) revealTitle();
    else {
      root.classList.add("opening-closing");
      window.setTimeout(revealTitle,520);
    }
  }

  function onKey(event) {
    if (event.key === "Escape" && !ready) {
      event.preventDefault();
      showEntry();
    }
  }
  function onRoute() {
    if (location.hash && location.hash !== "#/") finish(true);
  }
  function onMotion(event) {
    if (event.matches) showEntry();
  }

  const limit = (value,min,max) => Math.max(min,Math.min(max,value));
  let turnOffset = 0;
  orbit.addEventListener("pointerdown", event => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = {id:event.pointerId,x:event.clientX,offset:turnOffset};
    orbit.setPointerCapture(event.pointerId);
  });
  orbit.addEventListener("pointermove", event => {
    if (drag?.id === event.pointerId) turnOffset = drag.offset + (event.clientX - drag.x) * .34;
  });
  function release(event) {
    if (drag?.id === event.pointerId) drag = undefined;
  }
  orbit.addEventListener("pointerup",release);
  orbit.addEventListener("pointercancel",release);
  orbit.addEventListener("lostpointercapture",release);

  function drawOrbit(progress, rise, opacity) {
    const rotation = -360 * progress + turnOffset;
    camera.style.setProperty("--opening-rise",(1 - rise) * 74 + "px");
    orbit.style.setProperty("--opening-opacity", opacity);
    cards.forEach((card,index) => {
      const angle = rotation + index * 360 / images.length;
      const front = (Math.cos(angle * Math.PI / 180) + 1) / 2;
      card.style.transform = "rotateY(" + angle + "deg)";
      card.style.setProperty("--opening-light",.66 + front * .34);
    });
  }

  function play(now) {
    start ??= now;
    const elapsed = now - start;
    const progress = limit(elapsed / duration,0,1);
    if (progress === 1) {
      showEntry();
      return;
    }
    const rise = 1 - (1 - limit(elapsed / 930,0,1)) ** 3;
    drawOrbit(progress, rise, Math.min(1,.2 + elapsed / 420));
    frameId = requestAnimationFrame(play);
  }

  // The reflection follows the closest edge of the button, as in Specular Button.
  startButton.addEventListener("pointermove", event => {
    if (reduceMotion.matches || event.pointerType === "touch") return;
    const box = startButton.getBoundingClientRect();
    let x = limit(event.clientX - box.left, 0, box.width);
    let y = limit(event.clientY - box.top, 0, box.height);
    if (Math.min(x, box.width - x) < Math.min(y, box.height - y)) {
      x = x < box.width / 2 ? 0 : box.width;
    } else {
      y = y < box.height / 2 ? 0 : box.height;
    }
    startButton.style.setProperty("--opening-glint-x", `${x / box.width * 100}%`);
    startButton.style.setProperty("--opening-glint-y", `${y / box.height * 100}%`);
  });
  startButton.addEventListener("pointerleave", () => {
    startButton.style.removeProperty("--opening-glint-x");
    startButton.style.removeProperty("--opening-glint-y");
  });
  skip.addEventListener("click", showEntry);
  startButton.addEventListener("click", () => finish());
  document.addEventListener("keydown",onKey);
  window.addEventListener("hashchange",onRoute);
  reduceMotion.addEventListener("change",onMotion);
  if (reduceMotion.matches) showEntry();
  else {
    skip.focus({preventScroll:true});
    frameId = requestAnimationFrame(play);
  }
})();
