import type { PhotoWindow } from "./createPhotoSlot";
import { createPhotoSlot } from "./createPhotoSlot";

// Public-domain works from the Art Institute of Chicago; see assets/art/CREDITS.md.
export const ART_PIECES = [
  "monet-water-lily-pond",
  "hiroshige-inokashira-snow",
  "inness-home-of-the-heron",
  "whistler-nocturne-southampton",
  "monet-stacks-of-wheat-summer",
  "hiroshige-mishima-morning-mist",
  "corot-landscape",
  "kensett-near-newport",
  "turner-sunset-and-moonrise",
  "pissarro-marne-in-winter",
  "inness-catskill-mountains",
  "monet-stacks-of-wheat-autumn",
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
