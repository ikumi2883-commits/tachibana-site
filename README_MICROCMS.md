# microCMS x Netlify setup

## 1. Netlify environment variables

Set these in Netlify site settings:

- `MICROCMS_SERVICE_DOMAIN=3ifgqjfcoo`
- `MICROCMS_API_KEY=<new read-only key>`

Use a newly reissued API key. Do not reuse leaked keys.

## 2. Deploy

Push this project to GitHub and connect it to Netlify.
`netlify.toml` already points functions to `netlify/functions`.

## 3. Runtime behavior

- Browser requests `/.netlify/functions/content?type=news`
- Function calls microCMS using secret env vars
- `index.html` renders `news` and `blog` lists from API response

## 4. Content fields

Expected fields in each microCMS entry:

- `title` (required)
- `publishedAt` (recommended, fallback is createdAt/updatedAt)
- `slug` or `url` or `externalUrl` (optional link target)

If no link field exists, item links default to `#`.
