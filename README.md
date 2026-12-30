# Garden Agencies Private Limited

[Visit the website](https://helloleonidadecode-design.github.io/garden-agencies/)

This is the source for the Garden Agencies website on GitHub Pages. The default branch includes the generated pages and media alongside the editable templates. GitHub Pages serves only the `docs` directory on the `garden-pages` branch.

## Build and verify

Use Node.js 22 or newer and Python 3. Run the following from the repository root.

```sh
npm ci --ignore-scripts --no-fund --no-audit
npm run build
npm test
```

Edit `build.py` for page templates, business details and contact settings. The service guides and FAQ content are in `service_copy.py`. The browser scripts and stylesheet are local files. Rebuild after edits to keep integrity hashes, canonical links and asset versions current.

## Homepage

The silent 14-second animation shows silica sand, a silicon crystal, a patterned wafer, a die and a packaged chip with the Garden Agencies mark etched into its lid. `formation.mjs`, `hero-film.mjs` and `viewport.mjs` coordinate playback, scrolling, reduced motion and keyboard navigation. Both film sizes have 337 frames at 24 fps. The individual stills provide a fallback. The wafer close-up plays on request.

## Enquiries

Send enquiry posts directly to the existing Garden Agencies enquiry service. GitHub Pages serves the form and never stores the submissions. Email drafts, WhatsApp and Copy enquiry remain available. Never commit customer records or credentials to this repository.

## Release

After tests pass, copy the HTML, CSS, JS, web fonts, images, MP4s, robots.txt, sitemap.xml and Inter licence together to `docs/` on `garden-pages`. Keep the existing `.nojekyll` file. Check the Pages workflow for a successful deployment before verifying the public URL.
