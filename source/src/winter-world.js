import { WinterWorldScene } from './winter-world-core.js';

let activeWorld = null;

function mountMemory(host, view) {
  activeWorld?.destroy();
  activeWorld = null;
  if (!host) return false;
  try {
    activeWorld = new WinterWorldScene(host, 'memory');
    activeWorld.syncMemory(view);
    return true;
  } catch (error) {
    activeWorld?.destroy();
    activeWorld = null;
    host.querySelector('.winter-world-canvas')?.remove();
    host.closest('.scr')?.classList.remove('world3d-ready', 'world3d-memory');
    window.dispatchEvent(new ErrorEvent('error', { message: `3D winter world failed to initialize: ${error.message}` }));
    return false;
  }
}

function mountBattle(host) {
  if (!host) return false;
  if (activeWorld?.mode === 'battle') {
    activeWorld.rebindBattle(host);
    return true;
  }
  activeWorld?.destroy();
  activeWorld = null;
  try {
    activeWorld = new WinterWorldScene(host, 'battle');
    return true;
  } catch (error) {
    activeWorld?.destroy();
    activeWorld = null;
    host.querySelector('.winter-world-canvas')?.remove();
    host.classList.remove('world-battle-stage');
    window.dispatchEvent(new ErrorEvent('error', { message: `3D battle world failed to initialize: ${error.message}` }));
    return false;
  }
}

function unmount() {
  activeWorld?.destroy();
  activeWorld = null;
}

window.WinterWorld = {
  mountMemory,
  mountBattle,
  prepareMemoryAssets: ids => activeWorld?.mode === 'memory' ? activeWorld.prepareMemoryAssets(ids) : Promise.resolve([]),
  updateMemory: view => activeWorld?.mode === 'memory' ? (activeWorld.syncMemory(view), true) : false,
  updateBattle: () => activeWorld?.mode === 'battle' ? activeWorld.updateBattle() : false,
  animateRecruitment: (...args) => activeWorld?.mode === 'memory' ? activeWorld.animateRecruitment(...args) : null,
  isMemoryActive: () => activeWorld?.mode === 'memory' && activeWorld.alive,
  isBattleActive: () => activeWorld?.mode === 'battle' && activeWorld.alive,
  unmount,
};
