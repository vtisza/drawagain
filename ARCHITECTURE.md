# Design decision before implementation

Pregenerated artwork gives illustrators full control and makes each sheet easy to review. A metadata catalog and PDF image placement are simple, but every variation and stroke weight adds assets and review work. Raster art also limits print sharpness.

Seeded geometry provides many variations with adjustable strokes and a small download. It costs more to implement and test because uncontrolled randomness can produce cramped or awkward paths.

Draw Again will combine curated patterns inspired by the sample (waves, peaks and circles) with bounded procedural variation. Each family has a stable key for labels and instructions. Pure TypeScript produces paired point lists from difficulty, seed and page index. React renders SVG previews and a lazy PDF module draws the same points as vectors with embedded Unicode text. New hand-authored point lists can use both renderers.

Vite will build relative assets for GitHub Pages. Hash navigation keeps deep links static. Settings stay in memory. Translation dictionaries supply web and print copy. No patient data, network PDF service or analytics are needed.

## Pictures

Hand-drawn pictures were added later as a second kind of task. Each picture is symmetric: both hands draw one half at the same time, with mirrored movements, and meet near the centre line. This lets a picture fill the page width, so the movements are large, and it produces one complete picture. Difficulty depends on the outline as well as the details. Beginner pictures are smooth single strokes, harder outlines with sharp corners start at intermediate or advanced, and higher levels add a few large details. Pictures are grouped (animals, nature, objects). Only group names and one shared tip are translated, so the picture set can grow without dictionary changes. `exercises.ts` is the shared catalog for the form, library, preview and PDF. Workbook plans are reproducible: a seeded deck per group and level avoids repeats until every picture has been used.
