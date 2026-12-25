# Changelog

All notable changes to the accessfy.ai plugin for Claude Code. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [0.2.4] - 2026-12-25

Site · [accessfy.ai](https://accessfy.ai)

### Changed

- Pinned to the Accessfy MCP server `@accessfy/mcp` version 0.2.4. Slow pages now return their result: the tools wait up to five minutes for a page.

## [0.2.3] - 2026-12-23

Site · [accessfy.ai](https://accessfy.ai)

### Changed

- Pinned to the Accessfy MCP server `@accessfy/mcp` version 0.2.3. That version changes only its packaging; the commands and results stay the same.

## [0.2.2] - 2026-12-23

Site · [accessfy.ai](https://accessfy.ai)

### Changed

- Pinned to the Accessfy MCP server `@accessfy/mcp` version 0.2.2. Reports saved with `/accessfy:report` have finding messages in the report language, and they say that no errors were found only when the result is clean.
- Turkish texts use the word "skor" for the score everywhere; the numbers do not change.

## [0.2.1] - 2026-12-21

Site · [accessfy.ai](https://accessfy.ai)

### Changed

- Pinned to the Accessfy MCP server `@accessfy/mcp` version 0.2.1.
- Accessfy plan names and limits in the README and in `/accessfy:report`: the free plan is called **Free** (formerly Start). A free account sees every violation in detail (AAA details on paid plans); without an account the Chrome extension and the quick audit on accessfy.ai show the details of the 5 most important findings, up to 10 single pages a day.
- Monthly scans, one count for every Accessfy tool: Free 300 (at most 30 a day); on paid plans your plan's limits apply. Element evidence (`/accessfy:fix`) and the screen reader walk-through (`/accessfy:sr`) stay on paid plans; for document checks (`/accessfy:doc`) plan limits apply. The plan decision stays on the server; the plugin shows what it gets.

## [0.2.0] - 2026-12-21

### Added

- Pinned to the accessfy.ai MCP server `@accessfy/mcp` version 0.2.0.
- New MCP tool `accessfy_locate_source` (from `@accessfy/mcp` 0.2.0): Claude can find the component file and line of a finding in your project (React, Vue, Svelte, plain HTML). It reads files only and needs no API key.

## [0.1.0]

First public release.

### Added

- Connects the accessfy.ai MCP server (`@accessfy/mcp`, pinned to version 0.1.0) to Claude Code. Claude Code asks for the API key when you install or enable the plugin (`userConfig` option `api_key`, marked sensitive) and keeps it in its credential store; change it with `/plugin configure accessfy@accessfy-plugins`. The plugin does not read the key from your environment.
- `/accessfy:audit` checks a page address or a local HTML file against WCAG 2.2. A local file is checked by its path: the accessfy.ai server on your computer reads the file and its local CSS, so Claude does not copy the file into the conversation, and no site verification is needed. Checking by address needs a site verified in your accessfy.ai account; the plugin says how to verify it.
- The audit shows the score, the number of violations (the same number the Chrome extension shows) with improvement suggestions on their own line, the four POUR principles, EAA (EN 301 549), Section 508 and ADA where the service sends them, and fixes for the three most important findings.
- `/accessfy:fix` fixes a finding in the file open in your editor. Element evidence is fetched without a screenshot unless you ask to see the element. It needs a paid plan and a page address; after a check of a local file the plugin shows the source line instead.
- `/accessfy:report` saves a report file for a page or a local HTML file (HTML by default; also PDF, Excel, SARIF, Markdown and JSON) with the `accessfy_export_report` tool, and shows where it was saved, the score and the counts.
- `/accessfy:doc` checks a Word or PDF document by its path and saves the repaired Word file next to the original as `<name>-accessible.docx`. Documents up to 50 MB.
- `/accessfy:sr` shows how a screen reader moves through a page: announcements, Tab order, keyboard traps and unnamed fields.
- `accessfy-audit` skill: Claude uses the accessfy.ai tools when you ask about accessibility in your own words.
- `accessfy-auditor` agent: checks a page, fixes the findings in your code and checks once more. It checks each page at most twice per task unless you ask for more.
- Edit reminder: after Claude writes or edits an `.html`, `.htm`, `.jsx`, `.tsx`, `.vue`, `.svelte` or `.astro` file, one reminder per session that `/accessfy:audit` can check it. No network call, uses no scans. It stays silent when Node.js is not on the PATH. Turn it off with `ACCESSFY_EDIT_REMINDER=0`.
- The same plan gates as the accessfy.ai Chrome extension. Locked findings are summed up in one line: "N findings locked — upgrade your plan to see the details: https://accessfy.ai/pricing". A locked finding carries only its severity, so no criterion or number is shown for it.
- Error messages are shown in plain words, without status numbers or internal error codes.
- The quick start checks a local HTML file first; the API key is entered only in the Claude Code dialog.
- Claude answers in your language. The README is in English and Turkish.
