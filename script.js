const panel = document.getElementById('panel');
const titleEl = document.getElementById('panel-title');
const sections = panel.querySelectorAll('section[data-panel]');
const hotspots = document.querySelectorAll('.hotspot[data-panel]');

// Items sharing a data-panel (stool + snacks) light up together.
function setHover(name, on) {
  document.querySelectorAll(`.hotspot[data-panel="${name}"]`)
    .forEach(el => el.classList.toggle('is-hover', on));
}

function openPanel(name) {
  sections.forEach(s => {
    const show = s.dataset.panel === name;
    s.hidden = !show;
    if (show) titleEl.textContent = s.dataset.title;
  });
  panel.showModal();
}

hotspots.forEach(el => {
  const name = el.dataset.panel;
  el.addEventListener('click', () => {
  if (el.dataset.href) location.href = el.dataset.href;
  else openPanel(name);
  });
  el.addEventListener('mouseenter', () => setHover(name, true));
  el.addEventListener('mouseleave', () => setHover(name, false));
  el.addEventListener('focus', () => setHover(name, true));
  el.addEventListener('blur', () => setHover(name, false));
});

panel.querySelector('.close').addEventListener('click', () => panel.close());
panel.addEventListener('click', e => { if (e.target === panel) panel.close(); }); // click backdrop

// Stop any video when the panel closes
panel.addEventListener('close', () => panel.querySelectorAll('video').forEach(v => v.pause()));

// Lantern: click to toggle night mode
const lantern = document.getElementById('lantern');
const stage = document.querySelector('.stage');
lantern.addEventListener('click', () => {
  positionLight();
  const night = stage.classList.toggle('night');
  document.documentElement.classList.toggle('night', night);
  lantern.setAttribute('aria-pressed', night);
  lantern.dataset.label = night ? 'Turn off the light' : 'Turn on the light';
});

// Keep the light centered on the lantern
function positionLight() {
  const s = stage.getBoundingClientRect();
  const l = lantern.getBoundingClientRect();
  stage.style.setProperty('--lx', ((l.left + l.width / 2 - s.left) / s.width * 100) + '%');
  stage.style.setProperty('--ly', ((l.top + l.height * 0.42 - s.top) / s.height * 100) + '%');
}
positionLight();
window.addEventListener('resize', positionLight);

   // Intro: pressing the button builds the room and starts the music
   const intro = document.getElementById('intro');
   const bgm = document.getElementById('bgm');
   document.getElementById('enter').addEventListener('click', () => {
     intro.classList.add('hidden');
     stage.classList.add('started');
     bgm.play().catch(() => {});
   });

   // Camera: swing animation plays when you hover (or focus) it
   const camera = document.getElementById('camera');
   const camImg = camera.querySelector('img');
   const CAM_ORDER = [1, 2, 3, 2, 1, 4, 5, 4, 1];   // frame order
   const CAM_MS = 110;                              // time per frame
   const camSrc = n => `images/camera-${n}.png`;
   CAM_ORDER.forEach(n => { new Image().src = camSrc(n); });   // preload so it doesn't flicker
   let camTimer = null;
   function playCamera() {
     if (camTimer) return;            // already playing
     let i = 0;
     camTimer = setInterval(() => {
       i++;
       if (i >= CAM_ORDER.length) {
         clearInterval(camTimer); camTimer = null;
         camImg.src = camSrc(CAM_ORDER[0]);
         return;
       }
       camImg.src = camSrc(CAM_ORDER[i]);
     }, CAM_MS);
   }
   camera.addEventListener('mouseenter', playCamera);
   camera.addEventListener('focus', playCamera);

   // Mahjong tiles: flip animation plays when you hover (or focus) them
   const tiles = document.getElementById('mahjong-tiles');
   const tilesImg = tiles.querySelector('img');
   const TILE_ORDER = [1, 2, 3, 4];   // frame order (ends on 4, the resting picture)
   const TILE_MS = 140;               // time per frame
   const tileSrc = n => `images/tiles-${n}.png`;
   TILE_ORDER.forEach(n => { new Image().src = tileSrc(n); });   // preload
   let tileTimer = null;
   function playTiles() {
     if (tileTimer) return;
     let i = 0;
     tilesImg.src = tileSrc(TILE_ORDER[0]);
     tileTimer = setInterval(() => {
       i++;
       if (i >= TILE_ORDER.length) { clearInterval(tileTimer); tileTimer = null; return; }
       tilesImg.src = tileSrc(TILE_ORDER[i]);
     }, TILE_MS);
   }
   tiles.addEventListener('mouseenter', playTiles);
   tiles.addEventListener('focus', playTiles);

     // Coat: sways when you hover it (ends back on frame 1)
   const coat = document.getElementById('coat');
   const coatFrames = {};
   coat.querySelectorAll('img').forEach(img => { coatFrames[img.dataset.f] = img; });
   const COAT_ORDER = [1, 2, 3, 2, 1, 4, 1];
   const COAT_MS = 120;               // time per frame
   function showCoat(n) {
     Object.keys(coatFrames).forEach(k => { coatFrames[k].style.opacity = (k == n) ? 1 : 0; });
   }
   let coatTimer = null;
   function playCoat() {
     if (coatTimer) return;
     let i = 0;
     showCoat(COAT_ORDER[0]);
     coatTimer = setInterval(() => {
       i++;
       if (i >= COAT_ORDER.length) { clearInterval(coatTimer); coatTimer = null; return; }
       showCoat(COAT_ORDER[i]);
     }, COAT_MS);
   }
   coat.addEventListener('mouseenter', playCoat);

   // Go to another page with a slow fade-out first (the new page fades itself in).
const FADE_MS = 1800;   // match --page-fade in style.css
function goTo(url) {
  document.documentElement.classList.add('leaving');
  setTimeout(() => { location.href = url; }, FADE_MS);
}
window.addEventListener('pageshow', e => {
  if (e.persisted) document.documentElement.classList.remove('leaving');
});