/// <reference types="astro/client" />

interface ImportMetaEnv {
	readonly TIENDANUBE_API_TOKEN: string;
	readonly TIENDANUBE_STORE_ID: string;
	readonly TIENDANUBE_STORE_URL: string;
	readonly PUBLIC_SITE_URL: string;
}

interface ImportMeta {
	readonly env: ImportMetaEnv;
}
