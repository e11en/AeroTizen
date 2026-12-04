import { useLayoutEffect } from "preact/hooks";

import { useStore } from "../../shared/hooks/useStore";
import type { Store } from "../../shared/state/createStore";

import styles from "./PhotoView.module.css";

interface Props<Scene extends string> {
  kind: "weather" | "art";
  onVisible(): void;
  photo: Store<Scene | null>;
  url(scene: Scene): string;
}

export const PhotoView = <Scene extends string>({ kind, onVisible, photo, url }: Props<Scene>) => {
  const scene = useStore(photo);
  useLayoutEffect(() => {
    if (scene) {
      onVisible();
    }
  }, [onVisible, scene]);
  return (
    scene && (
      <div
        class={styles.photo}
        data-photo={kind}
        data-photo-scene={scene}
        style={{ backgroundImage: `url("${url(scene)}")` }}
      />
    )
  );
};
