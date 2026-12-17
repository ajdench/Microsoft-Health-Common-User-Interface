// Only refresh the managed preview after a successful strict build and runtime check.
import { execFileSync } from 'node:child_process'
import { existsSync, lstatSync, mkdirSync, readFileSync } from 'node:fs'
import { checkZensicalRuntime } from './check-zensical-runtime.mjs'
import { publishLlms } from './publish-llms.mjs'

for (const folder of ['site-local', 'site']) {
  if (existsSync(folder) && !lstatSync(folder).isDirectory()) throw Error('Expected a local output directory')
}

const result = checkZensicalRuntime('site-local')
const marker = JSON.parse(readFileSync('site-local/assets/service-identity.json', 'utf8'))
const project = JSON.parse(readFileSync('package.json', 'utf8'))
if (marker.serviceId !== project.codexDevServer.serviceId) throw Error('Unexpected local site identity')
const { pages } = publishLlms(process.cwd(), { siteDirectory: 'site-local' })
if (pages.length !== result.pages - 1) throw Error('Expected a Markdown alternate for every article')
mkdirSync('site', { recursive: true })
execFileSync('rsync', ['-a', '--delete-after', 'site-local/', 'site/'])
console.log(`Published ${pages.length} Zensical articles and Markdown alternates locally.`)
