# Toolbox

32 free online tools that run entirely in the browser. Next.js (static export), TypeScript, no database, no server code.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run typecheck
npm run build      # writes the finished site to ./out
```

## Deploy (Cloudflare)

The site is static, so there is no KV cache and no daily write limit to hit.

```bash
npx wrangler login      # first time only
npm run deploy          # builds, then uploads ./out
```

Set `NEXT_PUBLIC_SITE_URL=https://yourdomain.com` in `.env.production` before building so the sitemap, canonical links and structured data use your real domain.

## Change the name

Edit `src/lib/site.ts` (`SITE_NAME`, `TAGLINE`). Colors and the background grid are CSS variables at the top of `src/app/globals.css`.

## Add a tool (3 steps)

1. Build the component in the matching file in `src/components/tools/` (or a new one) and export it.
2. Add one line for it in `src/lib/tools.ts` (name, slug, category, description, keywords).
3. Add one line in `src/components/ToolRenderer.tsx` mapping the slug to the component.

The page, search, category list, sitemap and metadata are generated from that registry.

## Notes

- Numbers use Indian grouping (12,34,567). Change `LOCALE` in `src/lib/format.ts` for others.
- Before adding ads or analytics, add a privacy policy page and mention them in it.
