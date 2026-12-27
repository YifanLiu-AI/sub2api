/** Build a portable Vue page without running the main app or contacting a backend. */
import { readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { resolve } from 'node:path'
import { build } from 'vite'
import vue from '@vitejs/plugin-vue'

const root = fileURLToPath(new URL('../', import.meta.url))
const result = await build({
  root,
  configFile: false,
  envFile: false,
  publicDir: false,
  logLevel: 'error',
  plugins: [vue()],
  css: { postcss: { plugins: [] } },
  build: {
    lib: { entry: resolve(root, 'src/budget/main.ts'), formats: ['iife'], name: 'Planner' },
    target: 'es2020',
    write: false,
    cssCodeSplit: false,
    sourcemap: false
  },
  define: { 'process.env.NODE_ENV': '"production"' }
})
const output = (Array.isArray(result) ? result : [result]).flatMap(build => build.output)
const js = output.find(file => file.type === 'chunk')?.code
const css = output.find(file => file.type === 'asset' && file.fileName.endsWith('.css'))?.source
if (!js || !css || output.length !== 2 || /<\/script/i.test(js) || /<\/style/i.test(css)) {
  throw new Error('Expected exactly one inline script and stylesheet')
}
const license = await readFile(resolve(root, 'node_modules/vue/LICENSE'), 'utf8')
const page = [
  '<!doctype html>',
  '<html lang="en"><head><meta charset="utf-8">',
  '<meta name="viewport" content="width=device-width,initial-scale=1">',
  '<meta http-equiv="Content-Security-Policy" content="default-src \'none\'; connect-src \'none\'; script-src \'unsafe-inline\'; style-src \'unsafe-inline\'; base-uri \'none\'; form-action \'none\'">',
  '<title>CCF · Student project budget</title>',
  '<!-- Generated with pnpm budget:build. Bundled Vue runtime license:\n' + license.trim() + '\n-->',
  '<style>' + css + '</style></head>',
  '<body><div id="planner"></div>',
  '<script>' + js + '</script></body></html>',
  ''
].join('\n')
const target = resolve(root, 'public/Budget.html')
if (process.argv.includes('--check')) {
  if (await readFile(target, 'utf8') !== page) {
    throw new Error('Budget.html is out of date. Run pnpm budget:build.')
  }
} else {
  await writeFile(target, page, 'utf8')
}
console.log('public/Budget.html · ' + Buffer.byteLength(page) + ' bytes')
