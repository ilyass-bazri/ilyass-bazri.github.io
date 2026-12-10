// @ts-check
import { readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// The site address follows the single GitHub setting in project-facts/profile-core.md.
const { githubUser } = JSON.parse(readFileSync(new URL('./src/data/profile.json', import.meta.url), 'utf8'));

// https://astro.build/config
export default defineConfig({
  site: `https://${githubUser}.github.io`,
  integrations: [react()],
});
