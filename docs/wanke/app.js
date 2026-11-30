"use strict";
const pages = [...document.querySelectorAll(".page")];
const navigation = document.querySelector("#navigation");
const links = [...navigation.querySelectorAll("a")];
const menu = document.querySelector(".menu");
const controls = document.querySelector("#chapter-controls");
const title = page => document.getElementById(page.getAttribute("aria-labelledby"));
let lastSection;
function toggleMenu(open) {
  navigation.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", String(open));
}
menu.addEventListener("click", () => toggleMenu(!navigation.classList.contains("open")));
navigation.addEventListener("click", () => toggleMenu(false));
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && navigation.classList.contains("open")) {
    toggleMenu(false);
    menu.focus();
  }
});
document.querySelector(".skip").addEventListener("click", event => {
  event.preventDefault();
  document.querySelector("main").focus();
});
function route() {
  const [, section, anchor] = location.hash.split("/");
  const requested = section || "";
  const page = pages.find(item => item.dataset.route === requested) || pages[0];
  const index = pages.indexOf(page);
  pages.forEach(item => { item.hidden = item !== page; });
  document.body.dataset.section = page.dataset.route;
  links.forEach(link => {
    if (link.hash === "#/" + page.dataset.route) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  controls.hidden = index < 2;
  const practice = document.querySelector('[data-route="practice"]');
  const evidence = requested === "practice" && anchor === "evidence";
  const practiceLink = document.querySelector("#practice-view");
  practice.classList.toggle("evidence-mode", evidence);
  document.querySelector("#evidence").hidden = !evidence;
  const methods = requested === "evaluation" && anchor === "methods";
  document.querySelector("#evaluation-results").hidden = methods;
  document.querySelector("#methods").hidden = !methods;
  for (const link of document.querySelectorAll("[data-analysis-view]")) {
    const active = link.dataset.analysisView === (methods ? "methods" : "results");
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  const processView = requested === "process" && ["field-map","tools"].includes(anchor) ? anchor : "paths";
  const processSubview = processView !== "paths";
  document.querySelector('[data-route="process"]').classList.toggle("process-subview", processSubview);
  for (const link of document.querySelectorAll("[data-process-view]")) {
    const view = link.dataset.processView;
    document.getElementById(view).hidden = view !== processView;
    if (view === processView) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  practiceLink.hidden = page !== practice;
  practiceLink.href = evidence ? "#/practice" : "#/practice/evidence";
  practiceLink.textContent = evidence ? "返回现场照片" : "查看课堂证据";
  if (!controls.hidden) {
    const previous = pages[index - 1];
    const next = pages[(index + 1) % pages.length];
    const back = document.querySelector("#chapter-back");
    const forward = document.querySelector("#chapter-next");
    back.href = "#/" + previous.dataset.route;
    forward.href = "#/" + next.dataset.route;
    back.textContent = previous.dataset.route === "directory" ? "返回目录" : "上章 · " + title(previous).textContent;
    forward.textContent = next.dataset.route ? "下章 · " + title(next).textContent : "回到首页";
  }
  const target = anchor && document.getElementById(anchor);
  if (target && page.contains(target)) {
    target.tabIndex = -1;
    target.focus({preventScroll:true});
    if (!evidence && !methods && !processSubview) target.scrollIntoView({block:"nearest"});
  } else {
    window.scrollTo(0, 0);
    if (lastSection !== undefined) {
      title(page).tabIndex = -1;
      title(page).focus({preventScroll:true});
    }
  }
  lastSection = page.dataset.route;
  document.title = index ? title(page).textContent + "｜万课寻质" : "万课寻质｜义务教育课堂教学质量研究展";
}
window.addEventListener("hashchange", route);

for (const list of document.querySelectorAll("[data-tabs]")) {
  const group = list.dataset.tabs;
  const tabs = [...list.querySelectorAll("button")];
  const panels = [...document.querySelector('[data-panels="' + group + '"]').children];
  list.setAttribute("role", "tablist");
  function select(active) {
    tabs.forEach((tab, index) => {
      const selected = index === active;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[index].hidden = !selected;
    });
  }
  tabs.forEach((tab, index) => {
    const panel = panels[index];
    tab.id = group + "-tab-" + index;
    panel.id = group + "-panel-" + index;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    tab.addEventListener("click", () => select(index));
    tab.addEventListener("keydown", event => {
      const positions = {ArrowLeft:(index+tabs.length-1)%tabs.length, ArrowRight:(index+1)%tabs.length, Home:0, End:tabs.length-1};
      if (!Object.hasOwn(positions, event.key)) return;
      event.preventDefault();
      select(positions[event.key]);
      tabs[positions[event.key]].focus();
    });
  });
  select(0);
}

const metrics = [
  {name:"教学成效总分",max:85,values:[71.87,68.18,69.17],sd:[6.30,6.48,6.83]},
  {name:"学生维度",max:85,values:[26.04,24.49,24.88],sd:[2.56,2.76,2.87]},
  {name:"教师维度",max:85,values:[45.83,43.69,44.29],sd:[4.14,4.23,4.36]}
];
const regions = [["东部","6,951"],["中部","2,054"],["西部","2,548"]];
const metricButtons = [...document.querySelectorAll("#metrics button")];
function showMetric(index) {
  const metric = metrics[index];
  metricButtons.forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  document.querySelector("#chart-title").textContent = metric.name + "均值（分） · 统一横轴 0–85";
  document.querySelector("#bars").innerHTML = regions.map(([name], i) => {
    const value = metric.values[i];
    return '<div class="bar-row"><span>' + name + '</span><span class="bar-track"><span class="bar-fill" style="width:' + (value / metric.max * 100) + '%"></span></span><b>' + value.toFixed(2) + '</b></div>';
  }).join("");
  document.querySelector("#sample-caption").textContent = "地区统计 · " + metric.name;
  document.querySelector("#chart-data").innerHTML = regions.map(([name,count], i) =>
    '<tr><th scope="row">' + name + '</th><td>' + count + '</td><td>' + metric.values[i].toFixed(2) + '</td><td>' + metric.sd[i].toFixed(2) + '</td></tr>'
  ).join("");
}
metricButtons.forEach((button, index) => button.addEventListener("click", () => showMetric(index)));
showMetric(0);

const photos = [
  ...practicePhotos,
  {file:"nanfeng",caption:"广东南丰 · 课堂实践",source:"答辩 PPT 第 17 页"},
  {file:"hezhang",caption:"贵州毕节赫章 · 送教实践",source:"答辩 PPT 第 17 页"},
  {file:"lesson-a",caption:"《智慧农业》 · 课堂观察",source:"答辩 PPT 第 14 页"},
  {file:"lesson-b",caption:"《智慧农业》 · 授课现场",source:"答辩 PPT 第 14 页"}
];
const stage = document.querySelector("#slides");
const photoIndex = document.querySelector("#photo-index");
const dialog = document.querySelector("#photo-dialog");
let currentPhoto = 0;
let touchStart;
let ignoreClickUntil = 0;
function photoPath(photo) { return "assets/" + photo.file + ".webp"; }
const slides = photos.map((photo, i) => {
  const button = document.createElement("button");
  button.className = "slide";
  const shape = document.createElement("span");
  shape.className = "droplet";
  const image = document.createElement("img");
  image.alt = "";
  image.loading = "lazy";
  shape.append(image);
  button.append(shape);
  stage.append(button);
  button.addEventListener("click", () => {
    if (performance.now() < ignoreClickUntil) return;
    if (i !== currentPhoto) {
      showPhoto(i);
      return;
    }
    const preview = dialog.querySelector("img");
    preview.src = photoPath(photo);
    preview.alt = photo.caption;
    document.querySelector("#dialog-caption").textContent = photo.caption + "｜" + photo.source;
    dialog.showModal();
  });
  return button;
});
photos.forEach((photo, i) => {
  photoIndex.add(new Option((i + 1) + " · " + photo.caption, String(i)));
});
photoIndex.addEventListener("change", () => showPhoto(photoIndex.selectedIndex));
function showPhoto(index) {
  currentPhoto = (index + photos.length) % photos.length;
  slides.forEach((slide, i) => {
    const offset = (i - currentPhoto + photos.length) % photos.length;
    const state = offset === 0 ? "current" : offset === 1 ? "next" : offset === photos.length - 1 ? "prev" : "";
    slide.className = "slide " + state;
    slide.tabIndex = state ? 0 : -1;
    slide.setAttribute("aria-hidden", String(!state));
    slide.setAttribute("aria-label", (offset === 0 ? "放大" : "切换至") + photos[i].caption);
    const image = slide.querySelector("img");
    if (state && !image.hasAttribute("src")) image.src = photoPath(photos[i]);
  });
  photoIndex.selectedIndex = currentPhoto;
  document.querySelector("#photo-caption").textContent = photos[currentPhoto].caption + " · " + (currentPhoto+1) + "/" + photos.length;
}
document.querySelector("#previous-photo").addEventListener("click", () => showPhoto(currentPhoto - 1));
document.querySelector("#next-photo").addEventListener("click", () => showPhoto(currentPhoto + 1));
document.querySelector(".gallery").addEventListener("keydown", event => {
  if (event.target === photoIndex || !["ArrowLeft","ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const fromSlide = slides.includes(document.activeElement);
  showPhoto(currentPhoto + (event.key === "ArrowLeft" ? -1 : 1));
  if (fromSlide) slides[currentPhoto].focus();
});
stage.addEventListener("pointerdown", event => { if (event.pointerType !== "mouse") touchStart = event.clientX; });
stage.addEventListener("pointercancel", () => { touchStart = undefined; });
stage.addEventListener("pointerup", event => {
  if (touchStart === undefined) return;
  const distance = event.clientX - touchStart;
  touchStart = undefined;
  if (Math.abs(distance) < 40) return;
  ignoreClickUntil = performance.now() + 350;
  showPhoto(currentPhoto + (distance < 0 ? 1 : -1));
});
document.querySelector("#close-photo").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => slides[currentPhoto].focus());
showPhoto(0);
route();

const exhibitDialog = document.querySelector("#exhibit-dialog");
const exhibitImage = exhibitDialog.querySelector("img");
const exhibitCaption = exhibitDialog.querySelector("#exhibit-caption");
const exhibitPagination = exhibitDialog.querySelector(".exhibit-pagination");
const exhibitPicker = exhibitDialog.querySelector("#exhibit-picker");
let exhibitItems = [];

function displayExhibit(index) {
  const [src, caption] = exhibitItems[index];
  exhibitImage.src = src;
  exhibitImage.alt = caption;
  exhibitCaption.textContent = caption;
  exhibitPicker.selectedIndex = index;
}

function openExhibit(items, group, startIndex = 0) {
  const context = exhibitDialog.querySelector(".exhibit-context");
  context.hidden = !group;
  exhibitDialog.toggleAttribute("data-outcome", Boolean(group));
  if (group) {
    context.querySelector("h2").textContent = group.title;
    context.querySelector("#exhibit-group-description").textContent = group.description;
    context.querySelector("#exhibit-group-source").textContent = `来源｜《附加材料》第 ${group.pages}`;
  }
  exhibitItems = items;
  exhibitPagination.hidden = items.length < 2;
  exhibitDialog.toggleAttribute("data-gallery", items.length > 1);
  exhibitPicker.replaceChildren(...items.map(([, caption], index) =>
    new Option(`${index + 1} / ${items.length} · ${caption}`, index)));
  displayExhibit(startIndex);
  exhibitDialog.showModal();
}

function stepExhibit(direction) {
  displayExhibit((exhibitPicker.selectedIndex + direction + exhibitItems.length) % exhibitItems.length);
}

exhibitPicker.addEventListener("change", () => displayExhibit(exhibitPicker.selectedIndex));
exhibitDialog.querySelector("#exhibit-prev").addEventListener("click", () => stepExhibit(-1));
exhibitDialog.querySelector("#exhibit-next").addEventListener("click", () => stepExhibit(1));
exhibitDialog.addEventListener("keydown", event => {
  if (exhibitPagination.hidden || event.target === exhibitPicker || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  stepExhibit(event.key === "ArrowLeft" ? -1 : 1);
});

for (const trigger of document.querySelectorAll("[data-exhibit-image]")) {
  trigger.addEventListener("click", () => {
    const original = trigger.querySelector("img");
    openExhibit([[trigger.dataset.exhibitSrc || original.src, trigger.dataset.exhibitCaption || original.alt]]);
  });
}

const outcomeGrid = document.querySelector(".outcome-grid");
const outcomeSpread = document.querySelector("#outcome-spread");
const spreadFolder = outcomeSpread.querySelector(".outcome-spread-folder");
const spreadItems = outcomeSpread.querySelector(".outcome-spread-items");

function openOutcomeFolder(folder, items, group) {
  outcomeSpread.querySelector("h2").textContent = group.title;
  outcomeSpread.querySelector(".outcome-spread-count").textContent = `${items.length} 张资料`;
  outcomeSpread.querySelector(".outcome-spread-description").textContent = group.description;
  spreadFolder.style.setProperty("--folder-tint", getComputedStyle(folder).getPropertyValue("--folder-tint"));
  spreadFolder.replaceChildren(...[".outcome-folder-back", ".outcome-folder-flap"].map(selector =>
    folder.querySelector(selector).cloneNode(true)));
  spreadItems.style.setProperty("--spread-columns", Math.min(items.length, items.length > 6 ? 4 : 3));

  const previews = items.map(([src, caption], index) => {
    const item = document.createElement("li");
    item.className = "outcome-spread-item";
    item.style.setProperty("--flight-delay", `${index * 42}ms`);
    const preview = document.createElement("button");
    preview.type = "button";
    preview.className = "outcome-spread-photo";
    preview.title = caption;
    preview.setAttribute("aria-haspopup", "dialog");
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    const label = document.createElement("span");
    label.textContent = caption;
    preview.append(image, label);
    preview.addEventListener("click", () => openExhibit(items, group, index));
    item.append(preview);
    return item;
  });
  spreadItems.replaceChildren(...previews);
  outcomeSpread.showModal();
  outcomeSpread.scrollTop = 0;

  const pocket = spreadFolder.getBoundingClientRect();
  const startX = pocket.left + pocket.width / 2;
  const startY = pocket.top + pocket.height * .65;
  const positions = previews.map(item => item.getBoundingClientRect());
  previews.forEach((item, index) => {
    const box = positions[index];
    item.style.setProperty("--from-x", `${startX - box.left - box.width / 2}px`);
    item.style.setProperty("--from-y", `${startY - box.top - box.height / 2}px`);
  });
}

for (const group of outcomeMaterials) {
  const items = group.images.map(([name, caption]) => [`assets/${name}.webp`, caption]);
  const folder = document.createElement("button");
  folder.type = "button";
  folder.className = "outcome-folder";
  folder.setAttribute("aria-label", `查看${group.title}，${items.length} 张材料`);
  folder.setAttribute("aria-haspopup", "dialog");
  folder.setAttribute("aria-controls", "outcome-spread");

  const stage = document.createElement("span");
  stage.className = "outcome-folder-stage";
  stage.setAttribute("aria-hidden", "true");
  const back = document.createElement("span");
  back.className = "outcome-folder-back";
  const tab = document.createElement("strong");
  tab.className = "outcome-folder-tab";
  tab.textContent = group.title;
  const papers = document.createElement("span");
  papers.className = "outcome-folder-papers";
  papers.dataset.count = group.previews.length;
  for (const [index, caption] of group.previews) {
    const [src] = items[index];
    const paper = document.createElement("span");
    paper.className = "outcome-folder-paper";
    const label = document.createElement("span");
    label.textContent = caption;
    const image = document.createElement("img");
    image.src = src;
    image.alt = "";
    image.loading = "lazy";
    paper.append(label, image);
    papers.append(paper);
  }
  const flap = document.createElement("span");
  flap.className = "outcome-folder-flap";
  const count = document.createElement("span");
  count.className = "outcome-folder-count";
  count.textContent = `查看 ${items.length} 张 ›`;
  stage.append(back, tab, papers, flap, count);
  folder.append(stage);
  folder.addEventListener("click", () => openOutcomeFolder(folder, items, group));
  outcomeGrid.append(folder);
}

window.addEventListener("hashchange", () => {
  if (!outcomeSpread.open || !outcomeGrid.closest(".page").hidden) return;
  if (exhibitDialog.open) exhibitDialog.close();
  outcomeSpread.close();
});

const mapStage = document.querySelector(".map-stage");
const mapSheet = mapStage.querySelector(".map-sheet");
const mapRegions = [...document.querySelectorAll("[data-map-region]")];
const mapSites = [...document.querySelectorAll("[data-map-site]")];
let mapScale = 1;
let mapX = 0;
let mapY = 0;
let mapPointer;
let ignoreMapClickUntil = 0;

function renderMap() {
  if (!mapStage.clientWidth) return;
  const limitX = Math.max(mapSheet.offsetWidth * .22, (mapSheet.offsetWidth * mapScale - mapStage.clientWidth) / 2);
  const limitY = Math.max(mapSheet.offsetHeight * .22, (mapSheet.offsetHeight * mapScale - mapStage.clientHeight) / 2);
  mapX = Math.max(-limitX, Math.min(limitX, mapX));
  mapY = Math.max(-limitY, Math.min(limitY, mapY));
  mapSheet.style.transform = `translate(${mapX}px, ${mapY}px) scale(${mapScale})`;
  mapSheet.style.setProperty("--pin-scale", 1 / mapScale);
}
function zoomMap(factor, x = 0, y = 0) {
  const target = Math.min(3.2, Math.max(.85, mapScale * factor));
  const ratio = target / mapScale;
  mapX = x - (x - mapX) * ratio;
  mapY = y - (y - mapY) * ratio;
  mapScale = target;
  renderMap();
}
function resetMap() {
  mapScale = 1;
  mapX = 0;
  mapY = 0;
  renderMap();
}
new ResizeObserver(renderMap).observe(mapStage);

mapStage.addEventListener("pointerdown", event => {
  if (!event.isPrimary || event.button !== 0) return;
  mapPointer = {id:event.pointerId, x:event.clientX, y:event.clientY, originX:mapX, originY:mapY, moved:false};
});
mapStage.addEventListener("pointermove", event => {
  if (mapPointer?.id !== event.pointerId) return;
  const dx = event.clientX - mapPointer.x;
  const dy = event.clientY - mapPointer.y;
  if (!mapPointer.moved) {
    if (Math.hypot(dx,dy) < 5) return;
    mapPointer.moved = true;
    mapStage.setPointerCapture(event.pointerId);
    mapStage.classList.add("is-dragging");
  }
  mapX = mapPointer.originX + dx;
  mapY = mapPointer.originY + dy;
  renderMap();
});
function finishMapDrag(event) {
  if (mapPointer?.id !== event.pointerId) return;
  if (mapPointer.moved) ignoreMapClickUntil = performance.now() + 150;
  mapPointer = undefined;
  mapStage.classList.remove("is-dragging");
}
mapStage.addEventListener("pointerup", finishMapDrag);
mapStage.addEventListener("pointercancel", finishMapDrag);
mapStage.addEventListener("lostpointercapture", finishMapDrag);
mapStage.addEventListener("pointerleave", event => {
  if (!mapPointer?.moved) finishMapDrag(event);
});
mapStage.addEventListener("wheel", event => {
  event.preventDefault();
  const area = mapStage.getBoundingClientRect();
  const x = event.clientX - area.left - area.width / 2;
  const y = event.clientY - area.top - area.height / 2;
  zoomMap(event.deltaY < 0 ? 1.12 : 1 / 1.12, x, y);
}, {passive:false});
const mapActions = {
  in: () => zoomMap(1.25),
  out: () => zoomMap(1 / 1.25),
  reset: resetMap
};
for (const button of document.querySelectorAll("[data-map-action]")) {
  button.addEventListener("click", mapActions[button.dataset.mapAction]);
}
mapStage.addEventListener("keydown", event => {
  if (event.target !== mapStage) return;
  const action = {"+":mapActions.in,"=":mapActions.in,"-":mapActions.out,"0":resetMap}[event.key];
  const pan = {ArrowLeft:[-30,0],ArrowRight:[30,0],ArrowUp:[0,-30],ArrowDown:[0,30]}[event.key];
  if (!action && !pan) return;
  event.preventDefault();
  if (action) action();
  else {
    mapX += pan[0];
    mapY += pan[1];
    renderMap();
  }
});
for (const region of mapRegions) {
  region.addEventListener("click", event => {
    if (mapStage.contains(region) && event.detail > 0 && performance.now() < ignoreMapClickUntil) return;
    const selected = region.dataset.mapRegion;
    for (const marker of mapRegions) {
      const active = marker.dataset.mapRegion === selected;
      marker.classList.toggle("is-selected", active);
      if (marker instanceof HTMLButtonElement) marker.setAttribute("aria-pressed", String(active));
    }
    for (const site of mapSites) site.hidden = site.dataset.mapSite !== selected;
    const heading = mapSites.find(site => !site.hidden).querySelector("h3");
    document.querySelector("#map-selection").textContent = "已显示" + heading.textContent + "调研资料";
  });
}

// Cursor spotlight inspired by React Bits Chroma Grid.
function setupChromaSpotlight(grid) {
  const photos = grid.querySelectorAll(".directory-media");
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let spotX = 0;
  let spotY = 0;
  let targetX = 0;
  let targetY = 0;
  let strength = 0;
  let targetStrength = 0;
  let frame = 0;

  new ResizeObserver(() => {
    const bounds = grid.getBoundingClientRect();
    for (const photo of photos) {
      const box = photo.getBoundingClientRect();
      photo.style.setProperty("--photo-x", `${box.left - bounds.left + grid.scrollLeft}px`);
      photo.style.setProperty("--photo-y", `${box.top - bounds.top + grid.scrollTop}px`);
    }
  }).observe(grid);

  function animate() {
    const ease = reducedMotion.matches ? 1 : .19;
    spotX += (targetX - spotX) * ease;
    spotY += (targetY - spotY) * ease;
    strength += (targetStrength - strength) * ease;
    const moving = Math.abs(spotX - targetX) > .25 || Math.abs(spotY - targetY) > .25 ||
      Math.abs(strength - targetStrength) > .006;
    grid.style.setProperty("--spot-x", `${moving ? spotX : targetX}px`);
    grid.style.setProperty("--spot-y", `${moving ? spotY : targetY}px`);
    grid.style.setProperty("--spot-focus", moving ? strength : targetStrength);
    frame = moving ? requestAnimationFrame(animate) : 0;
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate);
  }

  grid.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    const bounds = grid.getBoundingClientRect();
    targetX = event.clientX - bounds.left + grid.scrollLeft;
    targetY = event.clientY - bounds.top + grid.scrollTop;
    if (strength < .025) {
      spotX = targetX;
      spotY = targetY;
    }
    targetStrength = 1;
    schedule();
  });

  function fade() {
    targetStrength = 0;
    schedule();
  }
  grid.addEventListener("pointerleave", fade);
  grid.addEventListener("scroll", fade, {passive: true});
}

setupChromaSpotlight(document.querySelector(".directory-grid"));
