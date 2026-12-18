# Project VALKYRIE

FLL Explore BIOGLOW lesson studio and planning materials for Kodecoon Setiabudi.

## Folder guide

- `website/` is the current static website. `website/index.html` contains the lesson studio and its lesson plan; `website/assets/` holds the images used by the studio.
- `docs/` contains the project brief and lesson-planning documents.
- `archive/` holds the original embedded-image website, earlier versions, working scripts, source PDFs, generated exports, and the older Netlify snapshot. It remains on this computer and is excluded from Git by default. Historical scripts and snapshots refer to the old folder layout and are not the current publishing workflow.

## Open the website locally

Open `website/index.html` in a browser. Alternatively, from the repository root run:

```sh
python -m http.server 8000 --directory website
```

Visit `http://localhost:8000/`. There is no install or build step. Edit the lesson content in `website/index.html`; keep its `assets/` folder beside it. The archived original is a backup, not the current website.

## Publish

Push this repository to GitHub and enable GitHub Pages with **GitHub Actions** as the source. The included workflow publishes only `website/` when changes are pushed to `main`, or can be run manually. For Netlify, `netlify.toml` selects the same publish directory.

The website includes team photographs supplied for Lesson 6. Review the images and choose the repository's visibility before publishing. `docs/` is part of the repository but is not included in the deployed site.

## Repository notes

The archive is intentionally ignored to keep large duplicate exports, old builds, and source material out of the repository. It is still present locally; copy anything needed into a tracked location deliberately. The website images were extracted from the original HTML without changing their image bytes.
