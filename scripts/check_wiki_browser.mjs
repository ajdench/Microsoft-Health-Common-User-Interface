// Run from the project root against an already served Zensical build.
import assert from 'node:assert/strict'
import { globSync, readFileSync } from 'node:fs'
import { chromium, webkit } from 'playwright'
import { expect } from '@playwright/test'

const base = new URL(process.env.WIKI_URL || 'http://127.0.0.1:8247/')
const register = new URL('wiki/sources/', base)
const source = file => readFileSync(file, 'utf8')
const registered = [...source('wiki/sources.md').matchAll(/^\|\s*(SRC-\d{3,})\s*\|/gm)].map(m => m[1])
assert.ok(registered.length && new Set(registered).size === registered.length, 'Missing or duplicate source rows')

// Derive expected order from the originals, independently of sync and rendering.
const pages = ['index.md', ...globSync('wiki/**/*.md')].map(file => {
  const text = source(file).replace(/^---\r?\n[\s\S]*?\n---\r?\n/, '')
    .replace(/^(?:```|~~~)[\s\S]*?^(?:```|~~~).*?$|<!--[\s\S]*?-->|`[^`\n]*`/gm, '')
  const ids = [...text.matchAll(/\[(SRC-\d{3,})\]\(([^)]+)\)/g)].map(([, id, href]) => {
    assert.ok(registered.includes(id), file + ' unregistered ' + id)
    assert.equal(new URL(href, new URL(file, base)).href, new URL('wiki/sources.md#' + id.toLowerCase(), base).href, file)
    return id
  })
  return { url: new URL(file.replace(/(?:^|(?<=\/))(?:index|README)\.md$/, '').replace(/\.md$/, '/'), base).href, ids }
})
const cited = pages.filter(p => p.ids.length)
assert.ok(cited.length, 'No reader citations to check')

// Compare every built reader page, including pages with zero expected citations.
async function inspectBuilt(page) {
  for (const { url, ids } of pages) {
    const response = await fetch(url, { redirect: 'error' })
    assert.equal(response.status, 200, url)
    const result = await page.evaluate(({ html, url }) => {
      const doc = new DOMParser().parseFromString(html, 'text/html')
      const body = doc.querySelector('article')
      if (!body?.querySelector('h1') || !doc.title || doc.querySelector('.md-nav--primary .md-status')) {
        throw Error('Missing title or status icon in primary navigation at ' + url)
      }
      const links = [...body.querySelectorAll('a[href*="#src-"], a[aria-label*="SRC-"]')]
      return links.map(link => {
        const id = link.getAttribute('aria-label')?.match(/^(?:Source )?(SRC-\d{3,})$/)?.[1]
        if (!id || !link.matches('sup > a') || !/^\d+$/.test(link.textContent) || +link.textContent !== +id.slice(4)) {
          throw Error(url + ' invalid citation ' + link.outerHTML)
        }
        return [id, new URL(link.getAttribute('href'), url).href]
      })
    }, { html: await response.text(), url })
    assert.deepEqual(result, ids.map(id => [id, register.href + '#' + id.toLowerCase()]), url)
  }
}

async function visit(page, url) {
  const response = await page.goto(url, { waitUntil: 'domcontentloaded' })
  assert.equal(response.status(), 200, url)
  assert.equal(page.url(), url)
}

async function navigation(page, mobile) {
  await visit(page, base.href)
  if (mobile) await page.locator('.md-header__button[for="__drawer"]').click()
  const nav = page.locator('.md-nav--primary')
  assert.ok(await nav.getAttribute('aria-label'))
  assert.equal(await nav.locator('.md-status').count(), 0)
  assert.ok(await nav.locator('a.md-nav__link').evaluateAll(links =>
    links.length && links.every(el => el.tabIndex === 0 && el.textContent.trim())))
  const section = nav.locator('.md-nav__item--nested > label.md-nav__link')
  assert.ok(await section.evaluateAll(controls => controls.length && controls.every(label =>
    label.control?.type === 'checkbox' && label.textContent.trim() && label.querySelector('.md-nav__icon') &&
    label.parentNode.querySelector('nav')?.getAttribute('aria-labelledby') === label.id)))
  if (mobile) await visit(page, base.href)
  if (mobile) await page.locator('.md-header__button[for="__search"]').click()
  if (!mobile) await page.locator('.md-search__button').click()
  const search = page.locator('input[role="combobox"]')
  await search.fill('Medication')
  const result = page.locator('a[role="option"]').filter({hasText: /Medication/i}).first()
  await result.waitFor({state: 'visible'})
  assert.equal(new URL(await result.getAttribute('href'), base).origin, base.origin)
  await search.press('Escape')

}

async function componentExamples(page) {
  const projects = ['wiki/source-notes/nhs-cui-restoration/', 'wiki/source-notes/clinical-cui/']
  const full = 'wiki/controls/clinical-cui-gallery/'
  const comparison = 'wiki/mappings/clinical-cui-react/'
  const routes = [...projects, full, comparison]
  const top = page.locator('.md-nav--primary > ul > li > a.md-nav__link')
  assert.deepEqual(await top.evaluateAll(items => items.slice(1, 5).map(a => a.href)),
    routes.map(route => new URL(route, base).href))
  assert.deepEqual(await page.locator('.cui-project strong a').evaluateAll(items => items.map(a => a.href)),
    projects.map(route => new URL(route, base).href))
  const gallery = page.locator('.cui-library')
  const frame = gallery.locator('iframe')
  const loaded = async name => {
    await expect(frame).toHaveAttribute('data-name', name)
    await expect(frame).toHaveAttribute('sandbox', 'allow-scripts')
    await expect(frame.contentFrame().locator('#root[data-ready="true"]')).toHaveAttribute('data-component', name)
    await expect(gallery.locator('.cl-message')).toBeEmpty()
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }
  await loaded('PatientBanner')
  const guide = gallery.locator('.cl-guide')
  await expect(guide).toContainText('Microsoft Health CUI')
  await expect(guide).toContainText('PAB-0006')
  await expect(guide.locator('a')).toHaveAttribute('href', /#pdf-page-10$/)
  await gallery.locator('.cui-zoom').first().click()
  await expect(page.locator('dialog.cui-viewer img')).toBeVisible()
  await page.keyboard.press('Escape')
  await gallery.locator('.cl-browse').click()
  await expect(gallery.locator('.cl-entry')).toHaveCount(266)
  await gallery.locator('.cl-entry').first().press('End')
  await expect(gallery.locator('.cl-entry').last()).toBeFocused()
  await page.keyboard.press('Escape')
  const field = gallery.getByRole('searchbox')
  await field.fill('zzzz-invalid')
  await expect(gallery.locator('.cl-feedback')).toContainText('No components match')
  await field.fill('PAB-0006')
  await field.press('Enter')
  await loaded('PatientBanner')
  await field.fill('CalendarPicker')
  await field.press('ArrowDown')
  await page.keyboard.press('Enter')
  await loaded('CalendarPicker')
  await gallery.locator('.cl-theme').click()
  await loaded('CalendarPicker')
  await expect(frame.contentFrame().locator('html')).toHaveAttribute('data-theme', 'dark')
  await gallery.locator('.cl-expand').click()
  await expect(gallery.locator('.cl-full')).toBeVisible()
  assert.ok((await frame.boundingBox()).width >= page.viewportSize().width * .9)
  await frame.contentFrame().locator('body').press('Control+Escape')
  await expect(gallery.locator('.cl-expand')).toHaveText('Expand')
  await gallery.locator('.cl-reset').click()
  await loaded('CalendarPicker')
  await gallery.locator('.cl-filtered button').click()
  const evidence = gallery.locator('.cl-evidence')
  for (const [value,count] of [['microsoft',181], ['direct',132], ['illustrated',172], ['related',59], ['extension',75]]) {
    await evidence.selectOption(value)
    await expect(gallery.locator('.cl-entry')).toHaveCount(count)
  }
  await expect(guide).toContainText('No original match')
  await gallery.locator('.cl-filtered button').click()
  await gallery.locator('.cl-area').selectOption('Voice')
  await gallery.locator('[data-name="SpeechEngine"].cl-entry').click()
  await loaded('SpeechEngine')
  await gallery.locator('.cl-open').click()
  await page.waitForURL(new URL(full + '?component=SpeechEngine', base).href)
  // The instant router updates the URL before replacing the homepage frame.
  await expect(page.locator('article h1')).toContainText('Clinical CUI component gallery')
  await expect(gallery).not.toHaveAttribute('data-home', 'true')
  await loaded('SpeechEngine')
  await field.fill('KeyboardShortcutList')
  await field.press('Enter')
  await loaded('KeyboardShortcutList')
  await expect(guide.locator('strong')).toHaveText('NHS CUI archive')
  await gallery.locator('.cl-filtered button').click()
  await gallery.locator('[data-pick="PatientBanner"]').click()
  await guide.locator('a').click()
  await page.waitForURL(/patient-banner\/#pdf-page-10$/)
  await expect(page.locator(':target')).toHaveText('PDF page 10')
  await visit(page, new URL('derived/inventories/clinical-cui-gallery/', base).href)
  await page.locator('article a[href$="?component=MedicationLine"]').click()
  await loaded('MedicationLine')
  await visit(page, new URL(comparison, base).href)
  for (const kind of ['patient', 'medicine', 'support']) {
    const panel = page.locator('.cui-example[data-example="' + kind + '"]')
    const iframe = panel.locator('iframe')
    await expect(iframe).toHaveAttribute('sandbox', 'allow-scripts')
    await iframe.scrollIntoViewIfNeeded()
    const child = iframe.contentFrame()
    await child.getByRole('radio').last().check()
    if (kind === 'patient') {
      await expect(child.locator('.cui-patient-banner__nhs')).toContainText('Not Known')
      await child.getByRole('button', { name: 'Show more patient details' }).click()
      await expect(child.getByText('Latex', { exact: true })).toBeVisible()
    } else if (kind === 'medicine') {
      await expect(child.locator('.cui-medication-line--multiline')).toContainText('STRENGTH')
    } else {
      await expect(child.locator('.cui-ds-ind__box--full')).toBeVisible()
      const toggle = child.getByRole('button', { name: /Decision Support/ })
      await toggle.press('Escape')
      await expect(toggle).toHaveAttribute('aria-expanded', 'false')
    }
    await expect.poll(() => child.locator('#example').evaluate(el =>
      Math.abs(el.offsetHeight - innerHeight) <= 1 && document.documentElement.scrollWidth <= innerWidth + 1
    )).toBe(true)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
  }
  await visit(page, base.href)
  for (const [index, route] of projects.entries()) {
    // Exercise instant navigation, not just a direct visit to each note.
    if (index) await page.goBack()
    await page.locator('.cui-project strong a').nth(index).click()
    await page.waitForURL(new URL(route, base).href)
    const pictures = page.locator('article .cui-zoom img')
    await expect(pictures).toHaveCount(index ? 10 : 5)
    await pictures.evaluateAll(images => Promise.all(images.map(img => img.decode())))
    const trigger = page.locator('article .cui-zoom').first()
    await trigger.click()
    const viewer = page.locator('dialog.cui-viewer')
    await viewer.getByRole('button', { name: 'Actual size' }).click()
    await expect(viewer.locator('.cui-actual img')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
}

async function citations(page) {
  const selector = 'article sup > a[aria-label*="SRC-"]'
  for (const { url, ids } of cited) {
    await visit(page, url)
    const focused = await page.locator(selector).evaluateAll(links => links.map(link => {
      link.focus()
      const style = getComputedStyle(link)
      if (document.activeElement !== link || link.tabIndex !== 0 || !link.getClientRects().length ||
          style.visibility !== 'visible' || +style.opacity === 0 || document.documentElement.scrollWidth > innerWidth + 1) {
        throw Error(location.href + ' hidden, overflowing or unfocusable ' + link.outerHTML)
      }
      return link.href
    }))
    assert.deepEqual(focused, ids.map(id => register.href + '#' + id.toLowerCase()), url)
  }
  // One actual keyboard journey, in addition to the check of every link.
  await visit(page, cited[0].url)
  const first = page.locator(selector).first()
  await first.focus()
  // On macOS, WebKit uses Option-Tab to include anchor links.
  const tab = process.platform === 'darwin' && page.context().browser().browserType() === webkit ? 'Alt+Tab' : 'Tab'
  await page.keyboard.press('Shift+' + tab)
  assert.ok(!await first.evaluate(el => el.matches(':focus')))
  await page.keyboard.press(tab)
  assert.ok(await first.evaluate(el => el.matches(':focus-visible') && getComputedStyle(el).outlineStyle !== 'none'))
  const id = cited[0].ids[0]
  await Promise.all([page.waitForURL(register.href + '#' + id.toLowerCase()), page.keyboard.press('Enter')])
  assert.equal(await page.locator(':target').evaluate(el => el.closest('tr').cells[0].textContent.trim()), id)
  const rows = await page.locator('article [id^="src-"]').evaluateAll(els => els.map(el =>
    [el.id, el.closest('tr').cells[0].textContent.trim()]))
  assert.deepEqual(rows, registered.map(value => [value.toLowerCase(), value]))
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
}

for (const engine of [chromium, webkit]) {
  const browser = await engine.launch()
  try {
    for (const width of [1440, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 900 } })
      page.setDefaultTimeout(45000)
      const external = new Set()
      const assets = new Set()
      page.on('request', request => {
        const url = new URL(request.url())
        if (!['http:', 'https:'].includes(url.protocol)) return
        if (url.origin !== base.origin) external.add(url.href)
        else assets.add(url.pathname)
      })
      if (engine === chromium && width === 1440) await inspectBuilt(page)
      await navigation(page, width === 390)
      await componentExamples(page)
      await citations(page)
      assert.deepEqual([...external], [], 'Unexpected external browser dependencies')
      assert.ok(assets.has('/assets/vendor/mermaid.min.js'))
      assert.ok(assets.has('/assets/javascripts/bundle.9e76c64c.min.js'))
      await page.close()
      console.log(engine.name(), width, 'passed')
    }
  } finally {
    await browser.close()
  }
}
console.log(pages.length, 'reader pages,', cited.length, 'citation routes,', cited.flatMap(p => p.ids).length, 'citations,', registered.length, 'sources')
