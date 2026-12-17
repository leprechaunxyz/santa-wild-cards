import * as spine from '@esotericsoftware/spine-webgl';
import Creatures from './creature-registry.js';
import { CHARACTER_SCALING } from './creature-scaling.js';

const stage = document.getElementById('spine-stage');
const motionBoundsCache = new Map();
const idleBoundsCache = new Map();
const collectionCardHeightRatio = 5 / 4;
const surfaces = [0, 1, 2, 3, 4].map(slot => {
  const canvas = document.createElement('canvas');
  canvas.width = CHARACTER_SCALING.frameSize;
  canvas.height = slot < 2 ? CHARACTER_SCALING.frameSize : Math.round(CHARACTER_SCALING.frameSize * collectionCardHeightRatio);
  canvas.className = 'spine-canvas';
  canvas.dataset.spineSlot = String(slot);
  stage.appendChild(canvas);

  const state = {
    slot,
    canvas,
    manager: null,
    target: null,
    actor: null,
    cache: new Map(),
    pendingTag: null,
    loadingTag: null,
    pendingAction: null,
    collectionPreview: false,
  };

  state.runtime = new spine.SpineCanvas(canvas, {
    pathPrefix: 'library/',
    app: {
      loadAssets(runtime) {
        state.manager = runtime.assetManager;
      },
      initialize(runtime) {
        runtime.renderer.camera.viewportWidth = canvas.width;
        runtime.renderer.camera.viewportHeight = canvas.height;
        runtime.renderer.camera.update();
      },
      update(runtime, deltaSeconds) {
        completePendingLoad(state, runtime);
        if (state.actor && state.target?.isConnected) {
          state.actor.animationState.update(deltaSeconds);
          state.actor.animationState.apply(state.actor.skeleton);
          state.actor.skeleton.updateWorldTransform();
        }
        placeCanvas(state);
      },
      render(runtime) {
        runtime.clear(0, 0, 0, 0);
        if (!state.actor || !state.target?.isConnected) return;
        runtime.renderer.begin();
        runtime.renderer.drawSkeleton(state.actor.skeleton, true);
        runtime.renderer.end();
      },
      error(_runtime, errors) {
        for (const [url, error] of Object.entries(errors)) {
          window.dispatchEvent(new ErrorEvent('error', { message: `Nine Chronicles Spine load failed: ${url} — ${error}`, filename: url }));
        }
      },
    },
  });
  return state;
});

function spinePath(value) {
  return value.replace(/^library\//, '');
}

function placeCanvas(surface) {
  const { canvas, target, actor } = surface;
  if (!actor || !target?.isConnected) {
    if (stage && canvas.parentElement !== stage) stage.appendChild(canvas);
    canvas.style.display = 'none';
    return;
  }
  if (canvas.parentElement !== target) target.appendChild(canvas);
  const width = target.clientWidth;
  const height = target.clientHeight;
  canvas.style.display = 'block';
  if (surface.collectionPreview) {
    canvas.style.left = '0px';
    canvas.style.top = `${height * window.RDTuning.creature.baselineInset}px`;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${width * collectionCardHeightRatio}px`;
  } else {
    const side = Math.min(width, height);
    canvas.style.left = `${(width - side) / 2}px`;
    canvas.style.top = `${(height - side) / 2}px`;
    canvas.style.width = `${side}px`;
    canvas.style.height = `${side}px`;
  }
}

function startLoad(surface, creature) {
  if (!surface.manager || surface.loadingTag) return;
  const asset = creature.spine;
  surface.loadingTag = creature.assetTag;
  surface.manager.loadTextureAtlas(spinePath(asset.atlas));
  surface.manager.loadJson(spinePath(asset.skeleton));
}

function completePendingLoad(surface, runtime) {
  const { loadingTag, manager } = surface;
  if (!loadingTag || !manager.isLoadingComplete()) return;
  surface.loadingTag = null;
  const creature = Creatures.find(entry => entry.assetTag === loadingTag);
  if (!creature) return;
  const skeletonPath = spinePath(creature.spine.skeleton);
  const atlasPath = spinePath(creature.spine.atlas);
  const errors = manager.getErrors();
  const failed = Object.keys(errors).find(path => path === skeletonPath || path === atlasPath);
  if (failed) {
    window.dispatchEvent(new ErrorEvent('error', { message: `Nine Chronicles Spine asset unavailable: ${failed}`, filename: failed }));
    if (surface.pendingTag && surface.pendingTag !== loadingTag && !surface.cache.has(surface.pendingTag)) {
      const next = Creatures.find(entry => entry.assetTag === surface.pendingTag);
      if (next) startLoad(surface, next);
    }
    return;
  }

  try {
    const atlas = manager.require(atlasPath);
    const skeletonJson = manager.require(skeletonPath);
    const loader = new spine.AtlasAttachmentLoader(atlas);
    const skeletonData = new spine.SkeletonJson(loader).readSkeletonData(skeletonJson);
    const skeleton = new spine.Skeleton(skeletonData);
    if (creature.spine.skin) {
      const combined = new spine.Skin(`${creature.assetTag}-combined`);
      const defaultSkin = skeletonData.findSkin('default');
      const selectedSkin = skeletonData.findSkin(creature.spine.skin);
      if (defaultSkin) combined.addSkin(defaultSkin);
      if (selectedSkin) combined.addSkin(selectedSkin);
      skeleton.setSkin(combined);
    }
    skeleton.setSlotsToSetupPose();
    const animationState = new spine.AnimationState(new spine.AnimationStateData(skeletonData));
    if (!motionBoundsCache.has(creature.assetTag)) motionBoundsCache.set(creature.assetTag, measureMotionBounds(skeletonData, skeleton, creature.spine.defaultAnimation));
    const idleMotion = creature.spine.animations.includes(creature.spine.defaultAnimation) ? creature.spine.defaultAnimation : creature.spine.animations[0];
    if (!idleBoundsCache.has(creature.assetTag)) idleBoundsCache.set(creature.assetTag, measureAnimationBounds(skeletonData, skeleton, idleMotion));
    const actor = { skeleton, animationState, creature, bounds: motionBoundsCache.get(creature.assetTag), idleBounds: idleBoundsCache.get(creature.assetTag) };
    surface.cache.set(creature.assetTag, actor);
    if (surface.pendingTag === creature.assetTag) activate(surface, actor, runtime);
  } catch (error) {
    window.dispatchEvent(new ErrorEvent('error', { message: `Nine Chronicles Spine parse failed for ${creature.assetTag}: ${error.message}` }));
  }
  if (surface.pendingTag && !surface.cache.has(surface.pendingTag)) {
    const next = Creatures.find(entry => entry.assetTag === surface.pendingTag);
    if (next) startLoad(surface, next);
  }
}

function measureMotionBounds(skeletonData, skeleton, defaultAnimation) {
  return measureAnimationBounds(skeletonData, skeleton, null, defaultAnimation);
}

function measureAnimationBounds(skeletonData, skeleton, selectedAnimation, baselineAnimation = selectedAnimation) {
  let left = Infinity, bottom = Infinity, right = -Infinity, top = -Infinity;
  let idleBaseline = null;
  const animations = selectedAnimation
    ? skeletonData.animations.filter(animation => animation.name === selectedAnimation)
    : skeletonData.animations;
  for (const animation of animations) {
    const steps = Math.max(2, Math.ceil(animation.duration * 8));
    for (let step = 0; step <= steps; step += 1) {
      const time = animation.duration * step / steps;
      skeleton.setToSetupPose();
      animation.apply(skeleton, -1, time, false, null, 1, spine.MixBlend.setup, spine.MixDirection.mixIn);
      skeleton.updateWorldTransform();
      const bounds = skeleton.getBoundsRect();
      if (!bounds.width || !bounds.height) continue;
      if (animation.name === baselineAnimation && step === 0) idleBaseline = bounds.y;
      left = Math.min(left, bounds.x);
      bottom = Math.min(bottom, bounds.y);
      right = Math.max(right, bounds.x + bounds.width);
      top = Math.max(top, bounds.y + bounds.height);
    }
  }
  skeleton.setToSetupPose();
  if (!Number.isFinite(left) || !Number.isFinite(bottom) || right <= left || top <= bottom) {
    const offset = new spine.Vector2(), size = new spine.Vector2();
    skeleton.getBounds(offset, size, []);
    return { x: offset.x, y: offset.y, width: size.x, height: size.y, baselineY: offset.y };
  }
  return { x: left, y: bottom, width: right - left, height: top - bottom, baselineY: idleBaseline ?? bottom };
}

function frameActor(surface, actor) {
  actor.skeleton.setToSetupPose();
  const motions = actor.creature.spine.animations;
  const idle = motions.includes(actor.creature.spine.defaultAnimation) ? actor.creature.spine.defaultAnimation : motions[0];
  if (idle) actor.animationState.setAnimation(0, idle, true);
  actor.animationState.apply(actor.skeleton);
  actor.skeleton.updateWorldTransform();
  fitActorToFrame(surface, actor);
}

function fitActorToFrame(surface, actor) {
  const bounds = surface.collectionPreview ? actor.idleBounds : actor.bounds;
  const referenceHeight = surface.collectionPreview ? window.RDTuning.creature.collectionHeight : window.RDTuning.creature.referenceHeight;
  const widthLimit = surface.collectionPreview ? window.RDTuning.creature.collectionWidth : window.RDTuning.creature.widthLimit;
  const maxVisibleWidth = surface.canvas.width * widthLimit;
  const targetHeight = surface.canvas.height * referenceHeight;
  const normalizedScale = Math.min(targetHeight / bounds.height, maxVisibleWidth / bounds.width);
  const battleScale = surface.collectionPreview ? 1 : window.RDTuning.creature.battleScale / 1.35;
  const scale = normalizedScale * (actor.creature.normalization?.scale ?? 1) * battleScale;
  actor.skeleton.scaleX = scale;
  actor.skeleton.scaleY = scale;
  actor.skeleton.x = (surface.canvas.width - bounds.width * scale) / 2 - bounds.x * scale;
  const baselineInset = surface.collectionPreview ? 0 : window.RDTuning.creature.baselineInset;
  actor.skeleton.y = surface.canvas.height * baselineInset - bounds.baselineY * scale;
  const camera = surface.runtime.renderer.camera;
  camera.position.set(surface.canvas.width / 2, surface.canvas.height / 2, 0);
  camera.viewportWidth = surface.canvas.width;
  camera.viewportHeight = surface.canvas.height;
  camera.zoom = 1;
  camera.update();
}

function activate(surface, actor) {
  surface.actor = actor;
  frameActor(surface, actor);
  surface.target?.classList.add('spine-ready');
  placeCanvas(surface);
  if (surface.pendingAction) {
    const action = surface.pendingAction;
    surface.pendingAction = null;
    play(surface.slot, action);
  }
}

function setActor(slot, creatureIndex, target, collectionPreview = false) {
  const surface = surfaces[slot];
  const creature = Creatures[creatureIndex];
  if (!surface || !creature || !target) return;
  surface.collectionPreview = collectionPreview;
  if (surface.target !== target) surface.target?.classList.remove('spine-ready');
  surface.target = target;
  if (surface.pendingTag !== creature.assetTag) {
    target.classList.remove('spine-ready');
    surface.pendingTag = creature.assetTag;
    surface.pendingAction = null;
    surface.actor = null;
    if (surface.cache.has(creature.assetTag)) {
      activate(surface, surface.cache.get(creature.assetTag));
    } else if (!surface.loadingTag) {
      startLoad(surface, creature);
    } else {
      surface.actor = null;
    }
  } else if (surface.actor) {
    target.classList.add('spine-ready');
  }
  placeCanvas(surface);
}

function play(slot, action) {
  const surface = surfaces[slot];
  const actor = surface?.actor;
  if (!surface) return;
  if (!actor) { surface.pendingAction = action; return; }
  const available = actor.creature.spine.animations;
  const idle = actor.creature.spine.defaultAnimation;
  const preferred = action === 'attack' ? ['Attack', 'Casting']
    : action === 'hit' ? ['Hit']
      : action === 'die' ? ['Die', 'FallDown'] : [idle];
  const animation = preferred.find(name => available.includes(name));
  if (!animation) return;
  const terminal = action === 'die';
  const oneShot = action === 'attack' || action === 'hit' || terminal;
  actor.animationState.setAnimation(0, animation, !oneShot);
  if (oneShot && !terminal && available.includes(idle)) actor.animationState.addAnimation(0, idle, true, 0);
}

function clearTargets() {
  for (const surface of surfaces) {
    surface.target?.classList.remove('spine-ready');
    surface.target = null;
    placeCanvas(surface);
  }
}

function setScale() {
  for (const surface of surfaces) if (surface.actor) fitActorToFrame(surface, surface.actor);
}

function showCollectionActors(creatures) {
  for (let slot = 0; slot < 3; slot += 1) {
    const creature = creatures[slot];
    const target = document.querySelector(`[data-collection-slot="${slot}"]`);
    if (creature && target) setActor(slot + 2, creature.id, target, true);
  }
}

function clearCollectionActors() {
  for (const surface of surfaces.slice(2)) {
    surface.target?.classList.remove('spine-ready');
    surface.target = null;
    surface.actor = null;
    surface.pendingTag = null;
    surface.pendingAction = null;
    surface.collectionPreview = false;
    placeCanvas(surface);
  }
}

window.syncSpineScale = setScale;
window.RDSpine = { setActor, play, clearTargets, setScale };
window.RDCollectionSpine = { show: showCollectionActors, clear: clearCollectionActors };
