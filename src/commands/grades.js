import chalk from 'chalk';
import { openAuthenticatedContext } from '../browser.js';
import { dumpPage } from '../debug.js';
import { BASE_URL } from '../config.js';
import { waitForStableCount } from '../waitStable.js';

export async function fetchGrades() {
  const { browser, page } = await openAuthenticatedContext({ headless: true });

  await page.goto(`${BASE_URL}/ultra/grades`, { waitUntil: 'networkidle' });

  const courseTiles = page.locator('.element-card.base-grades-course-tile');
  const count = await waitForStableCount(page, courseTiles);

  if (count === 0) {
    const debugPath = await dumpPage(page, 'grades');
    await browser.close();
    throw new Error(`Could not find the grades page content. Debug snapshot saved to ${debugPath}`);
  }

  const courses = await page.evaluate(() => {
    const tiles = document.querySelectorAll('.element-card.base-grades-course-tile');
    return Array.from(tiles).map((tile) => {
      const titleEls = tile.querySelectorAll('.grades-header h3.subheader a, .grades-header h3.subheader span');
      const title = Array.from(titleEls).map((el) => el.textContent.trim()).find(Boolean) || 'Unknown course';

      // Each term's tiles sit inside a "container-term-<id>" wrapper carrying
      // that term's own <h2> heading (current term included, e.g. "Bieżące
      // kursy i organizacje" rather than a semester name).
      const termContainer = tile.closest('[id^="container-term-"]');
      const term = termContainer?.querySelector('h2')?.textContent.trim() || 'Unknown term';

      const rows = Array.from(tile.querySelectorAll('bb-student-column .tabular-row'));
      const items = rows.map((row) => {
        const name = row.querySelector('.js-gradable-item-link')?.textContent.trim() || '';
        const grade = row.querySelector('.grade-input-display')?.textContent.trim() || null;
        return { name, grade };
      }).filter((item) => item.name);
      return { title, term, items };
    });
  });

  await browser.close();
  return courses;
}

export async function grades() {
  try {
    const courses = await fetchGrades();

    const byTerm = new Map();
    for (const c of courses) {
      if (!byTerm.has(c.term)) byTerm.set(c.term, []);
      byTerm.get(c.term).push(c);
    }

    console.log(chalk.bold(`\nGrades (${courses.length} courses):\n`));
    for (const [term, termCourses] of byTerm) {
      console.log(chalk.cyan.bold(term));
      for (const course of termCourses) {
        console.log(chalk.cyan(course.title));
        if (course.items.length === 0) {
          console.log(chalk.gray('  No grades released yet'));
        } else {
          for (const item of course.items) {
            const grade = item.grade ?? chalk.gray('(not graded yet)');
            console.log(`  ${item.name}: ${grade}`);
          }
        }
        console.log();
      }
    }
  } catch (err) {
    console.log(chalk.red(err.message));
    process.exit(1);
  }
}
