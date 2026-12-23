# Draw Again

Free printable bilateral drawing practice in 137 language options. The site uses the first supported browser language and falls back to English. Choose a language in the header or workbook form to share a localized URL such as `?lang=fr#create`. No registration or backend. Google Analytics loads only after a visitor accepts the cookie banner. The materials supplement professional rehabilitation. Ask a rehabilitation specialist about suitability and difficulty.

Only the selected translation is fetched at startup. The browser keeps loaded dictionaries in memory for the lifetime of the page, including across workbook and library navigation. If a translation request fails, Draw Again tries English. If both requests fail, retrying preserves the workbook settings.

## Local development

Use Node.js 24 and npm. Run `npm ci`, then `npm run dev` and open the local address it prints. Run `npm test` for generator, difficulty rule, translation and PDF checks. Run `npm run build` for type checking and static output in dist. Use `npx vite preview` to serve the build over HTTP.

Optional browser smoke test with Chromium at /usr/bin/chromium (or set `CHROMIUM` to its path, as for the checks below) and Vite running on localhost port 5173: run `node check.mjs`. It writes a screenshot and sample PDFs to the system temporary directory.

## Regional language checks

Start the production build with `npx vite preview --host 127.0.0.1 --port 4176` after building, then run `node regional-check.mjs` with Chromium installed (set `CHROMIUM` if it is not at /usr/bin/chromium). This checks localized mobile downloads for the 37 latest additions and the existing regional test set. Sample PDFs are saved under the system temporary directory. With the same preview running, use `node translation-check.mjs` to verify initial requests, caching, fallback, retry and PDF export with the HTTP cache disabled.

Arabic, Persian, Dari, Hebrew, Sorani Kurdish, Pashto, Urdu, Sindhi and Uyghur use right-to-left navigation while the exercise paths keep their original orientation. For the languages mapped in `scripts.ts`, the browser shapes text with bundled Noto fonts and prints the localized blocks as high-resolution images. These blocks cannot be selected as PDF text. The same instructions are available as accessible HTML on the website. The exercises remain vector drawings. Use a current browser with Intl.Segmenter support. Translations are drafts pending review by fluent speakers.

Use `?lang=zh-Hant` for Traditional Chinese or `?lang=yue` for Cantonese. Chinese locales for Taiwan, Hong Kong and Macau default to Traditional Chinese unless Simplified is requested explicitly. Punjabi uses Gurmukhi, Mongolian uses Cyrillic, and Uzbek and Montenegrin use Latin script. The Quechua, Aymara, Guaraní and Nahuatl translations are starting points for local review. They do not cover every regional variety.

## GitHub Pages

Put the contents of this folder at the root of a public GitHub repository. Select GitHub Actions under Settings → Pages → Build and deployment. Push to main or run the workflow manually on main. Pull requests build and test without deploying. The workflow supplies VITE_REPO for the contribution link. Set this variable to your repository URL when building elsewhere. The link is omitted when unset. VITE_GA_ID sets the Google Analytics measurement ID; without it there is no banner and no tracking. All paths are relative and routes use URL fragments.

## Analytics and privacy notice

The analytics banner and cookie and privacy notice use the selected site language. The new consent notice asks returning visitors who accepted the previous version to choose again. Existing refusals carry over. The browser remembers the choice for 180 days. GA4 cookies are configured for up to 180 days without renewal on each visit.

Set the following GitHub repository variables for the Pages build, or pass them in the environment when building locally:

- `VITE_PRIVACY_OPERATOR` gives the name of the person or organization operating the site. The notice shows Draw Again if this is unset.
- `VITE_PRIVACY_CONTACT_URL` supplies the privacy contact, such as a contact page or a `mailto:` URL. The notice links to the project repository if this is unset.
- `VITE_GA_RETENTION_MONTHS` displays the verified GA4 user and event data retention in months when both periods are the same. This only changes the notice. Set the retention period in the GA4 property and check its data sharing, linked products and international transfer disclosures against the notice before publishing.

## Contributing

Fork the repository, use a topic branch and submit a pull request with your test results. Read [the design decision](ARCHITECTURE.md). Exercises are grouped in `exercises.ts`: Lines, Shapes, Animals, Nature and Objects. Add a generated pattern in geometry.ts, assign it to a group in `exercises.ts`, add its name and short tip to each dictionary, and add coverage in test.ts. The shared difficulty test checks every pattern against `rules.ts` automatically, so size and spacing must follow from those limits. Group cards in the library are drawn from the exercises themselves.

### Pictures and shapes

Drawn exercises live in `pictures.ts` and use one of three layouts:

- **Half** (default): one large symmetric picture. Both hands draw mirrored halves at the same time and meet in the middle. Only the left half is stored. Keep every point at x ≤ 47 so a gap remains for both pencils, and start outline strokes at the top, next to the centre line.
- **Twin**: a whole picture on the left and its mirror image on the right, for subjects that are not symmetric, such as a fish or a cup. Each copy is at most about 68 mm wide, so draw twins round or taller than wide; the tests require them to be at least 60 mm tall. Copies are smaller than halves, so twins start at intermediate. Subjects that only work wide, like a cloud or a snail, are left out.
- **Rows**: a simple shape repeated in rows on both sides, like the circle pattern. There are 2 rows at beginner, 3 at intermediate and 4 at advanced. Shapes follow the order children usually learn to copy them: cross, then square and triangle, then diamond.

Difficulty is set per item. `from` is the easiest level that shows it, and `more` adds large details at intermediate and advanced. Beginner pictures have one outline stroke. Items without a good simple version only appear at harder levels.

Every task, generated or drawn, follows the same rules for its level. They are defined in `rules.ts` and checked by `npm test` for every item at every level, and for patterns over several seeds:

| Level        | Corners per stroke | Sharp turns back | Space between lines |
| ------------ | ------------------ | ---------------- | ------------------- |
| Beginner     | 2                  | none             | 12 mm               |
| Intermediate | 4                  | 2                | 8 mm                |
| Advanced     | 8                  | any              | 6 mm                |

A corner is a turn of more than 60 degrees within about 4 mm. A turn back is more than 140 degrees. Spacing is measured on the page, away from line ends and joins. Start dots keep 5 mm clear of other lines and line ends, unless the stroke starts on a line it continues from. Closed shapes drawn on both sides start toward the middle of the page. A small arrow after each start dot shows the direction. Connect-the-dots rows stay apart, so the next dot is always clearly the nearest, and beginners also get a faint guide line. The tests also check the centre gap and minimum stroke size. Adding a picture needs no translation, because pages show the group name and a shared tip for the layout. In a workbook, each selected group shuffles its items for the chosen level with the seed and shows every item once before repeating. In the library, a group page lets you browse the items for the chosen level and print one.

New kinds of task go in `exercises.ts`. Add their items to a group, return the page paths from `sheetPaths`, and add any new names and tips to every dictionary. Keep drawings inside the 100 by 120 coordinate area. Reproduce a workbook with the same seed, ordered categories, difficulty and page count. The generator cycles through categories, starting with the first selected. Check both paper formats with enlarged text.

Copy `locales/en.json` to a new file in the same folder using a BCP 47 language tag, such as `locales/cy.json`. Translate all values, preserving keys and array order. Vite discovers these files automatically. Check that the local fonts support the script, verify PDF layout and test keyboard navigation. New writing systems may require additional fonts or text shaping.

## Rights

Software uses [PolyForm Noncommercial 1.0.0](LICENSE). See [materials licensing and the paid healthcare session exception](LICENSE-CONTENT.md) for CC BY-NC-SA 4.0. Font notices for DejaVu Sans, Lora, DM Sans, Noto Serif Tibetan and Noto Sans are in public. The homepage illustration was generated for this project. The reference workbook is not distributed.
