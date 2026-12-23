import { readdirSync, statSync } from 'node:fs';
import adapter from '@sveltejs/adapter-cloudflare';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

const filmBytes = Object.fromEntries(
	readdirSync('static/films')
		.filter((file) => file.endsWith('.mp4'))
		.map((file) => [file.slice(0, -4), statSync(`static/films/${file}`).size])
);

export default defineConfig({
	define: { FILM_BYTES: JSON.stringify(filmBytes) },
	plugins: [
		sveltekit({ adapter: adapter(), preprocess: vitePreprocess(), inlineStyleThreshold: Infinity })
	]
});
