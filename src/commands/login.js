import { chromium } from 'playwright';
import inquirer from 'inquirer';
import chalk from 'chalk';
import { LOGIN_URL, BASE_URL, SESSION_PATH, ensureDataDir } from '../config.js';

const isUltraHome = (url) => url.startsWith(`${BASE_URL}/ultra`) && !url.includes('saml') && !url.includes('adfs');

async function tryAutoFill(page) {
  const userField = page.locator('#userNameInput');
  const passField = page.locator('#passwordInput');
  const submit = page.locator('#submitButton');

  if (!(await userField.count()) || !(await passField.count())) return false;

  const { username, password } = await inquirer.prompt([
    { type: 'input', name: 'username', message: 'Kozminski username:' },
    { type: 'password', name: 'password', message: 'Kozminski password:', mask: '*' }
  ]);

  await userField.fill(username);
  await passField.fill(password);
  await submit.click();
  return true;
}

export async function login() {
  ensureDataDir();
  console.log(chalk.cyan('Opening a browser window to sign in via Kozminski SSO...'));

  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(LOGIN_URL, { waitUntil: 'domcontentloaded' });

  let autoFilled = false;
  try {
    autoFilled = await tryAutoFill(page);
  } catch (err) {
    console.log(chalk.yellow(`Auto-fill skipped (${err.message}).`));
  }

  if (!autoFilled) {
    console.log(chalk.yellow('Could not find the standard login form automatically.'));
  }

  console.log(chalk.cyan('If a verification step (MFA code, push notification, etc.) appears, complete it in the browser window.'));
  console.log(chalk.cyan('Waiting for login to finish (up to 3 minutes)...'));

  const timeoutMs = 3 * 60 * 1000;
  const start = Date.now();
  let success = false;
  while (Date.now() - start < timeoutMs) {
    if (isUltraHome(page.url())) {
      success = true;
      break;
    }
    await page.waitForTimeout(1000);
  }

  if (!success) {
    console.log(chalk.red('Timed out waiting for login to complete. Closing browser.'));
    await browser.close();
    process.exit(1);
  }

  await context.storageState({ path: SESSION_PATH });
  await browser.close();
  console.log(chalk.green(`Logged in. Session saved to ${SESSION_PATH}`));
}
