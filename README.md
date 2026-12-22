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

If you type `Claude usage limits`, Enter asks Claude. Press Tab once to search the entire phrase with your default engine, then Tab again to cycle through destinations. Use `cd` or `!claude` when you want to switch destinations without keeping the name.

## Shortcuts

| Key | Action |
| --- | --- |
| Enter | Open the destination |
| Shift + Enter | Open in a new tab |
| Tab | Switch destinations or accept a suggestion |
| Arrow keys | Navigate suggestions and pins |
| Esc | Return to editing or clear the input |
| Ctrl + , or ⌘ + , | Open settings |

## Settings

Choose your default search engine and assistant, edit shortcuts and aliases, or add your own sites, apps and assistants. Pin sites for quick access and arrange destinations in Tab order. Change the theme, outline, text, pattern and motion in Appearance.

In the shortcut editor, enter up to two characters or emoji, or upload an SVG up to 1 KB (1,024 bytes). Aria keeps the vector locally and includes it in settings backups. Choose **Default** to restore the site icon or initial.

Turn off **General → Show Tips** to hide the welcome tip, keyboard hints and **Copy & open** guidance. Enter still copies prompts for Gemini. If clipboard access fails, Aria shows how to copy manually.

Use **General → Backups** to move settings and shortcuts between browsers. Aria checks the JSON file and asks before replacing your settings. Search history stays on your device.

## Privacy

**Save searches** and **Google suggestions** are off by default. You can enable them separately in **Settings → Privacy**.

- **Save searches** keeps up to 50 submitted web searches in your browser.
- **Google suggestions** sends text to Google after a short pause. Type the shortcut first to keep a prompt out of suggestions.

On the website, Google suggestions also carry your Google cookies, so Google can link what you type to your account. The extensions send no cookies.

Prompt links may appear in browser history. Use **Copy & open** to paste a prompt manually.

## New tab extensions

Download the ZIP for your browser from [GitHub Releases](https://github.com/bharathajjarapu/Aria/releases) and extract it into a dedicated folder.

- **Chrome** — Use `Aria.zip`. Open `chrome://extensions`, turn on **Developer mode**, click **Load unpacked** and select the folder containing `manifest.json`. To update, replace the contents of that folder and click **Reload**.
- **Firefox** — Use `Aria-Firefox.zip`. Open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and select the extracted `manifest.json`. Open a new tab and choose **Keep Changes**. Repeat after restarting Firefox or updating. Export a backup before restarting or replacing the add-on. Permanent installation in standard Firefox requires [Mozilla signing](https://extensionworkshop.com/documentation/publish/signing-and-distribution-overview/).

**Upgrading an older Chrome build?** Aria now uses a fixed extension ID. Before updating for the first time, export your settings under **General → Backups**. If Chrome treats the update as a new installation, import that backup. Saved searches are excluded.

To build from source, run `pnpm extension` for Chrome or `pnpm firefox` for Firefox. Load the generated `extension/` or `firefox/` folder as described above.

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

The build writes static files to `dist/`. Set `SITE_URL` to the public website origin before building so social previews use absolute URLs. Cloudflare Pages builds default to `CF_PAGES_URL`.

Install Chromium once before running the browser tests.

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
