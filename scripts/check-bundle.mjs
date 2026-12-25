import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

export const BUDGETS = {
  js: { targetKb: 85, ceilingKb: 120 },
  css: { targetKb: 25, ceilingKb: 35 },
  lazyJsChunk: { ceilingKb: 60 },
};

function collectFiles(dir) {
  const results = [];
  for (const entry of readdirSync(dir)) {
    const fullPath = join(dir, entry);
    const stats = statSync(fullPath);
    if (stats.isDirectory()) {
      results.push(...collectFiles(fullPath));
    } else {
      results.push(fullPath);
    }
  }
  return results;
}

function toPosixPath(filePath) {
  return filePath.split(sep).join('/');
}

export function normalizeAssetPath(rawUrl) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  if (/^(?:https?:\/\/|\/\/[^/]|data:)/i.test(trimmed)) {
    return null;
  }

  const withoutQueryOrHash = trimmed.split(/[?#]/, 1)[0] ?? '';
  const posixPath = withoutQueryOrHash.replace(/\\/g, '/');
  const normalized = posixPath.replace(/^(?:\.\/|\/)+/, '');
  return normalized || null;
}

function parseAttributes(tag) {
  const attrs = {};
  const attrPattern =
    /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  // Skip the tag name itself
  const body = tag.replace(/^<\s*[a-zA-Z0-9-]+/, '').replace(/\/?\s*>$/, '');

  let match;
  while ((match = attrPattern.exec(body)) !== null) {
    const name = match[1].toLowerCase();
    const value = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[name] = value;
  }
  return attrs;
}

export function parseEntryAssets(html) {
  const withoutComments = html.replace(/<!--[\s\S]*?-->/g, '');
  const js = new Set();
  const css = new Set();

  const scriptTags = withoutComments.match(/<script\b[^>]*>/gi) ?? [];
  for (const tag of scriptTags) {
    const attrs = parseAttributes(tag);
    if ((attrs.type ?? '').trim().toLowerCase() === 'module' && attrs.src) {
      const normalized = normalizeAssetPath(attrs.src);
      if (normalized) js.add(normalized);
    }
  }

  const linkTags = withoutComments.match(/<link\b[^>]*>/gi) ?? [];
  for (const tag of linkTags) {
    const attrs = parseAttributes(tag);
    if (!attrs.rel || !attrs.href) continue;

    const relTokens = attrs.rel
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean);
    const normalized = normalizeAssetPath(attrs.href);
    if (!normalized) continue;

    if (relTokens.includes('modulepreload')) {
      js.add(normalized);
    }
    if (relTokens.includes('stylesheet')) {
      css.add(normalized);
    }
  }

  return {
    js: [...js],
    css: [...css],
  };
}

export function evaluateBudgets({
  initialJsRows,
  initialCssRows,
  lazyJsRows,
  budgets = BUDGETS,
}) {
  const initialJsBytes = initialJsRows.reduce(
    (sum, row) => sum + row.gzipBytes,
    0,
  );
  const initialCssBytes = initialCssRows.reduce(
    (sum, row) => sum + row.gzipBytes,
    0,
  );

  const initialJsKb = initialJsBytes / 1024;
  const initialCssKb = initialCssBytes / 1024;
  const maxLazyJsKb = lazyJsRows.reduce(
    (max, row) => Math.max(max, row.gzipBytes / 1024),
    0,
  );

  const warnings = [];
  const errors = [];

  if (initialJsKb > budgets.js.ceilingKb) {
    errors.push(
      `FAIL: Initial gzipped JS (${initialJsKb.toFixed(2)} KB) exceeds hard ceiling of ${budgets.js.ceilingKb} KB.`,
    );
  } else if (initialJsKb > budgets.js.targetKb) {
    warnings.push(
      `WARN: Initial gzipped JS (${initialJsKb.toFixed(2)} KB) exceeds target of ${budgets.js.targetKb} KB.`,
    );
  }

  if (initialCssKb > budgets.css.ceilingKb) {
    errors.push(
      `FAIL: Initial gzipped CSS (${initialCssKb.toFixed(2)} KB) exceeds hard ceiling of ${budgets.css.ceilingKb} KB.`,
    );
  } else if (initialCssKb > budgets.css.targetKb) {
    warnings.push(
      `WARN: Initial gzipped CSS (${initialCssKb.toFixed(2)} KB) exceeds target of ${budgets.css.targetKb} KB.`,
    );
  }

  for (const row of lazyJsRows) {
    const chunkKb = row.gzipBytes / 1024;
    if (chunkKb > budgets.lazyJsChunk.ceilingKb) {
      errors.push(
        `FAIL: Lazy JS chunk ${row.file} (${chunkKb.toFixed(2)} KB) exceeds per-chunk ceiling of ${budgets.lazyJsChunk.ceilingKb} KB.`,
      );
    }
  }

  return {
    ok: errors.length === 0,
    warnings,
    errors,
    totals: {
      initialJsKb,
      initialCssKb,
      maxLazyJsKb,
    },
  };
}

export function checkBundle({
  distDir = join(process.cwd(), 'dist'),
  budgets = BUDGETS,
} = {}) {
  const indexHtmlPath = join(distDir, 'index.html');
  const assetsDir = join(distDir, 'assets');

  let indexHtml;
  try {
    indexHtml = readFileSync(indexHtmlPath, 'utf8');
  } catch {
    throw new Error(
      `Could not read ${indexHtmlPath}. Run "npm run build" first.`,
    );
  }

  let assetFiles;
  try {
    assetFiles = collectFiles(assetsDir);
  } catch {
    throw new Error(`Could not read ${assetsDir}. Run "npm run build" first.`);
  }

  const assetMap = new Map();
  for (const filePath of assetFiles) {
    const relPath = toPosixPath(relative(distDir, filePath));
    const raw = readFileSync(filePath);
    const gzipped = gzipSync(raw, { level: 9 });
    assetMap.set(relPath, {
      file: relPath,
      ext: extname(filePath).toLowerCase(),
      rawBytes: raw.length,
      gzipBytes: gzipped.length,
    });
  }

  const entryAssets = parseEntryAssets(indexHtml);
  const missingAssets = [];

  const initialJsRows = [];
  for (const relPath of entryAssets.js) {
    const asset = assetMap.get(relPath);
    if (!asset) {
      missingAssets.push(relPath);
      continue;
    }
    initialJsRows.push(asset);
  }

  const initialCssRows = [];
  for (const relPath of entryAssets.css) {
    const asset = assetMap.get(relPath);
    if (!asset) {
      missingAssets.push(relPath);
      continue;
    }
    initialCssRows.push(asset);
  }

  if (missingAssets.length > 0) {
    throw new Error(
      `Entry HTML (${indexHtmlPath}) references asset(s) missing from ${assetsDir}: ${missingAssets.join(', ')}`,
    );
  }

  const entryJsSet = new Set(entryAssets.js);
  const lazyJsRows = [...assetMap.values()]
    .filter((asset) => asset.ext === '.js' && !entryJsSet.has(asset.file))
    .sort((a, b) => a.file.localeCompare(b.file));

  const evaluation = evaluateBudgets({
    initialJsRows,
    initialCssRows,
    lazyJsRows,
    budgets,
  });

  return {
    ...evaluation,
    initialJsRows,
    initialCssRows,
    lazyJsRows,
  };
}

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB`;
}

function printRows(label, rows) {
  console.log(`\n${label}:`);
  if (rows.length === 0) {
    console.log('  (none)');
    return;
  }
  for (const row of rows) {
    console.log(
      `  ${row.file.padEnd(40)} raw: ${formatKb(row.rawBytes).padStart(9)}  gzip: ${formatKb(row.gzipBytes).padStart(9)}`,
    );
  }
}

export function main() {
  let report;
  try {
    report = checkBundle();
  } catch (error) {
    console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    process.exit(1);
  }

  console.log('\nBundle Budget Report (gzip level 9):');
  printRows('Initial Entry JS', report.initialJsRows);
  printRows('Initial Entry CSS', report.initialCssRows);
  printRows('Lazy JS Chunks', report.lazyJsRows);

  console.log('\nTotals:');
  console.log(
    `  Initial JS  gzipped: ${report.totals.initialJsKb.toFixed(2)} KB (target <= ${BUDGETS.js.targetKb} KB, ceiling <= ${BUDGETS.js.ceilingKb} KB)`,
  );
  console.log(
    `  Initial CSS gzipped: ${report.totals.initialCssKb.toFixed(2)} KB (target <= ${BUDGETS.css.targetKb} KB, ceiling <= ${BUDGETS.css.ceilingKb} KB)`,
  );
  console.log(
    `  Max Lazy JS gzipped: ${report.totals.maxLazyJsKb.toFixed(2)} KB (per-chunk ceiling <= ${BUDGETS.lazyJsChunk.ceilingKb} KB)`,
  );

  for (const warning of report.warnings) {
    console.warn(warning);
  }
  for (const error of report.errors) {
    console.error(error);
  }

  if (!report.ok) {
    process.exit(1);
  }

  console.log('\nPASS: All bundle budgets are within limits.');
}

const isDirectExecution =
  typeof process.argv[1] === 'string' &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isDirectExecution) {
  main();
}
