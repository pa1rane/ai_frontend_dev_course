# AI Engineering Field Guide

A self-paced visual, hands-on AI engineering curriculum with 29 core chapters and 4 optional chapters for frontend developers with no AI background. React + TypeScript + Vite. Includes 33 chapters, a prerequisite concept map, 132 scenario-based questions with option explanations, module recaps, spaced-repetition review, interactive labs, guided builds, notes, bookmarks and progress tracking. The Python & ML track is optional. Build one fictional React application, Policy Desk, across six milestones with the downloadable companion workspace.

## Run locally
Requires Node.js 22 (22.12 or later).
```bash
npm ci
npm run dev
```

## Deploy on GitHub Pages
1. Copy all files from this folder (including the hidden .github directory) into the intended repository. Do not replace unrelated files in an existing repository without review.
2. Commit and push to the main branch. If the repository uses another default branch, update the push branch in .github/workflows/deploy.yml.
3. In GitHub repository Settings → Pages → Build and deployment, set Source to GitHub Actions.
4. In Actions, choose Deploy course to GitHub Pages, then Run workflow if the first run did not succeed.
5. When the deploy job succeeds, open its page URL (normally https://USERNAME.github.io/REPOSITORY/). Every subsequent main-branch push rebuilds the course.

Vite uses relative asset paths for compatibility with repository sites. The course site itself has no server routes or required backend. The separate downloadable workspace runs locally in mock mode without API keys; optional model providers, PDF extraction, MCP, PostgreSQL and Python exercises are documented in companion/README.md. All notes, progress and review schedules stay in the current browser's localStorage; export progress before changing domains and import it on the new site.

GitHub Pages is generally public, even for private repositories on eligible plans. Do not commit personal notes, secrets, or private documents.

## Checks
```bash
npm test
npx tsc --noEmit
npm run build
npm run preview
```
