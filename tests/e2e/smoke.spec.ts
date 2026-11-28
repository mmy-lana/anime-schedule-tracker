import { expect, test } from '@playwright/test';

const routes = [
	{ path: '/', heading: 'Airing This Season' },
	{ path: '/schedule', heading: 'Schedule' },
	{ path: '/watchlist', heading: 'Watchlist' }
];

for (const route of routes) {
	test(`${route.path} renders its page shell`, async ({ page }) => {
		const response = await page.goto(route.path);
		expect(response?.status()).toBe(200);
		await expect(page.locator('body')).toContainText(route.heading);
	});
}

test('unknown anime ids return a real 404', async ({ request }) => {
	const response = await request.get('/anime/999999999');
	expect(response.status()).toBe(404);
});
