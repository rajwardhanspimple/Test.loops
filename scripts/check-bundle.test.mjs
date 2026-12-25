import { randomBytes } from 'node:crypto';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import {
  BUDGETS,
  checkBundle,
  evaluateBudgets,
  normalizeAssetPath,
  parseEntryAssets,
} from './check-bundle.mjs';

const tempDirs = [];

function createTempDist({ html, assets = {} } = {}) {
  const distDir = mkdtempSync(join(tmpdir(), 'check-bundle-test-'));
  tempDirs.push(distDir);

  if (typeof html === 'string') {
    writeFileSync(join(distDir, 'index.html'), html, 'utf8');
  }

  const assetsDir = join(distDir, 'assets');
  mkdirSync(assetsDir, { recursive: true });
  for (const [name, content] of Object.entries(assets)) {
    writeFileSync(join(assetsDir, name), content);
  }

  return distDir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop();
    if (dir) {
      rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe('normalizeAssetPath', () => {
  it('strips leading slashes, relative prefixes, and query strings', () => {
    expect(normalizeAssetPath('/assets/index-abc.js?v=123')).toBe(
      'assets/index-abc.js',
    );
    expect(normalizeAssetPath('./assets/style.css#top')).toBe(
      'assets/style.css',
    );
    expect(normalizeAssetPath('///assets/chunk.js')).toBe('assets/chunk.js');
  });

  it('ignores external URLs and empty values', () => {
    expect(normalizeAssetPath('https://cdn.example.com/app.js')).toBeNull();
    expect(normalizeAssetPath('//cdn.example.com/app.js')).toBeNull();
    expect(normalizeAssetPath('data:text/javascript,alert(1)')).toBeNull();
    expect(normalizeAssetPath('   ')).toBeNull();
  });
});

describe('parseEntryAssets', () => {
  it('extracts module scripts, modulepreload links, and stylesheets regardless of attribute order', () => {
    const html = `
      <!doctype html>
      <html>
        <head>
          <link rel="icon" href="/favicon.svg" />
          <!-- <script type="module" src="/assets/commented-out.js"></script> -->
          <script crossorigin src="/assets/index-main.js?v=1" type="module"></script>
          <link href="./assets/vendor-chunk.js?hash=9" rel="modulepreload" crossorigin />
          <link rel='stylesheet' crossorigin href='/assets/index-main.css?cache=2'>
          <script src="/assets/classic-non-module.js"></script>
        </head>
      </html>
    `;

    expect(parseEntryAssets(html)).toEqual({
      js: ['assets/index-main.js', 'assets/vendor-chunk.js'],
      css: ['assets/index-main.css'],
    });
  });

  it('deduplicates assets referenced multiple times', () => {
    const html = `
      <script type="module" src="/assets/app.js"></script>
      <link rel="modulepreload" href="/assets/app.js?dup=1" />
      <link rel="stylesheet" href="/assets/app.css" />
      <link rel="stylesheet" href="./assets/app.css" />
    `;

    expect(parseEntryAssets(html)).toEqual({
      js: ['assets/app.js'],
      css: ['assets/app.css'],
    });
  });
});

describe('evaluateBudgets', () => {
  const kb = (n) => Math.round(n * 1024);

  it('passes with no warnings when all assets are within targets', () => {
    const result = evaluateBudgets({
      initialJsRows: [{ file: 'assets/index.js', gzipBytes: kb(70) }],
      initialCssRows: [{ file: 'assets/index.css', gzipBytes: kb(10) }],
      lazyJsRows: [
        { file: 'assets/lazy-a.js', gzipBytes: kb(45) },
        { file: 'assets/lazy-b.js', gzipBytes: kb(50) },
      ],
    });

    expect(result.ok).toBe(true);
    expect(result.warnings).toEqual([]);
    expect(result.errors).toEqual([]);
  });

  it('warns when initial JS or CSS exceeds target but stays within ceiling', () => {
    const result = evaluateBudgets({
      initialJsRows: [{ file: 'assets/index.js', gzipBytes: kb(95) }],
      initialCssRows: [{ file: 'assets/index.css', gzipBytes: kb(30) }],
      lazyJsRows: [],
    });

    expect(result.ok).toBe(true);
    expect(result.errors).toEqual([]);
    expect(result.warnings).toHaveLength(2);
    expect(result.warnings[0]).toMatch(/Initial gzipped JS.*exceeds target/);
    expect(result.warnings[1]).toMatch(/Initial gzipped CSS.*exceeds target/);
  });

  it('fails when initial JS or CSS exceeds hard ceiling', () => {
    const result = evaluateBudgets({
      initialJsRows: [{ file: 'assets/index.js', gzipBytes: kb(125) }],
      initialCssRows: [{ file: 'assets/index.css', gzipBytes: kb(40) }],
      lazyJsRows: [],
    });

    expect(result.ok).toBe(false);
    expect(result.errors).toHaveLength(2);
    expect(result.errors[0]).toMatch(/Initial gzipped JS.*exceeds hard ceiling/);
    expect(result.errors[1]).toMatch(/Initial gzipped CSS.*exceeds hard ceiling/);
  });

  it('fails when any single lazy JS chunk exceeds the 60 KB per-chunk ceiling', () => {
    const result = evaluateBudgets({
      initialJsRows: [{ file: 'assets/index.js', gzipBytes: kb(40) }],
      initialCssRows: [{ file: 'assets/index.css', gzipBytes: kb(5) }],
      lazyJsRows: [
        { file: 'assets/lazy-ok.js', gzipBytes: kb(55) },
        { file: 'assets/lazy-huge.js', gzipBytes: kb(65) },
      ],
    });

    expect(result.ok).toBe(false);
    expect(result.errors).toHaveLength(1);
    expect(result.errors[0]).toMatch(
      /Lazy JS chunk assets\/lazy-huge\.js.*exceeds per-chunk ceiling of 60 KB/,
    );
  });
});

describe('checkBundle', () => {
  it('separates initial entry chunks from lazy chunks so lazy chunks do not count against initial JS target', () => {
    const distDir = createTempDist({
      html: `
        <!doctype html>
        <html>
          <head>
            <script type="module" crossorigin src="/assets/index.js"></script>
            <link rel="modulepreload" href="/assets/vendor.js" />
            <link rel="stylesheet" crossorigin href="/assets/index.css" />
          </head>
        </html>
      `,
      assets: {
        'index.js': randomBytes(40 * 1024),
        'vendor.js': randomBytes(20 * 1024),
        'index.css': 'body { color: #000; }',
        // Two lazy chunks: combined they would push total JS well past 120 KB if summed flat,
        // but each is <= 60 KB individually.
        'lazy-chart.js': randomBytes(45 * 1024),
        'lazy-modal.js': randomBytes(45 * 1024),
      },
    });

    const report = checkBundle({ distDir, budgets: BUDGETS });

    expect(report.ok).toBe(true);
    expect(report.warnings).toEqual([]);
    expect(report.initialJsRows.map((r) => r.file)).toEqual([
      'assets/index.js',
      'assets/vendor.js',
    ]);
    expect(report.initialCssRows.map((r) => r.file)).toEqual([
      'assets/index.css',
    ]);
    expect(report.lazyJsRows.map((r) => r.file)).toEqual([
      'assets/lazy-chart.js',
      'assets/lazy-modal.js',
    ]);
  });

  it('fails when a lazy chunk on disk exceeds 60 KB gzipped', () => {
    const distDir = createTempDist({
      html: `
        <script type="module" src="/assets/index.js"></script>
        <link rel="stylesheet" href="/assets/index.css" />
      `,
      assets: {
        'index.js': 'console.log("entry");',
        'index.css': 'body { margin: 0; }',
        // High-entropy random bytes do not compress, guaranteeing > 60 KB gzipped
        'lazy-oversized.js': randomBytes(65 * 1024),
      },
    });

    const report = checkBundle({ distDir });

    expect(report.ok).toBe(false);
    expect(report.errors).toHaveLength(1);
    expect(report.errors[0]).toMatch(/assets\/lazy-oversized\.js/);
  });

  it('throws a clear error when dist/index.html is missing', () => {
    const distDir = createTempDist({
      assets: {
        'index.js': 'console.log("entry");',
      },
    });

    expect(() => checkBundle({ distDir })).toThrow(/Could not read .*index\.html/);
  });

  it('throws a clear error when dist/index.html references an asset absent from dist/assets', () => {
    const distDir = createTempDist({
      html: `
        <script type="module" src="/assets/index.js"></script>
        <link rel="stylesheet" href="/assets/missing-style.css" />
      `,
      assets: {
        'index.js': 'console.log("entry");',
      },
    });

    expect(() => checkBundle({ distDir })).toThrow(
      /references asset\(s\) missing from .*assets: assets\/missing-style\.css/,
    );
  });
});
