import { test, expect } from "@playwright/test";

test.describe("Accessibility spot checks", () => {
	const pages = [
		{ path: "/", title: "Suple Lugano" },
		{ path: "/nosotros", title: "Sobre Nosotros" },
		{ path: "/contacto", title: "Contacto" },
		{ path: "/envios", title: "Política de Envíos" },
	];

	for (const { path, title } of pages) {
		test(`${path}: skip-to-content link exists`, async ({ page }) => {
			await page.goto(path);
			const skipLink = page.getByRole("link", { name: /saltar al contenido/i });
			await expect(skipLink).toBeAttached();
		});

		test(`${path}: page has unique title`, async ({ page }) => {
			await page.goto(path);
			const pageTitle = await page.title();
			expect(pageTitle).toContain("Suple Lugano");
			expect(pageTitle).toContain(title.split(" | ")[0].substring(0, 10));
		});

		test(`${path}: all images have alt text`, async ({ page }) => {
			await page.goto(path);
			const images = page.getByRole("img");
			const count = await images.count();
			for (let i = 0; i < count; i++) {
				const alt = await images.nth(i).getAttribute("alt");
				// Alt can be empty string (decorative) but must be present
				expect(alt).not.toBeNull();
			}
		});
	}

	test("404 page has link back to home", async ({ page }) => {
		await page.goto("/this-page-does-not-exist");
		const homeLink = page.getByRole("link", { name: /volver al inicio/i });
		await expect(homeLink).toBeVisible();
	});

	test("home page has focusable interactive elements", async ({ page }) => {
		await page.goto("/");
		// Check that primary CTA is focusable
		const ctaLinks = page.getByRole("link", { name: /comprar ahora/i });
		if (await ctaLinks.first().isVisible()) {
			await ctaLinks.first().focus();
			await expect(ctaLinks.first()).toBeFocused();
		}
	});
});
