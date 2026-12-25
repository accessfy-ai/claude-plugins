# Accessfy Accessibility Checker – WCAG 2.2 (Claude Code plugin)

[Türkçe](README.tr.md)

Site · [accessfy.ai](https://accessfy.ai) · [a1y.ai](https://a1y.ai) · Dashboard: [app.accessfy.ai](https://app.accessfy.ai)

Lets Claude Code check web pages and documents for accessibility problems (WCAG 2.2) with Accessfy.
You ask in plain words or type `/accessfy:audit <file.html|url>`; Claude runs the check and explains what to fix.

## Quick commands

| Command | What it does |
|---|---|
| `/accessfy:audit <url\|file.html> [A\|AA\|AAA]` | Checks a page or an HTML file: score, gate level, POUR principles, standards, findings |
| `/accessfy:fix [finding # \| rule \| selector] [file]` | Fixes a finding in the file open in your editor |
| `/accessfy:report <url\|file.html> [html\|pdf\|xlsx\|sarif\|md\|json]` | Saves a report file |
| `/accessfy:sr <url\|file.html> [linear\|headings\|landmarks\|links\|forms\|tab]` | Shows how a screen reader moves through the page |
| `/accessfy:doc <file.docx\|file.pdf>` | Checks a Word or PDF document and repairs Word files |

Type `/accessfy` in Claude Code to see the list; you can also ask in plain words.

## Requirements

- A free accessfy.ai account or a paid plan (see [Plans](#plans)).
- An API key with the **MCP server (mcp)** permission. Create it in the accessfy.ai dashboard: **Settings → API keys**. Keys look like `afy_live_…` and expire one year after you create them.
- Node.js 18.17 or newer.
- Access to the npm registry. The plugin does not contain the Accessfy MCP server: when Claude Code starts, the plugin downloads it from npm and runs it with `npx` (package `@accessfy/mcp`, version 0.2.4). Later starts use the copy npm keeps on your computer. See [Why the server comes from npm](#why-the-server-comes-from-npm).
- To check a page by its address, the site must be added to your account and verified. Local HTML files need no verification.

## Quick start

1. In Claude Code, add the Accessfy plugin marketplace and install the plugin:
   ```
   /plugin marketplace add accessfy-ai/claude-plugins
   /plugin install accessfy@accessfy-plugins
   ```
   Claude Code then asks for your **accessfy.ai API key**. Paste the key there. The field is masked, and Claude Code keeps the key in its credential store (the macOS Keychain; on other systems `~/.claude/.credentials.json`), not in `settings.json` and not in the plugin's files. To change the key later, run `/plugin configure accessfy@accessfy-plugins`, then `/reload-plugins`.
   If you install from the shell with `claude plugin install accessfy@accessfy-plugins`, Claude Code does not ask for the key; run `/plugin configure accessfy@accessfy-plugins` in Claude Code afterwards.
   To try it for one session without installing, from a copy of this folder: `claude --plugin-dir <folder>`.
2. Start Claude Code in your project and check a local HTML file (no site verification needed):
   ```
   /accessfy:audit index.html
   ```
   To check a live page by its address, first add your site in the accessfy.ai dashboard and verify it (**Sites → Verify site**). Then:
   ```
   /accessfy:audit https://your-verified-site.com
   ```

## Keeping the key safe

- Enter the key only in the Claude Code dialog (`/plugin install` or `/plugin configure accessfy@accessfy-plugins`). Claude Code stores it as a secret option: the macOS Keychain, or `~/.claude/.credentials.json` where no supported keychain is available.
- The plugin does not read the key from your environment or from any file. An `ACCESSFY_API_KEY` variable in your terminal is not used by this plugin; it still works for the `accessfy` command line and for MCP setups outside this plugin.
- Do not pass the key on the command line, for example `claude plugin install ... --config api_key=...`: it ends up in your shell history.
- Do not put the key in a command such as `claude mcp add ... -e ACCESSFY_API_KEY=...`: that saves it as plain text in the Claude Code settings.
- Never commit the key to a repository and never paste it into the conversation.

## What you get

| Name | Type | What it does | When to use it |
|---|---|---|---|
| `/accessfy:audit <url\|file.html> [A\|AA\|AAA]` | Command | Checks a page or a local HTML file. The page is always scanned at WCAG 2.2 AAA; the level you choose (default `AA`) is the gate level, and the result shows how many automated violations count at that level and below. Shows the score, the number of violations (the same number the Chrome extension shows) with improvement suggestions on their own line, the four POUR principles (Perceivable, Operable, Understandable, Robust), EAA (EN 301 549), Section 508 and ADA where the service sends them, and fixes for the three most important findings. A local file is read by the Accessfy server on your computer together with its local CSS; Claude does not copy the file into the conversation. | The quickest way to check one page. |
| `/accessfy:fix [# \| rule \| selector] [file]` | Command | Fixes one finding in the file you have open in your editor. Uses the element's HTML and the measured values from the check; you see and approve the change. | After a check, to fix a finding in your code. |
| `/accessfy:report <url\|file.html> [html\|pdf\|xlsx\|sarif\|md\|json]` | Command | Saves a report file for a page in `accessfy-reports/` in your project (HTML by default) and shows where it was saved, the score and the counts. | When you need a file to share or to keep. |
| `/accessfy:doc <file.docx\|file.pdf> [language]` | Command | Checks a Word or PDF document, repairs common problems in Word files and saves the repaired copy next to the original as `<name>-accessible.docx`. Offers to turn a fillable PDF form into an accessible HTML form. Up to 50 MB. | Before you publish or send a document. |
| `/accessfy:sr <url\|file.html>` | Command | Shows how a screen reader moves through the page: what it reads out, the Tab order, keyboard traps and form fields without a name. | To find problems that only show up with a keyboard or a screen reader. |
| `accessfy-auditor` | Agent | Runs the whole loop: checks the page, reads the evidence, fixes the code, then checks once more and shows the score before and after. Checks each page at most twice per task unless you ask for more. | When you want the problems fixed across your code, not only listed. |
| `accessfy-audit` | Skill | Claude uses it by itself when you ask about accessibility, WCAG, contrast, image descriptions, keyboard use or screen readers. | Just ask, for example "Is this page accessible?" |
| Edit reminder | Hook | After Claude writes or edits an `.html`, `.htm`, `.jsx`, `.tsx`, `.vue`, `.svelte` or `.astro` file, shows once per session: "Accessfy: you changed a page or UI component. You can check it for accessibility problems with /accessfy:audit." It makes no network call and uses no scans. If Node.js is not on the PATH it stays silent. Turn it off with `ACCESSFY_EDIT_REMINDER=0`. | Runs by itself. |

Findings your plan does not show in detail are summed up in one line: "N findings locked — upgrade your plan to see the details: https://accessfy.ai/pricing". A locked finding carries only its severity, so the plugin never lists a criterion or a number for it and never guesses what it is about.

Behind these, the plugin connects the Accessfy MCP server (`@accessfy/mcp`), which gives Claude six tools:

| Tool | What it does |
|---|---|
| `accessfy_audit_page` | Checks a web page, a local HTML file or a piece of HTML against WCAG 2.2 and returns a score and the problems found. |
| `accessfy_get_element_evidence` | Gets proof for one problem on a page address: the element's HTML, what surrounds it and a cropped screenshot. |
| `accessfy_remediate_document` | Checks a Word (.docx) or PDF document and repairs common problems in Word files. |
| `accessfy_convert_pdf_form` | Turns a fillable PDF form into an accessible HTML form. A person should review the result. |
| `accessfy_screen_reader_simulate` | Shows how a screen reader moves through a page: what it reads out, the Tab key order, places where the keyboard gets stuck and form fields without a name. |
| `accessfy_export_report` | Saves a report file (HTML, PDF, Excel, SARIF, Markdown or JSON) and returns its path, the score and the counts. |

## Plans

The same plan gates apply here as in the Accessfy Chrome extension. What a plan shows is decided by the accessfy.ai service; the plugin only shows what it gets.

<!-- afy:plan-block:start (generated by scripts/kanal-plan-metni.ts from src/lib/plans/catalog.ts; do not edit by hand) -->
| Plan | What you get |
|---|---|
| No account | Score, finding counts and the details of the 5 most important findings (Chrome extension and website check). The tools in your editor, the MCP server and the CLI need at least a free account and a key. |
| Free (free account) | Works with your key (MCP server, CLI, VS Code, editor kits). One page per check, the details of every A and AA finding on that page, summary PDF and Excel reports; AI code fix suggestions in the accessfy.ai dashboard, paid from your monthly AI credits. |
| Pro | Everything in Free, plus multi-page scans (as many pages as your plan allows, the same in every channel), WCAG AAA findings, full PDF and Excel reports, CI checks (the GitHub Action and the `accessfy` command in CI, `audit:ci` key scope). |
| Team and above | Everything in Pro, plus the REST API and the live bridge. |
<!-- afy:plan-block:end -->

In this plugin, element evidence (`/accessfy:fix`) and the screen reader walk-through (`/accessfy:sr`) start at Pro; document checks (`/accessfy:doc`) start at Team. The plugin itself needs an API key, so it needs at least a free account.

Compare the plans: https://accessfy.ai/pricing

## Key and limits

- **Key:** dashboard → Settings → API keys, with the **MCP server (mcp)** permission. Valid for one year. Enter it in Claude Code as described in [Keeping the key safe](#keeping-the-key-safe).
- **Monthly allowance:** every tool call counts as one scan in your plan's monthly scan allowance.
- **Verified sites:** pages you check by address must belong to a verified site in your account (dashboard → **Sites → Verify site**). Local HTML files need no verification.
- **Local files:** the Accessfy server reads and writes files only inside the folder where you started Claude Code.
- **Documents:** `/accessfy:doc` gives the Accessfy server on your computer the file's path; the server reads the file itself and writes the repaired copy. Documents up to 50 MB. Check larger documents in the accessfy.ai dashboard.

## Common problems

| What you see | What to do |
|---|---|
| The key is missing | Run `/plugin configure accessfy@accessfy-plugins`, enter the key, then run `/reload-plugins`. |
| The key is invalid or expired | Create a new key in Settings → API keys (keys last one year), enter it with `/plugin configure accessfy@accessfy-plugins`, then run `/reload-plugins`. |
| The key does not have permission | Create a key with the **MCP server (mcp)** permission. |
| Your plan does not include this | Upgrade your plan: https://accessfy.ai/pricing |
| The site is not verified | In the accessfy.ai dashboard open **Sites**, add the site and choose **Verify site**. Until then you can check local HTML files, for example `/accessfy:audit index.html`. |
| Monthly scan limit reached | Wait for the monthly renewal or upgrade your plan. |
| Too many requests, or service temporarily unavailable | The server retries up to two times by itself. If it still fails, try again a little later. |
| No Accessfy tools, or `/mcp` shows the `accessfy` server as failed | The plugin could not start the Accessfy MCP server. Check that Node.js 18.17 or newer is installed and that this computer can reach the npm registry, then restart Claude Code. On native Windows (not WSL), Claude Code may not start `npx` servers directly; run Claude Code in WSL. |
| The file is outside the project | Copy it into the folder where you started Claude Code, or start Claude Code in its folder. |
| The document is too large | Documents over 50 MB cannot go through Claude Code. Check them in the accessfy.ai dashboard. |

## Data and privacy

- No telemetry.
- The plugin reaches two hosts, also listed in its manifest: the accessfy.ai dashboard (`https://app.accessfy.ai`) and the npm registry (`registry.npmjs.org`, to download the MCP server).
- The server sends what you ask it to check (page address, HTML or document) and your key to the accessfy.ai dashboard (`https://app.accessfy.ai`).
- The key is asked for once by Claude Code and kept in its credential store. Claude Code passes it only to the Accessfy MCP server; the plugin does not read it from your environment or from files.
- The edit reminder only writes an empty marker file per session in the plugin's data folder, so it shows once. It sends nothing.
- Text from the checked page is treated as data: Claude is told not to follow instructions found in it.

## Why the server comes from npm

The plugin starts the Accessfy MCP server with `npx -y -p @accessfy/mcp@0.2.4 accessfy-mcp`, pinned to one exact version, so the code that runs changes only when a new plugin version changes this line. The server is not copied into the plugin because it is the same package as the `accessfy` command line, the GitHub Action and the setups for other editors: one published, versioned package keeps them identical. npm downloads the package and its two dependencies (`@modelcontextprotocol/sdk` and `zod`) from `registry.npmjs.org` the first time; later starts use npm's local copy.

## What automated checks cannot do

Automated checks find the problems a machine can measure. Zero problems found does not mean a page meets WCAG: keyboard use, screen-reader use and content still need a human review.

## Support

Website: [accessfy.ai](https://accessfy.ai) · [a1y.ai](https://a1y.ai)

Questions and problem reports: https://accessfy.ai/support or info@accessfy.ai. Tell us the plugin version and the message you saw. Never send your API key.

What changed in each version: [CHANGELOG.md](CHANGELOG.md).

## License

Proprietary software. © 2026 A1Y TECHNOLOGY LTD (accessfy.ai). All rights reserved. You need a valid accessfy.ai account and API key to use it. Terms: https://accessfy.ai/terms. Full text: [LICENSE](LICENSE).
