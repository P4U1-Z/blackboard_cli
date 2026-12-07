# blackboard_cli

A command-line tool for Kozminski University's Blackboard, built on Playwright for SSO login and page automation.

## Commands

| Command | Description |
|---|---|
| `login` | Sign in via Kozminski SSO and save the session |
| `logout` | Clear the saved session |
| `courses` | List your enrolled courses |
| `grades` | Show grades across all your courses |
| `materials <courseId>` | List (or download with `-d <dir>`) course materials |
| `assignments` | Show upcoming assignments and deadlines |
| `announcements` | Show your activity stream / announcements |
| `inspect <path>` | Debug helper: dump a logged-in page's HTML + screenshot |

## Requirements

- [Node.js](https://nodejs.org/) 18 or later (includes npm)

## Install

```bash
git clone https://github.com/P4U1-Z/blackboard_cli.git
cd blackboard_cli
npm install
npx playwright install chromium
npm link
```

Then run `blackboard_cli login` to get started. Session data is stored locally in `~/.bbcli` and never committed.

> On Windows, if `npm link` fails, run PowerShell as Administrator, or call the CLI directly with `node index.js <command>`.

## Update

`npm link` points `blackboard_cli` straight at this folder, so updating just means pulling the latest code:

```bash
npm run update
```

(equivalent to `git pull && npm install`)

## License

MIT — see [LICENSE](LICENSE).

## Author

Made by [Paweł Żabka](https://github.com/P4U1-Z).
