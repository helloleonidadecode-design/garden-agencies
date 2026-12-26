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
npm ci --ignore-scripts
npm test
```

Three.js is provided under the MIT licence. GSAP is subject to the [GSAP Standard License](https://gsap.com/standard-license). Both libraries are included in the local bundle with their notices.

### Rendering

`package-model.mjs` builds a bevelled package with 192 bent leads, 120 wire bonds and a patterned die. Standard and physical materials distinguish gold, ceramic, brushed metal and iridescent silicon. A generated studio environment supplies reflections where floating-point rendering is supported.

`optics.mjs` handles the wafer particles, the light travelling along the wires, depth-based ambient occlusion, selective bloom and colour grading. WebGL 2 draws these passes only while the scene changes. Browsers without WebGL 2 use canvas projection, baked shading and a lighter glow pass. With reduced motion enabled the finished chip is shown first.

## Release checks

Use `npm run build` after changing the animation. In the source checkout, run `python3 build.py` to regenerate HTML, integrity values, hosting rules and sitemap, then `python3 verify.py` to test internal references. The Pages repository contains the generated pages. If you edit the flat release directly, refresh the asset query string (first 12 hex digits of SHA-256) and integrity attribute (base64 SHA-384) wherever each changed script or stylesheet is referenced. Upload the pages and assets together.

Run `npm test` from either layout before publishing. It compares a clean in-memory bundle with the committed script, checks local assets and their integrity, and verifies privacy links, the content policy and the initial homepage size. The read-only verification workflow runs on main branch pushes. It does not replace deployment checks.

## Browser protections

The HTML sets a restrictive content policy and a no-referrer policy. External scripts and stylesheets use integrity attributes. JavaScript hides the enquiry form in a third-party frame and provides a standalone link. On GitHub Pages these controls cannot enforce the full HTTP policy.

The `_headers` file is for static hosts that support this format. GitHub Pages ignores it. To activate the full controls, configure a compatible HTTPS origin or proxy with these rules. Stage the policy in report-only mode first, verify the chip, logo, email draft, copy fallback and service photos, then enforce it. Check the HTTPS responses for all seven pages, including frame-ancestors, X-Frame-Options and X-Content-Type-Options. Keep the existing Pages URL as canonical unless the public address actually changes.

The enquiry privacy notice is linked at the form and in every footer. Update it whenever email handling, hosting or tracking changes.
