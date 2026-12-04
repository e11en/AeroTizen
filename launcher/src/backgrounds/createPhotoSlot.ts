import { createStore } from "../shared/state/createStore";

export type PhotoWindow = Pick<Window & typeof globalThis, "Date" | "Image" | "setInterval" | "clearInterval"> & {
  document: Pick<Document, "hidden" | "addEventListener" | "removeEventListener">;
};

export interface PhotoSource<Scene extends string> {
  // Returns the scene to show now, or null for the regular wallpaper.
  pick(): Scene | null;
  // Optional push updates in addition to the periodic recheck.
  subscribe?(listener: () => void): () => void;
  url(scene: Scene): string;
}

const PHOTO_RECHECK_MS = 60000;

// Loads one full-screen photo at a time and publishes a scene only after its image has loaded.
export const createPhotoSlot = <Scene extends string>(
  source: PhotoSource<Scene>,
  enabled: () => boolean,
  browser: PhotoWindow,
) => {
  const { document } = browser;
  const { getSnapshot, set, subscribe } = createStore<Scene | null>(null);
  let failed: Scene | null = null;
  let pending: { scene: Scene; image: HTMLImageElement } | undefined;
  let timer: number | undefined;

  const cancelImage = () => {
    if (pending) {
      pending.image.onload = null;
      pending.image.onerror = null;
      pending = undefined;
    }
  };
  const stop = () => {
    cancelImage();
    browser.clearInterval(timer);
    timer = undefined;
  };
  const load = (next: Scene | null) => {
    if (pending && next === pending.scene) {
      return;
    }
    cancelImage();
    if (!next) {
      failed = null;
      set(null);
      return;
    }
    if (next === getSnapshot() || next === failed) {
      return;
    }
    const image = new browser.Image();
    pending = { scene: next, image };
    const complete = (loaded: boolean) => {
      if (!pending || pending.image !== image) {
        return;
      }
      cancelImage();
      if (enabled() && !document.hidden) {
        failed = loaded ? null : next;
        set(loaded ? next : null);
      }
    };
    image.onload = () => complete(true);
    image.onerror = () => complete(false);
    image.src = source.url(next);
  };
  const update = () => {
    const show = enabled();
    if (!show || document.hidden) {
      stop();
      if (!show) {
        load(null);
      }
      return;
    }
    if (!timer) {
      timer = browser.setInterval(update, PHOTO_RECHECK_MS);
    }
    load(source.pick());
  };
  const unsubscribe = source.subscribe ? source.subscribe(update) : () => undefined;
  document.addEventListener("visibilitychange", update);
  return {
    getSnapshot,
    subscribe,
    update,
    dispose() {
      unsubscribe();
      document.removeEventListener("visibilitychange", update);
      stop();
    },
  };
};
