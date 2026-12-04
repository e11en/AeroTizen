import { render } from "preact";

import type { BackgroundGraphics, BackgroundPreview } from "../contracts/backgrounds";
import type { WeatherPhotoSource } from "../contracts/status";
import type { LauncherRuntime } from "../platform/tizen/launcherRuntime";
import { createStore } from "../shared/state/createStore";

import { BackgroundLayer } from "./BackgroundLayer/BackgroundLayer";
import { BackgroundSceneView } from "./BackgroundSceneView/BackgroundSceneView";
import { artPhotoUrl, createArtPhoto } from "./createArtPhoto";
import type { BackgroundState } from "./createBackgrounds";
import { createBackgrounds } from "./createBackgrounds";
import { createWeatherPhoto, weatherPhotoUrl } from "./createWeatherPhoto";
import { PhotoView } from "./PhotoView/PhotoView";
import { probeWebGL } from "./webglParticles";

export const mountBackgrounds = (
  layer: HTMLElement,
  photoHost: HTMLElement,
  runtime: Pick<LauncherRuntime, "inputs" | "settings">,
  weather: WeatherPhotoSource,
  previous?: BackgroundState,
) => {
  let generation = 0;
  let previewBackground: BackgroundPreview | null = null;
  const status = createStore<boolean | undefined>(undefined);
  const cinemaBackdrop = createStore(false);
  const webGL: BackgroundGraphics = {
    getSnapshot: status.getSnapshot,
    subscribe: status.subscribe,
    check() {
      if (status.getSnapshot() === undefined) {
        status.set(probeWebGL(layer.ownerDocument));
      }
    },
  };
  const backgrounds = createBackgrounds({
    previous,
    webGL,
    renderState: (state) => {
      const scene = state?.current;
      render(
        state && (
          <BackgroundLayer cinemaBackdrop={cinemaBackdrop} state={state} document={layer.ownerDocument}>
            {scene && (
              <BackgroundSceneView
                key={scene.anim === "stage" ? scene.id : generation++}
                scene={scene}
                speed={state.speed}
                webGL={webGL}
                reportWebGL={status.set}
                performanceMode={runtime.settings.getSnapshot().performanceMode}
              />
            )}
          </BackgroundLayer>
        ),
        layer,
      );
    },
  });
  const photoAllowed = () => previewBackground === null && runtime.inputs.getSnapshot().playback === "idle";
  const photo = createWeatherPhoto(
    weather,
    () => photoAllowed() && runtime.settings.getSnapshot().weatherPhoto === true,
    window,
  );
  const art = createArtPhoto(() => photoAllowed() && runtime.settings.getSnapshot().artPhoto === true, window);
  const getSnapshot = () => photo.getSnapshot() ?? art.getSnapshot();
  const restoreWallpaper = () => {
    if (runtime.inputs.getSnapshot().playback !== "playing") {
      const settings = runtime.settings.getSnapshot();
      if (previewBackground?.kind === "solid") {
        backgrounds.bridge.apply("custom", settings.speed, previewBackground.colour);
      } else if (previewBackground?.kind === "gradient") {
        backgrounds.bridge.apply("custom-gradient", settings.speed, undefined, previewBackground.gradient);
      } else {
        backgrounds.bridge.apply(settings.background, settings.speed, settings.customColour, settings.customGradient);
      }
    }
  };
  const onPhotoChange = () => {
    if (!getSnapshot()) {
      restoreWallpaper();
    }
  };
  const unsubscribePhoto = photo.subscribe(onPhotoChange);
  const unsubscribeArt = art.subscribe(onPhotoChange);
  render(
    <>
      <PhotoView kind="weather" onVisible={backgrounds.bridge.suspend} photo={photo} url={weatherPhotoUrl} />
      <PhotoView kind="art" onVisible={backgrounds.bridge.suspend} photo={art} url={artPhotoUrl} />
    </>,
    photoHost,
  );
  const apply = () => {
    const previous = getSnapshot();
    photo.update();
    art.update();
    // The subscription restores the wallpaper when an active photo clears.
    if (!previous && !getSnapshot()) {
      restoreWallpaper();
    }
  };
  return {
    ...backgrounds,
    apply,
    setCinemaBackdropVisible: cinemaBackdrop.set,
    previewBackground(preview: BackgroundPreview | null) {
      previewBackground = preview;
      apply();
    },
    dispose() {
      unsubscribePhoto();
      unsubscribeArt();
      photo.dispose();
      art.dispose();
      render(null, photoHost);
      backgrounds.dispose();
    },
  };
};
