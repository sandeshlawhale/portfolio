# Sandesh Lawhale: Portfolio

The source for [sandeshlawhale.vercel.app](https://sandeshlawhale.vercel.app), my personal portfolio. It shows my projects as case studies, my work history, testimonials and a small "lab" of notes and experiments, and it has a private admin area where I edit all of that content without touching code.

## What's in it

**Public site**

- **Home**: hero, about, experience log, selected work, testimonials and a contact section.
- **Projects** (`/projects`, `/projects/[slug]`): a project index and a case study page for each one, with a gallery and its own link preview image.
- **About**, **Testimonials** (visitors can leave a review) and **Contact**. **Blogs** is a placeholder for now.
- **Lab**: notes, live LeetCode stats and a few easter eggs (try the Konami code).
- A command palette for search, light and dark themes, smooth scrolling and page transitions.
- SEO: per-page metadata, Open Graph images, a sitemap, `robots.txt`, a web manifest and JSON-LD structured data.

**Admin area** (`/admin`)

- Sign in with Google. Only the account in `ADMIN_EMAIL` gets in.
- Create and edit projects, work history, resumes and notes (with a rich text editor), and moderate testimonials.
- Images are uploaded to Cloudinary.
- A simple analytics dashboard fed by the site's own page view tracker.

## Stack

| Area | Tools |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org) (App Router), React 18, TypeScript |
| Styling | Tailwind CSS 4, Radix UI, Lucide icons |
| Motion | Motion, Lenis |
| Data | MongoDB with Mongoose |
| Images | Cloudinary |
| Email | Resend (contact form) |
| Auth | NextAuth (Auth.js v5) with Google |
| Editor and charts | Tiptap, Recharts |
| Hosting | Vercel |

## Project layout

```
src/
  app/
    (main)/        public pages: home, about, projects, blogs, testimonials, contact
    (auth)/admin/  admin pages, protected by src/middleware.ts
    api/           route handlers: projects, works, resumes, notes, testimonials,
                   contact, analytics, leetcode, auth
    login/         Google sign-in page
  components/      UI, grouped by page or feature
  lib/             MongoDB connection, Cloudinary client, server-side data access
  models/          Mongoose models: Project, Work, Resume, Note, Testimonial, Analytics
  utils/           API clients, SEO helpers, slugs, upload and admin checks
  auth.ts          NextAuth config (Google only, admin email check)
public/assets/     images and icons
```

## Running it locally

You need Node.js 20 or newer, a MongoDB database (a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster works), and accounts for Cloudinary, Resend and a Google OAuth client if you want the admin area and contact form to work.

```bash
git clone https://github.com/sandeshlawhale/portfolio.git
cd portfolio
npm install
# create .env.local with the variables below
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000). The admin area is at [http://localhost:3000/admin](http://localhost:3000/admin).

### Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Build for production |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Environment variables

Put these in `.env.local` for local development (every `.env*` file is git-ignored) and in your Vercel project settings for production.

| Variable | Required | What it's for |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string. The app throws on start without it. |
| `AUTH_SECRET` | Yes | Encrypts the admin session cookie. Generate one with `npx auth secret` or `openssl rand -base64 32`. |
| `AUTH_GOOGLE_ID` | Yes | Google OAuth client ID, for admin sign-in. |
| `AUTH_GOOGLE_SECRET` | Yes | Google OAuth client secret. |
| `ADMIN_EMAIL` | Yes | The one Google account allowed into `/admin`. Contact form emails are also sent here. |
| `CLOUDINARY_CLOUD_NAME` | Yes | Cloudinary cloud name, for image uploads from the admin area. |
| `CLOUDINARY_API_KEY` | Yes | Cloudinary API key. |
| `CLOUDINARY_API_SECRET` | Yes | Cloudinary API secret. |
| `RESEND_API_KEY` | Yes | Resend API key, used by the contact form. |
| `NEXT_PUBLIC_API_URL` | No | Base URL for server-side calls to the site's own API. Leave it unset on Vercel, where the deployment URL is used. |

Example `.env.local`:

```bash
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/portfolio
AUTH_SECRET=<random string>
AUTH_GOOGLE_ID=<client id>.apps.googleusercontent.com
AUTH_GOOGLE_SECRET=<client secret>
ADMIN_EMAIL=you@example.com
CLOUDINARY_CLOUD_NAME=<cloud name>
CLOUDINARY_API_KEY=<api key>
CLOUDINARY_API_SECRET=<api secret>
RESEND_API_KEY=re_<key>
```

### Setting up Google sign-in

1. In the [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an OAuth client ID of type "Web application".
2. Add these authorized redirect URIs:
   - `http://localhost:3000/api/auth/callback/google`
   - `https://<your-domain>/api/auth/callback/google`
3. Copy the client ID and secret into `AUTH_GOOGLE_ID` and `AUTH_GOOGLE_SECRET`.

### A note on email

The contact form sends from Resend's shared `portfolio@resend.dev` address. On Resend's free tier without a verified domain, that address can only deliver to the email you signed up to Resend with, so use that address as `ADMIN_EMAIL`, or verify a domain in Resend and change the `from` address in `src/app/api/contact/route.ts`.

## Deploying

The site runs on [Vercel](https://vercel.com).

1. Import the repository in Vercel. It detects Next.js, so the default build settings work.
2. Add every required variable from the table above under Project Settings, Environment Variables.
3. Add the production callback URL (`https://<your-domain>/api/auth/callback/google`) to the Google OAuth client.
4. If your MongoDB Atlas cluster restricts network access, allow connections from Vercel (Atlas's "allow access from anywhere", `0.0.0.0/0`, is the simple option).
5. Deploy. Pushes to `main` deploy to production, and other branches get preview deployments.

If you deploy under a different domain, update `SITE_URL` in `src/utils/seo.ts` so canonical links, the sitemap and link previews point at it.

## License

The code is public for reference. The content, including the text, images and case studies, is mine; please don't reuse it as your own portfolio.
