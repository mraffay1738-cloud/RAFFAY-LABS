# Muhammad Raffay: Portfolio

Personal portfolio of **Muhammad Raffay**, Computer Science undergraduate at UET Lahore (KSK Campus).

Design direction: neo-brutalist editorial, Swiss typography and technical blueprints. Warm paper, ink, electric cobalt, and a little acid lime.

**Stack:** Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS v4 · Motion · Lucide icons. There are no chart, UI or scrolling libraries; the charts and diagrams are hand-written SVG.

## Run locally

You need Node.js 20.9 or newer (tested on Node 22).

```bash
npm install
npm run dev      # http://localhost:3000
npm run lint     # ESLint
npm run build    # production build (also type-checks)
npm start        # serve the production build
```

## Deploy

**Vercel (recommended):**
1. Push the repository to GitHub.
2. Import it at vercel.com.
3. Add the environment variables below.
4. Deploy.

**Any Node host:** run `npm ci && npm run build && npm start`.

| Variable | Required | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | Yes, in production | Public URL, e.g. `https://raffay.dev`. Used for canonical links, the sitemap and social cards. |
| `NEXT_PUBLIC_CONTACT_ENDPOINT` | Optional | Form backend that accepts a JSON POST (e.g. a Formspree form URL). Without it, the contact form opens the visitor's email app with the message filled in. |

## Where to edit things

| What | File |
|---|---|
| Name, email, phone visibility, socials, availability, nav | `src/config/site.ts` |
| **Projects** (add, edit, statuses, links, photos) | `src/data/projects.ts` |
| About text, principles, learning log | `src/data/about.ts` |
| Skills and levels | `src/data/skills.ts` |
| Education record, coursework, certifications | `src/components/sections/Education.tsx` (top of file) |
| "Now" status panel in the footer | `src/components/layout/SiteFooter.tsx` (top of file) |
| Colours, fonts, motion tokens | `src/app/globals.css` (`@theme` block) |

### Adding a project
1. Append an object to `projects` in `src/data/projects.ts`. The home index, the case-study page `/projects/<slug>`, the sitemap and the metadata update automatically.
2. Choose a `cover` variant, or add a new one in `src/components/project/ProjectCover.tsx`.
3. Optional: give the project an interactive section by adding a `case` in `src/components/project/modules.tsx`.

### Adding photos
Put images in `public/projects/<slug>/` and list them in that project's `gallery` with `src`, `alt`, `width` and `height`. Any slot without a photo shows a labelled "photo pending" frame.

Portrait: replace the `<PhotoSlot>` in `src/components/sections/About.tsx` with a `next/image` pointing to your photo.

### Privacy
The phone number is hidden by default (`contact.showPhone: false`), because the site is public. Set it to `true` to show it.

## Structure

```
src/
  app/
    (site)/            home page + /projects/[slug] (with header and footer)
    lab/               working showcase apps: campusconnect, wattwise, spendsense
    layout.tsx         fonts, metadata, JSON-LD, boot sequence
    not-found.tsx      custom 404
    sitemap.ts · robots.ts · opengraph-image.tsx · icon.svg
  components/
    hardware/          OLED face renderer (128×64, 1-bit), Cyber Buddy blueprint
    layout/            header, footer, clock, boot sequence
    sections/          home page sections
    project/           covers, case-study blocks, per-project modules
    lab/               the three showcase apps
    ui/                buttons, badges, reveal and text animations
  config/site.ts
  data/                projects, about, skills
```

## Notes on honesty

- **Showcase builds** (CampusConnect, WattWise, SpendSense) are labelled as portfolio demonstrations with sample or simulated data, and have no real users.
- **Feature statuses** on each case study (Working / In progress / Planned) reflect the real state of each project.
- **Links** set to `null` render as "pending" instead of pointing somewhere broken.

## Accessibility & motion

- Semantic landmarks, a skip link, visible focus styles, and keyboard-operable tabs, filters and toggles.
- `prefers-reduced-motion` is respected everywhere: the boot sequence, page transitions, the marquee, the OLED animation and Motion reveals all switch off.
