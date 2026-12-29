import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'
import { site } from './src/content/site.ts'

/** Fills in {{name}}, {{title}} and the rest in index.html from src/content/site.ts. */
const fillPage = {
  name: 'fill-page',
  transformIndexHtml: (html: string) =>
    html.replace(/\{\{(\w+)\}\}/g, (whole, key: string) => (key in site ? escape(site[key as keyof typeof site]) : whole)),
}
const escape = (text: string) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;')

export default defineConfig({
  plugins: [react(), fillPage],
  build: { target: 'es2022' },
  test: { environment: 'jsdom', include: ['tests/unit/**/*.test.ts?(x)'] },
})
