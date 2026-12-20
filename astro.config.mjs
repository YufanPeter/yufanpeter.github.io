import { defineConfig } from 'astro/config';
import { satteri } from '@astrojs/markdown-satteri';
import tailwindcss from '@tailwindcss/vite';
import katex from 'katex';

// Renders $...$ and $$...$$ at build time, so note pages ship no math script
const tex = (node, ctx, displayMode) =>
  ctx.replaceNode(node, {
    type: 'html',
    value: katex.renderToString(node.value, { displayMode, strict: false }),
  });
const math = {
  name: 'katex',
  math: (node, ctx) => tex(node, ctx, true),
  inlineMath: (node, ctx) => tex(node, ctx, false),
};

export default defineConfig({
  site: 'https://yufanpeter.github.io',
  output: 'static',
  markdown: {
    processor: satteri({ features: { math: true, smartPunctuation: false }, mdastPlugins: [math] }),
    shikiConfig: { themes: { light: 'github-light', dark: 'github-dark' }, defaultColor: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
