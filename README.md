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

Choose your search engine and assistant, customize shortcuts, pin sites and change the theme. Backups exclude search history.

## Privacy

Search history and Google suggestions are off by default. History stores up to 50 searches locally. Suggestions send what you type to Google.

Use **Copy & open** to keep prompts out of URLs.

## New tab extensions

Download and Unzip the file for your browser.

- [Chrome 134+](https://github.com/bharathajjarapu/Aria/releases/latest/download/Aria.zip) — Open `chrome://extensions`, enable **Developer mode**, then choose **Load unpacked** and select the folder.
- [Firefox 140+](https://github.com/bharathajjarapu/Aria/releases/latest/download/Aria-Firefox.zip) — Open `about:debugging#/runtime/this-firefox`, choose **Load Temporary Add-on** and select `manifest.json`. Repeat after restarting Firefox.

## Development

Use Node.js 24.12+ and pnpm.

```sh
pnpm install && pnpm dev
pnpm check && pnpm test
pnpm build
```

The site builds to `dist/`. Build extensions with `pnpm extension` or `pnpm firefox`.

Inspired by kholmogorov27's Chevron · Onest · Simple Icons

Made with ❤️ and 💻 by [Bharath](https://github.com/bharathajjarapu).
