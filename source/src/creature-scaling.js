import Creatures from './creature-registry.js';

export const CHARACTER_SCALING = Object.freeze({
  frameSize: 512,
  alphaThreshold: 8,
  adjustments: Object.freeze(Object.fromEntries(Creatures.map(creature => [creature.assetTag, creature.normalization?.scale ?? 1]))),
});

const boundsCache = new Map();
const layoutCache = new Map();
const measureCanvas = document.createElement('canvas');
const measureContext = measureCanvas.getContext('2d', { willReadFrequently: true });

function alphaBounds(image, assetTag) {
  if (boundsCache.has(assetTag)) return boundsCache.get(assetTag);
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  if (!width || !height || !measureContext) return null;
  measureCanvas.width = width;
  measureCanvas.height = height;
  measureContext.clearRect(0, 0, width, height);
  measureContext.drawImage(image, 0, 0);
  let pixels;
  try {
    pixels = measureContext.getImageData(0, 0, width, height).data;
  } catch (error) {
    return null;
  }
  let left = width, top = height, right = 0, bottom = 0;
  const threshold = CHARACTER_SCALING.alphaThreshold;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (pixels[(y * width + x) * 4 + 3] <= threshold) continue;
      if (x < left) left = x;
      if (x > right) right = x;
      if (y < top) top = y;
      if (y > bottom) bottom = y;
    }
  }
  const result = right < left || bottom < top
    ? { left: 0, top: 0, right: width, bottom: height, width, height }
    : { left, top, right: right + 1, bottom: bottom + 1, width: right - left + 1, height: bottom - top + 1 };
  boundsCache.set(assetTag, result);
  return result;
}

export function normalizeCharacterArt(image, force = false) {
  if (!image) return;
  if (!image.complete || !image.naturalWidth) return;
  const creature = Creatures[Number(image.dataset.creature)];
  const frame = image.closest('.creature-art-frame, .tile, .sp');
  if (!creature || !frame) return;
  if (!force && image.dataset.normalizedTag === creature.assetTag) return;
  const bounds = alphaBounds(image, creature.assetTag);
  const frameWidth = frame.clientWidth;
  const frameHeight = frame.clientHeight;
  if (!bounds || !frameWidth || !frameHeight) return;
  const collectionFrame = frame.classList.contains('collection-art-frame');
  const boardFallback = !!frame.closest('#grid.world-memory-fallback');
  const side = Math.min(frameWidth, frameHeight);
  const frameLeft = (frameWidth - side) / 2;
  const frameTop = (frameHeight - side) / 2;
  const visibleHeight = collectionFrame
    ? frameHeight * window.RDTuning.creature.collectionHeight
    : side * window.RDTuning.creature.referenceHeight;
  const maxVisibleWidth = collectionFrame
    ? frameWidth * window.RDTuning.creature.collectionWidth
    : side * window.RDTuning.creature.widthLimit;
  const fitScale = Math.min(visibleHeight / bounds.height, maxVisibleWidth / bounds.width);
  const boardScale = boardFallback ? window.RDTuning.world3d.boardCharacterScale : 1;
  const scale = fitScale * boardScale * (CHARACTER_SCALING.adjustments[creature.assetTag] ?? 1);
  const visibleWidth = bounds.width * scale;
  let baseline;
  image.style.width = `${image.naturalWidth * scale}px`;
  image.style.height = `${image.naturalHeight * scale}px`;
  image.style.left = `${collectionFrame ? (frameWidth - visibleWidth) / 2 - bounds.left * scale : frameLeft + (side - visibleWidth) / 2 - bounds.left * scale}px`;
  if (collectionFrame) {
    baseline = frameHeight * (1 + window.RDTuning.creature.baselineInset);
    image.style.top = `${baseline - bounds.bottom * scale}px`;
  } else {
    baseline = frameTop + side * (1 - window.RDTuning.creature.baselineInset);
    image.style.top = `${baseline - bounds.bottom * scale}px`;
  }
  image.dataset.normalizedTag = creature.assetTag;
  layoutCache.set(creature.assetTag, {
    sourceBounds: bounds,
    scale,
    visibleWidth,
    visibleHeight: bounds.height * scale,
    baseline,
    frame: { width: frameWidth, height: frameHeight },
  });
}

export function refreshCreatureArt() {
  document.querySelectorAll('.creature-art').forEach(image => normalizeCharacterArt(image, true));
  window.RDSpine?.setScale();
}

window.normalizeCharacterArt = normalizeCharacterArt;
window.refreshCreatureArt = refreshCreatureArt;
window.syncCreatureScale = refreshCreatureArt;
window.CharacterScaling = { config: CHARACTER_SCALING, bounds: boundsCache, layouts: layoutCache };
window.addEventListener('resize', () => requestAnimationFrame(refreshCreatureArt));
