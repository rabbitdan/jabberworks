# CLAUDE.md — Jabberworks Nuxt Site (`site/`)

## Commands

```bash
npm run dev       # Start dev server at http://localhost:3000
npm run build     # Build for production
npm run generate  # Generate static site (used for Netlify deploys)
npm run preview   # Preview production build
```

No test suite is present.

## Architecture

**Jabberworks** is a Nuxt 4 static site for children's book author/illustrator Sarah McIntyre. It uses Vue 3, TypeScript, and Tailwind CSS, deployed as a fully static site via `npm run generate` on Netlify.

## Data Layer

Content comes from two sources:

### Sanity CMS
The primary content source. Uses `@sanity/client` directly (not `@nuxtjs/sanity`). All Sanity queries run at build time — this is a static site with no runtime CMS calls.

- Project ID and dataset configured via environment variables
- Dataset: `production`
- Two blog post body field types exist intentionally:
  - `bodyHtml` — legacy HTML from LJ/WordPress import (~977 posts)
  - `body` — Portable Text for new posts; rendered via `@portabletext/vue`

### Local TypeScript data files
Some structured content (books, comics, events, series) may still live in `/data/` as TypeScript files. Check whether a given content type has been migrated to Sanity before editing these.

Key helper files:
- `/lib/content.ts` — helper functions for looking up books and series by slug
- `/utils/eventDate.ts` — date formatting/filtering
- `/utils/paragraphs.ts` — normalises `string | string[]` fields to arrays

## Pages & Routing

Standard Nuxt file-based routing under `/app/pages/`. Book pages are pre-rendered via `nuxt.config.ts` (the `nitro.prerender.routes` list is built from data at config time).

**Slug hygiene**: Non-ASCII characters (Cyrillic, apostrophes) in slugs break Nuxt static prerendering. Fix by editing slugs directly in Sanity Studio.

## Content Types (Sanity)

Key document types:
- `blogPost` — `publishedAt`, `slug`, `tags`, `featuredImage` (r2Image), `bodyHtml` (legacy HTML), `body` (Portable Text), `legacyId`
- `book` — structured book data with activity sheets, buy links, videos
- `comic` — panels rendered in a modal viewer
- `event` — supports `sessions` for multi-session events
- `bookSeriesSection` — series landing page data
- `editorialPage` — union of section types: `textImage`, `featureImage`, `callout`, `twoColumn`, `splitStack`

## Image Strategy

- Legacy blog images (~19,000): hosted at `images.jabberworks.co.uk/lj/` on Cloudflare R2
- Represented in Sanity via the `r2Image` object type (`url`, `alt`, `width`, `height`)
- New images uploaded by Sarah use native Sanity image assets
- Both types appear in arrays together in schema (e.g. comic panels, thumbnails)

## Styling

Tailwind with brand colours defined in `tailwind.config.ts`. Global styles in `/assets/css/main.css`. Splide.js CSS imported globally for carousels.

Known Safari issue: `overflow: hidden` + `border-radius` clips incorrectly — fix with `-webkit-mask-image` or `transform: translateZ(0)`.

## Environment Variables

- `NUXT_SITE_URL` — production site URL (used for sitemap/SEO)
- `CONTEXT` — set by Netlify (`production` / `deploy-preview` / `branch-deploy`); non-production contexts automatically block search engines via robots.txt
- `SANITY_PROJECT_ID`, `SANITY_DATASET`, `SANITY_TOKEN` — Sanity API access

## Deployment

- **Production**: Netlify, `main` branch, `npm run generate`
- **Staging**: Netlify, `staging` branch (`jabberworks-staging.netlify.app`)
- Both use the same Sanity `production` dataset — staging is just a different build, not different content
- Sarah triggers deploys via a deploy button in Sanity Studio (hits a Netlify build hook)
