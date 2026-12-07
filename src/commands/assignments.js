import chalk from 'chalk';
import { openAuthenticatedContext } from '../browser.js';
import { dumpPage } from '../debug.js';
import { scrapeStream } from '../stream.js';

export async function fetchAssignments() {
  const { browser, page } = await openAuthenticatedContext({ headless: true });

  const items = (await scrapeStream(page)).filter((item) => item.dueDate);

  if (items.length === 0) {
    const debugPath = await dumpPage(page, 'assignments');
    await browser.close();
    throw new Error(`Could not find any deadlines on the activity stream. Debug snapshot saved to ${debugPath}`);
  }

  await browser.close();
  return items;
}

export async function assignments() {
  try {
    const items = await fetchAssignments();

    console.log(chalk.bold(`\nUpcoming / overdue deadlines (${items.length}):\n`));
    for (const item of items) {
      if (item.course) console.log(chalk.cyan(item.course));
      console.log(`  ${item.title}`);
      console.log(`  ${chalk.gray(item.dueDate)}`);
      console.log();
    }
  } catch (err) {
    console.log(chalk.red(err.message));
    process.exit(1);
  }
}
