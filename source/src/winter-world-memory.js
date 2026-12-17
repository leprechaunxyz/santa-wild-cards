import * as THREE from 'three';

export const worldMethods = {
  bindEvents() {
    if (this.mode !== 'memory') return;
    const canvas = this.renderer.domElement;
    this.onCanvasClick = this.onCanvasClick.bind(this);
    this.onPointerMove = this.onPointerMove.bind(this);
    this.onCanvasKeyDown = this.onCanvasKeyDown.bind(this);
    canvas.addEventListener('click', this.onCanvasClick);
    canvas.addEventListener('pointermove', this.onPointerMove);
    canvas.addEventListener('keydown', this.onCanvasKeyDown);
    canvas.setAttribute('role', 'grid');
    canvas.setAttribute('aria-keyshortcuts', 'ArrowLeft ArrowRight ArrowUp ArrowDown Enter');
  },

  raycastTile(event) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (!rect.width || !rect.height) return -1;
    this.pointer.set(((event.clientX - rect.left) / rect.width) * 2 - 1, -((event.clientY - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(this.pointer, this.camera);
    return this.raycaster.intersectObjects(this.tileHits, false)[0]?.object?.userData?.cardIndex ?? -1;
  },

  onCanvasClick(event) {
    if (this.locked) return;
    const index = this.raycastTile(event);
    if (index >= 0) {
      this.focusIndex = index;
      this.onSelect?.(index);
    }
  },

  onPointerMove(event) {
    const index = this.raycastTile(event);
    this.renderer.domElement.style.cursor = index >= 0 && !this.locked ? 'pointer' : 'default';
    if (index === this.hoveredIndex) return;
    this.hoveredIndex = index;
    if (this.memoryView) this.syncMemory(this.memoryView);
  },

  onCanvasKeyDown(event) {
    const columns = this.boardColumns || 4;
    const row = Math.floor(this.focusIndex / columns);
    const column = this.focusIndex % columns;
    const moves = {
      ArrowLeft: column > 0 ? this.focusIndex - 1 : this.focusIndex,
      ArrowRight: column < columns - 1 ? this.focusIndex + 1 : this.focusIndex,
      ArrowUp: row > 0 ? this.focusIndex - columns : this.focusIndex,
      ArrowDown: this.focusIndex + columns < 12 ? this.focusIndex + columns : this.focusIndex,
    };
    if (Object.hasOwn(moves, event.key)) {
      event.preventDefault();
      this.focusIndex = moves[event.key];
      this.hoveredIndex = this.focusIndex;
      if (this.memoryView) this.syncMemory(this.memoryView);
    } else if ((event.key === 'Enter' || event.key === ' ') && !this.locked) {
      event.preventDefault();
      this.onSelect?.(this.focusIndex);
    }
  },

  orientVisual(group) {
    const sprite = group?.userData?.sprite;
    if (!sprite) return;
    const point = group.getWorldPosition(new THREE.Vector3());
    const directionX = this.camera.position.x - point.x;
    const directionZ = this.camera.position.z - point.z;
    sprite.rotation.y = Math.atan2(directionX, directionZ);
  },

  rebindBattle(host) {
    if (!host) return;
    if (host === this.host) {
      this.mountBattleTargets();
      this.resize();
      return;
    }
    this.resizeObserver?.disconnect();
    this.battleTargets?.forEach(target => target?.classList.remove('world-character-anchor'));
    this.host?.classList.remove('world-battle-stage');
    this.host = host;
    this.host.classList.add('world-battle-stage');
    this.screenRoot = host.closest('.scr');
    this.screenRoot?.classList.add('world3d-ready');
    host.prepend(this.renderer.domElement);
    this.resizeObserver?.observe(host);
    this.mountBattleTargets();
    this.resize();
  },

};
