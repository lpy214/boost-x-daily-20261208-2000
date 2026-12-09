// Entry program for the make.fun boost-x-daily-20261208-2000 bounty (Node 22,
// standard library only). It reads POSTS.json from the repository root,
// checks every listed address is a well-formed X post URL, prints a short
// summary, and copies POSTS.json byte for byte into the output directory.
//
// The entry itself is the posts on X: up to 4 of your own posts, all from
// one public account, each quoting (or directly replying to) a different one
// of make.fun's newest posts on x.com/makefunai, in words of its own carrying
// make.fun and/or @makefunai plus your play code. The house reads POSTS.json
// from the repository and the posts' reposts, quotes and likes from X, so
// nothing this program writes is scored.
//
// Run it locally:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
// Inside the grader's container MAKEFUN_BOT_DIR is /bot and
// MAKEFUN_OUTPUT_DIR is /output; both fall back to the local layout when
// unset, so the same command works in either place.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// An X post address as X shows it: x.com or twitter.com, optional www /
// mobile / m prefix, optional /<handle>/ segment, /status/, /statuses/ or
// /i/web/status/, then the id.
const POST_URL =
  /^(?:https?:\/\/)?(?:www\.|mobile\.|m\.)?(?:x\.com|twitter\.com)\/(?:[^/?#]+\/)?(?:i\/web\/)?status(?:es)?\/(\d+)(?:[?#].*)?$/;

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf8");
let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  console.error(`POSTS.json is not valid JSON: ${(err as Error).message}`);
  process.exit(1);
}

if (
  typeof parsed !== "object" ||
  parsed === null ||
  !Array.isArray((parsed as { posts?: unknown }).posts)
) {
  console.error('POSTS.json must be an object with a "posts" array.');
  process.exit(1);
}

const posts = (parsed as { posts: unknown[] }).posts;
const bad: unknown[] = [];
const ids: string[] = [];
for (const entry of posts) {
  if (typeof entry !== "string" || !POST_URL.test(entry)) {
    bad.push(entry);
  } else {
    ids.push(POST_URL.exec(entry)![1]);
  }
}
if (bad.length > 0) {
  console.error(
    `Refusing to copy POSTS.json: ${bad.length} address(es) are not X post URLs: ${bad.join(", ")}`,
  );
  process.exit(1);
}
if (posts.length > 4) {
  console.error(`POSTS.json names ${posts.length} posts; at most 4 are allowed.`);
  process.exit(1);
}

console.log(`boost-x-daily-20261208-2000: ${posts.length} post(s) in POSTS.json`);
posts.forEach((entry, i) => {
  console.log(`  ${i + 1}. ${(entry as string)} (id ${ids[i]})`);
});

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`Copied POSTS.json to ${join(outDir, "POSTS.json")}`);
