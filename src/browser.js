import { chromium } from 'playwright';
import fs from 'fs';
import chalk from 'chalk';
import { SESSION_PATH, hasSession, BASE_URL } from './config.js';

export async function openAuthenticatedContext({ headless = true } = {}) {
  if (!hasSession()) {
    console.log(chalk.red('No saved session found. Run "blackboard_cli login" first.'));
    process.exit(1);
  }
  const browser = await chromium.launch({ headless });
  // Some Ultra pages (e.g. the course list) virtualize their content based on
  // viewport height, silently dropping rows that don't fit a default-sized
  // viewport. A tall viewport keeps everything rendered without scrolling.
  const context = await browser.newContext({ storageState: SESSION_PATH, viewport: { width: 1280, height: 12000 } });
  const page = await context.newPage();
  return { browser, context, page };
}

export async function saveSession(context) {
  await context.storageState({ path: SESSION_PATH });
}

export async function isLoggedIn(page) {
  try {
    await page.goto(`${BASE_URL}/ultra`, { waitUntil: 'domcontentloaded', timeout: 15000 });
    const url = page.url();
    return url.includes('/ultra') && !url.includes('saml') && !url.includes('adfs');
  } catch {
    return false;
  }
}
