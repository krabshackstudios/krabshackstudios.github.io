# Krab Shack Studios site

Plain static site: HTML, CSS, a little JS. No build step, no dependencies, no paid tools or fonts.

- Preview locally: `python3 -m http.server 8080` in this folder, then open http://localhost:8080
- Deploy: repo `krabshackstudios/krabshackstudios.github.io`, GitHub Pages from `main` / (root). Needs the repo to be public on the free plan.
- `tools/make_assets.py` regenerates the optimized images and font subsets from the game folders on the build box. It is not needed to host the site.

## Before it goes public
1. Done: `og:image`, `og:url` and canonical point at https://krabshackstudios.github.io/.
2. `404.html` home link is `/`, which is right for the root user site.
3. Colony Golf GitHub link points at the krabshackgames org (public repo).

## Rules this site follows
Studio name is "Krab Shack Studios" (the umbrella brand); "Krab Shack Games" is the games label under it. Founder is just "Krab". No real name, last name, location, or personal social handles. No stats we can't verify. Only link public pages (no private drafts).

## Security policy
Each HTML page has a Content Security Policy in a meta tag. If you edit an inline script or style block in any page, update its SHA-256 hash in that page's policy. Keep other styles in the stylesheet rather than inline style attributes.
