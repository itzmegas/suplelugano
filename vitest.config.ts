/// <reference types="vitest" />
import { defineConfig } from "vitest/config";
import { resolve } from "path";

export default defineConfig({
	resolve: {
		alias: {
			"@": resolve(__dirname, "./src"),
		},
	},
	test: {
		include: ["tests/**/*.test.ts"],
		environment: "node",
		env: {
			TIENDANUBE_API_TOKEN: "test-token-abc123",
			TIENDANUBE_STORE_ID: "1234567",
			TIENDANUBE_STORE_URL: "https://test.mitiendanube.com",
			PUBLIC_SITE_URL: "https://suplelugano.com",
			BUILD_API_DELAY_MS: "0",
		},
	},
});
