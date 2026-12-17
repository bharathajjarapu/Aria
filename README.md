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

Use **General → Backups** to move settings and shortcuts between browsers. Aria checks the JSON file and asks before replacing your settings. Search history stays on your device.

## Privacy

**Save searches** and **Google suggestions** are off by default. You can enable them separately in **Settings → Privacy**.

- **Save searches** keeps up to 50 completed web searches in your browser.
- **Google suggestions** sends text to Google after a short pause. Type the shortcut first to keep a prompt out of suggestions.

Prompt links may appear in browser history. Use **Copy & open** to paste a prompt manually.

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
pnpm exec playwright-core install chromium --only-shell
pnpm test:browser
```

Inspired by Chevy. Set in [Bricolage Grotesque](https://github.com/ateliertriay/bricolage). Brand icons adapted from [Simple Icons](https://github.com/simple-icons/simple-icons).

Made by [Bharath](https://github.com/bharathajjarapu) with ❤️ and 💻.
