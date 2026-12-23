import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { pages, renderPage } from './pages.js'

const template = readFileSync(new URL('../index.html', import.meta.url), 'utf8')
const base = process.env.GITHUB_PAGES === 'true' ? '/webov-stranka---taxi-Koblizek/' : '/'
const basePrefix = base === '/' ? '' : base.slice(0, -1)

test('all ten subpages render unique titles, descriptions and main headings', () => {
  assert.equal(Object.keys(pages).length, 10)
  for (const [path, page] of Object.entries(pages)) {
    const html = renderPage(template, path)
    assert.ok(html.includes(`<title>${page.title} — Taxi Koblížek</title>`), path)
    assert.ok(html.includes(`<h1>${page.title}</h1>`), path)
    assert.ok(html.includes(`content="${page.intro}"`), path)
    assert.equal((html.match(/<h1[ >]/g) ?? []).length, 1, path)
    assert.ok(!html.includes('id="video-file"'), path)
    assert.equal(renderPage(template, path.slice(0, -1)), html, path)
  }
})

test('gift voucher page contains a purchase form with payment and terms states', () => {
  const html = renderPage(template, '/darkove-poukazy/')
  for (const text of [
    'id="gift-voucher-form"',
    'id="gift-voucher-presets"',
    'id="gift-voucher-amount"',
    'min="100"',
    'Vlastní částka',
    'id="gift-voucher-email"',
    'id="gift-voucher-recipient"',
    'id="gift-voucher-message"',
    'id="gift-voucher-preview-art"',
    'id="gift-voucher-preview-image"',
    'id="gift-voucher-total-preview"',
    'id="gift-voucher-preview-code"',
    'XXXX-XXXX',
    'DD.MM.RRRR',
    'id="gift-voucher-preview-recipient-name"',
    'id="gift-voucher-preview-message-text"',
    'id="gift-voucher-no-bonus-badge"',
    'id="gift-voucher-terms"',
    'id="gift-voucher-accepted"',
    'id="gift-voucher-status"',
    'id="gift-voucher-error"',
    'Pokračovat k platbě',
    'PDF poukazu i potvrzení o platbě pošleme pouze na e-mail kupujícího.',
  ]) assert.ok(html.includes(text), text)
  assert.ok(html.includes('src="/gift-voucher-bonus-template.png"'))
  assert.ok(html.indexOf('id="gift-voucher-form"') < html.indexOf('class="gift-voucher-preview"'))
  assert.ok(!html.includes('gift-voucher-preview-personalization'))
  assert.ok(html.includes('href="/darkove-poukazy/" aria-current="page">Dárkové poukazy'))
  assert.ok(renderPage(template, '/').includes('href="/darkove-poukazy/">Koupit dárkový poukaz'))
})

test('GitHub Pages base prefixes local links without changing external links', () => {
  const html = renderPage(template, '/o-nas/', '/webov-stranka---taxi-Koblizek/')
  assert.ok(html.includes('href="/webov-stranka---taxi-Koblizek/o-nas/" aria-current="page"'))
  assert.ok(html.includes('href="/webov-stranka---taxi-Koblizek/rezervace/">Rezervovat jízdu'))
  assert.ok(html.includes('href="https://app.taxikoblizek.cz"'))
  assert.ok(!html.includes('/webov-stranka---taxi-Koblizek/webov-stranka---taxi-Koblizek/'))
  for (const [, href] of html.matchAll(/<a\b[^>]*\bhref="(\/[^"]*)"/g)) {
    assert.ok(href === '/webov-stranka---taxi-Koblizek'
      || href.startsWith('/webov-stranka---taxi-Koblizek/'), href)
  }
})

test('terms PDF is available from the footer of every page', () => {
  const document = readFileSync(new URL('../public/vseobecne-obchodni-podminky-2026-final.pdf', import.meta.url))
  assert.equal(document.subarray(0, 5).toString(), '%PDF-')
  for (const path of ['/', ...Object.keys(pages)]) {
    const html = renderPage(template, path, base)
    assert.ok(html.includes(`href="${basePrefix}/vseobecne-obchodni-podminky-2026-final.pdf">Nové obchodní podmínky (účinnost od zveřejnění v aplikaci)`), path)
  }
})

test('public pages use descriptive card labels without draft notices or serial numbers', () => {
  for (const path of ['/', ...Object.keys(pages)]) {
    const html = renderPage(template, path)
    assert.ok(!html.includes('NÁVRH NOVÉHO WEBU'), path)
    assert.ok(!html.includes('class="service-number"'), path)
    assert.ok(!html.includes('class="about-vehicle-number"'), path)
    assert.doesNotMatch(html, />0[1-9]\s*\//)
    assert.ok(!html.includes('Masarykovo náměstí 7'), path)
    assert.ok(!html.includes('Pohoří 235'), path)
  }
})

test('about page promotes the team, all three vehicles, longer rides and booking contacts', () => {
  const html = renderPage(template, '/o-nas/')
  assert.ok(html.includes('<h1>Doma v kraji. Připraveni vyrazit.</h1>'))
  assert.ok(html.includes('Pavel Koblížek a jeho tým'))
  assert.ok(html.includes('Opel Insignia B'))
  assert.ok(html.includes('Opel Insignia</h3>'))
  assert.ok(html.includes('Ford Focus · 2004'))
  assert.ok(html.includes('Fofr taxi'))
  assert.ok(html.includes('Na delší cesty nasazujeme novější vozy Opel Insignia'))
  assert.ok(html.includes('href="tel:+420777182346"'))
  assert.ok(html.includes('href="tel:+420601182346"'))
  assert.ok(html.includes('href="/rezervace/">Rezervovat jízdu'))
  assert.equal((html.match(/<article class="about-vehicle\b/g) ?? []).length, 3)
  assert.doesNotMatch(html, /\b0[1-9]\s*\//)

  const home = renderPage(template, '/')
  assert.ok(home.includes('Na delší cesty vyrážíme novějšími vozy Opel Insignia.'))
  assert.ok(home.includes('href="/o-nas/#vozovy-park">Poznat naši flotilu'))
  assert.equal((home.match(/class="service-kicker"/g) ?? []).length, 7)
  assert.doesNotMatch(home, /\b0[1-9]\s*\/\s/)
})

test('all page links resolve and each document has an active navigation link', () => {
  for (const path of ['/', ...Object.keys(pages)]) {
    const html = renderPage(template, path, base)
    assert.ok(html.includes(`href="${basePrefix}${path}" aria-current="page"`), path)
    assert.ok(!html.includes('href="#"'), path)
    for (const [, href] of html.matchAll(/href="([^"]+)"/g)) {
      const localHref = href.startsWith(basePrefix + '/') ? href.slice(basePrefix.length) : href
      const localPath = localHref.split('#')[0]
      if (!localPath.startsWith('/') || localPath.includes('.')) continue
      assert.ok(localPath === '/' || pages[localPath], `${path}: ${href}`)
    }
  }
})

test('header shows both regional phone numbers on every page', () => {
  for (const path of ['/', ...Object.keys(pages)]) {
    const html = renderPage(template, path, base)
    const header = html.match(/<header class="site-header">[\s\S]*?<\/header>/)?.[0]
    assert.ok(header, path)
    assert.match(header, /href="tel:\+420777182346"[^>]*><span>Třebechovice pod Orebem<\/span><strong>777 182 346/)
    assert.match(header, /href="tel:\+420601182346"[^>]*><span>Pohoří u Dobrušky<\/span><strong>601 182 346/)
  }
})

test('delivery service links to the local price list from the homepage and main navigation', () => {
  const url = `${basePrefix}/cenik/napoje-a-cigarety/`
  for (const path of ['/', ...Object.keys(pages)]) {
    const html = readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8')
    const navigation = html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)?.[0]
    assert.ok(navigation, path)
    assert.ok(navigation.includes(`href="${url}"${path === '/cenik/napoje-a-cigarety/' ? ' aria-current="page"' : ''}>Dovoz alkoholu a cigaret`), path)
    assert.ok(navigation.indexOf('aria-controls="services-menu"') < navigation.indexOf(`href="${url}"`), path)
    assert.ok(navigation.indexOf(`href="${url}"`) < navigation.indexOf('aria-controls="prices-menu"'), path)
    if (path === '/') {
      const services = html.match(/<section class="services section-shell section-space"[\s\S]*?<\/section>/)?.[0]
      assert.ok(services)
      assert.ok(services.includes('<h3>Dovoz nápojů a cigaret</h3>'))
      assert.ok(services.includes(`href="${url}">Ceník nápojů a cigaret`))
      assert.ok(services.includes('Prodej alkoholu a tabákových výrobků osobám mladším 18 let je zakázán.'))
    }
  }
})

test('delivery price list contains the complete sourced assortment and prices', () => {
  const html = readFileSync(new URL('../dist/cenik/napoje-a-cigarety/index.html', import.meta.url), 'utf8')
  const products = [
    ['Pivo', '0,5 l Pivo 10 plech dle nabídky', '24 Kč'],
    ['Pivo', '0,5 l Pivo 12 plech dle nabídky', '29 Kč'],
    ['Ostatní nápoje', '0,33 l Frisko dle nabídky', '28 Kč'],
    ['Ostatní nápoje', '1 l Sklepmistr dle nabídky', '83 Kč'],
    ['Víno', '0,75 l Rulandské modré Rosé Habánské sklepy', '129 Kč'],
    ['Víno', '0,75 l Zweireltrebe rosé Habánské sklepy', '129 Kč'],
    ['Víno', '0,75 l Veltlínské zelené Habánské sklepy', '129 Kč'],
    ['Destiláty', '0,5 l Rum Božkov', '188 Kč'],
    ['Destiláty', '0,5 l Vodka Božkov', '188 Kč'],
    ['Nealko', '1,5 l Coca cola', '42 Kč'],
    ['Občerstvení', '150 g Brambůrky dle nabídky', '28 Kč'],
  ]
  assert.equal((html.match(/<article class="product-card">/g) ?? []).length, products.length)
  for (const [category, product, price] of products) {
    assert.ok(html.includes(`<span class="product-category">${category}</span><h2>${product}</h2><p class="product-price">${price}</p>`), product)
  }
  assert.ok(html.includes('<aside class="product-notice">'))
  assert.ok(!html.includes('class="service-number"'))
  assert.ok(html.includes('Ceník platný od 1. 4. 2025'))
  assert.ok(html.includes('připočítává cena za dopravu'))
  assert.ok(html.includes('Prodej alkoholu a tabákových výrobků osobám mladším 18 let je zakázán.'))
  assert.ok(html.includes('Při předání ověřujeme věk podle dokladu totožnosti. Bez ověření věku zboží nepředáme.'))
  assert.ok(html.indexOf('Prodej alkoholu a tabákových výrobků osobám mladším 18 let je zakázán.') < html.indexOf('<article class="product-card">'))
  assert.ok(html.includes('Pavel Koblížek, IČO 72793350, místo podnikání Pražská třída 6/62, Hradec Králové.'))
  assert.ok(html.includes('href="https://www.zakonyprolidi.cz/cs/2017-65"'))
})

test('all regional price lists show the provided rates and conditions', () => {
  for (const [slug, phone] of [
    ['trebechovice', '777182346'],
    ['opocno-dobruska', '601182346'],
  ]) {
    const path = `/cenik/${slug}/`
    const html = readFileSync(new URL(`../dist${path}index.html`, import.meta.url), 'utf8')
    for (const text of [
      '32 Kč za 1 km jízdy.',
      '80 Kč.',
      '480 Kč za hodinu.',
      'Půjčení podsedáku',
      '<h2>Přistavení vozidla</h2><p>V Třebechovicích pod Orebem a Pohoří zdarma. V Týništi nad Orlicí 150 Kč. Mimo tyto obce dle dohody.</p>',
      'Cesty k lékaři, na letiště a další delší trasy dle dohody.',
      `href="tel:+420${phone}"`,
    ]) assert.ok(html.includes(text), `${path}: ${text}`)
    assert.ok(!html.includes('Podrobný ceník připravujeme'), path)
  }
})

test('verified company details replace placeholders and only two home areas are offered', () => {
  for (const path of ['/', ...Object.keys(pages)]) {
    const html = renderPage(template, path)
    assert.ok(html.includes('Pavel Koblížek · IČO 72793350'), path)
    assert.ok(html.includes('href="mailto:info@taxikoblizek.cz"'), path)
    assert.ok(!html.includes('koblizek@taxikoblizek.cz'), path)
    assert.ok(!html.includes('href="/cenik/tyniste/"'), path)
    assert.ok(!html.includes('Náš příběh doplníme'), path)
    assert.ok(!html.includes('Vyzkoušet vlastní video'), path)
  }
  assert.equal(pages['/cenik/tyniste/'], undefined)
  const home = renderPage(template, '/')
  const areas = home.match(/<div class="region-places">([\s\S]*?)<\/section>/)[1]
  assert.equal((areas.match(/<h3>/g) ?? []).length, 2)
  assert.ok(areas.includes('Třebechovice pod Orebem'))
  assert.ok(areas.includes('Pohoří u Dobrušky'))
  const contact = renderPage(template, '/kontakt/')
  assert.ok(contact.includes('Oblast Třebechovice pod Orebem'))
  assert.ok(contact.includes('Oblast Pohoří u Dobrušky'))
  assert.ok(!contact.includes('Masarykovo náměstí 7'))
  assert.ok(!contact.includes('Pohoří 235'))
  const services = renderPage(template, '/sluzby/jizdy/')
  assert.ok(services.includes('Na letiště a za hranice'))
  assert.ok(services.includes('K lékaři a zpátky'))
  assert.ok(services.includes('Pravidelné cesty'))
  assert.ok(home.includes('href="/rezervace/">Zahájit rezervaci'))
})

test('homepage shows all three payment methods with illustrations', () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
  const section = html.match(/<section class="payments section-shell"[\s\S]*?<\/section>/)?.[0]
  assert.ok(section)
  for (const method of ['Platební kartou', 'Platební bránou', 'Hotově']) {
    assert.ok(section.includes(`<h3>${method}</h3>`), method)
  }
  for (const [asset, alt] of [
    ['payment-mastercard.svg', 'Mastercard'],
    ['payment-visa.svg', 'Visa'],
    ['payment-global-payments.svg', 'Secured by Global Payments'],
  ]) {
    assert.ok(section.includes(`src="${basePrefix}/${asset}" alt="${alt}"`), asset)
    assert.ok(existsSync(new URL(`../dist/${asset}`, import.meta.url)), asset)
  }
  assert.ok(section.includes('class="cash-illustration"'))
})

test('built subpages exist as independent HTML with valid local assets', () => {
  for (const path of ['/', ...Object.keys(pages)]) {
    const file = new URL(`../dist${path}index.html`, import.meta.url)
    assert.ok(existsSync(file), path)
    const html = readFileSync(file, 'utf8')
    if (path !== '/') assert.ok(html.includes(`href="${basePrefix}${path}" aria-current="page"`), path)
    for (const [, asset] of html.matchAll(/(?:src|href)="([^"]*\/assets\/[^"]+)"/g)) {
      const distAsset = basePrefix && asset.startsWith(basePrefix) ? asset.slice(basePrefix.length) : asset
      assert.ok(existsSync(new URL(`../dist${distAsset}`, import.meta.url)), asset)
    }
    assert.ok(html.includes(`src="${basePrefix}/logo-taxi-koblizek-nove.png"`), path)
    assert.ok(existsSync(new URL('../dist/logo-taxi-koblizek-nove.png', import.meta.url)))
    for (const voucherArt of [
      'gift-voucher-standard-template.png',
      'gift-voucher-bonus-template.png',
      'gift-voucher-no-bonus-badge.svg',
    ]) {
      assert.ok(existsSync(new URL(`../dist/${voucherArt}`, import.meta.url)), voucherArt)
    }
    if (pages[path]) assert.ok(html.includes(`<h1>${pages[path].title}</h1>`), path)
  }
})

test('homepage includes the video and a separate photo gallery in both supported builds', () => {
  const html = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
  assert.ok(html.includes('<h1>VAŠE MĚSTO<br />VAŠE TAXI<br /><em>VÁŠ KOBLÍŽEK</em><br /><span class="hero-team">A JEHO TÝM</span></h1>'))
  assert.ok(!html.includes(`poster="${basePrefix}/taxi-koblizek-auta.webp"`))
  assert.ok(html.includes(`src="${basePrefix}/taxi-koblizek-auta.webp"`))
  assert.ok(html.includes('class="photo-gallery"'))
  assert.ok(html.includes(`class="hero-brand-logo" src="${basePrefix}/logo-taxi-koblizek-nove.png"`))
  assert.ok(html.includes('s Koblížkem<br />a jeho týmem'))
  assert.ok(html.includes(`src="${basePrefix}/taxi-koblizek-pohori.jpg" alt="Řidič s vozem Taxi Koblížek v Pohoří u Dobrušky"`))
  assert.ok(html.includes('<span class="story-location">Pohoří u Dobrušky</span>'))
  assert.ok(existsSync(new URL('../dist/taxi-koblizek-pohori.jpg', import.meta.url)))
  assert.ok(html.includes(`src="${basePrefix}/taxi-koblizek-uvod.mp4"`))
  assert.ok(html.includes(`href="${basePrefix}/taxi-koblizek-uvod.mp4"`))
  assert.ok(!html.includes('taxi-koblizek-video.mp4'))
  assert.ok(html.includes('aria-label="Video Taxi Koblížek"'))
  assert.ok(existsSync(new URL('../dist/taxi-koblizek-auta.webp', import.meta.url)))
  assert.ok(existsSync(new URL('../dist/taxi-koblizek-uvod.mp4', import.meta.url)))
})

test('reservation page offers a guest form with SMS verification and no online price or payment', () => {
  const html = readFileSync(new URL('../dist/rezervace/index.html', import.meta.url), 'utf8')
  const navigation = html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)?.[0]
  assert.ok(navigation.includes(`href="${basePrefix}/rezervace/" aria-current="page">Rezervace jízdy`))
  const home = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8')
  assert.ok(home.match(/<nav id="navigation"[\s\S]*?<\/nav>/)[0].includes(`href="${basePrefix}/rezervace/">Rezervace jízdy`))
  const form = html.match(/<form class="reservation-form"[\s\S]*?<\/form>/)?.[0]
  assert.ok(form)
  for (const [name, type] of [
    ['firstName', 'text'], ['lastName', 'text'], ['phone', 'tel'], ['email', 'email'],
    ['pickup', 'text'], ['destination', 'text'], ['date', 'date'], ['time', 'time'], ['consent', 'checkbox'],
  ]) {
    const input = form.match(new RegExp(`<input[^>]*name="${name}"[^>]*>`))?.[0]
    assert.ok(input, name)
    assert.ok(input.includes(`type="${type}"`), name)
    assert.ok(input.includes(' required'), name)
    assert.ok(form.includes(`for="${input.match(/id="([^"]+)"/)[1]}"`), name)
  }
  for (const name of ['pickup', 'destination']) {
    assert.ok(form.includes(`role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${name}-suggestions"`), name)
    assert.ok(form.includes(`id="${name}-suggestions" role="listbox"`), name)
  }
  assert.ok(form.includes('autocomplete="one-time-code" minlength="6" maxlength="6" pattern="[0-9]{6}"'))
  assert.ok(form.includes('>Poslat ověřovací SMS</button>'))
  assert.ok(form.includes('>Závazně rezervovat jízdu</button>'))
  assert.ok(form.includes('role="alert"'))
  assert.ok(html.includes('podle taxametru'))
  assert.ok(html.includes('individuálně domluvit na tel. <a class="detail-phone" href="tel:+420777182346">777 182 346'))
  assert.ok(html.includes('href="https://app.taxikoblizek.cz">Rezervovat v aplikaci s cenou'))
  assert.ok(html.includes('nevytváří zákaznický účet'))
  assert.ok(html.includes('Alespoň nástupní nebo výstupní adresa musí být do 15 km po silnici'))
  assert.ok(!html.includes('120 minut'))
  assert.ok(!html.includes('90 dní'))
  assert.ok(!/<input[^>]*type="password"/.test(html))
  assert.ok(!html.includes('Platební bránou'))
})