# Oriz Family blog hub

The family hub at `https://oriz.in/blog/family/`. It covers family money and paperwork, parenting,
weddings, relationships, senior care and pets in India.

## Where this repo lives

- This site is `site/family` in the `oriz-read-guides-health` repository.
- The repository is under `subs/oriz-read/subs/oriz-read-guides/subs/oriz-read-guides-health` in the `oriz-site` checkout.
- Shared blog assets (the `/blog/` index, RSS, redirects, cross-hub checks) belong to the `oriz-read-guides` umbrella.

## Stack

Astro with React components and build-time MDX, the shared Oriz Kit design/shell packages, and static Cloudflare Worker assets.

## Local setup

Use Node.js 22.14.0 or newer. Run the commands below from this directory.
Keep the surrounding `oriz-site` checkout: `package.json` resolves the design and shell packages from `subs/oriz-misc/subs/oriz-kit/packages/`, outside this repository. Prepare those packages using the Kit's own build instructions before building this site. Copying this site directory alone does not provide those dependencies.

The dev, typecheck, test and build scripts invoke `../../scripts/oriz-md.mjs mdx` before Astro or Vitest. Edit the Markdown guide sources rather than generated MDX.

## Commands

```sh
pnpm install
pnpm typecheck
pnpm lint
pnpm test
pnpm build
pnpm check:files
pnpm test:e2e
pnpm preview
```

See [AGENTS.md](AGENTS.md) and the [repository knowledge](../../okf/index.md) for rules and details.

## License

MIT
