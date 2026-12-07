// Blackboard's Angular/React pages often finish network activity before
// they finish rendering (a client-side delay after the last request, or
// content arriving in staggered batches). Waiting for "networkidle" alone
// is not reliable, so poll the locator's count until it holds steady.
export async function waitForStableCount(page, locator, { timeout = 20000, stableChecks = 3, interval = 500 } = {}) {
  await locator.first().waitFor({ timeout }).catch(() => {});

  let count = await locator.count();
  let streak = 0;
  const maxIterations = Math.ceil(timeout / interval);
  for (let i = 0; i < maxIterations && streak < stableChecks; i++) {
    await page.waitForTimeout(interval);
    const next = await locator.count();
    if (next === count) {
      streak++;
    } else {
      streak = 0;
      count = next;
    }
  }
  return count;
}
