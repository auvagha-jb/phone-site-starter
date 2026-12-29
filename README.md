# Phone site starter

A personal site that behaves like a smartphone. Visitors unlock it, then open apps to read about you. On a laptop, the phone sits beside a reading panel.

Built with React, TypeScript and Vite. Everything in it is about Robin Vale, who is invented, and so are the companies and numbers.

## Run it

You need Node 24, or 22.13 or later in the 22 series.

```
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Opens the site on this computer |
| `npm run dev:phone` | Same, and prints an address for a phone on the same Wi-Fi |
| `npm test` | Unit tests, including checks on your content |
| `npm run e2e` | Browser tests at phone and laptop size. Needs Google Chrome |
| `npm run build` | Builds the site into `dist` |
| `npm run check:launch` | Lists the sample content you have not replaced yet |

## Make it yours

1. **Your details:** edit `src/content/site.ts`. Your name, browser tab and link preview all come from there.
2. **Your contact details:** edit `src/content/channels.ts`. Email comes from `site.ts`, and you can add others.
3. **Your pages:** edit `src/content/pages.ts`. The sample text says what each kind of block is for.
4. **Your home screen:** choose the apps and the dock in `src/content/home.ts`. Home has four apps to a row, and the dock has room for four.
5. **Your browser tab icon:** replace `public/favicon.svg`.
6. Run `npm run check:launch` to see what is left.

The browser tests name some of the sample pages, such as Work and Skills. Change those names in `tests/e2e` when you change the pages.

### Add a way to get in touch

Add its id to `ChannelId` in `src/content/types.ts`, then describe it in `channels.ts`. Then add it to home or the dock in `home.ts`, as in `{ action: 'email' }`.

An `https` address opens in a new tab. `mailto:` and `tel:` addresses open the visitor's own apps.

### Add a page

1. Add its id to `PageId` in `src/content/types.ts`. The id is also its address, as in `/work`.
2. Add the page to `pages.ts`, and put it on home or in the dock in `home.ts`.

For an icon, use a name from `src/content/icons.ts`. To add one, choose it at [lucide.dev/icons](https://lucide.dev/icons), import it in that file and give it a name. To show a logo instead, put the file in `src/assets/logos` and write `icon: { logo: 'your-logo.svg' }`.

If you remove a page that people have links to, add its old address to `movedPages` in `pages.ts`.

## Change the look

- **Colours and font:** `src/styles/tokens.css`. The site uses the device's own font. The dark colours are listed twice, once for the device's setting and once for the visitor's choice, so change both.
- **Icons:** `src/content/icons.ts`. They come from [Lucide](https://lucide.dev/icons), in plain grey so they are easy to replace. Their colours are `--tile` and `--glyph` in `tokens.css`.
- **Lock screen:** `src/components/lock`. It is plain on purpose, so this is a good place for something of your own. To add a wallpaper, change `background` in `LockScreen.module.css`. On a tablet, the page beside it is `--night` in `tokens.css`.
- **Animation:** screens change with the browser's own cross-fade, from `src/lib/crossFade.ts`. To change it, style `::view-transition-old(root)` and `::view-transition-new(root)`. Older browsers, and visitors who ask for reduced motion, get instant changes.

## How it works

- **Back button:** Back closes the open page and goes home. `src/lib/nav.ts` keeps home one step behind every page.
- **Opening an app:** its page opens over home on a phone, and beside the phone on a laptop. The dock stays in reach.
- **Light and dark:** the site follows the device until a visitor uses the toggle at the top right. Switching back to what the device uses makes it follow the device again.
- **Locking:** the button is at the top right, beside the light and dark toggle. The phone unlocks to the screen that was open, at the same place. It is locked at the start of each visit.

## Analytics

Off until you set `VITE_POSTHOG_KEY` (see `.env.example`). The site then sends only the events listed in `src/lib/analytics.ts` to PostHog, with no cookies. Switch on cookieless mode in the PostHog project too, or PostHog ignores them.

## Publish it

Run `npm run build` and host the `dist` folder. Every address must serve `index.html`, or links to pages will not open. `vercel.json` does this on Vercel.

## Licence

MIT. Use it, change it and share it, as long as the text in `LICENSE` stays with the code. The icons are from Lucide, under the ISC licence.
