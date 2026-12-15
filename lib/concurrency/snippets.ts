/*
 * Joshua
 *
 * I wrote this to pull short pieces out of the demo code so we can show
 * the actual lines that make reports get lost or stuck, and how we fix it.
 */

import fs from "node:fs";
import path from "node:path";
import type { Snippets } from "./types";

function pull(text: string, name: string) {
  const start = text.indexOf("// snippet: " + name);
  const end = text.indexOf("// endsnippet", start);
  if (start === -1 || end === -1) {
    throw new Error("Missing snippet " + name);
  }

  const code = text.slice(start, end).split("\n").slice(1).join("\n").trimEnd();
  const startLine = text.slice(0, start).split("\n").length + 1;

  return {
    file: "lib/concurrency/worker.ts",
    startLine,
    code,
  };
}

export function readSnippets(): Snippets {
  const file = path.join(process.cwd(), "lib", "concurrency", "worker.ts");
  const text = fs.readFileSync(file, "utf8");

  return {
    helpers: pull(text, "helpers"),
    raceBroken: pull(text, "race-broken"),
    raceFixed: pull(text, "race-fixed"),
    deadlockBroken: pull(text, "deadlock-broken"),
    deadlockFixed: pull(text, "deadlock-fixed"),
  };
}
