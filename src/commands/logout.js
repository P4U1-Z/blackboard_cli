import chalk from 'chalk';
import { clearSession, hasSession } from '../config.js';

export async function logout() {
  if (!hasSession()) {
    console.log(chalk.yellow('No saved session to clear.'));
    return;
  }
  clearSession();
  console.log(chalk.green('Session cleared.'));
}
