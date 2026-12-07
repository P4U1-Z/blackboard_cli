import chalk from 'chalk';
import { openAuthenticatedContext } from '../browser.js';
import { dumpPage } from '../debug.js';
import { BASE_URL } from '../config.js';
import { waitForStableCount } from '../waitStable.js';

export async function fetchCourses() {
  const { browser, page } = await openAuthenticatedContext({ headless: true });

  await page.goto(`${BASE_URL}/ultra/course`, { waitUntil: 'networkidle' });

  // The course search box remembers the last filter typed in the real browser
  // session, which would otherwise hide courses. Clear it before scraping.
  const searchInput = page.locator('#courses-overview-filter-search');
  if (await searchInput.count()) {
    const current = await searchInput.inputValue();
    if (current) {
      await searchInput.fill('');
      await searchInput.press('Enter');
      await page.waitForTimeout(1000);
    }
  }

  const titles = page.locator('h4.js-course-title-element[id^="course-name-"]');
  const count = await waitForStableCount(page, titles);

  if (count === 0) {
    const debugPath = await dumpPage(page, 'courses');
    await browser.close();
    throw new Error(`Could not find the course list. Debug snapshot saved to ${debugPath}`);
  }

  const list = await page.evaluate(() => {
    const seen = new Set();
    const results = [];
    const elements = document.querySelectorAll('h4.js-course-title-element[id^="course-name-"]');

    for (const el of elements) {
      const courseId = el.id.replace('course-name-', '');
      const title = el.textContent.trim();
      if (!courseId || !title || seen.has(courseId)) continue;
      seen.add(courseId);

      // Each term's cards sit in a container carrying a "term-<id>" class
      // (the "Other" group uses an empty id, i.e. just "term-"); that same
      // <id> suffix names the term's heading element.
      const termContainer = el.closest('[class*="term-"]');
      const termClass = termContainer && Array.from(termContainer.classList).find((c) => c.startsWith('term-'));
      const termSuffix = termClass?.slice('term-'.length);
      const termHeading = termSuffix !== undefined && document.getElementById(`course-card-term-name-${termSuffix}`);
      const term = termHeading?.textContent.trim() || 'Unknown term';

      results.push({ title, courseId, term });
    }
    return results;
  });

  await browser.close();
  return list;
}

export async function courses() {
  try {
    const list = await fetchCourses();

    if (list.length === 0) {
      console.log(chalk.yellow('No courses found.'));
      return;
    }

    const byTerm = new Map();
    for (const c of list) {
      if (!byTerm.has(c.term)) byTerm.set(c.term, []);
      byTerm.get(c.term).push(c);
    }

    console.log(chalk.bold(`\nEnrolled courses (${list.length}):\n`));
    for (const [term, courses] of byTerm) {
      console.log(chalk.cyan.bold(term));
      for (const c of courses) {
        console.log(`${chalk.green('*')} ${c.title}`);
        console.log(`  ${chalk.gray(c.courseId)}`);
      }
      console.log();
    }
  } catch (err) {
    console.log(chalk.red(err.message));
    process.exit(1);
  }
}
