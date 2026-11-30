import { execFile } from 'node:child_process';
import { mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { ReportGenerator } from 'lighthouse/report/generator/report-generator.js';

const run = promisify(execFile);
const url = new URL(process.env.NAHRA_PREVIEW_URL ?? 'http://127.0.0.1:4173/').href;
const output = process.env.NAHRA_AUDIT_DIR
  ? resolve(process.env.NAHRA_AUDIT_DIR)
  : await mkdtemp(join(tmpdir(), 'nahra-lighthouse-'));
await mkdir(output, { recursive: true });
const cli = fileURLToPath(new URL('../node_modules/lighthouse/cli/index.js', import.meta.url));
const env = { ...process.env, CHROME_PATH: process.env.CHROME_PATH ?? chromium.executablePath() };
const chromeFlags = ['--headless', '--disable-dev-shm-usage'];
if (process.env.NAHRA_CHROME_NO_SANDBOX === '1') chromeFlags.push('--no-sandbox');

const targets = {
  mobile: { score: 95, lcp: 2000, tbt: 150, cls: 0.02, js: 75 * 1024, bytes: 300 * 1024 },
  desktop: { score: 95, lcp: 1000, cls: 0.02 },
};

function measure(report) {
  if (report.runtimeError || report.finalDisplayedUrl !== url) {
    throw new Error(`Lighthouse did not audit ${url}: ${report.runtimeError?.message ?? report.finalDisplayedUrl}`);
  }
  const audits = report.audits;
  const observedLcp = audits.metrics.details.items[0].observedLargestContentfulPaint;
  return {
    score: report.categories.performance.score * 100,
    lcp: audits['largest-contentful-paint'].numericValue,
    tbt: audits['total-blocking-time'].numericValue,
    cls: audits['cumulative-layout-shift'].numericValue,
    js: audits['network-requests'].details.items
      .filter(request => request.resourceType === 'Script' && request.networkRequestTime <= observedLcp)
      .reduce((bytes, request) => bytes + request.transferSize, 0),
    bytes: audits['total-byte-weight'].numericValue,
  };
}

const regressions = [];
for (const [profile, budget] of Object.entries(targets)) {
  const runs = [];
  for (let iteration = 1; iteration <= 3; iteration++) {
    const path = join(output, `${profile}-${iteration}.json`);
    await run(process.execPath, [
      cli, url, '--only-categories=performance', '--output=json', '--output-path=' + path,
      '--save-assets', '--chrome-flags=' + chromeFlags.join(' '), '--quiet',
      ...(profile === 'desktop' ? ['--preset=desktop'] : []),
    ], { env, timeout: 120_000 });
    const report = JSON.parse(await readFile(path, 'utf8'));
    const metrics = measure(report);
    if (Object.values(metrics).some(value => !Number.isFinite(value))) throw new Error(`Incomplete run: ${path}`);
    runs.push({ report, metrics });
    console.log(`${profile} ${iteration}/3 · ${metrics.score}/100 · LCP ${Math.round(metrics.lcp)} ms · TBT ${Math.round(metrics.tbt)} ms`);
  }

  const keys = Object.keys(runs[0].metrics);
  const medians = Object.fromEntries(keys.map(key => [
    key, runs.map(run => run.metrics[key]).sort((a, b) => a - b)[1],
  ]));
  console.log(`${profile} medians`, medians);
  for (const [key, limit] of Object.entries(budget)) {
    const value = medians[key];
    if (key === 'score' ? value < limit : value > limit) {
      regressions.push(`${profile} ${key}: ${value.toFixed(2)} (target ${key === 'score' ? '≥' : '≤'} ${limit})`);
    }
  }
  const representative = runs.sort((a, b) => a.metrics.score - b.metrics.score)[1].report;
  await writeFile(join(output, `${profile}.html`), ReportGenerator.generateReportHtml(representative));
}

console.log(`Lighthouse reports and traces: ${output}`);
if (regressions.length) {
  console.error(regressions.join('\n'));
  process.exitCode = 1;
}
