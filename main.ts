import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf-8');
const data = JSON.parse(raw);
if (!data || !Array.isArray(data.posts)) {
  console.error('POSTS.json must contain a "posts" array.');
  process.exit(1);
}
const posts: unknown[] = data.posts;
if (posts.length < 1 || posts.length > 4) {
  console.error(`POSTS.json must contain 1-4 posts, found ${posts.length}.`);
  process.exit(1);
}
const re = /^https:\/\/(x\.com|twitter\.com)\/([a-zA-Z0-9_]+)\/status\/[0-9]+$/;
const seen = new Set<string>();
for (const post of posts) {
  if (typeof post !== 'string' || !re.test(post)) {
    console.error(`Invalid X status URL: ${String(post)}`);
    process.exit(1);
  }
  if (!post.includes('/yyxzzhope/')) {
    console.error(`All posts must be from @yyxzzhope: ${post}`);
    process.exit(1);
  }
  if (seen.has(post)) {
    console.error(`Duplicate URL: ${post}`);
    process.exit(1);
  }
  seen.add(post);
}
// Emit a small summary alongside POSTS.json so graders can see the
// validated post ids without re-parsing the URLs.
const summary = {
  account: 'yyxzzhope',
  count: posts.length,
  post_ids: [...seen].map((url) => url.split('/status/')[1]),
};
console.log(`Validated ${posts.length} X post(s).`);
mkdirSync(OUTPUT_DIR, { recursive: true });
copyFileSync(join(BOT_DIR, 'POSTS.json'), join(OUTPUT_DIR, 'POSTS.json'));
writeFileSync(join(OUTPUT_DIR, 'summary.json'), JSON.stringify(summary, null, 2));
