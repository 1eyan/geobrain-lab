# GeoBrain Research Group

## Partner preview

Push changes to `demo` and check the **Demo review** workflow. The public
[English](https://geobrain-lab-demo.mossy-ox-7319.chatgpt.site/en/) and
[Chinese](https://geobrain-lab-demo.mossy-ox-7319.chatgpt.site/zh/) previews
are accessible without sign-in. Never include confidential material.

The build validates the site and records the diff against the merge base
with main. The publish job writes only the built files to `demo-dist`.
The Sites Worker reads the release pointer and serves the pinned build
from GitHub. Allow a few minutes for caches. Check `/demo-version.json`
for the source SHA. A failed verification can occur after publication.
If the preview is unavailable, check the workflow and GitHub raw file
availability. The demo build includes a second path for each local image.
If one image fails to load, the browser tries that path once from the
same release. Production builds do not include this fallback. Do not edit
the generated branch directly.

Run `npm run changes` after fetching origin for the cumulative diff.
After partner approval, review the demo-to-main pull request and merge
only when authorized. Production deployment stays on main.

A bilingual static academic website for the GeoBrain research group, built with Astro and deployed with GitHub Pages.

## Local development

```bash
npm install
npm run dev:live
```

The live server opens a browser and listens on the local computer only.
Keep it running while editing. Start on [Home](http://127.0.0.1:4321/zh/)
or [People](http://127.0.0.1:4321/zh/people/). Styles update in place and
Astro refreshes affected pages when needed. Check the terminal for the actual
port if 4321 is busy. Run `npm run dev:live -- --no-open` to skip opening
a tab, or `npm run dev` for Astro's standard toolbar. Local edits stay local
until a push to `demo`.

The site follows the system theme until a user picks light or dark.
Switching languages preserves the current page, filters and section.
People opens with an arc of portraits. Drag the arc, use the arrow keys
or select a neighbour to bring someone forward. The center portrait links
to their profile. The carousel changes every 5.5 seconds and Spotlight
every 8 seconds. Manual selection pauses rotation. The play button resumes
it. Reduced motion starts paused.

Append `?view=carousel`, `?view=spotlight` or `?view=list` to either language's
People URL to share a specific layout. A link with a view overrides the
browser's saved layout for that visit. Switching layouts keeps the current
member and updates the link.

## Content maintenance

- Team, research-area and project records live in `src/data/site.ts`.
- Verified publications live in `src/content/publications/`.
- Bilingual news records live in `src/content/news/`.
- Missing member profiles and paper repositories can be submitted through `content-supplement.json`.
- `npm run build` validates schemas, member references, bilingual routes and deployment-safe links.

### Updating the starter handbook

The handbook is published only as the encrypted asset `public/guides/geophysics-ai-onboarding.enc`. Keep the source PDF outside the repository and generate a replacement locally:

```powershell
$env:GEOBRAIN_GUIDE_PASSWORD='your-password'
npm run encrypt:guide -- 'C:\path\to\updated-handbook.pdf'
Remove-Item Env:GEOBRAIN_GUIDE_PASSWORD
```

Commit the updated `.enc` file to `main`; GitHub Pages will validate and republish it automatically. Never place the unencrypted PDF under `public/` or commit it to the repository. The password is not stored in the site source: the browser derives a key from the entered password and decrypts the guide locally.

Replace `public/guides/geophysics-ai-onboarding-cover.png` as well whenever the cover design changes.

Security note: this provides encrypted static access, but a weak password can still be guessed offline. Earlier repository commits that contained an unencrypted PDF must be removed from Git history before the document should be considered confidential.

### Updating member photos

- Use a square JPG or PNG, at least 600 × 600 px, with the member's permission or an official reusable source.
- Follow the stable filenames listed in `content-supplement.json`, for example `public/member-photos/qi-liu.webp`.
- Record the official source or `member-provided` in `photoSource`; ambiguous search-result images are not accepted.
- Add the relative filename and source to the corresponding member record in `src/data/site.ts`. The existing name avatar remains the safe fallback until both fields are present.

Publication discovery may begin with Google Scholar or ResearchGate, but every entry must retain an authoritative verification source such as an institutional profile, DOI publisher page, ORCID record or arXiv author record.

## Brand assets

- `public/geobrain-logo.jpg` is the group mark supplied by the website owner and is used for every GeoBrain brand instance.
- `public/pku-emblem.png` comes from the official Peking University Visual Identity Management Office download center.
- `public/hit-emblem.png` comes from the official Harbin Institute of Technology emblem page.
- `public/jianwei-ma.jpg` is self-hosted from Professor Jianwei Ma's official Peking University faculty profile.
- `public/member-photos/` contains authorized team portraits matched by name from SeismicBench's `public/team/` source directory and optimized as WebP for the site.
- SeismicBench retains its own project identity inside the featured-project section.
- The official model and dataset organization is `https://huggingface.co/GeoBrain`.
