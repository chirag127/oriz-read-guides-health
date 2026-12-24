# Oriz Health

Static blog hub for <https://oriz.in/blog/health/>: sourced guides on health, fitness, mental health and healthcare access in India.

## Where this repo lives

- This site is `site/health` in the `oriz-read-guides-health` repository.
- The repository is under `subs/oriz-read/subs/oriz-read-guides/subs/oriz-read-guides-health` in the `oriz-site` checkout.
- Shared blog assets (blog index, RSS, redirects, cross-hub checks, taxonomy) belong to the `oriz-read-guides` umbrella.

## Stack

Astro with React components and build-time MDX, the shared Oriz Kit design/shell packages, and static Cloudflare Worker assets.

## Local setup

Use Node.js 22.14.0 or newer. Run the commands below from this directory.
Keep the surrounding `oriz-site` checkout: `package.json` resolves the design and shell packages from `subs/oriz-misc/subs/oriz-kit/packages/`, outside this repository. Prepare those packages using the Kit's own build instructions before building this site. Copying this site directory alone does not provide those dependencies. The ads dependency separately uses its declared archive in `vendor/`.

The dev, typecheck, test and build scripts invoke `../../scripts/oriz-md.mjs mdx` before Astro or Vitest. Edit the Markdown guide sources rather than generated MDX.

## Commands

```sh
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:budget
pnpm preview
```

Agent rules: [AGENTS.md](AGENTS.md). Repository knowledge: [okf/index.md](../../okf/index.md).

## License

MIT
