// Position values are percentages of one repeating scene.
// Each item owns its size, horizontal/vertical position, clipping path and layer.
const collageLayout = {
  sceneWidth: 'calc((100svh - 104px) * 2.7)',
  speed: 23,
  // Endpoints share height and horizontal tangent for a periodic, continuous seam.
  ribbon: {
    viewBox: '0 0 1000 600',
    path: 'M0 340 C45 340 55 112 125 115 C175 118 170 385 218 390 C280 420 294 430 350 420 C410 412 427 505 500 485 C560 465 505 154 555 135 C567 128 568 115 558 118 C547 121 546 142 562 134 C620 100 680 165 740 200 C840 245 900 430 944 365 C960 338 978 340 1000 340',
    stroke: 1.8,
    x: 0, y: 0, width: 100, height: 100,
    layer: 3,
  },
  // x/y/size use percentages of the scene; y is measured from the bottom.
  // Depth is real stacking: lower than ribbon.layer sits behind the ribbon;
  // higher values cover it. Crops use each photo's normalized coordinate space.
  items: [
    {
      id: 'meditation-v3',
      src: './assets/cutouts/refined/meditation-group-clean.webp',
      width: 637, height: 1022,
      size: 84, x: -5, y: 10, layer: 4,
      crop: 'M0 0 H1 V.76 C.98 .84 .94 .89 .86 .91 L.69 .90 C.57 .925 .48 .88 .36 .90 L.20 .875 C.12 .87 .09 .81 .07 .75 L.045 .60 C.055 .51 .03 .43 .04 .34 L0 .20 Z',
    },
    {
      id: 'meal-v3',
      src: './assets/cutouts/refined/meal-group-clean.webp',
      width: 519, height: 798,
      size: 73, x: 8, y: 1, layer: 5,
      crop: 'M0 0 H1 V.43 C.985 .50 .95 .55 .965 .62 L.944 .70 C.925 .80 .91 .865 .82 .91 L.70 .947 C.60 .963 .50 .938 .39 .93 C.26 .918 .18 .846 .14 .81 L0 .85 Z',
    },
    {
      id: 'guest-v3',
      src: './assets/cutouts/refined/meditation-guest-clean.webp',
      width: 495, height: 787,
      size: 88, x: 20, y: 1, layer: 2,
      crop: 'M.12 0 H1 V.80 C.98 .87 .91 .91 .81 .935 L.65 .92 C.55 .88 .46 .91 .36 .88 L.18 .85 C.11 .82 .075 .77 .05 .71 L.04 .62 C.035 .52 .075 .43 .05 .36 C.025 .30 .045 .24 .07 .19 C.09 .14 .07 .09 .12 0 Z',
    },
    {
      id: 'walking-v3',
      src: './assets/cutouts/refined/walking-reader.webp',
      width: 326, height: 573,
      size: 94, x: 38, y: 5, layer: 4,
      crop: 'M0 0 H1 V.88 L.91 .94 C.80 .955 .70 .91 .52 .94 L.32 .925 C.20 .91 .11 .94 0 .90 Z',
    },
    {
      id: 'cooking-v3',
      src: './assets/cutouts/refined/cooking-group-clean.webp',
      width: 966, height: 774,
      size: 86, x: 53, y: 0, layer: 5,
      crop: 'M0 0 H.87 C.875 .10 .85 .20 .89 .27 C.93 .35 .96 .42 .96 .52 C.955 .64 .975 .72 .935 .79 L.89 .87 C.86 .91 .78 .925 .69 .91 L.53 .93 C.40 .935 .30 .89 .19 .915 L.08 .88 C.045 .86 .02 .86 0 .85 Z',
    },
    {
      id: 'tea-v3',
      src: './assets/cutouts/refined/tea-set-clean.webp',
      width: 583, height: 299,
      size: 22, x: 87, y: 1, layer: 6,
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
  const ribbonSvg = document.createElementNS(svgNamespace, 'svg');
  ribbonSvg.setAttribute('class', 'collage-ribbon');
  ribbonSvg.setAttribute('viewBox', ribbon.viewBox);
  ribbonSvg.setAttribute('preserveAspectRatio', 'none');
  ribbonSvg.setAttribute('aria-hidden', 'true');
  ribbonSvg.style.setProperty('--ribbon-x', ribbon.x + '%');
  ribbonSvg.style.setProperty('--ribbon-y', ribbon.y + '%');
  ribbonSvg.style.setProperty('--ribbon-width', ribbon.width + '%');
  ribbonSvg.style.setProperty('--ribbon-height', ribbon.height + '%');
  ribbonSvg.style.setProperty('--ribbon-layer', ribbon.layer);
  ribbonSvg.style.setProperty('--ribbon-stroke', ribbon.stroke + 'px');
  const ribbonPath = document.createElementNS(svgNamespace, 'path');
  ribbonPath.setAttribute('d', ribbon.path);
  ribbonSvg.append(ribbonPath);
  sequence.append(ribbonSvg);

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
