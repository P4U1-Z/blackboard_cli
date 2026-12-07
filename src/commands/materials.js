import path from 'path';
import fs from 'fs';
import chalk from 'chalk';
import { openAuthenticatedContext } from '../browser.js';
import { dumpPage } from '../debug.js';
import { BASE_URL } from '../config.js';
import { normalizeCourseId } from '../courseId.js';
import { waitForStableCount } from '../waitStable.js';

async function expandAllFolders(page) {
  const collapsedToggle = page.locator(
    'button[data-analytics-id="content.item.folder.toggleFolder.button"][aria-expanded="false"]'
  ).first();

  for (let i = 0; i < 25; i++) {
    if (!(await collapsedToggle.count())) break;
    await collapsedToggle.click();
    await page.waitForTimeout(600);
  }
  await page.waitForLoadState('networkidle').catch(() => {});
}

async function collectFiles(page) {
  return page.evaluate(() => {
    const allyAnchors = Array.from(document.querySelectorAll('a[data-ally-file-preview-url]'));

    return allyAnchors.map((a) => {
      const titleContainer = a.previousElementSibling;
      const titleEl = titleContainer?.querySelector('a, button') || titleContainer;
      const title = titleEl?.textContent.trim()
        || a.getAttribute('aria-label')
        || a.getAttribute('data-ally-content-id')
        || 'file';
      return { title, href: a.getAttribute('data-ally-file-preview-url') };
    });
  });
}

// Returns { items, context } so callers can either read item.href themselves
// or pass context into downloadMaterials() to fetch them with the same cookies.
async function openMaterialsPage(courseIdInput) {
  const courseId = normalizeCourseId(courseIdInput);
  const { browser, page } = await openAuthenticatedContext({ headless: true });

  await page.goto(`${BASE_URL}/ultra/courses/${courseId}/outline`, { waitUntil: 'networkidle' });
  await waitForStableCount(page, page.locator('a[data-ally-file-preview-url], button[data-analytics-id="content.item.folder.toggleFolder.button"]'));
  await expandAllFolders(page);
  await waitForStableCount(page, page.locator('a[data-ally-file-preview-url]'));

  const items = await collectFiles(page);

  if (items.length === 0) {
    const debugPath = await dumpPage(page, `materials-${courseId}`);
    await browser.close();
    throw new Error(`Could not find any materials for ${courseId}. Debug snapshot saved to ${debugPath}`);
  }

  return { browser, page, items };
}

export async function fetchMaterials(courseIdInput) {
  const { browser, items } = await openMaterialsPage(courseIdInput);
  await browser.close();
  return items.map(({ title }) => ({ title }));
}

export async function downloadMaterials(courseIdInput, dir) {
  const { browser, page, items } = await openMaterialsPage(courseIdInput);
  const outDir = path.resolve(dir);
  fs.mkdirSync(outDir, { recursive: true });
  const context = page.context();

  const results = [];
  for (const item of items) {
    const resp = await context.request.get(item.href);
    if (!resp.ok()) {
      results.push({ title: item.title, saved: false, error: `HTTP ${resp.status()}` });
      continue;
    }
    const buffer = await resp.body();
    const name = (item.title || 'file').replace(/[\\/:*?"<>|]/g, '_');
    fs.writeFileSync(path.join(outDir, name), buffer);
    results.push({ title: item.title, saved: true, path: path.join(outDir, name) });
  }

  await browser.close();
  return results;
}

export async function materials(courseIdInput, options) {
  try {
    if (!options.download) {
      const items = await fetchMaterials(courseIdInput);
      console.log(chalk.bold(`\nMaterials for ${courseIdInput} (${items.length}):\n`));
      for (const item of items) {
        console.log(`${chalk.green('*')} ${item.title}`);
      }
      return;
    }

    const results = await downloadMaterials(courseIdInput, options.download);
    for (const r of results) {
      if (r.saved) console.log(chalk.green(`Saved ${r.title}`));
      else console.log(chalk.red(`Failed to download ${r.title} (${r.error})`));
    }
  } catch (err) {
    console.log(chalk.red(err.message));
    process.exit(1);
  }
}
