import type { Config } from "tailwindcss";

const config: Config = {
	content: ["./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}"],
	theme: {
		extend: {
			colors: {
				// ── Background / floor ─────────────────────────────────────────
				floor: "#0A0A0A",

				// ── Surface scale ──────────────────────────────────────────────
				surface: {
					DEFAULT: "#131313",
					dim: "#131313",
					bright: "#3a3939",
					"container-lowest": "#0e0e0e",
					"container-low": "#1c1b1b",
					container: "#201f1f",
					"container-high": "#2a2a2a",
					"container-highest": "#353534",
					variant: "#353534",
					tint: "#e8c177",
				},

				// ── On-surface text ────────────────────────────────────────────
				"on-surface": "#e5e2e1",
				"on-surface-variant": "#d1c5b4",

				// ── Inverse ────────────────────────────────────────────────────
				"inverse-surface": "#e5e2e1",
				"inverse-on-surface": "#313030",

				// ── Outline ────────────────────────────────────────────────────
				outline: "#9a8f80",
				"outline-variant": "#4d4639",

				// ── Gold (primary brand accent) ────────────────────────────────
				// DEFAULT (#c8a45d) = CTA fills, prices, active states
				// light (#e8c177) = hover/glow states
				gold: {
					DEFAULT: "#c8a45d",
					light: "#e8c177",
					dark: "#775a1a",
					on: "#0A0A0A",
				},

				// ── Secondary (neutral silver) ─────────────────────────────────
				secondary: {
					DEFAULT: "#c6c6c7",
					on: "#2f3131",
					container: "#454747",
					"on-container": "#b4b5b5",
					fixed: "#e2e2e2",
					"fixed-dim": "#c6c6c7",
					"on-fixed": "#1a1c1c",
					"on-fixed-variant": "#454747",
				},

				// ── Tertiary ───────────────────────────────────────────────────
				tertiary: {
					DEFAULT: "#c8c6c5",
					on: "#313030",
					container: "#aaa8a8",
					"on-container": "#3e3d3d",
					fixed: "#e5e2e1",
					"fixed-dim": "#c8c6c5",
					"on-fixed": "#1c1b1b",
					"on-fixed-variant": "#474646",
				},

				// ── Semantic ───────────────────────────────────────────────────
				error: {
					DEFAULT: "#ffb4ab",
					on: "#690005",
					container: "#93000a",
					"on-container": "#ffdad6",
				},
			},
			fontFamily: {
				display: ["Montserrat", "sans-serif"],
				body: ["Inter", "sans-serif"],
				sans: ["Inter", "sans-serif"],
			},
			fontSize: {
				"display-lg": [
					"4.5rem",
					{ lineHeight: "1.1", letterSpacing: "-0.02em", fontWeight: "900" },
				],
				"headline-lg": [
					"3rem",
					{ lineHeight: "1.2", letterSpacing: "-0.01em", fontWeight: "800" },
				],
				"headline-lg-mobile": [
					"2rem",
					{ lineHeight: "1.2", fontWeight: "800" },
				],
				"headline-md": ["2rem", { lineHeight: "1.3", fontWeight: "700" }],
				"body-lg": ["1.125rem", { lineHeight: "1.6", fontWeight: "400" }],
				"label-md": [
					"0.875rem",
					{ lineHeight: "1.2", letterSpacing: "0.05em", fontWeight: "600" },
				],
				"label-sm": ["0.75rem", { lineHeight: "1.2", fontWeight: "500" }],
			},
			spacing: {
				"section-sm": "80px",
				"section-md": "96px",
				"section-lg": "120px",
				gutter: "24px",
				"margin-mobile": "20px",
				"margin-desktop": "64px",
			},
			borderRadius: {
				none: "0",
				sm: "0.125rem",
				DEFAULT: "0.25rem",
				md: "0.375rem",
				lg: "0.5rem",
				xl: "0.75rem",
				full: "9999px",
			},
			maxWidth: {
				container: "1280px",
			},
			backdropBlur: {
				nav: "10px",
			},
			screens: {
				sm: "640px",
				md: "768px",
				lg: "1024px",
				xl: "1280px",
				"2xl": "1536px",
			},
		},
	},
	plugins: [],
};

export default config;
