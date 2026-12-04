const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const { loadTypeScript } = require("./helpers/load_typescript.cjs");
const { ART_PIECES, ART_ROTATION_MS, artPhotoUrl, artPieceAt, createArtPhoto } = loadTypeScript(
  "launcher/src/backgrounds/createArtPhoto.ts",
);
const root = path.join(__dirname, "..");

test("every art piece is bundled and credited", () => {
  const credits = fs.readFileSync(path.join(root, "launcher/assets/art/CREDITS.md"), "utf8");
  for (const piece of ART_PIECES) {
    assert.ok(fs.existsSync(path.join(root, "launcher", artPhotoUrl(piece))), piece);
    assert.ok(credits.includes(`\`${piece}.jpg\``), piece);
  }
  assert.equal(new Set(ART_PIECES).size, ART_PIECES.length);
});

test("pieces rotate per period, wrap around and reject invalid clocks", () => {
  const start = 1000 * ART_ROTATION_MS * ART_PIECES.length;
  assert.equal(artPieceAt(start), ART_PIECES[0]);
  assert.equal(artPieceAt(start + ART_ROTATION_MS - 1), ART_PIECES[0]);
  assert.equal(artPieceAt(start + ART_ROTATION_MS), ART_PIECES[1]);
  assert.equal(artPieceAt(start - ART_ROTATION_MS), ART_PIECES[ART_PIECES.length - 1]);
  assert.equal(artPieceAt(-1), ART_PIECES[ART_PIECES.length - 1]);
  assert.equal(artPieceAt(NaN), null);
});

test("the slot shows the next piece after the rotation period and stops when disabled", () => {
  const images = [];
  const timers = new Map();
  let id = 0;
  let now = 0;
  let enabled = true;
  const photo = createArtPhoto(() => enabled, {
    document: { hidden: false, addEventListener() {}, removeEventListener() {} },
    Date: { now: () => now },
    Image: function () {
      images.push(this);
    },
    setInterval(fn, ms) {
      timers.set(++id, { fn, ms });
      return id;
    },
    clearInterval(key) {
      timers.delete(key);
    },
  });
  photo.update();
  images[0].onload();
  assert.equal(photo.getSnapshot(), ART_PIECES[0]);
  assert.equal(images[0].src, artPhotoUrl(ART_PIECES[0]));
  now = ART_ROTATION_MS;
  [...timers.values()][0].fn();
  images[1].onload();
  assert.equal(photo.getSnapshot(), ART_PIECES[1]);
  enabled = false;
  photo.update();
  assert.equal(photo.getSnapshot(), null);
  assert.equal(timers.size, 0);
  photo.dispose();
});
