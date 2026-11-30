"use strict";

(() => {
  const root = document.documentElement;
  if (!root.classList.contains("opening-active")) return;

  // The cylinder presentation is based on the React Bits Circular Carousel demo.
  // https://reactbits.dev/components/circular-carousel
  const images = [["lesson-a", 1000, 640], ["lesson-b", 1000, 640], ["course-material", 390, 202], ["practice-evidence", 1000, 640], ["research-material", 1000, 640], ["hezhang", 1000, 640], ["nanfeng", 1000, 640]];
  const splash = document.querySelector(".opening-splash");
  const orbit = splash.querySelector(".opening-orbit");
  const camera = splash.querySelector(".opening-camera");
  const skip = splash.querySelector(".opening-skip");
  const pageElements = [...document.querySelectorAll("body > :is(.skip,.masthead,main)")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const duration = 6250;
  const stripCount = 8;
  const radiusToWidth = 1.72;
  const degreesPerStrip = 180 / Math.PI / (radiusToWidth * stripCount);
  const cards = images.map(([photo,width,height]) => {
    const card = document.createElement("div");
    card.className = "opening-photo";
    card.style.setProperty("--opening-image", "url('assets/" + photo + ".webp')");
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
  skip.focus({preventScroll:true});

  let frameId;
  let start;
  let finished = false;
  let drag;

  function finish(immediate = false) {
    if (finished) return;
    finished = true;
    cancelAnimationFrame(frameId);
    document.removeEventListener("keydown", onKey);
    window.removeEventListener("hashchange", onRoute);
    reduceMotion.removeEventListener("change", onMotion);
    function revealTitle() {
      root.classList.remove("opening-active","opening-closing");
      pageElements.forEach(element => { element.inert = false; });
      const activeTitle = document.querySelector(".page:not([hidden]) h1");
      if (activeTitle) {
        activeTitle.tabIndex = -1;
        activeTitle.focus({preventScroll:true});
      }
    }
    if (immediate) revealTitle();
    else {
      root.classList.add("opening-closing");
      window.setTimeout(revealTitle,520);
    }
  }

  function onKey(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      finish(true);
    }
  }
  function onRoute() {
    if (location.hash && location.hash !== "#/") finish(true);
  }
  function onMotion(event) {
    if (event.matches) finish(true);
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

  function play(now) {
    start ??= now;
    const elapsed = now - start;
    const progress = limit(elapsed / duration,0,1);
    const rise = 1 - (1 - limit(elapsed / 930,0,1)) ** 3;
    const rotation = -360 * progress + turnOffset;
    camera.style.setProperty("--opening-rise",(1 - rise) * 74 + "px");
    orbit.style.opacity = String(Math.min(1,.2 + elapsed / 420));
    cards.forEach((card,index) => {
      const angle = rotation + index * 360 / images.length;
      const front = (Math.cos(angle * Math.PI / 180) + 1) / 2;
      card.style.transform = "rotateY(" + angle + "deg)";
      card.style.setProperty("--opening-light",.66 + front * .34);
    });
    if (progress === 1) finish();
    else frameId = requestAnimationFrame(play);
  }

  skip.addEventListener("click",() => finish(true));
  document.addEventListener("keydown",onKey);
  window.addEventListener("hashchange",onRoute);
  reduceMotion.addEventListener("change",onMotion);
  frameId = requestAnimationFrame(play);
})();
