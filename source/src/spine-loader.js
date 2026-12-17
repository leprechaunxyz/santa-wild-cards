let spineLoadPromise = null;

export function ensureSpineRuntime() {
  if (window.RDSpine && window.RDCollectionSpine) return Promise.resolve(true);
  if (!spineLoadPromise) {
    spineLoadPromise = import('./spine-runtime.js')
      .then(() => !!(window.RDSpine && window.RDCollectionSpine))
      .catch(error => {
        window.dispatchEvent(new ErrorEvent('error', { message: `Character animation runtime failed to load: ${error.message}` }));
        return false;
      });
  }
  return spineLoadPromise;
}

window.ensureSpineRuntime = ensureSpineRuntime;
