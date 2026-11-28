import { expect, test } from '@playwright/test';

const CARD = 'section[aria-label="Next episode countdown"]';

/**
 * REG-001 regression: the countdown card used to overflow its own box at every
 * width (digit cluster wider than the card) while the label wrapped to three
 * lines. These assertions pin the geometry instead of trusting a screenshot.
 */
const widths = [320, 360, 390, 768, 1024, 1440];

for (const width of widths) {
	test(`countdown card contains its digits at ${width}px`, async ({ page }) => {
		await page.setViewportSize({ width, height: 900 });
		await page.goto('/');
		const card = page.locator(CARD);
		await expect(card).toBeVisible();

		const geometry = await card.evaluate((el) => {
			const node = el as HTMLElement;
			const label = node.querySelector('p span') as HTMLElement | null;
			const cells = Array.from(node.querySelectorAll('[role="group"] > div')) as HTMLElement[];
			return {
				overflow: node.scrollWidth - node.clientWidth,
				documentOverflow:
					document.documentElement.scrollWidth - document.documentElement.clientWidth,
				labelHeight: label ? Math.round(label.getBoundingClientRect().height) : 0,
				digits: cells.map((cell) => ({
					inside: cell.getBoundingClientRect().right <= node.getBoundingClientRect().right,
					clipped:
						(cell.querySelector('span') as HTMLElement).scrollWidth > cell.clientWidth
				}))
			};
		});

		expect(geometry.overflow).toBe(0);
		expect(geometry.documentOverflow).toBe(0);
		// A single unwrapped label line is ~12-14px tall; three lines was the bug.
		expect(geometry.labelHeight).toBeLessThanOrEqual(20);
		for (const digit of geometry.digits) {
			expect(digit.inside).toBe(true);
			expect(digit.clipped).toBe(false);
		}
	});
}

test('the countdown does not repeat the page title as a heading', async ({ page }) => {
	await page.goto('/');
	const headings = await page.locator(`${CARD} h1, ${CARD} h2, ${CARD} h3`).count();
	expect(headings).toBe(0);
});

test('the card counts down to a future broadcast slot', async ({ page }) => {
	await page.goto('/');
	const card = page.locator(CARD);
	await expect(card).toBeVisible();
	// "Episode has aired" would mean the target date is the past series start.
	await expect(card).not.toContainText('Episode has aired');
	await expect(card).toContainText(/Days|Hours|Mins|Secs|Airing now/);
});

test('the card has a spoken countdown label', async ({ page }) => {
	await page.goto('/');
	const label = await page
		.locator(`${CARD} [role="group"]`)
		.getAttribute('aria-label');
	expect(label).toBeTruthy();
	expect(label).toMatch(/airs in|airing now|has aired/i);
});
