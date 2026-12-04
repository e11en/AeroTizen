import type { PhotoWindow } from "./createPhotoSlot";
import { createPhotoSlot } from "./createPhotoSlot";

// Public-domain works from the Art Institute of Chicago, ordered to alternate moods; see assets/art/CREDITS.md.
export const ART_PIECES = [
  "turner-mussooree",
  "whistler-nocturne-southampton",
  "inness-sunlit-valley",
  "monet-water-lily-pond",
  "shen-zhou-clouds-over-the-river",
  "inness-threatening",
  "corot-landscape",
  "kensett-near-newport",
  "wen-zhengming-autumn-mountains",
  "whistler-nocturne-thames",
  "cozens-valley-of-the-eisak",
  "monet-waterloo-bridge",
  "ruskin-mont-saleve",
  "dupre-barks-before-the-storm",
  "hassam-saint-cloud",
  "sisley-seine-at-port-marly",
  "girtin-boatyard-at-an-estuary",
  "whistler-coast-scene",
  "inness-delaware-valley",
  "monet-poppy-field",
  "girtin-warwick-castle",
  "inness-a-marine",
  "constable-landscape-with-cottages",
  "girtin-saint-catherines-hill",
  "whistler-nocturne-venice",
  "corot-lake-nemi",
  "monro-villa-negroni",
  "inness-home-of-the-heron",
  "vuillard-window-over-the-woods",
  "frisius-mountainous-landscape",
  "whistler-violet-and-silver-sea",
  "inness-twilight-in-italy",
  "murray-lake-como",
  "israels-mother-and-child-on-a-seashore",
  "fromentin-on-the-nile",
  "hiroshige-mishima-morning-mist",
  "lear-la-piana",
] as const;

export type ArtPiece = (typeof ART_PIECES)[number];

export const ART_ROTATION_MS = 15 * 60000;

export const artPhotoUrl = (piece: ArtPiece) => `assets/art/${piece}.jpg`;

// Clock-based so every launch shows the same piece for the current period without saved state.
export const artPieceAt = (now: number): ArtPiece | null => {
  if (!Number.isFinite(now)) {
    return null;
  }
  const period = Math.floor(now / ART_ROTATION_MS);
  const count = ART_PIECES.length;
  return ART_PIECES[((period % count) + count) % count];
};

export const createArtPhoto = (enabled: () => boolean, browser: PhotoWindow) =>
  createPhotoSlot<ArtPiece>({ pick: () => artPieceAt(browser.Date.now()), url: artPhotoUrl }, enabled, browser);
