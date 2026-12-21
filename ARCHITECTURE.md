# Design decision before implementation

Pregenerated artwork gives illustrators full control and makes each sheet easy to review. A metadata catalog and PDF image placement are simple, but every variation and stroke weight adds assets and review work. Raster art also limits print sharpness.

Seeded geometry provides many variations with adjustable strokes and a small download. It costs more to implement and test because uncontrolled randomness can produce cramped or awkward paths.

Draw Again will combine curated patterns inspired by the sample (waves, peaks and circles) with bounded procedural variation. Each family has a stable key for labels and instructions. Pure TypeScript produces paired point lists from difficulty, seed and page index. React renders SVG previews and a lazy PDF module draws the same points as vectors with embedded Unicode text. New hand-authored point lists can use both renderers.

Vite will build relative assets for GitHub Pages. Hash navigation keeps deep links static. Settings stay in memory. Translation dictionaries supply web and print copy. No patient data or network PDF service is needed. Analytics is optional and runs only with consent.

## Groups, pictures and shapes

All exercises are offered in five groups: Lines (waves, peaks, spirals, connect the dots), Shapes (circles, hearts, crosses, squares, triangles, diamonds), Animals, Nature and Objects. Choosing groups instead of individual exercises keeps the form short. Within a group, a seeded deck per group and level picks the pages, so workbooks vary with the seed, stay reproducible and avoid repeats until every item has been used. Generated patterns keep their own names and tips. Drawn items use the group name and one shared tip per layout, so the drawn set can grow without dictionary changes.

Drawn items use the layout that makes the best exercise. Symmetric pictures are drawn as two mirrored halves of one large picture, so movements are large and the result is a whole picture. One-sided subjects are drawn as a picture and its mirror image. Simple shapes are repeated in rows. Difficulty depends on the outline as well as the details. Beginner items are single large outlines, simple shapes in two rows or line patterns in three rows. Outlines with sharp corners, smaller twin copies and harder shapes start at intermediate or advanced. `exercises.ts` is the shared catalog for the form, library, preview and PDF.

Difficulty is consistent across tasks because every item is measured with the same rules in `rules.ts`: corners and turns back per stroke, spacing between lines in page units, and where start dots sit. Generated patterns derive their size from these limits. For example, wave height follows from the tightest allowed crest, and spiral turns from the minimum spacing of their arms. Drawn items are adjusted until they pass. The preview and PDF draw the same arrowhead from `arrow()` after each start dot. Single sheets have no cover page, so their tip also says which hand draws on which side.
