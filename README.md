# SE Courses

Personal software engineering course library built with Next.js (App Router, TypeScript, Tailwind CSS v4) and file-system MDX, exported statically to GitHub Pages.

## Live Site

`https://bimaaria.github.io/courses/`

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev`: Start the Next.js development server.
- `npm run build`: Build the static export into `out/`.
- `npm run typecheck`: Run `tsc --noEmit`.
- `npm test`: Run Vitest unit tests for the course loader and progress persistence helpers.

To test the exact GitHub Pages subpath locally:

```powershell
$env:NEXT_PUBLIC_BASE_PATH='/courses'; npm run build
```

## Adding a New Course

1. Create a folder at `content/courses/<slug>/`.
2. Add `course.json` with `slug`, `title`, `shortTitle`, `category`, `level`, `summary`, `prerequisites`, `outcomes`, `tags`, and ordered `sections`.
3. Add ordered `.mdx` lesson files with frontmatter fields: `title`, `slug`, `section`, `order`, and `summary`.
4. Run `npm test` and `npm run build` to verify static generation. No route or component changes are required.

## Progress Storage

Course progress (completed lessons and last visited lesson per course) is saved in browser `localStorage` under the key `se_courses_progress_v1`.

## Deployment

Pushes to `main` trigger `.github/workflows/deploy-pages.yml`, which runs `npm run build` with `NEXT_PUBLIC_BASE_PATH=/courses` and deploys `./out` to GitHub Pages. `public/.nojekyll` is copied into `out/.nojekyll` automatically so GitHub Pages serves `_next/` assets.
