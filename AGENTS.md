# Repository Guidelines

Cortex Conquest is a React 19 + TypeScript + Vite brain-training app styled with Tailwind CSS v4 and backed by Supabase (auth + Postgres). Node.js 16+ is required. Keep contributions aligned with the structure below.

## Project Structure
- `src/pages/` — routed pages (`Home`, `Games`, `Play`, `Profile`, `Social`) registered in `src/App.tsx`.
- `src/games/<category>/` — one component per game; every game follows the contract in `src/games/types.ts` and runs through `src/games/useGameEngine.ts`.
- `src/lib/` — Supabase client, adaptive difficulty, result/social hooks.
- `src/components/`, `src/context/`, `src/types/` — shared UI, auth context, shared types.
- `public/` — static assets; `supabase/migrations/` — numbered SQL migrations.

## Build, Test, and Development Commands
- `npm run dev` — start the Vite dev server at http://localhost:5173
- `npm run build` — run `tsc -b` typecheck, then produce the production build in `dist/`
- `npm run lint` — run ESLint using the flat config in `eslint.config.js`
- `npm run preview` — serve the production build locally

## Coding Style & Naming Conventions
- Strict TypeScript; 2-space indent, double quotes, semicolons.
- `PascalCase.tsx` for components; `camelCase` for hooks and utilities (`use*.ts`).
- Style with Tailwind utilities; extend the palette via the `@theme` block in `src/index.css`.
- Copy `.env.example` to `.env.local`; only `VITE_`-prefixed vars reach the client. Never commit `.env`.

## Testing Guidelines
No test runner is configured yet. Verify changes with `npm run lint` and `npm run build`. When adding tests, use Vitest + React Testing Library, co-located as `*.test.ts(x)` beside the source.

## Commit & Pull Request Guidelines
Git history uses short imperative subjects (e.g. "Fix blank screen: align env var names"). Branch as `feature/<name>` or `fix/<name>`. PRs need a what/why description, a linked issue when applicable, and screenshots for UI changes.
