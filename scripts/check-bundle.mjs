import { readdirSync, readFileSync, statSync } from 'node:fs';
import { extname, join, relative } from 'node:path';
import { gzipSync } from 'node:zlib';

const DIST_DIR = join(process.cwd(), 'dist');
const ASSETS_DIR = join(DIST_DIR, 'assets');

const BUDGETS = {
  js: { targetKb: 85, ceilingKb: 120 },
  css: { targetKb: 25, ceilingKb: 35 },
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

function formatKb(bytes) {
  return `${(bytes / 1024).toFixed(2)} KB`;
}

function main() {
  let assetFiles;
  try {
    assetFiles = collectFiles(ASSETS_DIR);
  } catch {
    console.error(`ERROR: Could not read ${ASSETS_DIR}. Run "npm run build" first.`);
    process.exit(1);
  }

  let totalJsGzipBytes = 0;
  let totalCssGzipBytes = 0;
  const rows = [];

  for (const filePath of assetFiles) {
    const ext = extname(filePath);
    if (ext !== '.js' && ext !== '.css') continue;

    const raw = readFileSync(filePath);
    const gzipped = gzipSync(raw, { level: 9 });
    const relPath = relative(DIST_DIR, filePath);

    if (ext === '.js') {
      totalJsGzipBytes += gzipped.length;
    } else {
      totalCssGzipBytes += gzipped.length;
    }

    rows.push({
      file: relPath,
      rawBytes: raw.length,
      gzipBytes: gzipped.length,
    });
  }

  console.log('\nBundle Budget Report (gzip level 9):');
  for (const row of rows) {
    console.log(
      `  ${row.file.padEnd(40)} raw: ${formatKb(row.rawBytes).padStart(9)}  gzip: ${formatKb(row.gzipBytes).padStart(9)}`,
    );
  }

  const jsKb = totalJsGzipBytes / 1024;
  const cssKb = totalCssGzipBytes / 1024;

  console.log('\nTotals:');
  console.log(
    `  JS  gzipped: ${jsKb.toFixed(2)} KB (target <= ${BUDGETS.js.targetKb} KB, ceiling <= ${BUDGETS.js.ceilingKb} KB)`,
  );
  console.log(
    `  CSS gzipped: ${cssKb.toFixed(2)} KB (target <= ${BUDGETS.css.targetKb} KB, ceiling <= ${BUDGETS.css.ceilingKb} KB)`,
  );

  let failed = false;

  if (jsKb > BUDGETS.js.ceilingKb) {
    console.error(
      `FAIL: Initial gzipped JS (${jsKb.toFixed(2)} KB) exceeds hard ceiling of ${BUDGETS.js.ceilingKb} KB.`,
    );
    failed = true;
  } else if (jsKb > BUDGETS.js.targetKb) {
    console.warn(
      `WARN: Initial gzipped JS (${jsKb.toFixed(2)} KB) exceeds target of ${BUDGETS.js.targetKb} KB.`,
    );
  }

  if (cssKb > BUDGETS.css.ceilingKb) {
    console.error(
      `FAIL: Initial gzipped CSS (${cssKb.toFixed(2)} KB) exceeds hard ceiling of ${BUDGETS.css.ceilingKb} KB.`,
    );
    failed = true;
  } else if (cssKb > BUDGETS.css.targetKb) {
    console.warn(
      `WARN: Initial gzipped CSS (${cssKb.toFixed(2)} KB) exceeds target of ${BUDGETS.css.targetKb} KB.`,
    );
  }

  if (failed) {
    process.exit(1);
  }

  console.log('\nPASS: All bundle budgets are within limits.');
}

main();
