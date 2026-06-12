import { test, expect } from "@playwright/test";

test.describe("Network audit — zero runtime API calls", () => {
	const pagesToTest = [
		{ path: "/", description: "home page" },
		{ path: "/proteinas", description: "category page" },
		{ path: "/nosotros", description: "about page" },
		{ path: "/contacto", description: "contact page" },
		{ path: "/envios", description: "shipping page" },
	];

	for (const { path, description } of pagesToTest) {
		test(`${description} (${path}): no runtime API calls`, async ({ page }) => {
			const apiCalls: string[] = [];

			page.on("request", (request) => {
				const url = request.url();
				if (
					url.includes("api.tiendanube.com") ||
					url.includes("api.nuvemshop.com.br")
				) {
					apiCalls.push(url);
				}
			});

			await page.goto(path);
			await page.waitForLoadState("networkidle");

			// No Tiendanube API calls should be made at runtime
			expect(apiCalls).toHaveLength(0);
		});
	}
});
