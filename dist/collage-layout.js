// Position values are percentages of one repeating scene.
// Each item owns its size, horizontal/vertical position, clipping path and layer.
const collageLayout = {
  sceneWidth: 'clamp(1160px, 112vw, 1700px)',
  speed: 26,
  // A single periodic Bezier path is shared by the back and front ribbon layers.
  ribbon: {
    path: 'M0 265 C60 265 105 337 180 326 C210 320 235 285 265 285 C270 285 274 288 274 293 C274 301 263 301 263 294 C263 286 273 284 280 286 C340 302 374 347 445 331 C505 319 530 247 585 258 C636 268 664 324 718 309 C734 304 741 285 750 285 C761 285 761 300 751 300 C741 300 741 284 754 281 C817 264 836 247 895 253 C948 259 970 265 1000 265',
    stroke: 1.8,
    x: 0, y: 0, width: 100, height: 100,
    backLayer: 1,
    frontLayer: 5,
    frontWindows: [{ from: .20, to: .30 }, { from: .62, to: .71 }],
  },
  items: [
    {
      id: 'meal',
      src: './assets/cutouts/refined/meal-group-clean.webp',
      width: 519, height: 798,
      size: 70, x: -1, y: 5, layer: 3,
      crop: 'M0 0 H1 V.43 C.97 .49 .99 .54 .95 .60 C.93 .66 .97 .72 .93 .79 C.93 .88 .85 .93 .74 .96 C.65 .99 .54 .96 .44 .97 C.30 .98 .21 .92 .16 .87 L0 .90 Z',
    },
    {
      id: 'guest',
      src: './assets/cutouts/refined/walking-reader.webp',
      width: 326, height: 573,
      size: 84, x: 16, y: 12, layer: 2,
      crop: 'M0 0 H1 V.90 C.91 .94 .86 .91 .78 .95 C.69 .98 .60 .93 .51 .96 C.41 .98 .33 .93 .24 .95 C.16 .97 .09 .92 0 .94 Z',
    },
    {
      id: 'tea-near',
      src: './assets/cutouts/refined/tea-set-clean.webp',
      width: 583, height: 299,
      size: 25, x: 14, y: 1, layer: 6,
      crop: 'M0 0 H1 V1 H0 Z',
    },
    {
      id: 'cooking',
      src: './assets/cutouts/refined/cooking-group-clean.webp',
      width: 966, height: 774,
      size: 84, x: 33, y: 3, layer: 4,
      crop: 'M0 0 H.87 C.87 .11 .85 .20 .89 .27 C.93 .35 .96 .42 .96 .52 C.95 .63 .98 .70 .94 .78 C.94 .84 .89 .91 .83 .93 C.72 .96 .63 .91 .53 .94 C.44 .97 .35 .92 .25 .95 C.16 .96 .08 .90 0 .92 Z',
    },
    {
      id: 'meditation',
      src: './assets/cutouts/refined/meditation-group-clean.webp',
      width: 637, height: 1022,
      size: 81, x: 70, y: 14, layer: 2,
      crop: 'M0 0 H1 V.82 C.97 .87 .98 .92 .92 .95 C.84 .98 .76 .94 .68 .96 C.59 .98 .52 .93 .44 .95 C.34 .97 .28 .92 .19 .94 C.12 .95 .08 .89 .06 .87 L.035 .73 C.045 .62 .03 .52 .04 .40 L0 .25 Z',
    },
    {
      id: 'tea-bridge',
      src: './assets/cutouts/refined/tea-set-clean.webp',
      width: 583, height: 299,
      size: 23, x: 86, y: 5, layer: 6,
      crop: 'M0 0 H1 V1 H0 Z',
    },
  ],
};

const collageTrack = document.querySelector('.hero-track');
if (collageTrack) {
  const hero = collageTrack.closest('.hero');
  hero.style.setProperty('--collage-scene-width', collageLayout.sceneWidth);
  hero.style.setProperty('--collage-speed', collageLayout.speed);
  const svgNamespace = 'http://www.w3.org/2000/svg';
  const definitions = document.createElementNS(svgNamespace, 'svg');
  definitions.setAttribute('class', 'collage-clip-definitions');
  definitions.setAttribute('aria-hidden', 'true');
  definitions.setAttribute('width', '0');
  definitions.setAttribute('height', '0');
  const defs = document.createElementNS(svgNamespace, 'defs');
  const sequence = document.createElement('div');
  sequence.className = 'collage-sequence';

  const ribbon = collageLayout.ribbon;
  const frontClip = document.createElementNS(svgNamespace, 'clipPath');
  frontClip.id = 'collage-ribbon-front-windows';
  frontClip.setAttribute('clipPathUnits', 'objectBoundingBox');
  ribbon.frontWindows.forEach((window) => {
    const rectangle = document.createElementNS(svgNamespace, 'rect');
    rectangle.setAttribute('x', window.from);
    rectangle.setAttribute('width', window.to - window.from);
    rectangle.setAttribute('y', '0');
    rectangle.setAttribute('height', '1');
    frontClip.append(rectangle);
  });
  defs.append(frontClip);

  function createRibbon(layer, clip) {
    const svg = document.createElementNS(svgNamespace, 'svg');
    svg.setAttribute('class', 'collage-ribbon');
    svg.setAttribute('viewBox', '0 0 1000 400');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.style.setProperty('--ribbon-x', ribbon.x + '%');
    svg.style.setProperty('--ribbon-y', ribbon.y + '%');
    svg.style.setProperty('--ribbon-width', ribbon.width + '%');
    svg.style.setProperty('--ribbon-height', ribbon.height + '%');
    svg.style.setProperty('--ribbon-layer', layer);
    svg.style.setProperty('--ribbon-stroke', ribbon.stroke + 'px');
    if (clip) svg.style.clipPath = 'url(#' + clip + ')';
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', ribbon.path);
    svg.append(path);
    sequence.append(svg);
  }
  createRibbon(ribbon.backLayer);
  createRibbon(ribbon.frontLayer, frontClip.id);

  collageLayout.items.forEach((item, index) => {
    const clip = document.createElementNS(svgNamespace, 'clipPath');
    clip.id = 'collage-clip-' + item.id;
    clip.setAttribute('clipPathUnits', 'objectBoundingBox');
    const path = document.createElementNS(svgNamespace, 'path');
    path.setAttribute('d', item.crop);
    clip.append(path);
    defs.append(clip);

    const image = document.createElement('img');
    image.className = 'collage-cutout';
    image.src = item.src;
    image.width = item.width;
    image.height = item.height;
    image.alt = '';
    image.draggable = false;
    if (index === 0) image.fetchPriority = 'high';
    image.style.setProperty('--height', item.size + '%');
    image.style.setProperty('--x', item.x + '%');
    image.style.setProperty('--y', item.y + '%');
    image.style.setProperty('--layer', item.layer);
    image.style.setProperty('--cutout-clip', 'url(#' + clip.id + ')');
    sequence.append(image);
  });
  definitions.append(defs);
  hero.prepend(definitions);
  collageTrack.replaceChildren(sequence);
}
