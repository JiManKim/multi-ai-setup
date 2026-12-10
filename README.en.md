# multi-ai-setup

[![npm](https://img.shields.io/npm/v/multi-ai-setup)](https://www.npmjs.com/package/multi-ai-setup)
[![test](https://github.com/JiManKim/multi-ai-setup/actions/workflows/test.yml/badge.svg)](https://github.com/JiManKim/multi-ai-setup/actions/workflows/test.yml)
[![license: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen)

[한국어](README.md) · **English**

**One command** turns Claude Code into the lead AI that cross-checks every answer with ChatGPT (via the Codex CLI) and Gemini (via the Gemini CLI) before replying.

```
question → Claude asks ChatGPT + Gemini → fixes what's wrong → short answer
           ...
           확인: ChatGPT ✓ · Gemini ✓
```

## Why

- **Fewer wrong answers than one model alone.** Claude consults two other models and reconciles disagreements instead of pasting them through.
- **No API keys.** You sign in with your existing ChatGPT and Google accounts in the browser. Nothing secret is asked for or stored.
- **Built for beginners.** Nine guided steps, each explained (in Korean) and confirmed. Re-running skips what's already done.
- **Easy to undo.** Your existing `~/.claude/CLAUDE.md` is backed up, and `--uninstall` removes only the block this tool added.

## Requirements

- [Node.js](https://nodejs.org) 20 or newer
- A Claude subscription (Pro / Max / Ultra) for Claude Code
- A ChatGPT account (free works for sign-in; usage depends on your plan)
- A Google account (Gemini CLI free tier)

## Usage

```bash
npx multi-ai-setup             # guided install
npx multi-ai-setup --dry-run   # preview, changes nothing
```

| Option | What it does |
|---|---|
| `--dry-run` | Show every step and command without changing anything |
| `-y`, `--yes` | Answer yes to every install prompt (you still sign in yourself) |
| `--uninstall` | Remove only the rules block from `~/.claude/CLAUDE.md` |
| `-v`, `--version` | Print the version |
| `-h`, `--help` | Show help |

## What it does

1. Checks Node.js ≥ 20
2. Installs Claude Code (`@anthropic-ai/claude-code`) if missing
3. Installs the Codex CLI (`@openai/codex`) if missing
4. Runs `codex login` (ChatGPT sign-in in your browser)
5. Installs the Gemini CLI (`@google/gemini-cli`) if missing
6. Runs `gemini` once so you can sign in with Google and trust a working folder
7. Installs the Codex plugin for Claude Code
8. Adds a marked rules block to `~/.claude/CLAUDE.md` (backed up first; the rest of the file is untouched) — see [`src/rules.md`](src/rules.md)
9. Sends a one-line test prompt to both ChatGPT and Gemini to verify they answer

## Undo

```bash
npx multi-ai-setup --uninstall                 # remove the rules block only
npm uninstall -g @openai/codex @google/gemini-cli   # remove the helper CLIs
```

The very first original of your `CLAUDE.md` is kept at `~/.claude/CLAUDE.md.bak-multi-ai-setup`.

## Notes

- Every question now also calls ChatGPT and Gemini, so answers take ~10–20 s longer and use those services' quotas.
- Gemini `429` / quota errors: wait, or change the model name in the rules block (`gemini-3.5-flash-lite`).

## Development

```bash
npm test                               # zero dependencies, nothing to install
node bin/multi-ai-setup.mjs --dry-run
```

Contributions welcome — see [CONTRIBUTING.md](CONTRIBUTING.md). If this helped you, a ⭐ helps others find it.

MIT License.
