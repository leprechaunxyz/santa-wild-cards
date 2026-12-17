import * as THREE from 'three';
import { worldMethods } from './winter-world-memory.js';
import { createColiseumIllustration } from './winter-world-art.js';

const textureLoader = new THREE.TextureLoader();
const spriteTextures = new Map();
const WORLD_INTERNAL = {
  pixelRatioLimit: 1.5,
  shadowMapSize: 1024,
  terrainSize: 96,
  fogNear: 24,
  fogFar: 92,
  cameraPitch: .56,
  cameraDepth: .83,
  cameraFitMargin: 1.04,
  backdropDistance: 110,
  battlePortraitAspect: .82,
  boardEdgeInset: .025,
};

const worldTuning = () => window.RDTuning?.world3d || {
  cameraFov: 38, cameraDistance: 14, tileWidth: 1.72, tileDepth: 2.1,
  tileGapX: .5, tileGapZ: .55, boardScale: 1.5, boardCharacterScale: .5,
  characterHeight: 2.8, selectionColor: '#b86e68',
  squadLaneX: 1.75, squadSpacingX: 1.6, squadSpacingZ: 2, battleActorX: 3.7,
  battleActorZ: 1.15, portraitActorX: 1.3, portraitActorDepth: 3.3, arenaRadius: 6.2, recruitLift: 1.1,
};
const Tune = () => window.RDTuning;

function themeColor(token, fallback) {
  return getComputedStyle(document.documentElement).getPropertyValue(token).trim() || fallback;
}

function colorSet() {
  return {
    background: themeColor('--color-background', '#081426'),
    surface: themeColor('--color-surface', '#142a43'),
    secondary: themeColor('--color-secondary', '#1c3653'),
    primary: themeColor('--color-primary', '#76bde7'),
    text: themeColor('--color-text', '#e3edf6'),
    accent: themeColor('--color-accent', '#59d6e5'),
  };
}

function loadSpriteTexture(url, onReady, onError) {
  if (!url) return null;
  const cached = spriteTextures.get(url);
  if (cached) {
    if (cached.ready) onReady?.(cached.texture);
    else if (onReady) cached.listeners.push(onReady);
    if (cached.error) onError?.(cached.error);
    else if (onError) cached.errorListeners.push(onError);
    return cached.texture;
  }
  const entry = { texture: null, ready: false, error: null, listeners: onReady ? [onReady] : [], errorListeners: onError ? [onError] : [] };
  spriteTextures.set(url, entry);
  entry.texture = textureLoader.load(url, texture => {
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    entry.ready = true;
    entry.listeners.splice(0).forEach(listener => listener(texture));
    entry.errorListeners.length = 0;
  }, undefined, error => {
    entry.error = error;
    spriteTextures.delete(url);
    window.dispatchEvent(new ErrorEvent('error', { message: `2D character art could not load: ${url} — ${error.message}`, filename: url }));
    entry.errorListeners.splice(0).forEach(listener => listener(error));
  });
  return entry.texture;
}

function bezierAxis(t, a, b) {
  const inv = 1 - t;
  return 3 * inv * inv * t * a + 3 * inv * t * t * b + t * t * t;
}

function recruitEase(x) {
  let low = 0, high = 1, t = x;
  for (let i = 0; i < 8; i += 1) {
    const sample = bezierAxis(t, .31, 0);
    if (sample < x) low = t;
    else high = t;
    t = (low + high) / 2;
  }
  return bezierAxis(t, 0, 1);
}

function drawTerrainTexture(colors) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const context = canvas.getContext('2d');
  const gradient = context.createLinearGradient(0, 0, 512, 512);
  gradient.addColorStop(0, colors.secondary);
  gradient.addColorStop(.48, colors.surface);
  gradient.addColorStop(1, colors.background);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 140; i += 1) {
    const x = (i * 73) % 512;
    const y = (i * 137) % 512;
    context.fillStyle = i % 3 ? `${colors.text}12` : `${colors.accent}18`;
    context.beginPath();
    context.ellipse(x, y, 1 + i % 3, 1, i % 7, 0, Math.PI * 2);
    context.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export class WinterWorldScene {
  constructor(host, mode) {
    this.host = host;
    this.mode = mode;
    this.alive = true;
    this.colors = colorSet();
    this.params = worldTuning();
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.colors.background);
    this.scene.fog = new THREE.Fog(this.colors.background, WORLD_INTERNAL.fogNear, WORLD_INTERNAL.fogFar);
    this.camera = new THREE.PerspectiveCamera(this.params.cameraFov, 1, .1, 150);
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, WORLD_INTERNAL.pixelRatioLimit));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.className = 'winter-world-canvas';
    this.renderer.domElement.setAttribute('aria-label', mode === 'memory' ? window.RDText?.memory?.board || 'Memory board in a 3D winter world' : 'Battle arena in a 3D winter world');
    this.renderer.domElement.tabIndex = 0;
    host.prepend(this.renderer.domElement);
    this.screenRoot = host.closest('.scr');
    this.screenRoot?.classList.add('world3d-ready');
    if (mode === 'memory') this.screenRoot?.classList.add('world3d-memory');
    if (mode === 'battle') host.classList.add('world-battle-stage');
    this.worldRoot = new THREE.Group();
    this.scene.add(this.worldRoot);
    this.textures = [];
    this.tileGroups = [];
    this.tileHits = [];
    this.faceSprites = new Map();
    this.squadGroups = new Map();
    this.squadSignature = '';
    this.memoryView = null;
    this.onSelect = null;
    this.locked = true;
    this.focusIndex = 0;
    this.hoveredIndex = -1;
    this.battleTargets = [];
    this.battleShadows = [];
    this.pointer = new THREE.Vector2();
    this.raycaster = new THREE.Raycaster();
    this.lastFrame = performance.now();
    this.buildLighting();
    this.buildTerrain();
    this.buildEnvironment();
    if (mode === 'memory') this.buildMemoryBoard();
    if (mode === 'battle') { this.buildBattleStage(); this.mountBattleTargets(); }
    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.resizeObserver.observe(host);
    this.resize();
    this.frame = this.frame.bind(this);
    this.frameId = requestAnimationFrame(this.frame);
  }

  buildLighting() {
    const ambient = new THREE.HemisphereLight(this.colors.text, this.colors.background, 1.65);
    this.scene.add(ambient);
    const key = new THREE.DirectionalLight(0xe4f4ff, 2.35);
    key.position.set(-7, 13, 8);
    key.castShadow = true;
    key.shadow.mapSize.set(WORLD_INTERNAL.shadowMapSize, WORLD_INTERNAL.shadowMapSize);
    key.shadow.camera.left = -13;
    key.shadow.camera.right = 13;
    key.shadow.camera.top = 15;
    key.shadow.camera.bottom = -12;
    key.shadow.bias = -.0002;
    key.shadow.normalBias = .025;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(this.colors.accent, .8);
    rim.position.set(8, 5, -9);
    this.scene.add(rim);
    const warm = new THREE.PointLight(0xd9c59d, .65, 18, 2);
    warm.position.set(-5, 3, -4);
    this.scene.add(warm);
  }

  buildTerrain() {
    const groundTexture = drawTerrainTexture(this.colors);
    this.textures.push(groundTexture);
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(WORLD_INTERNAL.terrainSize, WORLD_INTERNAL.terrainSize),
      new THREE.MeshStandardMaterial({ map: groundTexture, color: 0xd8efff, roughness: .84, metalness: .04 }),
    );
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -.015;
    ground.receiveShadow = true;
    this.worldRoot.add(ground);
  }

  buildEnvironment() {
    const illustration = new THREE.CanvasTexture(createColiseumIllustration());
    illustration.colorSpace = THREE.SRGBColorSpace;
    this.textures.push(illustration);
    this.backdrop = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshBasicMaterial({ map: illustration, depthTest: false, depthWrite: false, toneMapped: false }),
    );
    this.backdrop.renderOrder = -1000;
    this.backdrop.frustumCulled = false;
    this.scene.add(this.backdrop);
    this.addSnow();
  }

  placeBackdrop() {
    if (!this.backdrop) return;
    const distance = WORLD_INTERNAL.backdropDistance;
    const height = 2 * distance * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    const imageRatio = 16 / 9;
    const viewWidth = height * this.camera.aspect;
    const backdropHeight = Math.max(height, viewWidth / imageRatio);
    const direction = this.camera.getWorldDirection(new THREE.Vector3());
    this.backdrop.position.copy(this.camera.position).addScaledVector(direction, distance);
    this.backdrop.quaternion.copy(this.camera.quaternion);
    this.backdrop.scale.set(backdropHeight * imageRatio, backdropHeight, 1);
  }

  addSnow() {
    const count = 22;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      positions[i * 3] = ((i * 37) % 1900) / 100 - 9.5;
      positions[i * 3 + 1] = ((i * 71) % 800) / 100 + 1;
      positions[i * 3 + 2] = ((i * 53) % 2100) / 100 - 10.5;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const material = new THREE.PointsMaterial({ color: this.colors.text, size: .045, transparent: true, opacity: .38, depthWrite: false, sizeAttenuation: true });
    this.snow = new THREE.Points(geometry, material);
    this.worldRoot.add(this.snow);
  }

  createCharacterVisual(id, height, parent, groundY = 0, maxWidth = Infinity) {
    const creature = window.RDCreatures?.[id];
    if (!creature) return null;
    const normalizedHeight = height * (creature.normalization?.scale ?? 1);
    const initialHeight = Math.min(normalizedHeight, maxWidth / .76);
    const group = new THREE.Group();
    group.position.y = groundY;
    group.userData.creatureId = id;
    group.userData.characterHeight = normalizedHeight;
    const shadow = this.makeGroundShadow(initialHeight * .34, .18);
    shadow.position.y = .004;
    group.add(shadow);
    const material = new THREE.MeshBasicMaterial({ transparent: true, alphaTest: .035, side: THREE.DoubleSide, depthWrite: false, opacity: 1 });
    const image = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), material);
    image.position.y = initialHeight / 2;
    image.scale.set(initialHeight * .76, initialHeight, 1);
    image.renderOrder = 4;
    group.add(image);
    group.userData.sprite = image;
    group.userData.spriteMaterial = material;
    group.userData.shadowMaterial = shadow.material;
    parent.add(group);
    const url = creature.characterSprite || creature.battleSpriteUrl;
    loadSpriteTexture(url, texture => {
      if (!this.alive || !group.parent) return;
      material.map = texture;
      material.needsUpdate = true;
      const ratio = texture.image?.width && texture.image?.height ? texture.image.width / texture.image.height : .76;
      const visibleHeight = Math.min(normalizedHeight, maxWidth / ratio);
      image.position.y = visibleHeight / 2;
      image.scale.set(visibleHeight * ratio, visibleHeight, 1);
      shadow.scale.set(visibleHeight * .34, visibleHeight * .34 * .48, 1);
      group.userData.characterHeight = visibleHeight;
    });
    return group;
  }

  syncTileState(index, view) {
    const group = this.tileGroups[index];
    if (!group) return;
    const state = view.states?.[index] ?? 0;
    const isConsumed = !!view.consumed?.[index];
    const selected = view.selected?.includes(index) || view.pendingCards?.includes(index) || this.hoveredIndex === index;
    const faceId = view.cards?.[index];
    const revealed = (state === 1 || state === 2 && !isConsumed) && faceId != null;
    const { top, outline } = group.userData;
    if (!group.userData.recruitBusy) {
      group.position.copy(group.userData.basePosition);
      group.rotation.set(0, 0, 0);
      group.scale.set(1, 1, 1);
    }
    if (isConsumed) {
      top.material.color.set(this.colors.secondary);
      top.material.emissive.set(this.colors.primary);
      top.material.opacity = .05;
      top.material.emissiveIntensity = .015;
      outline.material.color.set(this.colors.secondary);
      outline.material.opacity = .18;
    } else if (selected) {
      const selectedColor = Tune().world3d.selectionColor;
      top.material.color.set(selectedColor);
      top.material.emissive.set(selectedColor);
      top.material.opacity = .24;
      top.material.emissiveIntensity = .14;
      outline.material.color.set(selectedColor);
      outline.material.opacity = .96;
    } else if (revealed) {
      top.material.color.set(this.colors.primary);
      top.material.emissive.set(this.colors.accent);
      top.material.opacity = .1;
      top.material.emissiveIntensity = .035;
      outline.material.color.set(this.colors.text);
      outline.material.opacity = .34;
    } else {
      top.material.color.set(this.colors.text);
      top.material.emissive.set(this.colors.text);
      top.material.opacity = .035;
      top.material.emissiveIntensity = .01;
      outline.material.color.set(this.colors.text);
      outline.material.opacity = .24;
    }
    const existing = this.faceSprites.get(index);
    if (!revealed) {
      if (existing) existing.visible = false;
      return;
    }
    if (existing?.userData.creatureId === faceId) {
      existing.visible = true;
      return;
    }
    if (existing) {
      group.remove(existing);
      this.disposeVisual(existing);
    }
    const settings = worldTuning();
    const visual = this.createCharacterVisual(
      faceId,
      settings.characterHeight * settings.boardCharacterScale,
      group,
      .025,
      (settings.tileWidth + settings.tileGapX - .08) * settings.boardCharacterScale,
    );
    if (visual) {
      visual.userData.faceSprite = true;
      this.faceSprites.set(index, visual);
    }
  }

  squadPosition(position, index) {
    const column = index % 2;
    const row = Math.floor(index / 2);
    const side = position === 0 ? -1 : 1;
    const settings = worldTuning();
    const centerX = this.boardCenterX + side * settings.squadLaneX * settings.boardScale;
    const x = centerX + (column - .5) * settings.squadSpacingX * settings.boardScale;
    const frontEdge = this.boardCenterZ + (this.memoryBoardDepth || settings.tileDepth * 3) / 2;
    const z = frontEdge + .7 * settings.boardScale + row * settings.squadSpacingZ * settings.boardScale;
    return new THREE.Vector3(x, 0, z);
  }

  syncSquads(teams, homeSide = 0, pendingKey = '') {
    const awaySide = 1 - homeSide;
    const entries = [];
    [homeSide, awaySide].forEach((side, position) => {
      (teams?.[side] || []).forEach((id, index) => entries.push({ side, position, index, id, key: `${side}-${id}` }));
    });
    const signature = `${homeSide}|${entries.map(entry => entry.key).join(',')}|${pendingKey}`;
    if (signature === this.squadSignature) return;
    this.squadSignature = signature;
    const keep = new Set();
    const settings = worldTuning();
    const height = settings.characterHeight * settings.boardCharacterScale * .72;
    for (const entry of entries) {
      keep.add(entry.key);
      const target = this.squadPosition(entry.position, entry.index);
      let group = this.squadGroups.get(entry.key);
      if (!group) {
        group = this.createCharacterVisual(entry.id, height, this.worldRoot, 0, (settings.squadSpacingX - .12) * settings.boardCharacterScale);
        if (!group) continue;
        group.userData.squadKey = entry.key;
        group.userData.squadIndex = entry.index;
        this.squadGroups.set(entry.key, group);
        group.position.copy(target);
      } else if (group.position.distanceTo(target) > .015) {
        const start = group.position.clone();
        void this.animateWorld(Tune().recruitment.spanMs, progress => group.position.lerpVectors(start, target, progress));
      }
      group.visible = entry.key !== pendingKey;
      group.userData.visualSide = entry.position;
    }
    for (const [key, group] of this.squadGroups) {
      if (keep.has(key)) continue;
      this.worldRoot.remove(group);
      this.disposeVisual(group);
      this.squadGroups.delete(key);
    }
  }

  buildMemoryBoard() {
    const tune = worldTuning();
    this.boardCenterX = tune.boardX;
    this.boardCenterZ = tune.boardZ;
    for (let index = 0; index < 12; index += 1) {
      const group = new THREE.Group();
      group.position.y = .015;
      group.userData.index = index;
      group.userData.basePosition = group.position.clone();
      group.userData.recruitBusy = false;
      const topMaterial = new THREE.MeshStandardMaterial({ color: this.colors.text, roughness: .92, metalness: .02, transparent: true, opacity: .035, emissive: this.colors.text, emissiveIntensity: .01, depthWrite: false });
      const top = new THREE.Mesh(new THREE.PlaneGeometry(tune.tileWidth * tune.boardScale, tune.tileDepth * tune.boardScale), topMaterial);
      top.rotation.x = -Math.PI / 2;
      top.position.y = .004;
      top.userData.cardIndex = index;
      const outline = new THREE.LineSegments(new THREE.EdgesGeometry(top.geometry), new THREE.LineBasicMaterial({ color: this.colors.text, transparent: true, opacity: .24, depthWrite: false }));
      outline.rotation.x = -Math.PI / 2;
      outline.position.y = top.position.y + .004;
      group.add(top, outline);
      group.userData.top = top;
      group.userData.outline = outline;
      this.worldRoot.add(group);
      this.tileGroups.push(group);
      this.tileHits.push(top);
    }
    this.updateMemoryLayout(true);
  }

  updateMemoryLayout(force = false) {
    if (this.mode !== 'memory' || !this.tileGroups.length) return;
    const viewport = this.host.closest('#game-viewport') || this.host;
    const portrait = viewport.clientWidth < viewport.clientHeight;
    const columns = portrait ? 3 : 4;
    if (!force && columns === this.boardColumns) return;
    if (this.tileGroups.some(group => group.userData.recruitBusy)) {
      this.pendingBoardColumns = columns;
      return;
    }
    const settings = worldTuning();
    const rows = Math.ceil(this.tileGroups.length / columns);
    this.boardColumns = columns;
    this.memoryBoardWidth = (columns * settings.tileWidth + (columns - 1) * settings.tileGapX) * settings.boardScale;
    this.memoryBoardDepth = (rows * settings.tileDepth + (rows - 1) * settings.tileGapZ) * settings.boardScale;
    for (const group of this.tileGroups) {
      const index = group.userData.index;
      const column = index % columns;
      const row = Math.floor(index / columns);
      const position = new THREE.Vector3(
        this.boardCenterX + (column - (columns - 1) / 2) * (settings.tileWidth + settings.tileGapX) * settings.boardScale,
        .015,
        this.boardCenterZ + (row - (rows - 1) / 2) * (settings.tileDepth + settings.tileGapZ) * settings.boardScale,
      );
      group.userData.basePosition.copy(position);
      group.position.copy(position);
    }
    if (this.boardFrame) {
      this.worldRoot.remove(this.boardFrame);
      this.boardFrame.geometry.dispose();
      this.boardFrame.material.dispose();
    }
    const framePlane = new THREE.PlaneGeometry(this.memoryBoardWidth + .16 * settings.boardScale, this.memoryBoardDepth + .16 * settings.boardScale);
    const frameGeometry = new THREE.EdgesGeometry(framePlane);
    framePlane.dispose();
    this.boardFrame = new THREE.LineSegments(
      frameGeometry,
      new THREE.LineBasicMaterial({ color: this.colors.text, transparent: true, opacity: .32, depthWrite: false }),
    );
    this.boardFrame.rotation.x = -Math.PI / 2;
    this.boardFrame.position.set(this.boardCenterX, .025, this.boardCenterZ);
    this.worldRoot.add(this.boardFrame);
    for (const group of this.squadGroups.values()) {
      const target = this.squadPosition(group.userData.visualSide, group.userData.squadIndex);
      group.position.copy(target);
    }
  }

  syncMemory(view) {
    this.memoryView = view;
    this.onSelect = view.onSelect || this.onSelect;
    this.locked = !!view.locked;
    for (let index = 0; index < this.tileGroups.length; index += 1) this.syncTileState(index, view);
    this.syncSquads(view.teams || [[], []], view.homeSide ?? 0, view.pendingRecruitKey || '');
    this.renderer.domElement.setAttribute('aria-busy', String(this.locked));
    this.renderer.domElement.style.cursor = this.locked ? 'default' : 'pointer';
    this.renderNow();
  }

  prepareMemoryAssets(ids) {
    const urls = [...new Set((ids || []).map(id => {
      const creature = window.RDCreatures?.[id];
      return creature?.characterSprite || creature?.battleSpriteUrl;
    }).filter(Boolean))];
    return Promise.all(urls.map(url => new Promise(resolve => loadSpriteTexture(url, resolve, resolve))));
  }

  async animateRecruitment(cards, id, side, pendingKey, isActive, onMerged, onArrived) {
    const first = this.tileGroups[cards[0]], second = this.tileGroups[cards[1]], target = this.squadGroups.get(pendingKey);
    if (!first || !second || !target) { onMerged?.(); onArrived?.(); return; }
    const baseA = first.userData.basePosition.clone(), baseB = second.userData.basePosition.clone();
    const scaleA = first.scale.clone(), scaleB = second.scale.clone();
    const merge = new THREE.Vector3((baseA.x + baseB.x) / 2, (baseA.y + baseB.y) / 2, (baseA.z + baseB.z) / 2);
    first.userData.recruitBusy = second.userData.recruitBusy = true;
    try {
      await this.animateWorld(Tune().recruitment.spanMs, progress => {
        const shake = Math.sin(progress * Math.PI * 8) * (1 - progress) * .075;
      first.position.set(baseA.x + shake, baseA.y, baseA.z);
      second.position.set(baseB.x - shake, baseB.y, baseB.z);
        first.rotation.y = shake * .36;
        second.rotation.y = -shake * .36;
      });
      if (!isActive()) return;
      await this.animateWorld(Tune().recruitment.spanMs, progress => {
        const eased = progress;
        first.position.lerpVectors(baseA, merge, eased);
        second.position.lerpVectors(baseB, merge, eased);
        const squeeze = 1 - eased * .94;
        first.scale.set(squeeze, 1 - eased * .2, squeeze);
        second.scale.set(squeeze, 1 - eased * .2, squeeze);
      });
      if (!isActive()) return;
      onMerged?.();
      const actorHeight = Tune().world3d.characterHeight * Tune().world3d.boardCharacterScale;
      const actorGround = .025;
      const actor = this.createCharacterVisual(id, actorHeight, this.worldRoot, actorGround);
      if (!actor) { onArrived?.(); return; }
      actor.position.set(merge.x, actorGround, merge.z);
      actor.scale.setScalar(.46);
      actor.userData.recruitActor = true;
      await this.animateWorld(Tune().recruitment.spanMs, progress => {
        actor.scale.set(.46 + progress * .54, .46 + progress * .54 + Math.sin(progress * Math.PI) * .08, .46 + progress * .54);
        actor.position.y = actorGround + Math.sin(progress * Math.PI) * .2;
        this.orientVisual(actor);
      });
      if (!isActive()) { this.removeVisual(actor); return; }
      const start = actor.position.clone();
      const end = target.position.clone();
      const control = new THREE.Vector3((start.x + end.x) / 2, Math.max(start.y, end.y) + Tune().world3d.recruitLift, (start.z + end.z) / 2 + .25);
      const path = new THREE.QuadraticBezierCurve3(start, control, end);
      await this.animateWorld(Tune().recruitment.spanMs, progress => {
        actor.position.copy(path.getPoint(progress));
        const scale = 1 - progress * .26;
        actor.scale.set(scale, scale, scale);
        this.orientVisual(actor);
      });
      if (!isActive()) { this.removeVisual(actor); return; }
      target.visible = true;
      target.scale.setScalar(.82);
      this.setVisualOpacity(target, 0);
      await Promise.all([
        this.animateWorld(Tune().recruitment.spanMs, progress => {
          first.position.lerpVectors(merge, baseA, progress);
          second.position.lerpVectors(merge, baseB, progress);
          first.scale.lerpVectors(new THREE.Vector3(.06,.8,.06), scaleA, progress);
          second.scale.lerpVectors(new THREE.Vector3(.06,.8,.06), scaleB, progress);
          first.rotation.y *= 1 - progress;
          second.rotation.y *= 1 - progress;
        }),
        this.animateWorld(Tune().recruitment.spanMs, progress => {
          const settle = .82 + progress * .18 + Math.sin(progress * Math.PI) * .035;
          target.scale.setScalar(settle);
          this.setVisualOpacity(target, Math.min(1, progress * 1.5));
          this.setVisualOpacity(actor, 1 - progress);
          this.orientVisual(actor);
        }),
      ]);
      first.userData.recruitBusy = second.userData.recruitBusy = false;
      first.position.copy(baseA);second.position.copy(baseB);
      first.rotation.set(0,0,0);second.rotation.set(0,0,0);
      first.scale.set(1,1,1);second.scale.set(1,1,1);target.scale.set(1,1,1);
      this.removeVisual(actor);
      onArrived?.();
      this.renderNow();
    } finally {
      if (this.alive) {
        first.userData.recruitBusy = second.userData.recruitBusy = false;
        if (isActive() && !target.visible) target.visible = true;
        if (this.pendingBoardColumns != null) {
          this.pendingBoardColumns = null;
          this.updateMemoryLayout(true);
        }
      }
    }
  }

  setVisualOpacity(group, opacity) {
    const visual = group?.userData;
    if (visual?.spriteMaterial) visual.spriteMaterial.opacity = opacity;
    if (visual?.shadowMaterial) visual.shadowMaterial.opacity = .26 * opacity;
  }

  removeVisual(group) {
    if (!group) return;
    group.parent?.remove(group);
    this.disposeVisual(group);
  }

  disposeVisual(group) {
    group?.traverse(object => {
      object.geometry?.dispose?.();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose?.());
      }
    });
  }

  animateWorld(duration, update) {
    return new Promise(resolve => {
      if (window.RDReducedMotion?.()) {
        update(1);
        resolve();
        return;
      }
      const start = performance.now();
      const step = now => {
        if (!this.alive) { resolve(); return; }
        const progress = Math.min(1, (now - start) / duration);
        update(recruitEase(progress));
        if (progress >= 1) resolve();
        else requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  buildBattleStage() {
    const arenaRadius = Tune().world3d.arenaRadius;
    const platform = new THREE.Mesh(new THREE.CylinderGeometry(arenaRadius, arenaRadius, .12, 64), new THREE.MeshStandardMaterial({ color: this.colors.secondary, roughness: .78, metalness: .08 }));
    platform.position.y = .015;
    platform.receiveShadow = true;
    this.worldRoot.add(platform);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(arenaRadius - .3, .018, 4, 64), new THREE.MeshBasicMaterial({ color: this.colors.text, transparent: true, opacity: .24, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = .078;
    this.worldRoot.add(ring);
    this.battlePositions = [new THREE.Vector3(), new THREE.Vector3()];
    this.battleShadows = this.battlePositions.map(position => {
      const shadow = this.makeGroundShadow(Tune().world3d.characterHeight * .46, .16);
      shadow.position.copy(position);
      shadow.material.color.set(this.colors.background);
      shadow.material.opacity = .14;
      this.worldRoot.add(shadow);
      return shadow;
    });
    this.updateBattleFormation(this.host.clientWidth / Math.max(1, this.host.clientHeight));
    this.refreshBattleTargets();
  }

  updateBattleFormation(aspect) {
    if (this.mode !== 'battle' || !this.battlePositions) return;
    const tune = worldTuning();
    const portrait = aspect < WORLD_INTERNAL.battlePortraitAspect;
    const horizontal = portrait ? tune.portraitActorX : tune.battleActorX;
    const depth = portrait ? tune.portraitActorDepth : tune.battleActorZ;
    const positions = portrait
      ? [[-horizontal, .078, -depth], [horizontal, .078, depth]]
      : [[-horizontal, .078, depth], [horizontal, .078, depth]];
    this.battlePositions.forEach((position, side) => {
      position.set(...positions[side]);
      this.battleShadows[side]?.position.copy(position);
    });
  }

  makeGroundShadow(radius, opacity = .28) {
    const shadow = new THREE.Mesh(new THREE.CircleGeometry(1, 24), new THREE.MeshBasicMaterial({ color: 0x06101d, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }));
    shadow.rotation.x = -Math.PI / 2;
    shadow.scale.set(radius, radius * .48, 1);
    return shadow;
  }

  mountBattleTargets() {
    this.battleTargets = [this.host.querySelector('#f0') || this.host.querySelector('.fig.L'), this.host.querySelector('#f1') || this.host.querySelector('.fig.R')];
    this.battleTargets.forEach(target => target?.classList.add('world-character-anchor'));
    this.refreshBattleTargets();
  }

  refreshBattleTargets() {
    if (this.mode !== 'battle' || !this.host || !this.battlePositions) return;
    const width = this.host.clientWidth, height = this.host.clientHeight;
    if (!width || !height) return;
    this.battlePositions.forEach((position, side) => {
      const target = this.battleTargets?.[side];
      if (!target) return;
      const ground = position.clone().project(this.camera);
      const top = position.clone().add(new THREE.Vector3(0, Tune().world3d.characterHeight, 0)).project(this.camera);
      const x = (ground.x + 1) * width / 2;
      const y = (1 - ground.y) * height / 2;
      const projectedHeight = Math.max(36, Math.abs(y - (1 - top.y) * height / 2));
      target.style.position = 'absolute';
      target.style.left = `${x}px`;
      target.style.top = `${y}px`;
      target.style.right = 'auto';
      target.style.bottom = 'auto';
      target.style.width = `${Math.max(86, projectedHeight * 1.08)}px`;
      target.style.transform = 'translate(-50%,-100%)';
      target.style.setProperty('--world-sprite-size', `${projectedHeight * .92}px`);
      target.style.zIndex = String(5 + Math.round(ground.y * 2));
    });
  }

  updateBattle() { this.refreshBattleTargets(); }

  resize() {
    if (!this.alive || !this.host) return;
    const width = Math.max(1, this.host.clientWidth), height = Math.max(1, this.host.clientHeight);
    if (this.mode === 'memory') this.updateMemoryLayout();
    const aspect = width / height;
    this.renderer.setSize(width, height, false);
    this.camera.aspect = aspect;
    this.camera.fov = Tune().world3d.cameraFov;
    if (this.mode === 'battle') this.updateBattleFormation(aspect);
    const extent = this.mode === 'memory'
      ? Math.max(
        this.memoryBoardWidth + .2 * Tune().world3d.boardScale,
        (Tune().world3d.squadLaneX * 2 + Tune().world3d.squadSpacingX + 1.4) * Tune().world3d.boardScale,
      )
      : aspect < WORLD_INTERNAL.battlePortraitAspect
        ? Math.max(Tune().world3d.portraitActorX * 2 + Tune().world3d.characterHeight * 1.1, 7)
        : Math.max(Tune().world3d.battleActorX * 2 + Tune().world3d.characterHeight * 1.1, Tune().world3d.arenaRadius * 2 + .6);
    const cameraMargin = this.mode === 'battle'
      ? aspect < WORLD_INTERNAL.battlePortraitAspect ? 1.02 : .9
      : WORLD_INTERNAL.cameraFitMargin;
    const horizontalFit = extent / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)) * aspect * WORLD_INTERNAL.cameraDepth) * cameraMargin;
    const distance = Math.max(Tune().world3d.cameraDistance, horizontalFit);
    const centerX = this.mode === 'memory' ? this.boardCenterX : 0;
    const centerZ = this.mode === 'memory' ? this.boardCenterZ : 0;
    this.camera.position.set(centerX, distance * WORLD_INTERNAL.cameraPitch, centerZ + distance * WORLD_INTERNAL.cameraDepth);
    this.camera.lookAt(centerX, .48, centerZ + (this.mode === 'memory' ? .75 : .15));
    this.camera.updateProjectionMatrix();
    this.placeBackdrop();
    this.refreshBattleTargets();
    this.renderNow();
  }

  renderNow() { if (this.alive && this.renderer) this.renderer.render(this.scene, this.camera); }

  frame(now) {
    if (!this.alive) return;
    const elapsed = Math.min(.06, Math.max(0, (now - this.lastFrame) / 1000));
    this.lastFrame = now;
    if (!document.getElementById('app')?.classList.contains('rm') && this.snow) {
      const positions = this.snow.geometry.attributes.position;
      for (let i = 1; i < positions.array.length; i += 3) {
        positions.array[i] -= elapsed * .28;
        if (positions.array[i] < -.04) positions.array[i] = 8 + (i % 11) * .11;
      }
      positions.needsUpdate = true;
    }
    this.orientBillboards();
    this.refreshBattleTargets();
    this.renderer.render(this.scene, this.camera);
    this.frameId = requestAnimationFrame(this.frame);
  }

  orientBillboards() {
    this.worldRoot.traverse(object => {
      if (!object.userData?.sprite) return;
      const sprite = object.userData.sprite;
      const direction = this.camera.position.clone().sub(object.getWorldPosition(new THREE.Vector3()));
      sprite.rotation.y = Math.atan2(direction.x, direction.z);
    });
  }

  destroy() {
    if (!this.alive) return;
    this.alive = false;
    cancelAnimationFrame(this.frameId);
    this.resizeObserver?.disconnect();
    if (this.mode === 'memory') {
      this.renderer.domElement.removeEventListener('click', this.onCanvasClick);
      this.renderer.domElement.removeEventListener('pointermove', this.onPointerMove);
      this.renderer.domElement.removeEventListener('keydown', this.onCanvasKeyDown);
    }
    if (this.mode === 'battle') {
      this.host?.classList.remove('world-battle-stage');
      this.battleTargets?.forEach(target => target?.classList.remove('world-character-anchor'));
    }
    this.screenRoot?.classList.remove('world3d-memory', 'world3d-ready');
    this.scene.traverse(object => {
      object.geometry?.dispose?.();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose?.());
      }
    });
    this.textures.forEach(texture => texture.dispose());
    this.renderer.dispose();
    this.renderer.domElement.remove();
  }
}

Object.assign(WinterWorldScene.prototype, worldMethods);
