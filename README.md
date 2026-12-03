# YouTube Dashboard Vision

Personlig dashboard för YouTube-kanaler: kategorier, favoriter, senast visade, drag-and-drop-sortering,
teman och vision mode. React + Vite i Electron, paketerad som en enda portable `.exe`.

## Varför "Vision"?

Appen ska fungera för alla — färgblinda, personer med nedsatt syn, ung som gammal — och den är gratis.
Det finns tre separata sätt att anpassa den, och de är medvetet oberoende av varandra:

- **👁 Vision Mode** (i menyn, på/av): byter till en blå accentfärg som går att urskilja vid alla typer av
  färgblindhet, och visar skillnader med **mönster, streck, ramar och ikoner** i stället för enbart färg.
  Fokusmarkeringen blir tydligare (streckad, 4 px).
- **🎨 Accent Color**: välj själv vilken färg du ser bäst. Valet är fritt — inget hindrar dig, eftersom olika
  ögon ser olika. Blir kontrasten svag visas en kort upplysning, men ditt val gäller.
- **A− / A / A+ i modalerna** och **zoom (Ctrl + / − / 0)** för storlek — textstorleken sparas och följer med i
  Export/Import; zoomnivån sparas separat i `yt-zoom` och ingår inte i Export/Import.

## Krav

- **Node.js** 20 eller nyare (utvecklad på 26.13.1) och npm.
- **Windows** för att bygga `.exe`. `npm run dev` fungerar på alla plattformar.

## Installera

```bash
npm install
```

## Starta

```bash
npm run dev            # dev-server på http://localhost:3000, öppnas automatiskt
npm run electron:dev   # bygger först, startar sedan Electron-fönstret (upp till 1280x800)
```

`electron:dev` läser `dist/index.html`, inte dev-servern — därför bygger scriptet alltid före start.
Vill du se ändringar live: använd `npm run dev` i webbläsaren.

Fönstret öppnas 1280×800 men aldrig större än skärmens arbetsyta: på en skalad skärm blir det mindre
(1366×768 @150 % ger cirka 911×465). Även minimimåttet kläms mot arbetsytan, annars skulle det tvinga
fönstret utanför kanten.

Både `dev` och `electron:dev` startar med **testdata** (42 kanaler i 10 kategorier) så att det går att
klicka runt. Det är bara utvecklingshjälp — se nästa avsnitt.

## Bygga

```bash
npm run build                # -> dist/ (index.html med appkod och CSS inlinat, tom dashboard)
npm run electron:build       # -> D:/yt-dashboard-release/…-portable.exe  (produkten, tom)
npm run electron:build:test  # -> D:/yt-dashboard-release-test/…Test-portable.exe (testdata)
```

**Releasebygget startar tomt**: inga kategorier, inga kanaler, bara en välkomstskärm som leder till
"skapa din första kategori". Användaren bygger upp sin egen dashboard. Testdatans 42 kanaler följer bara
med i `dev`, `electron:dev` och `electron:build:test`.

Utdata-mapparna ligger utanför projektet och är konfigurerade i `package.json`
(`build.directories.output`). Bygget är osignerat, så Windows SmartScreen varnar första gången exe:n startas.

Om bygget stannar med `EBUSY … unlink …\win-unpacked\resources\app.asar` är filen öppen i ett annat
program (det har hänt med VS Code). `win-unpacked` är bara en mellanprodukt: stäng mappen/programmet och
bygg igen, eller bygg till en tillfällig mapp och kopiera exe:n.

## Testa lokalt

Det finns **inga automatiska tester, ingen lint och ingen typecheck**. Enda maskinella kontrollen är att
bygget går igenom:

```bash
npm run build
```

Manuell checklista efter en ändring:

1. `npm run dev` — sidan laddar utan fel i konsolen.
2. Lägg till en kanal, favoritmarkera den, dra för att sortera, byt tema.
3. Ladda om sidan — ändringarna ska finnas kvar.
4. `npm run electron:dev` — samma sak i Electron-fönstret, plus zoom (Ctrl +/-, sparas i `yt-zoom`).
5. Vid release: starta den byggda exe:n från `D:/yt-dashboard-release/`.

**Status 2026-11-29:** punkterna 1–5 är körda, inklusive zoom och teckenstorlek. Webbläsare: start, standardvärden, temabyte fram och
tillbaka, favoritpersistens. Electron (isolerad profil): add-channel, drag-and-drop, noter, sökning, Recent,
favoritfilter, ny kategori, accentfärg, ta bort egen kanal, Reset All, import/export (trasig JSON avvisas
med `Invalid backup file`) samt single-instance (andra starten avslutas utan nytt fönster). Byggd exe
startad: 42 kanaler, 10 kategorier, inga trasiga bilder.

Tom release: `npm run build` gav 0 kanaler, 0 kategorier och välkomsttext; knappen öppnade
"New Category", kategorin dök upp i Add Channel (numera ett textfält med förslag, se nedan), och
`npm run electron:build:test` byggde testversionen utan att röra `D:/yt-dashboard-release`.

Den tomma exe:n ligger i `D:/yt-dashboard-release/YouTube Dashboard Vision-portable.exe` — ombyggd
2026-12-02 13:24 med dokumenttiteln `YouTube Dashboard Vision`, så att fönstrets titelrad visar
produktnamnet (den visade tidigare "YouTube Dashboard"), fönsterklämningen mot skärmens arbetsyta
(1147×464 DIP vid 300 % skalning i stället för 1147×600), söktexten "Search categories..." och
exportformatets `version: 1` ovanpå z-index-fixen för mobilmenyn (statistikraden dimmas bakom den öppnade
menyn i stället för att täcka rubrik och ✕), rutnätsfixen (lika stora kanalkort, inget överhäng),
Reset-menyn, avatar-platshållaren, bildfelet i Add Channel-förhandsvisningen, copyright-raden `<< © >>`
och appikonen; 93 166 386 byte (sha256 `e6631934…`).
Mätt i exe:n via CDP vid 380–1264 px (samma CSS i den nya): alla kolumner lika breda, alla kort 176 px höga
på desktop (164 px vid 600/500 px, 144 px vid 380 px), ingen vågrät scrollist, inget element utanför kanten.
Isolerad profil är verifierad i den här exe:n (2026-12-02 13:08): välkomstskärm, `h1` "YouTube Dashboard
Vision", 0 kategorier, 0 kanaler, exakt 11 `yt-*`-nycklar med standardvärden och `app.asar` utan testdata.
Övriga kontroller (copyright, statistik 0/0/0/0, dubbelstart, `localStorage.clear()`) gjordes i bygget från
11:34 med samma kod. Tidigare releaser (2026-11-29) hade namnbyte, teckenstorlek, dubbelnamn,
kanalklick, drag-feedback, zoomsteg, temaval, kategorifältet, service workern och tangentbordssortering.

Kategorifältet i Add Channel går nu att skriva i: skriv ett befintligt kategorinamn för att återanvända det,
eller ett nytt namn så skapas kategorin när kanalen läggs till. Tidigare var det en rullgardinsmeny som var
tom i en nyinstallation, så ingen kanal kunde läggas till utan att man först skapade en kategori i en annan
ruta. Verifierat 12/12 i webbläsare (produktbygget) och 5/5 i exe:n.

Zoom: Ctrl +/−/0 ändrar zoomnivån med +20 % per tryck (dpr 1 → 1.2 → 1.44). Nivån sparas i `yt-zoom`
och återställs vid nästa start; Ctrl+0 sätter tillbaka den till 100 %. Teckenstorlek:
A−/A/A+ i modalerna ger nu en delad storlek som sparas (`yt-font-size`), gäller alla modaler och efter
omstart, följer med i Export/Import och nollställs av Reset All; den styr modalernas innehåll, inte
dashboardens kanalkort.

Dubbelnamn: att byta namn på en kategori till ett namn som redan finns avvisas med
"This category already exists!", och nya kategorier kan inte skapas med samma namn (inte heller med
annat emoji-prefix eller versaler). Verifierat i webbläsare och i exe:n.

Tema: knappen i headern cyklar mörkt (🌙) → ljust (☀️) → följ systemet (🖥️) → mörkt. I systemläge följer
appen Windows byte medan den är öppen, och valet sparas samt ingår i Export/Import.

Kanalklick: öppnar kanalen i din vanliga webbläsare (där du är inloggad) i stället för i ett eget
appfönster. Verifierat att inget nytt appfönster skapas; att webbläsarfliken verkligen öppnas
kontrolleras för hand.

Alla menyval är genomgångna i den tomma exe:n (33 kontroller): ny kategori, Add Channel, sökning,
favoriter, Recent, noter, tema, accentfärg, Vision-läge, Usage, Manage Categories, export/import,
ta bort kanal, omladdning och Reset All. Ett fel hittades och åtgärdades: namnbyte på en kategori
kapade första bokstaven ("Melody" blev "M elody"). Fixen är verifierad i den ombyggda exe:n.

Tillgänglighet (2026-11-29): favoritstjärnan går att nå med Tab och aktiveras med Enter/Space, och läget
läses upp (`aria-pressed`); Vision-knappen likaså. Kanalbildernas alt-text är tom eftersom namnet redan står
som text. Om Windows är inställt på "mindre rörelse" (reduced motion) tonas animationerna ned. Väljer du en
egen accentfärg med svag kontrast visas en kort upplysning – men färgen används ändå. Ta bort-knappen har
en egen etikett ("Remove <kanalnamn>") och blir synlig när den får tangentbordsfokus. Ordningen går att
ändra utan mus: tabba till handtaget ⠿ och tryck pil upp/ner, så flyttas kortet ett steg och en dold
statusrad läser upp den nya positionen. Verifierat i webbläsare (29 + 9 + 17 kontroller) och i exe:n
(12 + 13 kontroller).

Inte testat: användning över längre tid, samt att appen läses med en skärmläsare (NVDA/Narrator) —
attributen är kontrollerade i koden, inte upplästa i praktiken.

## Reset och kanaler utan avatar (2026-11-30)

**Reset All tömmer inte längre allt på en gång.** Knappen öppnar en meny med åtta rader: Favorites,
Recent history, Theme & accent color, Notes, Channel order, Vision mode, Text size samt **Categories &
channels**. Inget är förvalt, primärknappen är avstängd tills något kryssats, "Select all settings" kryssar
aldrig in innehållsraden, och bara innehållsraden frågar efter bekräftelse — den visar då antalet egna
kategorier och kanaler och påminner om att det inte går att ångra. Escape, Cancel och klick utanför
nollställer valen. Är dashboarden tom är innehållsraden avstängd ("nothing to delete"). Bara egna
kategorier/kanaler räknas, eftersom de inbyggda standardkategorierna bara finns i test-/devbygget.

**Kanal utan avatar.** Saknar en kanal en fungerande bild — en egen kanal med död bild-URL, eller en
importerad kanal utan `img` — visas en cirkel i samma storlek som avataren med en liten person-symbol
(huvud och axlar, ritad i SVG och färgad av temats textfärg) på en svag ton av accentfärgen. Kortet behåller sin storlek, och hover-zoom samt Vision-lägets ram/glöd fungerar som för en
bild. Namnet står som vanligt som text under kortet, så symbolen är dekorativ (`aria-hidden`). Saknas
bild-URL helt visas symbolen direkt, utan att webbläsaren försöker hämta något.

Verifierat i releasebygget (webbläsare): Reset-menyn i alla kombinationer (0 val, endast favoriter,
"Select all settings", innehåll med avbruten respektive bekräftad bekräftelse, Escape) och avataren med tre
egna kanaler (trasig URL, tom `img`, giltig bild → två bokstavscirklar + en bild, alla kort 158 px höga).
Granskat i skärmbild (mörkt tema samt ljust tema + Vision-läge) efter justeringarna. Båda finns i exe:n
som byggdes 2026-11-30 23:46.

## Data och lagring

Allt sparas i `localStorage` i webbläsaren/Electron-profilen. React-appen läser bara nycklar med prefixet
`yt-*`. Data från den gamla vanilla-versionen (oprefixade nycklar) flyttas en gång av
`src/migrateLegacyStorage.js`, som sätter flaggan `yt-legacy-migrated` när den kört.

Dashboarden kan säkerhetskopieras via export/import i gränssnittet. Exporten innehåller ett versionsfält
(`version: 1`): äldre filer utan fältet importeras som förut, medan en fil från en nyare version avvisas
med ett meddelande i stället för att halvimporteras. Någon automatisk migrering av äldre format finns
fortfarande inte — versionsfältet är grunden för att kunna lägga till en.

## Projektstruktur

```
src/
  main.jsx              startpunkt, kör legacy-migreringen före render
  context/              DashboardContext — appens enda store
  components/           ChannelCard, CategorySection, modaler
  hooks/                useLocalStorage, useChannels, useCategories, useTheme, useFontSize, useNotes
  data/channels.js      standardkanaler och inbyggda kategorier
  styles/               CSS uppdelad per ansvar
electron/main.cjs       Electron-huvudprocess, laddar dist/index.html
build/icon.svg          appikonets källa (ritas som SVG)
build/icon.png          renderad 512x512 utan alfakanal, används av electron-builder
vite.config.js          single-file-build
dashboard.js, styles.css, index_semantic_v1.html   legacy från vanilla-versionen, används inte
```

## Kända varningar i bygget

Dessa är förväntade och ofarliga: `asset not inlined: html5-*.png`, samt att `app.asar` innehåller
`node_modules` på grund av `vite-plugin-singlefile`. Appikonen (`build/icon.png`, ritad från
`build/icon.svg`) konverteras av electron-builder till `.exe`-ikonen.

Kända buggar och regler för ändringar finns i [`AGENTS.md`](./AGENTS.md). Service workern (`public/sw.js`)
hämtar navigeringen från nätet först, så ett nytt bygge syns direkt i webbläsarversionen; den sparar den
senaste sidan och använder den bara när nätet är avstängt. Cachen heter `yt-dashboard-v2` och äldre cacher
raderas vid aktivering. Exe:n påverkas inte (`file://` registrerar ingen service worker). En kanalbild som slutade
fungera (HTTP 403) åtgärdades 2026-11-29 genom att byta URL; samma sak kan hända igen, eftersom
avatarerna hämtas direkt från YouTube.
