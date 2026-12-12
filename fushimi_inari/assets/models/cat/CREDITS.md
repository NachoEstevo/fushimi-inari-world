# Mugi station cat

- Original model: **Cat**, by **byzmod3d**.
- Original author publication: [Low Poly Animal Pack (WIP), OpenGameArt](https://opengameart.org/content/low-poly-animal-pack-wip), published May 12, 2026. The author identifies the cat as complete in the May 14 comment.
- Downloaded directly from the author's attached [cat_news_0.blend](https://opengameart.org/sites/default/files/cat_news_0.blend) on October 28, 2026.
- License: **CC0 1.0 Universal**, explicitly stated in the publication and attribution notice. [Public domain dedication](https://creativecommons.org/publicdomain/zero/1.0/).
- Original source SHA-256: `f105013b2fc013dd950510e3dcba6e21b3cc6643bd3c987f7bc550e6b210bc69`.

The first local adaptation used the original head and replaced the body with a continuous seated coat, folded hindquarters and separate wrists. The December 2026 revision adds an original sculpted head, tapered whiskers, an articulated pair of ears, a blinkable iris and lid, a fuller silver tabby coat and a ringed tail. All shading is baked into vertex colours. The seated animal faces -Z and is about 0.35 m tall. Sitting proportions were checked against [Dcoetzee's own-work photograph, released into the public domain](https://commons.wikimedia.org/wiki/File:Tabby_kitten_sitting.jpg).

The source contains no skeleton or animation clips. The local adaptation adds a 28-joint skin with separate elbows, carpi, stifles and hocks, one blink morph target and four authored clips including an 18-second quiet idle with independent attention/ear events, a deliberate paw gesture, greeting/sniffing, and relaxed petting with separate paw adjustments. Paw inverse kinematics are baked offline; runtime only blends clips. The tail belongs to the pelvis, and an independent gaze joint keeps camera tracking separate from the authored motion. Mugi looks up from the seat as a visitor approaches and tilts its head during the greeting. Animation and interaction lifetimes share one active clock so menus cannot cut a gesture short.

The shipped `Mugi.glb` occupies 484,924 bytes. Lossless gzip transport uses 144,932 bytes. The single skinned primitive has 6,392 triangles, 3,357 vertices, one material and zero image textures. Its SHA-256 is `604972a81e13ee1e8a07b1a33b171adafb8e16d0a1f9dbf422c4bd89263342ff`.

## Rebuilding the December revision

The offline sculpt in `scripts/cat` uses the October seated adaptation as its input. The script verifies the input GLB's SHA-256 (`186f5dba16f9d5d766c0e8b025295f52157e075a0fa4369a5050d2a2b0b53d23`) before processing the body. Run these commands in the repository root to rebuild both transport files into a temporary directory.

```sh
out="$(mktemp -d)"
git show 8d441046075dee78ed7e16a1bf96460ba0990449:fushimi_inari/assets/models/cat/Mugi.glb > "$out/seated.glb"
node fushimi_inari/scripts/cat/export.mjs "$out/seated.glb" "$out/Mugi.glb"
```

The local adaptation is also dedicated to the public domain under CC0 1.0.
