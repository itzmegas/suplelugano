import { defineConfig } from "astro/config";
import preact from "@astrojs/preact";
import tailwind from "@astrojs/tailwind";

export default defineConfig({
	output: "static",
	site: process.env.PUBLIC_SITE_URL || "https://suplelugano.com",
	integrations: [preact(), tailwind()],
	image: {
		domains: ["tiendanube.com", "mitiendanube.com", "placehold.co"],
	},
});
