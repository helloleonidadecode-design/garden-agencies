# Garden Agencies Private Limited

Corporate website for a Mumbai trading and industrial sourcing company. The homepage introduces the company and links to dedicated pages for imports and exports, semiconductors, metals, machinery and business advisory.

## Publishing

The static files at the repository root are ready for GitHub Pages. Use the main branch and the root folder. The page URLs in the sitemap, canonical tags, social metadata and JSON-LD use the garden-agencies project path.

## Enquiries

The form prepares a draft in the visitor’s mail app. The visitor can also copy their enquiry and use the listed contact details. The site does not save submissions.

## Assets

Images are illustrative. The semiconductor artwork does not identify a specific product or imply a stock offer. The locally hosted Inter font is distributed under the SIL Open Font License in inter-OFL.txt.

## Sand to chip

The homepage plays an illustrative sequence from silica sand to a patterned silicon wafer, a single die and a packaged chip. Three.js supplies the scene geometry and WebGL renderer. GSAP controls assembly and timing. Where WebGL is unavailable, a canvas renderer projects the same scene. The sequence pauses out of view, respects reduced motion and can be replayed.

The static release includes the compiled script and requires no installation. To edit the animation, change `formation.mjs` or the procedural textures in `surfaces.mjs`. Rebuild with Node.js from this directory.

```sh
npm install --no-save --no-package-lock three@0.160.1 gsap@3.13.0 esbuild@0.25.12
node bundle.mjs
```

Three.js is provided under the MIT licence. GSAP is subject to the [GSAP Standard License](https://gsap.com/standard-license). Both libraries are included in the local bundle with their notices.

### Rendering

`package-model.mjs` builds a bevelled package with 192 bent leads, 120 wire bonds and a patterned die. Standard and physical materials distinguish gold, ceramic, brushed metal and iridescent silicon. A generated studio environment supplies reflections where floating-point rendering is supported.

`optics.mjs` handles the wafer particles, the light travelling along the wires, depth-based ambient occlusion, selective bloom and colour grading. WebGL 2 draws these passes only while the scene changes. Browsers without WebGL 2 use canvas projection, baked shading and a lighter glow pass. With reduced motion enabled the finished chip is shown first.

After rebuilding the public bundle, update the `formation.js?v=` value in `index.html` to refresh cached scripts on GitHub Pages.
