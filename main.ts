// Boost X entry (Node 22+, standard library only).
// The entry itself is the four posts on X listed in POSTS.json: two direct
// replies under the busiest @makefunai posts and two quotes with original
// text cards, each carrying make.fun or @makefunai plus a play code, and
// each target post liked first from the same account.
// This program validates POSTS.json, copies it to the output directory,
// prints the list, and exits 0. It also refuses a list that mixes X
// accounts or repeats a post, since the bounty takes one account only.
// Local check: mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const parsed = JSON.parse(readFileSync(join(botDir, "POSTS.json"), "utf8")) as { posts?: unknown };
if (!Array.isArray(parsed.posts) || parsed.posts.length < 1 || parsed.posts.length > 4) {
  console.error("POSTS.json must list 1 to 4 post addresses");
  process.exit(1);
}
for (const post of parsed.posts) {
  if (typeof post !== "string" || !/^https:\/\/x\.com\/[A-Za-z0-9_]+\/status\/\d+$/.test(post)) {
    console.error(`not an X post address: ${String(post)}`);
    process.exit(1);
  }
}
const handles = new Set(parsed.posts.map((post) => String(post).split("/")[3]));
if (handles.size !== 1) {
  console.error("all posts must come from one X account");
  process.exit(1);
}
if (new Set(parsed.posts).size !== parsed.posts.length) {
  console.error("POSTS.json lists the same post twice");
  process.exit(1);
}
mkdirSync(outputDir, { recursive: true });
copyFileSync(join(botDir, "POSTS.json"), join(outputDir, "POSTS.json"));
console.log(`boost entry: ${parsed.posts.length} posts`);
for (const post of parsed.posts) console.log(post);
