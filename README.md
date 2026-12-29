# Portfolio

Source of my portfolio website: https://gabriella-clairine.vercel.app

Built with React, TypeScript, Vite and Motion. Every page is rendered to static HTML at build time, and all text lives in one JSON file with a small local admin for editing it.

## Edit the content

Double-click `Admin Portofolio.cmd` (or run `npm run admin`). Edit, click **Simpan**, check with **Lihat hasil**, then **Update keduanya**. That publishes the site and updates this repository; each also has its own button, and the bar shows whether it is up to date. Hidden drafts stay local.

- All text is in `src/content.json`. Uploaded images go to `public/uploads`.
- Everything visible is editable: projects, extra pages, home layout, menu, footer, headings, colours, category names, images, CV and Google text. Only the page design itself is code.
- Uploads that no visible page uses are left out of the published site.
- Every save keeps the previous version in `content-backups` (last 50), under **Riwayat**.
- The admin runs only on this computer. It is not part of the published site.
- Rules checked before saving and building: `admin/content.mjs`. Form fields: `admin/schema.mjs`.

## Build by hand

`npm run build`, then `npx vercel deploy --prod`.
