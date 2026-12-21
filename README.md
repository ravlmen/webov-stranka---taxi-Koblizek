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
- Logo Taxi Koblížek v hlavičce a na úvodní stránce je uloženo v `public/logo-taxi-koblizek-nove.png`.
- V úvodní části je video `public/taxi-koblizek-uvod.mp4`, upravené pro web
  do rozlišení Full HD se zachovaným zvukem. Fotogalerie níže na
  stránce zatím obsahuje jednu fotografii `public/taxi-koblizek-auta.webp`.
  Další fotografie flotily se přidávají jako prvky `.gallery-slide` v `index.html`;
  po přidání druhého snímku se sama zapne galerie se střídáním, šipkami a možností
  pozastavení. Změnu pohybu zastaví také nastavení omezeného pohybu v zařízení.
- Číslované štítky z nabídkových karet jsou odstraněné; dlaždice mají popisné názvy.
  Ceník nápojů a cigaret používá samostatné produktové karty s kategorií, názvem,
  cenou a upozorněním na dopravu, zákaz prodeje mladším 18 let a kontrolu věku
  při předání. Upozornění samo o sobě nezajišťuje splnění zákonných povinností:
  při prodeji tabákových výrobků na dálku § 6 zákona č. 65/2017 Sb. vyžaduje
  elektronický systém jednoznačného ověření věku a oznámení ministerstvu zdravotnictví.
- Sekce Příběh na úvodní stránce představuje Pavla Koblížka a jeho tým s fotografií
  z Pohoří u Dobrušky (`public/taxi-koblizek-pohori.jpg`). Původní zkušební
  nahrávání místního videa bylo odstraněno; video v úvodu zůstává.
- Stránka `/o-nas/` představuje tým, domovské oblasti, tři vozy a možnosti objednání.
  Na delší cesty zmiňuje novější vozy Opel Insignia; Ford Focus 2004 je představený
  jako „Fofr taxi“. Údaje o flotile a zaměření vozů vycházejí ze zadání provozovatele.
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
- Stránka `/darkove-poukazy/` nabízí nákup poukazu bez zákaznického účtu a sdílí
  API `https://app.taxikoblizek.cz/api/terms/current` a
  `https://app.taxikoblizek.cz/api/vouchers/purchase` s aplikací. Načítá aktuální
  přednastavené částky, limit od 100 Kč, podmínky, bonus a dostupnost nákupu
  z aplikace; vlastní částka je zadána v celých korunách. Požadavek neodesílá
  přihlašovací cookies. Aplikace má finanční platby standardně vypnuté a povolí
  je pouze v testovacím režimu s testovací GP webpay. Po zaplacení aplikace
  posílá poukaz a potvrzení pouze na e-mail kupujícího.
  Živý náhled používá stejné grafiky jako PDF a při vyplňování aktualizuje
  hodnotu, jméno obdarovaného i věnování; personalizace se přidává do PDF.
  Pro místní propojení webu s lokální aplikací lze v necommitovaném `.env.local`
  nastavit `VITE_TAXI_API_BASE=http://127.0.0.1:3000/api`; výchozí adresa zůstává
  veřejná aplikace. Toto nastavení samo o sobě finanční platby neaktivuje.
  Náhledy na `127.0.0.1:5173` a `127.0.0.1:4173` povoluje backend pouze mimo
  produkční režim.
- Veřejný web nemá vlastní administraci ani přihlášení; finanční přehled a
  předvolby poukazů spravuje majitel v dispečinku. Web nepodporuje serverové
  nahrávání. Je statický obsah verzovaný v Gitu/GitHub Pages a nepotřebuje
  vlastní databázi ani persistentní disk; zálohování se řeší verzováním zdrojů
  a GitHub Actions workflow, ne samostatným databázovým jobem.
- Texty jsou návrhové a před zveřejněním je musí provozovatel schválit.
- Telefonní čísla a oblasti vycházejí ze současného veřejného webu.
- Domovské oblasti jsou pouze Třebechovice pod Orebem a Pohoří u Dobrušky.
  Týniště a další města jsou obsluhované lokality, nikoli samostatné oblasti či ceníky.
- Ceníky obsahují sazby a podmínky dodané provozovatelem, včetně přistavení
  vozidla v Týništi nad Orlicí za 150 Kč. Recenze a provozní
  doba se bez potvrzení provozovatelem nedoplňují.
- Google Fonts načítá písma Barlow Condensed a DM Sans; před ostrým provozem je vhodné
  přejít na místní fonty a schválit právní a kontaktní údaje.

## Další fáze

Schválit vizuální směr a případně dodat další fotografie,
ověřit texty a ceníky a navrhnout zabezpečenou správu obsahu s trvalým
úložištěm médií. Přepnutí domény a nasazení proběhne až po schválení.

## Podklady pro obsah (ověřeno 2. 12. 2026)

Texty o službách a provozovateli jsou nově formulované podle veřejných údajů:
- [Oficiální představení](https://www.taxikoblizek.cz/neco-o-mne/):
  přeprava po ČR i do zahraničí, region, Wi-Fi během jízdy.
- [Oficiální kontakt](https://www.taxikoblizek.cz/kontaktujte-me/) a
  [identifikace provozovatele ve VOP](https://www.taxikoblizek.cz/vseobecne-obchodni-podminky-vop-pro-uzivani-mobilni-aplikace-a-prepravnich-sluzeb/):
  Pavel Koblížek, IČO 72793350, dvě telefonní čísla, e-mail info@taxikoblizek.cz.
  Adresa na kontaktní stránce obsahuje rozporné PSČ; na novém webu se proto PSČ neuvádí.
- [Profil Třebechovic na Firmy.cz](https://www.firmy.cz/detail/2453465-taxi-koblizek-trebechovice-pod-orebem.html):
  základna, letiště, cesty k lékaři a možnost individuálních cen pravidelných cest.
- [Profil Pohoří na Firmy.cz](https://www.firmy.cz/detail/14107810-taxi-koblizek-pohori.html):
  druhá základna a regionální kontakt.

Na výslovný pokyn provozovatele zůstávají nové sazby 32 Kč/km, nástup 80 Kč
a čekání 480 Kč/h; starší veřejné ceníky se nepřebírají. Přistavení se nemění.
Recenze, rok založení, garantovaná dostupnost 24/7 ani nové právní podmínky
se bez potvrzení nedoplňují. Původní VOP jsou pro aplikaci s registrací,
proto se automaticky nepřebírají jako podmínky webové rezervace bez účtu.
