import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static'; // outputs plain files; no server needed
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    // SvelteKit 3 takes its settings here (older guides use svelte.config.js).
    sveltekit({
      adapter: adapter(),
      // Project sites live at user.github.io/<repo>/, so URLs need that prefix.
      // The deploy workflow sets BASE_PATH; locally it is empty.
      paths: { base: process.env.BASE_PATH ?? '' }
    })
  ]
});
