#!/usr/bin/env node
// Sync slim @webfuse/archify from a local clone of tt-a1i/archify.
// Usage: node scripts/sync-upstream.mjs /path/to/tt-a1i-archify
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcRepo = process.argv[2];
if (!srcRepo) {
  console.error('Usage: node scripts/sync-upstream.mjs <path-to-tt-a1i-archify-repo>');
  process.exit(1);
}
const srcArchify = path.join(path.resolve(srcRepo), 'archify');
if (!fs.existsSync(path.join(srcArchify, 'package.json'))) {
  console.error(`Not a valid tt-a1i/archify checkout: ${srcArchify}`);
  process.exit(1);
}

const upstreamSha = execFileSync('git', ['-C', srcRepo, 'rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const upstreamPkg = JSON.parse(fs.readFileSync(path.join(srcArchify, 'package.json'), 'utf8'));
const SKIP = new Set(['modules', 'examples', 'package.json', 'package-lock.json', 'SKILL.md', 'skill-release.json']);
const KEEP_SCRIPTS = new Set(['sync-upstream.mjs']);

for (const entry of fs.readdirSync(srcArchify)) {
  if (SKIP.has(entry)) continue;
  const target = path.join(root, entry);
  if (entry === 'scripts') {
    const saved = new Map();
    for (const name of KEEP_SCRIPTS) {
      const p = path.join(target, name);
      if (fs.existsSync(p)) saved.set(name, fs.readFileSync(p));
    }
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(path.join(srcArchify, entry), target, { recursive: true });
    for (const [name, buf] of saved) fs.writeFileSync(path.join(target, name), buf);
    continue;
  }
  if (entry === 'pr') {
    const savedIndex = fs.existsSync(path.join(target, 'index.mjs'))
      ? fs.readFileSync(path.join(target, 'index.mjs'))
      : null;
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(path.join(srcArchify, entry), target, { recursive: true });
    if (savedIndex) fs.writeFileSync(path.join(target, 'index.mjs'), savedIndex);
    continue;
  }
  fs.rmSync(target, { recursive: true, force: true });
  fs.cpSync(path.join(srcArchify, entry), target, { recursive: true });
}

const pkgPath = path.join(root, 'package.json');
const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8'));
pkg.version = upstreamPkg.version;
pkg.upstream = {
  repository: 'https://github.com/tt-a1i/archify',
  version: upstreamPkg.version,
  commit: upstreamSha,
};
fs.writeFileSync(pkgPath, JSON.stringify(pkg, null, 2) + '\n');
console.log(`Synced @webfuse/archify to upstream v${upstreamPkg.version} (${upstreamSha.slice(0, 12)})`);
