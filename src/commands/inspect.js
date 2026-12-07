import chalk from 'chalk';
import { openAuthenticatedContext } from '../browser.js';
import { dumpPage } from '../debug.js';
import { BASE_URL } from '../config.js';

export async function inspect(urlPath) {
  const { browser, page } = await openAuthenticatedContext({ headless: true });
  const url = urlPath.startsWith('http') ? urlPath : `${BASE_URL}${urlPath}`;
  await page.goto(url, { waitUntil: 'networkidle' });
  const name = urlPath.replace(/[^a-z0-9]+/gi, '-').replace(/^-+|-+$/g, '') || 'page';
  await dumpPage(page, name);
  await browser.close();
  console.log(chalk.cyan('Share the saved HTML/screenshot so the matching command\'s selectors can be fixed.'));
}
