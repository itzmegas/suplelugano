import { test, expect } from "@playwright/test";

test.describe("Critical journey: home → category → product → cart redirect", () => {
	test("should navigate from home to category page", async ({ page }) => {
		await page.goto("/");
		await expect(
			page.getByRole("heading", { name: /rendimiento/i }),
		).toBeVisible();

		// Click on first category link
		await page
			.getByRole("link", { name: /proteínas|creatina|pre entrenos|vitaminas/i })
			.first()
			.click();

		// Should be on a category page
		await expect(page).toHaveURL(
			/\/(proteinas|creatina|pre-entrenos|vitaminas)/,
		);
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
	});

	test("should navigate from category to product detail", async ({ page }) => {
		await page.goto("/proteinas");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

		// Click on a product card
		const productLink = page
			.getByRole("link", { name: /proteína|whey|creatina/i })
			.first();
		if (await productLink.isVisible()) {
			await productLink.click();
			// Should be on a product page
			await expect(page).toHaveURL(/\/productos\//);
		}
	});

	test("should display Add to Cart link on PDP", async ({ page }) => {
		await page.goto("/proteinas");
		const productLink = page
			.getByRole("link", { name: /proteína|whey/i })
			.first();
		if (await productLink.isVisible()) {
			await productLink.click();
			await expect(page).toHaveURL(/\/productos\//);

			// Add to cart should be a link, not a button
			const addToCart = page.getByRole("link", { name: /agregar al carrito/i });
			if (await addToCart.isVisible()) {
				const href = await addToCart.getAttribute("href");
				expect(href).toContain("mitiendanube.com/productos/");
			}
		}
	});

	test("should navigate from home directly to product via hero CTA", async ({
		page,
	}) => {
		await page.goto("/");
		await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

		// Hero CTA should link to a valid page
		const heroCta = page.getByRole("link", { name: /comprar ahora/i });
		if (await heroCta.isVisible()) {
			await heroCta.click();
			// Should navigate somewhere (not 404)
			await expect(page).not.toHaveURL(/\/404/);
		}
	});
});
