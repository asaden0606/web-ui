import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

const TEXT_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.vue',
  '.html', '.htm', '.css', '.scss', '.sass', '.less',
  '.json', '.yaml', '.yml', '.md', '.txt'
]);

const IGNORE_DIRS = new Set([
  'node_modules', 'dist', '.git', '.vscode', 'coverage'
]);

const IGNORE_FILE_SUFFIXES = ['.min.js', '.min.css', '.map', '.d.ts'];

function measureContent(content) {
  if (!content) {
    return { lines: 0, nonEmptyLines: 0, chars: 0, tokens: 0 };
  }
  const normalized = content.replace(/\r\n/g, '\n');
  const lineArr = normalized.split('\n');
  const lines = normalized.endsWith('\n') ? lineArr.length - 1 : lineArr.length;
  let nonEmptyLines = 0;
  for (let i = 0; i < lines; i++) {
    if (lineArr[i].trim().length > 0) nonEmptyLines++;
  }

  let asciiCount = 0;
  let nonAsciiCount = 0;
  for (let i = 0; i < normalized.length; i++) {
    if (normalized.charCodeAt(i) <= 0x7f) {
      asciiCount++;
    } else {
      nonAsciiCount++;
    }
  }

  const tokens = Math.ceil(asciiCount / 4 + nonAsciiCount * 1.2);
  return { lines, nonEmptyLines, chars: normalized.length, tokens };
}

function collectFiles(dirPath, results = []) {
  if (!fs.existsSync(dirPath)) return results;
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      collectFiles(fullPath, results);
    } else if (entry.isFile()) {
      const lowerName = entry.name.toLowerCase();
      if (IGNORE_FILE_SUFFIXES.some((s) => lowerName.endsWith(s))) continue;
      const ext = path.extname(lowerName);
      if (TEXT_EXTENSIONS.has(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

function scanTarget(label, dirs) {
  let files = 0;
  let lines = 0;
  let nonEmptyLines = 0;
  let tokens = 0;
  const fileDetails = [];
  const byExt = new Map();

  for (const relDir of dirs) {
    const absDir = path.join(ROOT, relDir);
    const list = collectFiles(absDir);
    for (const filePath of list) {
      const content = fs.readFileSync(filePath, 'utf8');
      const m = measureContent(content);
      const relPath = path.relative(ROOT, filePath).replace(/\\/g, '/');
      const ext = path.extname(filePath).toLowerCase() || '(none)';

      files++;
      lines += m.lines;
      nonEmptyLines += m.nonEmptyLines;
      tokens += m.tokens;
      fileDetails.push({ relPath, ...m });

      const prev = byExt.get(ext) || { files: 0, lines: 0, tokens: 0 };
      prev.files++;
      prev.lines += m.lines;
      prev.tokens += m.tokens;
      byExt.set(ext, prev);
    }
  }

  return { label, files, lines, nonEmptyLines, tokens, fileDetails, byExt };
}

function fmt(n) {
  return n.toLocaleString('en-US');
}

function main() {
  const args = process.argv.slice(2);
  let topN = 15;
  const topIdx = args.indexOf('--top');
  if (topIdx !== -1 && args[topIdx + 1]) {
    const parsed = Number.parseInt(args[topIdx + 1], 10);
    if (!Number.isNaN(parsed) && parsed >= 0) topN = parsed;
  }

  const targets = [
    { label: 'src', dirs: ['src'] },
    { label: 'tests', dirs: ['tests'] }
  ];

  const results = targets.map((t) => scanTarget(t.label, t.dirs));

  console.log('## トークン数・行数 集計結果 (web-ui)\n');
  console.log('| 対象 | ファイル数 | 総行数 | 実効行数 (空行除く) | 推定トークン数 |');
  console.log('| :--- | ---: | ---: | ---: | ---: |');

  let totalFiles = 0;
  let totalLines = 0;
  let totalNonEmpty = 0;
  let totalTokens = 0;

  for (const r of results) {
    totalFiles += r.files;
    totalLines += r.lines;
    totalNonEmpty += r.nonEmptyLines;
    totalTokens += r.tokens;
    console.log(
      `| \`${r.label}\` | ${fmt(r.files)} | ${fmt(r.lines)} | ${fmt(r.nonEmptyLines)} | ${fmt(r.tokens)} |`
    );
  }
  console.log(
    `| **合計** | **${fmt(totalFiles)}** | **${fmt(totalLines)}** | **${fmt(totalNonEmpty)}** | **${fmt(totalTokens)}** |`
  );

  console.log('\n### 拡張子別内訳\n');
  console.log('| 対象 | 拡張子 | ファイル数 | 総行数 | 推定トークン数 |');
  console.log('| :--- | :--- | ---: | ---: | ---: |');
  for (const r of results) {
    const exts = [...r.byExt.entries()].sort((a, b) => b[1].tokens - a[1].tokens);
    for (const [ext, stat] of exts) {
      console.log(
        `| \`${r.label}\` | \`${ext}\` | ${fmt(stat.files)} | ${fmt(stat.lines)} | ${fmt(stat.tokens)} |`
      );
    }
  }

  if (topN > 0) {
    const allFiles = results
      .flatMap((r) => r.fileDetails.map((f) => ({ target: r.label, ...f })))
      .sort((a, b) => b.tokens - a.tokens)
      .slice(0, topN);

    console.log(`\n### トークン数上位 ${topN} ファイル\n`);
    console.log('| # | 対象 | ファイル | 総行数 | 推定トークン数 |');
    console.log('| ---: | :--- | :--- | ---: | ---: |');
    allFiles.forEach((f, idx) => {
      console.log(`| ${idx + 1} | \`${f.target}\` | \`${f.relPath}\` | ${fmt(f.lines)} | ${fmt(f.tokens)} |`);
    });
  }
}

main();
