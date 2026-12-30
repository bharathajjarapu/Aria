# Aria

[Aria](https://aria.bhrt.fyi) is a desktop homepage for searching the web, opening sites and asking AI assistants.

## How it works

Type to see up to four suggestions. Click the empty page for pinned sites or type `!` for all shortcuts.

| Type | Action |
| --- | --- |
| `what is AI` | Search with your default engine |
| `yt jazz`, `!yt jazz` or `jazz !yt` | Search YouTube |
| `wa` or `yt` | Open WhatsApp Web or YouTube |
| `gh/withastro/astro` or `r/technology` | Open a GitHub repository or subreddit |
| `gpt explain DNS` | Ask ChatGPT. Use `cd` for Claude, `pplx` for Perplexity or `gem` for Gemini |
| `!ai explain DNS` | Ask your default assistant |

With `Claude usage limits`, Enter asks Claude. Press Tab once to select your default search engine for the full phrase, then again to cycle destinations. Use `cd` or `!claude` to omit the name when switching.

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| Enter | Open the destination |
| Shift + Enter | Open in a new tab |
| Tab | Switch destinations or accept a suggestion |
| Arrow keys | Navigate suggestions and pins |
| Esc | Resume editing or clear the input |
| Ctrl + , or ⌘ + , | Open settings |

## Settings

Choose a default search engine and assistant, pin sites and set the Tab order. Edit aliases and shortcuts or add sites, apps and assistants.

- Place `%s` in a search URL or Aria appends the query.
- For shortcut icons, use up to two characters or emoji, or an SVG up to 1 KB. **Default** restores the site icon or initial.
- In **Appearance**, change the theme, backgrounds, outline, text, pattern and motion.
- Turn off **General → Show tips** to hide the welcome tip, keyboard hints and **Copy & open**.
- Use **General → Backups** to move settings and shortcuts between browsers, the website and extensions. Aria checks the JSON and asks before replacing settings. Backups exclude search history.

## Privacy

Both options under **Settings → Privacy** are off by default.

- **Save searches** keeps up to 50 web searches in your browser.
- **Google suggestions** sends text to Google after a short pause. Type the AI shortcut first to exclude prompts. On the website, Google cookies can link what you type to your account. Extensions omit cookies and request access to `suggestqueries.google.com` only while suggestions are enabled.

Prompt links can appear in browser history. Use **Copy & open** or enable **General → Copy prompts** to paste instead. Enter always copies Gemini prompts and prompts too long for links. If that fails, Aria shows how to copy manually.

## New tab extensions

Run `pnpm install`, then `pnpm extension` for Chrome or `pnpm firefox` for Firefox. If you have a [release ZIP](https://github.com/bharathajjarapu/Aria/releases), extract it and use that folder instead.

Enable **General → Focus new tabs** to type directly into Aria. This reloads the page and may show the extension URL in the address bar.

### Chrome 134+

Open `chrome://extensions`, enable **Developer mode** and choose **Load unpacked**. Select `extension/`. To update, rebuild and click **Reload**.

### Firefox 140+

Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `firefox/manifest.json`. Open a new tab and choose **Keep Changes**. Back up settings before restarting or updating, then load the add-on again. Permanent installation requires [Mozilla signing](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/).

## Development

Aria uses Astro and TypeScript. With Node.js 24.12+ and pnpm, run `pnpm install` then `pnpm dev`.

```sh
pnpm check && pnpm test
pnpm build && pnpm preview
```

The static site builds to `dist/`. Social previews use `https://aria.bhrt.fyi`.

For browser tests, run `pnpm exec playwright-core install chromium` once, then `pnpm test:browser && pnpm test:extension`.

### Extension releases

GitHub checks pull requests and pushes to `main`. To publish both ZIPs, commit and push the version in `chrome/manifest.json`, then push a matching tag. GitHub reruns the checks before publishing.

```sh
git tag v1.0.0 && git push origin v1.0.0
```

Made by [Bharath](https://github.com/bharathajjarapu), inspired by kholmogorov27's Chevron. Set in Onest with brand icons adapted from Simple Icons.
