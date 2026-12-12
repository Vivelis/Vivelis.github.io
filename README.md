# Nuxt Minimal Starter

Look at the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) to learn more.

## Setup

Make sure to install dependencies:

```bash
# npm
npm install

# pnpm
pnpm install

# yarn
yarn install

# bun
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# pnpm
pnpm dev

# yarn
yarn dev

# bun
bun run dev
```

## Tests

Unit tests and end-to-end tests (the e2e suite builds the site and serves it on a free port).
The build uses `https://example.test` URLs unless `NUXT_PUBLIC_SITE_URL` and `NUXT_PUBLIC_UPTIME_KUMA_URL` are already set in the environment.

```bash
npm run test:unit
npm run test:e2e
npm test
```

Set `E2E_SKIP_BUILD=1` to reuse the existing `.output` build.

## Sitemap

`/sitemap-pages.xml` is generated from `content/projects/*.json` and prerendered at build time, so a new project or a changed `updatedAt` only appears after a redeploy. `/sitemap.xml` redirects to it.

## Production

Build the application for production:

```bash
# npm
npm run build

# pnpm
pnpm build

# yarn
yarn build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# pnpm
pnpm preview

# yarn
yarn preview

# bun
bun run preview
```

Check out the [deployment documentation](https://nuxt.com/docs/getting-started/deployment) for more information.
