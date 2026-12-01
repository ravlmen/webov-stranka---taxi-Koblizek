# Webovky – Taxi Koblížek

Samostatný návrh prezentačního webu pro www.taxikoblizek.cz. Není součástí
objednávkové aplikace na app.taxikoblizek.cz; na aplikaci vedou pouze odkazy.
Současný veřejný web na Webnode se tímto projektem nemění.

## Spuštění

Webové rezervace vyžadují alespoň nástup nebo výstup do 15 km po silnici od
základny v Třebechovicích pod Orebem nebo Pohoří u Dobrušky. Druhá adresa může
být dále (například letiště Praha). Server podle Mapy.com kontroluje hranici
15 000 metrů včetně při ověření dostupnosti i konečném zápisu. Mimo oblast
rezervaci odmítne a formulář nabídne klikací telefon 777 182 346 pro osobní
domluvu. Omezení nemění zákaznickou aplikaci ani ruční telefonické objednávky.
Časové limity zůstávají interně vynucené; veřejné texty jejich číselné hodnoty
neuvádějí a při nedostupném termínu odkazují na telefonickou domluvu.

Vyžaduje Node.js 22.12+ nebo 24+.

```sh
npm ci
npm run dev
```

`npm run build` vytvoří produkční soubory v `dist`. `npm run preview` je zpřístupní
pro místní kontrolu. Na Windows lze při omezení PowerShell skriptů použít `npm.cmd`.
`npm test` sestaví všechny stránky a ověří jejich obsah, odkazy a výstupní soubory.
Po prvním pushi do větve `main` workflow v `.github/workflows/deploy.yml` web automaticky
sestaví a nasadí na GitHub Pages. Pro tento repozitář bude adresa
`https://ravlmen.github.io/webov-stranka---taxi-Koblizek/`.

## Stav návrhu

- Aktuální vizuální směr: taxi žlutá, černá a bílá, výrazná kondenzovaná
  typografie, šachovnicové detaily a fotografie vozidel Taxi Koblížek.
- Responzivní úvod, služby, oblasti působení, ceník a telefonické kontakty.
- Dovoz alkoholu a cigaret je uveden v hlavní nabídce a mezi službami.
  Vlastní ceník obsahuje sortiment a ceny převzaté z původního webu k 1. 4. 2025;
  při změnách je nutné ceník aktualizovat.
- Úvodní stránka uvádí platbu kartami Mastercard a Visa, platební bránou
  Global Payments a hotově. Loga karet pocházejí ze sady
  [Payrexx payment-logos](https://github.com/payrexx/payment-logos) (CC0);
  logo brány je z [oficiální sady Global Payments](https://developer.globalpayments.com/ecommerce/resources/logos).
- Web obsahuje deset samostatných podstránek.
  Vite při sestavení vytváří každou jako vlastní HTML soubor v adresáři s
  `index.html`; přímé otevření i obnovení podstránky funguje na statickém hostingu.
  Obsah stránek je v `src/pages.js`, společná hlavička a úvod v `index.html`.
  Podstránky mají vlastní titulek, popis a hlavní nadpis.
- Karty, tlačítka a nabídky mají zaoblený styl inspirovaný aplikací;
  kód ani zdroje objednávkové aplikace se nepoužívají.
- Logo Taxi Koblížek je součástí hlavičky; jeho výřez má průhledné pozadí a je uložen v `public/logo-taxi-koblizek.png`.
- V úvodní části je video `public/taxi-koblizek-video.mp4`. Fotogalerie níže na
  stránce zatím obsahuje jednu fotografii `public/taxi-koblizek-auta.webp`.
  Další fotografie se přidávají jako prvky `.gallery-slide` v `index.html`;
  při více fotografiích se zapne přepínání s možností pozastavení. Nastavení
  omezeného pohybu vypne automatické přepínání.
- Samostatný náhled vlastního videa v sekci Příběh přes místní soubor MP4, WebM nebo MOV. Soubor se nikam
  neodesílá, není trvale uložen a po obnovení stránky zmizí. Podpora kodeků závisí
  na prohlížeči; doporučený formát je MP4/H.264.
- Stránka `/rezervace/` (v hlavní navigaci „Rezervace jízdy“) umožňuje rezervaci bez účtu
  a hesla. Logika je v `src/reservation.js`, testy v `src/reservation.test.js`. Formulář volá
  API `https://app.taxikoblizek.cz/api/web-reservations/:action` (`request-code`, `verify-code`,
  `suggest`, `availability`, `book`) bez cookies (`credentials: 'omit'`); po ověření SMS kódu
  posílá token v hlavičce `Authorization: Bearer`. Web neobsahuje žádné tajné klíče.
  Adresy se musí vybrat z našeptávače Mapy (souřadnice). Při opakovaném místním čase
  (změna času) uživatel vybírá přesný čas vrácený serverem. Cena se online nepočítá ani
  neplatí: určí se taxametrem nebo individuální domluvou na tel. 777 182 346; cenu předem
  nabízí registrace v aplikaci. Změna údajů vyžaduje novou kontrolu dostupnosti, změna
  telefonu nové ověření. Po výpadku sítě se rezervace odesílá znovu se stejným tokenem
  i daty. Server musí mít na CORS allowlistu adresu tohoto webu.
- Žádná skutečná administrace, přihlášení ani serverové nahrávání zatím neexistují.
- Texty jsou návrhové a před zveřejněním je musí provozovatel schválit.
- Telefonní čísla a oblasti vycházejí ze současného veřejného webu.
- Ceníky obsahují sazby a podmínky dodané provozovatelem, včetně přistavení
  vozidla v Týništi nad Orlicí za 150 Kč. Recenze a provozní
  doba se bez potvrzení provozovatelem nedoplňují.
- Google Fonts načítá písma Barlow Condensed a DM Sans; před ostrým provozem je vhodné
  přejít na místní fonty a schválit právní a kontaktní údaje.

## Další fáze

Schválit vizuální směr a případně dodat další fotografie,
ověřit texty a ceníky a navrhnout zabezpečenou správu obsahu s trvalým
úložištěm médií. Přepnutí domény a nasazení proběhne až po schválení.
