# Design decision before implementation

Pregenerated artwork gives illustrators full control and makes each sheet easy to review. A metadata catalog and PDF image placement are simple, but every variation and stroke weight adds assets and review work. Raster art also limits print sharpness.

Seeded geometry provides many variations with adjustable strokes and a small download. It costs more to implement and test because uncontrolled randomness can produce cramped or awkward paths.

Draw Again will combine curated patterns inspired by the sample (waves, peaks and circles) with bounded procedural variation. Each family has a stable key for labels and instructions. Pure TypeScript produces paired point lists from difficulty, seed and page index. React renders SVG previews and a lazy PDF module draws the same points as vectors with embedded Unicode text. New hand-authored point lists can use both renderers.

Vite will build relative assets for GitHub Pages. Hash navigation keeps deep links static. Settings stay in memory. Translation dictionaries supply web and print copy. No patient data, network PDF service or analytics are needed.
