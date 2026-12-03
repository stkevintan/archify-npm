import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import {
  ARCHIFY_BIN,
  ARCHIFY_ROOT,
  SCHEMAS_DIR,
  preflightPrPack,
  validatePrPack,
  buildPrPack,
  exportSvgArtifacts,
  assertCamoSafeSvg,
} from '../index.mjs';

test('exports resolve and license/schema files exist', () => {
  assert.ok(fs.existsSync(ARCHIFY_BIN));
  assert.ok(fs.existsSync(path.join(SCHEMAS_DIR, 'pr-pack.schema.json')));
  assert.ok(fs.existsSync(path.join(ARCHIFY_ROOT, 'LICENSE')));
  assert.ok(fs.existsSync(path.join(ARCHIFY_ROOT, 'NOTICE')));
  assert.equal(typeof preflightPrPack, 'function');
  assert.equal(typeof validatePrPack, 'function');
  assert.equal(typeof buildPrPack, 'function');
});

test('buildPrPack renders Camo-safe light/dark SVGs without browser or modules/', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'webfuse-archify-test-'));
  try {
    const diagram = {
      schema_version: 1,
      diagram_type: 'architecture',
      meta: {
        title: 'Smoke Test Architecture',
        output: 'architecture.html',
        visual_preset: 'signal-flow',
      },
      components: [
        { id: 'api', type: 'backend', label: 'API Gateway', pos: [80, 140], size: [140, 60], change: 'modified' },
        { id: 'worker', type: 'backend', label: 'Diagram Worker', pos: [340, 140], size: [150, 60], change: 'added' },
      ],
      connections: [
        { id: 'api-worker', from: 'api', to: 'worker', label: 'publish', change: 'added' },
      ],
    };
    const pack = {
      schema_version: 1,
      kind: 'pr-pack',
      title: 'Add Diagram Worker',
      summary: 'Routes diagram publishing through a dedicated worker.',
      repository: 'example/repo',
      baseSha: '1'.repeat(40),
      headSha: '2'.repeat(40),
      stats: { filesChanged: 2, additions: 80, deletions: 10 },
      views: [
        {
          id: 'architecture',
          type: 'architecture',
          input: 'architecture.json',
          title: 'Architecture',
          caption: 'API Gateway now delegates publishing to Diagram Worker.',
        },
      ],
    };
    fs.writeFileSync(path.join(tmp, 'architecture.json'), JSON.stringify(diagram, null, 2));
    const packPath = path.join(tmp, 'pr-pack.json');
    fs.writeFileSync(packPath, JSON.stringify(pack, null, 2));

    const outDir = path.join(tmp, 'out');
    const result = await buildPrPack(packPath, {
      outDir,
      platform: 'github',
      html: false,
    });
    assert.equal(result.ok, true);
    assert.equal(result.assets.length, 2);
    for (const asset of result.assets) {
      const svg = fs.readFileSync(asset.path, 'utf8');
      assert.ok(svg.includes('<svg'));
      assertCamoSafeSvg(svg, { assert: true });
    }
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('exportSvgArtifacts renders standalone SVG', async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'webfuse-archify-svg-'));
  try {
    const input = path.join(tmp, 'arch.json');
    fs.writeFileSync(input, JSON.stringify({
      schema_version: 1,
      diagram_type: 'architecture',
      meta: { title: 'Standalone', output: 'arch.html' },
      components: [
        { id: 'a', type: 'backend', label: 'Service A', pos: [60, 120], size: [140, 60] },
        { id: 'b', type: 'database', label: 'Service B', pos: [300, 120], size: [140, 60] },
      ],
      connections: [{ id: 'ab', from: 'a', to: 'b', label: 'queries' }],
    }));
    const res = await exportSvgArtifacts({
      type: 'architecture',
      input,
      output: path.join(tmp, 'out', 'arch'),
      theme: 'both',
    });
    assert.equal(res.ok, true);
    assert.equal(res.outputs.length, 2);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('CLI bin responds to pr --help', () => {
  const out = execFileSync(process.execPath, [ARCHIFY_BIN, 'pr', '--help'], { encoding: 'utf8' });
  assert.match(out, /preflight/);
  assert.match(out, /build/);
});
