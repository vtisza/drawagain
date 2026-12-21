# Draw Again

Free printable bilateral drawing practice in 137 language options. The site uses the first supported browser language and falls back to English. Choose a language in the header or workbook form to share a localized URL such as `?lang=fr#create`. No registration, analytics, backend or external runtime dependencies. The materials supplement professional rehabilitation. Ask a rehabilitation specialist about suitability and difficulty.

Only the selected translation is fetched at startup. The browser keeps loaded dictionaries in memory for the lifetime of the page, including across workbook and library navigation. If a translation request fails, Draw Again tries English. If both requests fail, retrying preserves the workbook settings.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` and open the local address it prints. Run `npm test` for generator and PDF checks. Run `npm run build` for type checking and static output in dist. Use `npx vite preview` to serve the build over HTTP.

Optional browser smoke test on Linux with Chromium installed at /usr/bin/chromium and Vite running on localhost port 5173: run `node check.mjs`. It writes a screenshot and sample PDFs to the system temporary directory.

## Regional language checks

Start the production build with `npx vite preview --host 127.0.0.1 --port 4176` after building, then run `node regional-check.mjs` with Chromium installed. This checks localized mobile downloads for the 37 latest additions and the existing regional test set. Sample PDFs are saved under the system temporary directory. With the same preview running, use `node translation-check.mjs` to verify initial requests, caching, fallback, retry and PDF export with the HTTP cache disabled.

Arabic, Persian, Dari, Hebrew, Sorani Kurdish, Pashto, Urdu, Sindhi and Uyghur use right-to-left navigation while the exercise paths keep their original orientation. For the languages mapped in `scripts.ts`, the browser shapes text with bundled Noto fonts and prints the localized blocks as high-resolution images. These blocks cannot be selected as PDF text. The same instructions are available as accessible HTML on the website. The exercises remain vector drawings. Use a current browser with Intl.Segmenter support. Translations are drafts pending review by fluent speakers.

Use `?lang=zh-Hant` for Traditional Chinese or `?lang=yue` for Cantonese. Chinese locales for Taiwan, Hong Kong and Macau default to Traditional Chinese unless Simplified is requested explicitly. Punjabi uses Gurmukhi, Mongolian uses Cyrillic, and Uzbek and Montenegrin use Latin script. The Quechua, Aymara, Guaraní and Nahuatl translations are starting points for local review. They do not cover every regional variety.

## GitHub Pages

Put the contents of this folder at the root of a public GitHub repository. Select GitHub Actions under Settings → Pages → Build and deployment. Push to main or run the workflow manually on main. Pull requests build and test without deploying. The workflow supplies VITE_REPO for the contribution link. Set this variable to your repository URL when building elsewhere. The link is omitted when unset. All paths are relative and routes use URL fragments.

## Contributing

Fork the repository, use a topic branch and submit a pull request with your test results. Read [the design decision](ARCHITECTURE.md). Add exercise keys and generators in geometry.ts, card illustrations in main.tsx, names and short tips in each dictionary, and coverage in test.ts.

### Pictures

Picture exercises (animals, nature, objects) are hand-drawn outlines in `pictures.ts`. Each picture has three layers of SVG path data: the outline shown at every difficulty, then details added at intermediate and advanced. Start each stroke at the top or outer side, because the start dot goes there. Keep the beginner layer to one or two strokes and avoid tiny details. The tests reject very short strokes. Pictures are scaled to fit the left half of the page and mirrored for the right hand. To add a picture, append it to an existing group. No translation is needed, because pages show the group name and a shared tip. In a workbook, each group shuffles its pictures with the seed and shows every picture once before repeating. In the library, a group page lets you browse its pictures and print one.

New kinds of task go in `exercises.ts`. Add a key to `kinds`, return the page paths from `sheetPaths`, and add a name and tip to every dictionary. Keep drawings inside the 100 by 120 coordinate area. Reproduce a workbook with the same seed, ordered categories, difficulty and page count. The generator cycles through categories, starting with the first selected. Check both paper formats with enlarged text.

Copy `locales/en.json` to a new file in the same folder using a BCP 47 language tag, such as `locales/cy.json`. Translate all values, preserving keys and array order. Vite discovers these files automatically. Check that the local fonts support the script, verify PDF layout and test keyboard navigation. New writing systems may require additional fonts or text shaping.

## Rights

Software uses [PolyForm Noncommercial 1.0.0](LICENSE). See [materials licensing and the paid healthcare session exception](LICENSE-CONTENT.md) for CC BY-NC-SA 4.0. Font notices for DejaVu Sans, Lora, DM Sans, Noto Serif Tibetan and Noto Sans are in public. The homepage illustration was generated for this project. The reference workbook is not distributed.
