import { BASE_URL } from './config.js';
import { waitForStableCount } from './waitStable.js';

export async function scrapeStream(page) {
  await page.goto(`${BASE_URL}/ultra/stream`, { waitUntil: 'networkidle' });
  await waitForStableCount(page, page.locator('.stream-item'));

  return page.evaluate(() => {
    const items = document.querySelectorAll('.stream-item');
    return Array.from(items).map((item) => {
      const course = item.querySelector('a[analytics-id="stream.entry.course"]')?.textContent.trim() || null;
      const title = item.querySelector('.name .js-title-link')?.textContent.trim()
        || item.querySelector('.name span')?.textContent.trim()
        || null;
      const dueDate = item.querySelector('.content .due-date')?.textContent.replace(/\s+/g, ' ').trim() || null;
      return { course, title, dueDate };
    }).filter((item) => item.title);
  });
}
