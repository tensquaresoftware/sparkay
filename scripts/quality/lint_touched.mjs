#!/usr/bin/env node
/**
 * Mobile quality gate — workshop metrics on the ticket diff.
 *
 * Uses the TypeScript compiler API from the project lock (node_modules/typescript).
 * Does not use lizard or the Python ast gate.
 *
 * Usage:
 *   node lint_touched.mjs
 *   node lint_touched.mjs --base origin/main
 *   node lint_touched.mjs --all
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const DEFAULTS = {
  scopes: ['src/', 'core/', 'app/', 'tests/'],
  skip_path_parts: [
    'node_modules',
    '.expo',
    'dist',
    'web-build',
    'coverage',
    'ios',
    'android',
    'vendor',
    'third_party',
    'third-party',
  ],
  ui_markers: [
    'src/app/',
    'src/components/',
    'src/screens/',
    'src/ui/',
    'src/hooks/',
    '/app/',
    'app/',
  ],
  glue_markers: [],
  max_nloc_logic: 40,
  max_nloc_ui: 50,
  max_params: 4,
  max_ccn_logic: 10,
  max_ccn_ui: 12,
  max_nesting: 4,
  max_ts_useful_lines: 400,
};

const SOURCE_SUFFIXES = new Set(['.ts', '.tsx', '.js', '.jsx']);

function parseArgs(argv) {
  const args = { root: '.', base: 'origin/main', head: 'HEAD', all: false };
  for (let i = 2; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--all') {
      args.all = true;
    } else if (token === '--root') {
      args.root = argv[++i];
    } else if (token === '--base') {
      args.base = argv[++i];
    } else if (token === '--head') {
      args.head = argv[++i];
    } else {
      console.error(`Unknown option: ${token}`);
      process.exit(2);
    }
  }
  return args;
}

function loadConfig(root) {
  const cfg = { ...DEFAULTS };
  const cfgPath = path.join(root, 'quality-gate.json');
  if (fs.existsSync(cfgPath)) {
    Object.assign(cfg, JSON.parse(fs.readFileSync(cfgPath, 'utf8')));
  }
  return cfg;
}

function gitLines(root, command) {
  const result = spawnSync(command[0], command.slice(1), {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    return [];
  }
  return result.stdout
    .split('\n')
    .map((line) => line.trimEnd())
    .filter(Boolean);
}

function loadTypescript(root) {
  const require = createRequire(path.join(root, 'package.json'));
  try {
    return require('typescript');
  } catch {
    console.error('Missing dependency: typescript. Install with: npm ci');
    process.exit(2);
  }
}

function isGateTarget(root, rel, cfg) {
  const norm = rel.replaceAll('\\', '/');
  if (!cfg.scopes.some((prefix) => norm.startsWith(prefix))) {
    return false;
  }
  const suffix = path.extname(norm).toLowerCase();
  if (!SOURCE_SUFFIXES.has(suffix)) {
    return false;
  }
  if (norm.endsWith('.d.ts')) {
    return false;
  }
  const parts = norm.split('/');
  if (cfg.skip_path_parts.some((skip) => parts.includes(skip))) {
    return false;
  }
  return fs.existsSync(path.join(root, norm));
}

function collectChangedFiles(root, cfg, base, head) {
  const batches = [];
  if (head === 'HEAD') {
    batches.push(
      gitLines(root, ['git', 'diff', '--name-only', '--diff-filter=ACMR', 'HEAD']),
      gitLines(root, ['git', 'diff', '--name-only', '--diff-filter=ACMR', '--cached']),
      gitLines(root, ['git', 'ls-files', '--others', '--exclude-standard']),
    );
  }
  if (
    gitLines(root, ['git', 'rev-parse', '--verify', base]).length &&
    gitLines(root, ['git', 'rev-parse', '--verify', head]).length
  ) {
    batches.push(
      gitLines(root, [
        'git',
        'diff',
        '--name-only',
        '--diff-filter=ACMR',
        `${base}...${head}`,
      ]),
    );
  }
  return [...new Set(batches.flat().filter((rel) => isGateTarget(root, rel, cfg)))].sort();
}

function collectAllFiles(root, cfg) {
  const tracked = gitLines(root, ['git', 'ls-files']);
  if (tracked.length) {
    return tracked.filter((rel) => isGateTarget(root, rel, cfg)).sort();
  }
  const files = [];
  for (const prefix of cfg.scopes) {
    const folder = path.join(root, prefix.replace(/\/$/, ''));
    if (!fs.existsSync(folder)) {
      continue;
    }
    const stack = [folder];
    while (stack.length) {
      const current = stack.pop();
      for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
        const full = path.join(current, entry.name);
        if (entry.isDirectory()) {
          stack.push(full);
          continue;
        }
        const rel = path.relative(root, full).replaceAll('\\', '/');
        if (isGateTarget(root, rel, cfg)) {
          files.push(rel);
        }
      }
    }
  }
  return [...new Set(files)].sort();
}

function isRelaxedPath(rel, cfg) {
  const norm = rel.replaceAll('\\', '/');
  const markers = [...(cfg.ui_markers || []), ...(cfg.glue_markers || [])];
  return markers.some(
    (marker) => norm.includes(marker) || norm.startsWith(marker.replace(/^\//, '')),
  );
}

function usefulLineCount(text) {
  let count = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('//')) {
      continue;
    }
    count += 1;
  }
  return count;
}

function parseDiffLineRanges(root, cfg, base, head) {
  const ranges = new Map();
  const hunkRe = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

  function ingest(diffText) {
    let current = null;
    for (const line of diffText.split('\n')) {
      if (line.startsWith('+++ b/')) {
        current = line.slice(6);
        continue;
      }
      if (line.startsWith('+++ /dev/null')) {
        current = null;
        continue;
      }
      const match = hunkRe.exec(line);
      if (!match || current === null) {
        continue;
      }
      const start = Number(match[1]);
      const count = Number(match[2] || '1');
      if (count === 0) {
        continue;
      }
      if (!ranges.has(current)) {
        ranges.set(current, new Set());
      }
      const set = ranges.get(current);
      for (let n = start; n < start + count; n += 1) {
        set.add(n);
      }
    }
  }

  const blobs = [];
  if (head === 'HEAD') {
    for (const cmd of [
      ['git', 'diff', '-U0', 'HEAD'],
      ['git', 'diff', '-U0', '--cached'],
    ]) {
      const result = spawnSync(cmd[0], cmd.slice(1), { cwd: root, encoding: 'utf8' });
      if (result.status === 0) {
        blobs.push(result.stdout);
      }
    }
  }
  if (
    gitLines(root, ['git', 'rev-parse', '--verify', base]).length &&
    gitLines(root, ['git', 'rev-parse', '--verify', head]).length
  ) {
    const result = spawnSync(
      'git',
      ['diff', '-U0', `${base}...${head}`],
      { cwd: root, encoding: 'utf8' },
    );
    if (result.status === 0) {
      blobs.push(result.stdout);
    }
  }
  for (const blob of blobs) {
    ingest(blob);
  }

  if (head === 'HEAD') {
    for (const rel of gitLines(root, ['git', 'ls-files', '--others', '--exclude-standard'])) {
      if (!isGateTarget(root, rel, cfg)) {
        continue;
      }
      const text = fs.readFileSync(path.join(root, rel), 'utf8');
      const lines = text.split(/\r?\n/).length;
      ranges.set(rel, new Set(Array.from({ length: lines }, (_, i) => i + 1)));
    }
  }
  return ranges;
}

function functionIntersects(start, end, changed) {
  if (changed === null) {
    return true;
  }
  if (!changed.size) {
    return false;
  }
  for (let line = start; line <= end; line += 1) {
    if (changed.has(line)) {
      return true;
    }
  }
  return false;
}

function severityForNloc(nloc, limit) {
  if (nloc >= limit * 2) {
    return 'critical';
  }
  if (nloc >= Math.trunc(limit * 1.4)) {
    return 'serious';
  }
  return 'light';
}

function severityForCcn(ccn, limit) {
  if (ccn >= limit + 8) {
    return 'critical';
  }
  if (ccn >= limit + 3) {
    return 'serious';
  }
  return 'light';
}

function severityForFile(useful) {
  if (useful >= 800) {
    return 'critical';
  }
  if (useful >= 550) {
    return 'serious';
  }
  return 'light';
}

function baseFileUsefulLines(root, rel, base) {
  if (!gitLines(root, ['git', 'rev-parse', '--verify', base]).length) {
    return null;
  }
  const result = spawnSync('git', ['show', `${base}:${rel}`], {
    cwd: root,
    encoding: 'utf8',
  });
  if (result.status !== 0) {
    return null;
  }
  return usefulLineCount(result.stdout);
}

function scriptKind(ts, rel) {
  if (rel.endsWith('.tsx')) {
    return ts.ScriptKind.TSX;
  }
  if (rel.endsWith('.jsx')) {
    return ts.ScriptKind.JSX;
  }
  if (rel.endsWith('.js')) {
    return ts.ScriptKind.JS;
  }
  return ts.ScriptKind.TS;
}

function isFunctionLike(ts, node) {
  return (
    ts.isFunctionDeclaration(node) ||
    ts.isMethodDeclaration(node) ||
    ts.isConstructorDeclaration(node) ||
    ts.isGetAccessorDeclaration(node) ||
    ts.isSetAccessorDeclaration(node) ||
    ts.isFunctionExpression(node) ||
    ts.isArrowFunction(node)
  );
}

function functionName(ts, node) {
  if (node.name && ts.isIdentifier(node.name)) {
    return node.name.text;
  }
  if (ts.isConstructorDeclaration(node)) {
    return 'constructor';
  }
  const parent = node.parent;
  if (parent && ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text;
  }
  if (parent && ts.isPropertyAssignment(parent) && ts.isIdentifier(parent.name)) {
    return parent.name.text;
  }
  return '<anonymous>';
}

function parameterCount(node) {
  return (node.parameters || []).filter((param) => {
    const name = param.name;
    return !(name && name.escapedText === 'this');
  }).length;
}

function nestingIncrement(ts, node) {
  return (
    ts.isIfStatement(node) ||
    ts.isForStatement(node) ||
    ts.isForInStatement(node) ||
    ts.isForOfStatement(node) ||
    ts.isWhileStatement(node) ||
    ts.isDoStatement(node) ||
    ts.isSwitchStatement(node) ||
    ts.isTryStatement(node) ||
    ts.isCatchClause(node) ||
    ts.isConditionalExpression(node)
  );
}

function cyclomaticComplexity(ts, fn) {
  let value = 1;
  function visit(node) {
    if (node !== fn && isFunctionLike(ts, node)) {
      return;
    }
    if (
      ts.isIfStatement(node) ||
      ts.isForStatement(node) ||
      ts.isForInStatement(node) ||
      ts.isForOfStatement(node) ||
      ts.isWhileStatement(node) ||
      ts.isDoStatement(node) ||
      ts.isCatchClause(node) ||
      ts.isConditionalExpression(node) ||
      ts.isCaseClause(node)
    ) {
      value += 1;
    }
    if (
      ts.isBinaryExpression(node) &&
      (node.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken ||
        node.operatorToken.kind === ts.SyntaxKind.BarBarToken ||
        node.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken)
    ) {
      value += 1;
    }
    ts.forEachChild(node, visit);
  }
  ts.forEachChild(fn, visit);
  return value;
}

function maxNesting(ts, fn) {
  let best = 0;
  function walk(node, depth) {
    if (node !== fn && isFunctionLike(ts, node)) {
      return;
    }
    const next = nestingIncrement(ts, node) && node !== fn ? depth + 1 : depth;
    best = Math.max(best, next);
    ts.forEachChild(node, (child) => walk(child, next));
  }
  ts.forEachChild(fn, (child) => walk(child, 0));
  return best;
}

function collectFunctions(ts, sourceFile) {
  const found = [];
  function visit(node) {
    if (isFunctionLike(ts, node) && node.body) {
      found.push(node);
    }
    ts.forEachChild(node, visit);
  }
  visit(sourceFile);
  return found;
}

function lineOf(sourceFile, pos) {
  return sourceFile.getLineAndCharacterOfPosition(pos).line + 1;
}

function analyseFile(ts, root, rel, cfg, { changedLines, base, fullTree }) {
  const text = fs.readFileSync(path.join(root, rel), 'utf8');
  const lines = text.split(/\r?\n/);
  const findings = [];
  const relaxed = isRelaxedPath(rel, cfg);
  const maxNloc = Number(relaxed ? cfg.max_nloc_ui : cfg.max_nloc_logic);
  const maxCcn = Number(relaxed ? cfg.max_ccn_ui : cfg.max_ccn_logic);
  const maxParams = Number(cfg.max_params);
  const maxNest = Number(cfg.max_nesting);
  const maxUseful = Number(cfg.max_ts_useful_lines);

  const useful = usefulLineCount(text);
  if (useful > maxUseful) {
    let reportFile = fullTree;
    if (!fullTree && base) {
      const before = baseFileUsefulLines(root, rel, base);
      reportFile = before === null || useful > before;
    } else if (!fullTree && !base) {
      reportFile = true;
    }
    if (reportFile) {
      findings.push({
        path: rel,
        kind: 'file-size',
        detail: `useful lines ${useful} > ${maxUseful}`,
        severity: severityForFile(useful),
        score: useful,
      });
    }
  }

  const sourceFile = ts.createSourceFile(
    rel,
    text,
    ts.ScriptTarget.Latest,
    true,
    scriptKind(ts, rel),
  );
  if (sourceFile.parseDiagnostics && sourceFile.parseDiagnostics.length) {
    const first = sourceFile.parseDiagnostics[0];
    const message = ts.flattenDiagnosticMessageText(first.messageText, '\n');
    findings.push({
      path: rel,
      kind: 'syntax',
      detail: `syntax error: ${message}`,
      severity: 'critical',
      score: 1000,
    });
    return findings;
  }

  for (const fn of collectFunctions(ts, sourceFile)) {
    const start = lineOf(sourceFile, fn.getStart(sourceFile));
    const end = lineOf(sourceFile, fn.end);
    if (!functionIntersects(start, end, changedLines)) {
      continue;
    }
    const chunk = lines.slice(start - 1, end).join('\n');
    const nloc = usefulLineCount(chunk);
    const params = parameterCount(fn);
    const ccn = cyclomaticComplexity(ts, fn);
    const nesting = maxNesting(ts, fn);
    const name = functionName(ts, fn);
    if (nloc > maxNloc) {
      findings.push({
        path: rel,
        kind: 'function-length',
        detail: `${name} nloc=${nloc} > ${maxNloc} (L${start}-${end})`,
        severity: severityForNloc(nloc, maxNloc),
        score: nloc,
      });
    }
    if (params > maxParams) {
      findings.push({
        path: rel,
        kind: 'parameters',
        detail: `${name} params=${params} > ${maxParams} (L${start})`,
        severity: params >= 7 ? 'serious' : 'light',
        score: params,
      });
    }
    if (ccn > maxCcn) {
      findings.push({
        path: rel,
        kind: 'complexity',
        detail: `${name} ccn=${ccn} > ${maxCcn} (L${start})`,
        severity: severityForCcn(ccn, maxCcn),
        score: ccn,
      });
    }
    if (nesting > maxNest) {
      findings.push({
        path: rel,
        kind: 'nesting',
        detail: `${name} nesting=${nesting} > ${maxNest} (L${start})`,
        severity: nesting >= 7 ? 'serious' : 'light',
        score: nesting,
      });
    }
  }
  return findings;
}

function printReport(findings) {
  if (!findings.length) {
    console.log('Quality gate OK — no threshold violations.');
    return;
  }
  const bySev = { critical: [], serious: [], light: [] };
  for (const finding of findings) {
    bySev[finding.severity].push(finding);
  }
  for (const sev of ['critical', 'serious', 'light']) {
    const items = bySev[sev];
    if (!items.length) {
      continue;
    }
    console.log(`\n=== ${sev.toUpperCase()} (${items.length}) ===`);
    items
      .slice()
      .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path) || a.detail.localeCompare(b.detail))
      .forEach((item) => {
        console.log(`  [${item.kind}] ${item.path}: ${item.detail}`);
      });
  }
}

function main() {
  const args = parseArgs(process.argv);
  const root = path.resolve(args.root);
  const cfg = loadConfig(root);
  const ts = loadTypescript(root);

  const inGit = gitLines(root, ['git', 'rev-parse', '--is-inside-work-tree']).length > 0;
  const fullTree = args.all || !inGit;
  if (!fullTree && !gitLines(root, ['git', 'rev-parse', '--verify', args.base]).length) {
    console.error(`Quality gate FAILED — git base ref not found: ${args.base}`);
    process.exit(1);
  }

  const files = fullTree
    ? collectAllFiles(root, cfg)
    : collectChangedFiles(root, cfg, args.base, args.head);
  if (!files.length) {
    console.log('No TypeScript / JavaScript files in gate scopes — quality gate OK.');
    return 0;
  }

  const mode = fullTree ? 'full tree' : 'touched files (hunk-aware)';
  console.log(`Quality gate — ${mode} (${files.length} file(s))`);
  if (!fullTree) {
    for (const rel of files) {
      console.log(`  - ${rel}`);
    }
  }

  const lineMap = fullTree ? null : parseDiffLineRanges(root, cfg, args.base, args.head);
  const findings = [];
  for (const rel of files) {
    const changed = fullTree ? null : lineMap.get(rel) || new Set();
    findings.push(
      ...analyseFile(ts, root, rel, cfg, {
        changedLines: changed,
        base: fullTree ? null : args.base,
        fullTree,
      }),
    );
  }

  printReport(findings);
  if (findings.length) {
    if (fullTree) {
      console.log(
        `\nDiagnostic complete — ${findings.length} finding(s) in the tree (exit 0).`,
      );
      return 0;
    }
    console.error(
      `\nQuality gate FAILED — ${findings.length} finding(s). Fix signals on changed functions; do not redesign unrelated code.`,
    );
    return 1;
  }
  return 0;
}

const isDirect = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirect) {
  process.exit(main());
}
