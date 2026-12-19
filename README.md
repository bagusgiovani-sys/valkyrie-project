# Project VALKYRIE

FLL Explore BIOGLOW lesson studio and planning materials for Kodecoon Setiabudi.

The current lesson studio uses React, Vite and Motion. Its entry point is `src/main.jsx`, lesson content and image mappings are in `src/data.json`, the lesson plan is in `src/plan.html`, and styles are in `src/styles.css`. Images are in `website/assets/`. The earlier static page remains at `website/index.html` as a fallback; edits there do not change the React site.

## Run locally

Install Node.js, then run:

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. To check a production build, run `npm run build` followed by `npm run preview`.

## Publish

GitHub Pages builds and publishes `dist/` through the included Actions workflow on pushes to `main`. In the repository settings, choose **GitHub Actions** as the Pages source. Netlify also runs the build and publishes `dist/`. Asset URLs are relative so the build supports a GitHub Pages project path.

The site includes team photographs supplied for Lesson 6. Review the images and repository visibility before publishing. `docs/` contains planning materials and is not included in the deployed site. The ignored `archive/` contains historical backups and source materials.
