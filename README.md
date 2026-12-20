# Aria

Aria is a Desktop Homepage built with Astro and TypeScript. Search the Web, Open a Site or Send a Prompt to an AI.

## How it works

Start typing to see up to four suggestions. Click the empty page to browse pinned sites, or type `!` to see all shortcuts.

| Type | Action |
| --- | --- |
| `what is AI` | Search with the default engine |
| `yt jazz`, `!yt jazz`, `jazz !yt` | Search YouTube |
| `wa`, `yt` | Open WhatsApp Web or YouTube |
| `gh/withastro/astro`, `r/technology` | Open a Repository or Subreddit |
| `gpt explain DNS`, `cd explain DNS`, `pplx explain DNS`, `gem explain DNS` | Ask ChatGPT, Claude, Perplexity or Gemini |
| `!ai explain DNS` | Use the preferred assistant |

## Shortcuts

| Key | Action |
| --- | --- |
| Enter | Open the destination |
| Shift + Enter | Open in a new tab |
| Tab | Switch destinations or accept a suggestion |
| Arrow keys | Navigate suggestions and pins |
| Hold Shift | Show pinned sites as tiles |
| Esc | Return to editing or clear the input |
| Ctrl + , or ⌘ + , | Open settings |

## Settings

Choose your default search engine and assistant, edit shortcuts and aliases, or add your own sites, apps and assistants. Pin sites for quick access and arrange destinations in Tab order. Change the theme, outline, text, pattern and motion in Appearance.

Turn off **General → Show Tips** to hide the welcome tip, keyboard hints, pin key labels and **Copy & open** guidance. Enter still copies prompts for Gemini. If clipboard access fails, Aria shows how to copy manually.

Use **General → Backups** to move settings and shortcuts between browsers. Aria checks the JSON file and asks before replacing your settings. Search history stays on your device.

## Privacy

**Save searches** and **Google suggestions** are off by default. You can enable them separately in **Settings → Privacy**.

- **Save searches** keeps up to 50 completed web searches in your browser.
- **Google suggestions** sends text to Google after a short pause. Type the shortcut first to keep a prompt out of suggestions.

On the website, Google suggestions also carry your Google cookies, so Google can link what you type to your account. The extensions send no cookies.

Prompt links may appear in browser history. Use **Copy & open** to paste a prompt manually.

## New tab extensions

Both desktop extensions load Aria from local files. After installing dependencies, build the version you need.

- **Chrome** — Run `pnpm extension`. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select the generated `extension/` folder.
- **Firefox** — Run `pnpm firefox`. Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select `firefox/manifest.json`. Open a new tab and choose **Keep Changes**. Temporary installations last until Firefox restarts. [Mozilla signing](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/) is required for permanent installation in standard Firefox.

Click **Reload** after rebuilding. Turn on **Settings → General → New tabs Focus** to type directly into Aria. This opens the bundled page once more in the same tab and can show its extension URL in the address bar. Press **Ctrl + L** or **⌘ + L** to focus the address bar.

The extension stores its settings separately from the website. Use **Settings → General → Backups** to transfer them. Enable **Google suggestions** under **Privacy** to grant optional access to `suggestqueries.google.com`. Turning suggestions off removes that access.

## Development

Requires Node 24.12+ and pnpm.

```sh
pnpm install
pnpm dev
```

## Build

```sh
pnpm check
pnpm test
pnpm build
pnpm preview
```

The build writes static files to `dist/`. Install Chromium once before running the browser tests.

```sh
pnpm exec playwright-core install chromium
pnpm test:browser
pnpm test:extension
```

## Release

Every push to `main` and every pull request is checked automatically. Nothing is published until you push a version tag, which runs the same checks and adds both extension ZIPs to a GitHub release.

Update `version` in `chrome/manifest.json`, commit and push, then push a matching tag.

```sh
git tag v1.0.1
git push origin v1.0.1
```

Inspired by Chevron (kholmogorov27). Set in Onest. Brand icons adapted from Simple Icons.

Made by [Bharath](https://github.com/bharathajjarapu) with ❤️ and 💻.
