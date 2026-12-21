const appUrl = 'https://app.taxikoblizek.cz'
const contactAction = '<a class="button button-dark" href="/kontakt/">Domluvit jízdu ↗</a>'

export const pages = {
  '/darkove-poukazy/': {
    title: 'Dárkové poukazy Taxi Koblížek',
    category: 'Dárek',
    intro: 'Darujte kredit na jízdy s Taxi Koblížek. Poukaz zaplatíte online bez registrace a po potvrzení platby ho pošleme kupujícímu e-mailem.',
    content: `<div class="gift-voucher-layout">
      <form class="gift-voucher-form" id="gift-voucher-form">
        <h2>Objednat dárkový poukaz</h2>
        <fieldset class="gift-voucher-presets">
          <legend>Vyberte hodnotu poukazu</legend>
          <div id="gift-voucher-presets" class="gift-voucher-preset-list" aria-label="Přednastavené hodnoty poukazu"></div>
        </fieldset>
        <label class="form-field" for="gift-voucher-amount"><span>Vlastní částka, kterou zaplatíte</span><input id="gift-voucher-amount" type="number" min="100" max="50000" step="1" value="1000" required></label>
        <label class="form-field" for="gift-voucher-email"><span>E-mail kupujícího</span><input id="gift-voucher-email" type="email" maxlength="254" autocomplete="email" required></label>
        <label class="form-field" for="gift-voucher-recipient"><span>Jméno obdarovaného <small>(nepovinné)</small></span><input id="gift-voucher-recipient" type="text" maxlength="80"></label>
        <label class="form-field" for="gift-voucher-message"><span>Věnování <small>(nepovinné)</small></span><textarea id="gift-voucher-message" maxlength="500" rows="3"></textarea></label>
        <div class="gift-voucher-total" aria-live="polite">
          <span>Bonus k poukazu <strong id="gift-voucher-bonus">0 Kč</strong></span>
          <span>Hodnota poukazu <strong id="gift-voucher-total">1 100 Kč</strong></span>
        </div>
        <details id="gift-voucher-terms" hidden>
          <summary id="gift-voucher-terms-title"></summary>
          <div id="gift-voucher-terms-content"></div>
        </details>
        <label id="gift-voucher-accepted-label" class="gift-voucher-acceptance" hidden>
          <input id="gift-voucher-accepted" type="checkbox">
          <span>Souhlasím s uvedenými obchodními podmínkami.</span>
        </label>
        <p id="gift-voucher-status" class="gift-voucher-status" role="status" aria-live="polite"></p>
        <p id="gift-voucher-error" class="gift-voucher-error" role="alert"></p>
        <button class="button button-dark" type="submit" disabled>Pokračovat k platbě</button>
        <p class="gift-voucher-note"><span id="gift-voucher-validity">Poukaz je platný jeden rok od vystavení.</span> PDF poukazu i potvrzení o platbě pošleme pouze na e-mail kupujícího.</p>
      </form>
      <aside class="gift-voucher-preview" aria-label="Živý náhled dárkového poukazu">
        <div class="gift-voucher-preview-art" id="gift-voucher-preview-art" data-design="bonus">
          <div class="gift-voucher-preview-image-wrap">
            <img id="gift-voucher-preview-image" src="/gift-voucher-bonus-template.png" alt="Grafika dárkového poukazu Taxi Koblížek" width="1536" height="768">
            <img id="gift-voucher-no-bonus-badge" class="gift-voucher-preview-no-bonus-badge" src="/gift-voucher-no-bonus-badge.svg" alt="" aria-hidden="true" hidden>
            <span id="gift-voucher-preview-recipient-label-mask" class="gift-voucher-preview-label-mask gift-voucher-preview-recipient-label-mask" aria-hidden="true"></span>
            <span id="gift-voucher-preview-message-label-mask" class="gift-voucher-preview-label-mask gift-voucher-preview-message-label-mask" aria-hidden="true"></span>
            <strong id="gift-voucher-total-preview" class="gift-voucher-preview-value" aria-live="polite">1 100 Kč</strong>
            <span id="gift-voucher-preview-recipient-name" class="gift-voucher-preview-recipient"></span>
            <span id="gift-voucher-preview-message-text" class="gift-voucher-preview-message"></span>
            <span id="gift-voucher-preview-code" class="gift-voucher-preview-code">XXXX-XXXX</span>
            <span id="gift-voucher-preview-expiry" class="gift-voucher-preview-expiry">DD.MM.RRRR</span>
          </div>
        </div>
      </aside>
    </div>`,
  },
  '/sluzby/jizdy/': {
    title: 'Jízdy po městě a okolí',
    category: 'Služby',
    intro: 'Do práce, k lékaři, na letiště i za rodinou. Taxi Koblížek a jeho tým zajišťují osobní přepravu v našem regionu, po České republice i do zahraničí.',
    cards: [
      ['Po městě', 'Potřebujete se přesunout v rámci města? Zavolejte a domluvte si místo vyzvednutí i cíl.'],
      ['Dvě domovské oblasti', 'Vyjíždíme z Třebechovic pod Orebem a Pohoří u Dobrušky. Obsluhujeme také Týniště nad Orlicí, Hradec Králové, Opočno, Dobrušku, České Meziříčí, Bohuslavice a Rychnov nad Kněžnou.'],
      ['Na letiště a za hranice', 'Odvoz na letiště, služební cestu nebo cestu do zahraničí domluvte telefonicky. Upřesníme čas, trasu i případnou individuální cenu.'],
      ['K lékaři a zpátky', 'Domluvte si odvoz na vyšetření i cestu domů. Potřebujete pomoci s nástupem nebo více času? Řekněte nám to při objednávce. Jde o taxislužbu, nikoli zdravotnickou přepravu.'],
      ['Pravidelné cesty', 'Jezdíte pravidelně do zaměstnání? O možnostech individuální ceny se s námi domluvte osobně.'],
      ['Pohodlí na cestě', 'Chcete během jízdy využít Wi-Fi? Dostupnost v konkrétním vozidle si ověřte při objednávce. Podsedák půjčujeme zdarma; požadavek uveďte předem.'],
    ],
    action: contactAction,
  },
  '/sluzby/odvoz-z-akci/': {
    title: 'Večer si užijte. Odvoz domluvte.',
    category: 'Služby',
    intro: 'Večeře, oslava nebo setkání s přáteli. Na cestu zpátky myslete včas a domluvte si s námi možnosti odvozu.',
    cards: [
      ['Ozvěte se předem', 'Sdělte nám místo, předpokládaný čas a počet cestujících. Ověříme dostupnost.'],
      ['Domluvte podrobnosti', 'Společně upřesníme místo vyzvednutí, cílovou adresu a cenu jízdy.'],
      ['S potvrzenou domluvou', 'Samotná návštěva webu není rezervací. Odvoz platí až po potvrzení domluvy s námi.'],
    ],
    action: contactAction,
  },
  '/sluzby/objednavka-online/': {
    title: 'Vaše taxi. Na pár kliknutí.',
    category: 'Služby',
    intro: 'Objednejte si taxi v prohlížeči bez instalace. Vyberte si rezervaci na webu bez účtu, nebo aplikaci se zákaznickým účtem a vypočtenou cenou.',
    cards: [
      ['Otevřete aplikaci', 'Přejděte do aplikace Taxi Koblížek a přihlaste se nebo si vytvořte zákaznický účet.'],
      ['Vyberte trasu', 'Zadejte místo vyzvednutí a cíl. Cenu a dostupné možnosti zkontrolujte přímo v aplikaci.'],
      ['Sledujte potvrzení', 'Postupujte podle pokynů aplikace. Stav své objednávky uvidíte tamtéž.'],
      ['Bez zákaznického účtu', 'Pro rezervaci na tomto webu stačí vyplnit údaje o jízdě a ověřit telefon SMS kódem. Cena se určí podle taxametru nebo telefonické dohody, nikoli výpočtem na webu.'],
    ],
    action: `<a class="button button-dark" href="${appUrl}">Otevřít objednávkovou aplikaci ↗</a><a class="button button-outline-dark" href="/rezervace/">Rezervovat bez registrace ↗</a>`,
  },
  '/cenik/napoje-a-cigarety/': {
    title: 'Ceník nápojů a cigaret',
    category: 'Dovoz',
    intro: 'Ceník platný od 1. 4. 2025. K ceně nápojů nebo cigaret se připočítává cena za dopravu dle aktuálního ceníku taxi služby. Prodej alkoholu a tabákových výrobků osobám mladším 18 let je zakázán.',
    cards: [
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
    ],
    productList: true,
    action: '<a class="button button-dark" href="/kontakt/">Kontaktovat nás ↗</a>',
  },
  '/o-nas/': {
    title: 'Doma v kraji. Připraveni vyrazit.',
    category: 'O nás',
    intro: 'Jsme Taxi Koblížek — Pavel Koblížek a jeho tým. Z Třebechovic pod Orebem a Pohoří u Dobrušky vás odvezeme po okolí, napříč Českem i za hranice.',
    content: `<div class="about-page">
      <section class="about-lead" aria-labelledby="about-lead-title">
        <div class="about-lead-copy">
          <p class="eyebrow">PAVEL KOBLÍŽEK A JEHO TÝM</p>
          <h2 id="about-lead-title">Místní taxi.<br /><em>Osobní přístup.</em></h2>
          <p>Každá cesta má svůj důvod. Práce, lékař, návštěva rodiny, letiště nebo výlet — domluvíme se s vámi na cestě, která vám dává smysl.</p>
          <p>Naše domovské oblasti jsou Třebechovice pod Orebem a Pohoří u Dobrušky. Známe zdejší kraj, ale rádi vás doprovodíme i mnohem dál.</p>
          <div class="about-highlights" aria-label="Co můžete očekávat">
            <div><span aria-hidden="true">✓</span><strong>Domluva s lidmi, ne s automatem</strong></div>
            <div><span aria-hidden="true">✓</span><strong>Dvě domovské oblasti v kraji</strong></div>
            <div><span aria-hidden="true">✓</span><strong>Cesty po Česku i do zahraničí</strong></div>
          </div>
        </div>
        <figure class="about-photo">
          <img src="/taxi-koblizek-auta.webp" alt="Dva vozy Opel Insignia Taxi Koblížek na náměstí" width="1364" height="768" loading="lazy" />
          <figcaption><span>NAŠE VOZY</span> Připraveni vyrazit — blízko i daleko.</figcaption>
        </figure>
      </section>

      <section class="about-fleet" id="vozovy-park" aria-labelledby="about-fleet-title">
        <div class="about-section-heading">
          <div><p class="eyebrow">TŘI VOZY. JEDEN TÝM.</p><h2 id="about-fleet-title">Každý má<br /><em>svůj příběh.</em></h2></div>
          <p>Na delší cesty nasazujeme novější vozy Opel Insignia, abyste si pohodlně užili i delší trasu. Konkrétní vůz potvrdíme podle termínu a dostupnosti — své přání nám řekněte při objednávce.</p>
        </div>
        <div class="about-fleet-grid">
          <article class="about-vehicle about-vehicle-featured">
            <span class="about-vehicle-label">DELŠÍ CESTY</span>
            <h3>Opel Insignia B</h3>
            <p>Novější vůz z naší flotily, který vyráží také na delší cesty po Česku i za hranice.</p>
          </article>
          <article class="about-vehicle">
            <span class="about-vehicle-label">NA CESTÁCH</span>
            <h3>Opel Insignia</h3>
            <p>Další vůz našeho týmu připravený na jízdy po regionu i mimo něj.</p>
          </article>
          <article class="about-vehicle about-vehicle-fofr">
            <span class="about-vehicle-label">MÍSTNÍ LEGENDA</span>
            <h3>Ford Focus · 2004</h3>
            <p>U nás známý jako <strong>Fofr taxi</strong> — svébytná součást týmu, kterou místní dobře znají.</p>
          </article>
        </div>
      </section>

      <section class="about-cta" aria-labelledby="about-cta-title">
        <div><p class="eyebrow">TAK KAM TO BUDE?</p><h2 id="about-cta-title">Řekněte nám,<br /><em>kam potřebujete.</em></h2><p>Zavolejte nám nebo si rezervujte jízdu online. Delší trasu a podrobnosti rádi domluvíme osobně.</p></div>
        <div class="about-cta-actions">
          <a class="button button-dark" href="/rezervace/">Rezervovat jízdu ↗</a>
          <a class="about-phone-link" href="tel:+420777182346"><span>TŘEBECHOVICE POD OREBEM</span><strong>777 182 346 ↗</strong></a>
          <a class="about-phone-link" href="tel:+420601182346"><span>POHOŘÍ U DOBRUŠKY</span><strong>601 182 346 ↗</strong></a>
        </div>
      </section>
    </div>`,
  },
  '/kontakt/': {
    title: 'Tak kam to bude?',
    category: 'Kontakt',
    intro: 'Dvě domovské oblasti, jeden tým Taxi Koblížek. Vyberte si telefon podle oblasti nebo rezervujte jízdu na webu.',
    cards: [
      ['Třebechovice pod Orebem', '<a class="detail-phone" href="tel:+420777182346">777 182 346 ↗</a>'],
      ['Pohoří u Dobrušky', '<a class="detail-phone" href="tel:+420601182346">601 182 346 ↗</a>'],
      ['Napište nám', '<a class="detail-phone" href="mailto:info@taxikoblizek.cz">info@taxikoblizek.cz</a>'],
      ['Oblast Třebechovice pod Orebem', 'Jízdy objednávejte na telefonním čísle 777 182 346. Místo vyzvednutí si vždy domluvte při objednávce.'],
      ['Oblast Pohoří u Dobrušky', 'Jízdy objednávejte na telefonním čísle 601 182 346. Místo vyzvednutí si vždy domluvte při objednávce.'],
      ['Provozovatel', 'Pavel Koblížek · IČO 72793350. Místo podnikání: Pražská třída 6/62, Hradec Králové.'],
    ],
    action: `<a class="button button-dark" href="/rezervace/">Rezervovat jízdu ↗</a><a class="button button-outline-dark" href="${appUrl}">Otevřít aplikaci ↗</a>`,
  },
}

const field = (name, label, attrs, hint = '') => `<div class="form-field"><label for="reservation-${name}">${label}</label><input id="reservation-${name}" name="${name}" ${attrs} required aria-describedby="${hint ? `${name}-hint ` : ''}${name}-error" />${hint ? `<p class="field-hint" id="${name}-hint">${hint}</p>` : ''}<p class="field-error" id="${name}-error"></p></div>`
const addressField = (name, label) => `<div class="form-field form-field-wide address-field"><label for="reservation-${name}">${label}</label><div class="combobox"><input id="reservation-${name}" name="${name}" type="text" autocomplete="off" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="${name}-suggestions" required aria-describedby="${name}-hint ${name}-error" /><ul class="suggestions" id="${name}-suggestions" role="listbox" aria-label="Návrhy adres" hidden></ul></div><p class="field-hint" id="${name}-hint">Napište alespoň 3 znaky a vyberte adresu z nabídky.</p><p class="field-error" id="${name}-error"></p></div>`

pages['/rezervace/'] = {
  title: 'Rezervace jízdy',
  category: 'Rezervace',
  intro: 'Rezervujte si jízdu bez registrace. Telefon ověříme jednorázovým SMS kódem. Alespoň nástupní nebo výstupní adresa musí být do 15 km po silnici od jedné z našich základen: Třebechovice pod Orebem nebo Pohoří u Dobrušky. Ostatní trasy domluvte osobně na telefonu 777 182 346.',
  content: `<div class="reservation-layout"><form class="reservation-form" id="reservation-form" novalidate aria-labelledby="reservation-form-title"><h2 id="reservation-form-title">Údaje o jízdě</h2><p class="form-note">Všechny údaje jsou povinné.</p><fieldset id="reservation-fields"><legend class="visually-hidden">Údaje o jízdě</legend><div class="form-grid">${[
    field('firstName', 'Jméno', 'type="text" autocomplete="given-name" maxlength="45"'),
    field('lastName', 'Příjmení', 'type="text" autocomplete="family-name" maxlength="45"'),
    field('phone', 'Telefon', 'type="tel" autocomplete="tel" inputmode="tel" maxlength="20"', 'Na toto číslo pošleme ověřovací SMS kód.'),
    field('email', 'E-mail', 'type="email" autocomplete="email" maxlength="120"'),
    addressField('pickup', 'Odkud vás vyzvedneme'),
    addressField('destination', 'Kam pojedete'),
    field('date', 'Datum jízdy', 'type="date"'),
    field('time', 'Čas vyzvednutí', 'type="time" step="60"', 'Místní čas v České republice.'),
  ].join('')}</div><div class="form-consent"><input id="reservation-consent" name="consent" type="checkbox" required aria-describedby="consent-error" /><label for="reservation-consent">Souhlasím se zpracováním uvedených údajů za účelem vyřízení rezervace a beru na vědomí, že cena se neplatí online a určí se podle taxametru nebo individuální domluvy.</label><p class="field-error" id="consent-error"></p></div></fieldset><div class="reservation-code" id="reservation-code" hidden><div class="form-field"><label for="reservation-code-input">Kód z SMS</label><input id="reservation-code-input" name="code" type="text" inputmode="numeric" autocomplete="one-time-code" minlength="6" maxlength="6" pattern="[0-9]{6}" aria-describedby="code-error" /><p class="field-error" id="code-error"></p></div><button type="button" class="button button-outline-dark" id="reservation-resend">Poslat SMS znovu</button></div><div class="reservation-actions" id="reservation-submit-actions"><button type="submit" class="button button-dark" id="reservation-submit">Poslat ověřovací SMS</button></div><p class="reservation-status" id="reservation-status" role="status" aria-live="polite"></p><p class="reservation-error" id="reservation-error" role="alert"></p><section class="reservation-review" id="reservation-review" tabindex="-1" aria-labelledby="reservation-review-title" hidden><h2 id="reservation-review-title">Kontrola rezervace</h2><dl id="reservation-summary"></dl><div class="form-field" id="reservation-slot-field" hidden><label for="reservation-slot">Přesný čas vyzvednutí</label><select id="reservation-slot" name="slot" aria-describedby="slot-error"></select><p class="field-error" id="slot-error"></p></div><p class="reservation-price">Cena: podle taxametru, nebo individuálně dle domluvy na tel. <a href="tel:+420777182346">777 182 346</a>. Neplatíte nic online.</p><button type="button" class="button button-dark" id="reservation-book">Závazně rezervovat jízdu</button></section><section class="reservation-success" id="reservation-success" tabindex="-1" aria-labelledby="reservation-success-title" hidden><h2 id="reservation-success-title">Rezervace je přijatá</h2><p>Číslo rezervace: <strong id="reservation-success-id"></strong></p><p>Vyzvednutí: <strong id="reservation-success-time"></strong></p><p>Cena se určí podle taxametru, nebo ji individuálně domluvíte na tel. <a href="tel:+420777182346">777 182 346</a>.</p></section></form><aside class="reservation-info" aria-label="Informace k rezervaci"><article class="service-card"><h2>Cena jízdy</h2><p>Na webu cenu předem nepočítáme a nic neplatíte online. Cena se určí podle taxametru, nebo ji lze individuálně domluvit na tel. <a class="detail-phone" href="tel:+420777182346">777 182 346 ↗</a></p></article><article class="service-card"><h2>Chcete znát cenu předem?</h2><p>Zaregistrujte se v objednávkové aplikaci. Tam vám rezervaci spočítáme předem.</p><p><a class="text-link" href="${appUrl}">Rezervovat v aplikaci s cenou ↗</a></p></article><article class="service-card"><h2>Bez účtu a hesla</h2><p>Rezervace z webu nevytváří zákaznický účet. Telefon ověřujeme SMS kódem, abychom předešli zneužití.</p></article></aside></div>`,
}
const pricingCards = [
  ['Jízdné', '32 Kč za 1 km jízdy.'],
  ['Nástup', '80 Kč.'],
  ['Čekání', '480 Kč za hodinu.'],
  ['Půjčení podsedáku', 'Zdarma.'],
  ['Přistavení vozidla', 'V Třebechovicích pod Orebem a Pohoří zdarma. V Týništi nad Orlicí 150 Kč. Mimo tyto obce dle dohody.'],
  ['Delší cesty', 'Cesty k lékaři, na letiště a další delší trasy dle dohody.'],
]

for (const [slug, area, phone] of [
  ['trebechovice', 'Třebechovice pod Orebem', '777182346'],
  ['opocno-dobruska', 'Pohoří u Dobrušky', '601182346'],
]) {
  pages[`/cenik/${slug}/`] = {
    title: area,
    category: 'Ceník',
    intro: `Ceník pro oblast ${area}. Konkrétní jízdu s námi můžete domluvit telefonicky.`,
    cards: pricingCards,
    action: `<a class="button button-dark" href="tel:+420${phone}">Zavolat ${phone.match(/.{3}/g).join(' ')} ↗</a>`,
  }
}

export function renderPage(html, pathname, base = '/') {
  const path = pathname.endsWith('/') ? pathname : `${pathname}/`
  const prefix = base === '/' ? '' : (base.endsWith('/') ? base.slice(0, -1) : base)
  const page = pages[path]
  let result = html.replaceAll(' aria-current="page"', '')
  if (page) {
    const cards = page.content ? '' : page.productList
      ? `<div class="product-page"><aside class="product-notice"><span class="product-notice-mark" aria-hidden="true">↗</span><div><h2>Dovezeme až k vám</h2><p>K ceně zboží se připočítává doprava podle aktuálního ceníku taxi služby.</p></div><p class="product-age"><strong>Prodej alkoholu a tabákových výrobků osobám mladším 18 let je zakázán.</strong> Při předání ověřujeme věk podle dokladu totožnosti. Bez ověření věku zboží nepředáme.</p></aside><div class="product-grid">${page.cards.map(([category, title, price]) => `<article class="product-card"><span class="product-category">${category}</span><h2>${title}</h2><p class="product-price">${price}</p></article>`).join('')}</div><div class="product-legal"><p>Provozovatel: Pavel Koblížek, IČO 72793350, místo podnikání Pražská třída 6/62, Hradec Králové.</p><p>Věkové omezení vyplývá ze <a href="https://www.zakonyprolidi.cz/cs/2017-65">zákona č. 65/2017 Sb.</a></p></div></div>`
      : `<div class="service-grid">${page.cards.map(([title, text]) => `<article class="service-card"><h2>${title}</h2><p>${text}</p></article>`).join('')}</div>`
    const content = `<main id="main-content"><section class="page-hero"><div class="section-shell"><div class="breadcrumbs"><a href="/">Úvod</a><span>/</span><span>${page.category}</span></div><p class="eyebrow">${page.category}</p><h1>${page.title}</h1><p class="page-intro">${page.intro}</p></div></section><section class="section-shell page-body">${page.content ?? `${cards}<div class="page-actions">${page.action}<a class="text-link" href="/">Zpět na úvod ↗</a></div>`}</section></main>`
    result = result.replace(/<main>[\s\S]*?<\/main>/, content)
      .replace(/<title>.*?<\/title>/, `<title>${page.title} — Taxi Koblížek</title>`)
      .replace(/(<meta name="description" content=")[^"]*"/, `$1${page.intro}"`)
  }
  result = result.replaceAll('href="#"', 'href="/"')
    .replaceAll('href="#kontakt"', 'href="/kontakt/"')
    .replaceAll('href="#region"', 'href="/sluzby/jizdy/"')
  result = result
    .replace('href="/kontakt/">Domluvit odvoz', 'href="/sluzby/odvoz-z-akci/">Domluvit odvoz')
    .replace(`href="${appUrl}">Otevřít aplikaci`, 'href="/sluzby/objednavka-online/">Jak objednat online')
  result = result.replace(/(<a href="([^"]+)")/g, (match, opening, href) => {
    return href === path || href === `${prefix}${path}` ? `${opening} aria-current="page"` : match
  })
  if (prefix) {
    result = result.replace(/(<a\b[^>]*\bhref=")(\/[^"]*)"/g, (match, opening, href) => {
      return href === prefix || href.startsWith(`${prefix}/`) ? match : `${opening}${prefix}${href}"`
    })
  }
  return result
}
