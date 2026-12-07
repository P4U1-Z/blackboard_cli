import path from 'path';
import fs from 'fs';
import chalk from 'chalk';
import { ensureDebugDir, DEBUG_DIR } from './config.js';

export async function dumpPage(page, name) {
  ensureDebugDir();
  const htmlPath = path.join(DEBUG_DIR, `${name}.html`);
  const pngPath = path.join(DEBUG_DIR, `${name}.png`);
  fs.writeFileSync(htmlPath, await page.content());
  await page.screenshot({ path: pngPath, fullPage: true });
  // stderr, not stdout: this can run inside the MCP server, whose stdout is a JSON-RPC channel.
  console.error(chalk.yellow(`Could not find expected content. Saved a snapshot for debugging:`));
  console.error(chalk.yellow(`  ${htmlPath}`));
  console.error(chalk.yellow(`  ${pngPath}`));
  console.error(chalk.yellow('Share these if you want the selectors fixed.'));
  return htmlPath;
}
