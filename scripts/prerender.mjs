// Injects the server-rendered markup into dist/index.html (run after both builds).
import { readFile, rm, writeFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const htmlUrl = new URL('dist/index.html', root)
const marker = '<div id="root"></div>'

const { render } = await import(new URL('dist-ssr/entry-server.js', root).href)
const html = await readFile(htmlUrl, 'utf8')
if (!html.includes(marker)) throw new Error('prerender: root marker not found in dist/index.html')

const markup = render()
await writeFile(htmlUrl, html.replace(marker, () => `<div id="root">${markup}</div>`))
await rm(new URL('dist-ssr', root), { recursive: true, force: true })
console.log(`prerendered ${markup.length} characters into dist/index.html`)
