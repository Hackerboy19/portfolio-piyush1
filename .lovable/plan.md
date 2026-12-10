## Scope
Add the requested visual elements and a secure editor for portfolio content.

### Portfolio experience
- Replace the Testimonials grid with a continuous horizontal card row that pauses on hover and keyboard focus; honor reduced-motion preferences.
- Add three animated About cards for drawing, tea, and cosy indie games.
- Add a thin, token-colored reading progress bar at the top and an accessible back-to-top control that appears after scrolling.

### Admin content panel
- Add a responsive `/admin` page with passwordless sign-in restricted to the verified account `piyush@consumableai.com`.
- Let the owner edit page copy, SEO titles/descriptions, services, skills and tech stack, projects and categories, testimonials, contact details, social links, and resume settings. Support adding and removing entries while preserving the existing portfolio content as the initial dataset.
- Public pages show the saved content; the admin panel provides clear saved/error feedback and never exposes write access to visitors.

### Security and data
- Store editable portfolio sections in Lovable Cloud and seed the current content through a migration.
- Enforce administrator-only edits in the database with role-based access and row-level policies; public access is read-only.
- Keep authentication and writes on protected server functions, and mark the admin page `noindex`.

### Technical notes
- Keep route files under `src/routes/`; mount progress and back-to-top controls in the shared site shell.
- Use existing Framer Motion and design tokens, with reduced-motion and responsive behavior.
- Verify public rendering, admin CRUD, and that unauthenticated or non-admin users cannot write.
