# Piyush Mishra — Portfolio

Personal portfolio for Piyush Mishra, showcasing selected projects, services, skills, and ways to get in touch.

## Highlights

- Home, About, Projects, Services, Skills, Testimonials, and Contact pages.
- Project category filters, responsive project imagery, and direct project links.
- Contact form with server-side submission, plus email, phone, and WhatsApp contact options.
- Downloadable resume PDF, configured from one site settings file.
- Search and social-sharing metadata, accessible motion preferences, and Lighthouse CI checks.

## Built with

React 19, TypeScript, TanStack Start, Vite, Tailwind CSS 4, shadcn-style UI components, and Lovable Cloud.

## Run locally

### Requirements

- Node.js 20.19+ or 22.12+
- npm

### Install and start

```bash
npm install
cp .env.example .env
npm run dev
```

Open the local address printed by Vite. Add the environment values required by your backend and hosting provider to `.env`; keep private values server-only and never commit `.env`.

### Available commands

```bash
npm run dev       # Start the local development server
npm run build     # Create a production build
npm run preview   # Preview the production build locally
npm run lint      # Run ESLint
```

## Environment configuration

`.env.example` contains variable names only—no credentials. Browser variables use the `VITE_` prefix and must contain publishable values only. Server-only values must never use the `VITE_` prefix. The contact form uses the configured server-side backend; provide its required values through the hosting platform's secret settings for production.

## Personalization

Update `src/config/site.ts` to change the portfolio details, social links, phone and WhatsApp contact, resume URL and label, or analytics switches. Replace `public/piyush-mishra-resume.pdf` when publishing a new resume version.

## GitHub repository setup

1. Create a new repository on GitHub. Do not initialize it with a README or license if you plan to push this project as-is.
2. Extract this ZIP into a local folder. Confirm `.env` is absent, then install dependencies and run the local checks above.
3. From that folder, initialize and push the repository:

   ```bash
   git init
   git add .
   git commit -m "Initial portfolio release"
   git branch -M main
   git remote add origin https://github.com/<YOUR-USERNAME>/<YOUR-REPOSITORY>.git
   git push -u origin main
   ```

4. In GitHub, open **Actions** and enable workflows. Lighthouse CI runs on pushes, pull requests, and its scheduled checks. Add any optional workflow secrets in **Settings → Secrets and variables → Actions**.

The repository includes `DEPLOY_GITHUB_PAGES.md` for static hosting notes. GitHub Pages cannot run the contact form's server-side handler; use a compatible server host when you need all features to work.

## Project layout

- `src/routes/` — page routes and the sitemap endpoint.
- `src/components/` — shared page, project, and UI components.
- `src/config/site.ts` — editable portfolio and contact configuration.
- `src/server/` — server-side contact submission logic.
- `public/` — resume PDF and crawler files.
- `supabase/migrations/` — backend schema migrations.
- `.github/workflows/` — Lighthouse CI workflow.

## License

No open-source license is included. All rights remain with the project owner unless a license is added.