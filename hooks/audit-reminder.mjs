#!/usr/bin/env node
// accessfy.ai: ONE reminder per session after Write/Edit. No network call, uses no scans.
// Input: the Claude Code PostToolUse JSON (stdin). Output: { systemMessage }, only on the first matching edit.
// Every error is swallowed (exit 0, no output): the reminder never breaks the user's work.
import { createHash } from "node:crypto";
import { mkdirSync, readdirSync, statSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, extname, join } from "node:path";

const UI_EXTENSIONS = new Set([".html", ".htm", ".jsx", ".tsx", ".vue", ".svelte", ".astro"]);
const REMINDER =
  "accessfy.ai: you changed a page or UI component. You can check it for accessibility problems with /accessfy:audit.";
const MARKER_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;
const MAX_INPUT_BYTES = 1024 * 1024;

function stateDir() {
  const base = process.env.CLAUDE_PLUGIN_DATA || join(tmpdir(), "accessfy-claude-plugin");
  return join(base, "reminders");
}

function pruneOld(dir, now) {
  try {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      try {
        if (now - statSync(p).mtimeMs > MARKER_MAX_AGE_MS) unlinkSync(p);
      } catch {}
    }
  } catch {}
}

/** Decision: returns the reminder text when one is due, otherwise null; writes the session marker. */
function decide(input, env = process.env, now = Date.now()) {
  if (env.ACCESSFY_EDIT_REMINDER === "0") return null;
  if (!input || typeof input !== "object") return null;
  const sessionId = typeof input.session_id === "string" ? input.session_id : "";
  const filePath = input.tool_input && typeof input.tool_input.file_path === "string" ? input.tool_input.file_path : "";
  if (!sessionId || !filePath) return null;
  if (!UI_EXTENSIONS.has(extname(basename(filePath)).toLowerCase())) return null;
  const dir = stateDir();
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  pruneOld(dir, now);
  const marker = join(dir, createHash("sha256").update(sessionId).digest("hex").slice(0, 32));
  try {
    writeFileSync(marker, "", { flag: "wx", mode: 0o600 }); // EEXIST: this session was already reminded
  } catch {
    return null;
  }
  return REMINDER;
}

async function main() {
  let raw = "";
  process.stdin.setEncoding("utf8");
  for await (const chunk of process.stdin) {
    raw += chunk;
    if (raw.length > MAX_INPUT_BYTES) return;
  }
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    return;
  }
  const message = decide(input);
  if (message) process.stdout.write(JSON.stringify({ systemMessage: message }) + "\n");
}

main().catch(() => {}).finally(() => process.exit(0));
