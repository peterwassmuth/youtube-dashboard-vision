# SESSION-BRIEF

Klistra in blocket nedan som första meddelande i en ny chatt. Fyll i de tre `[...]`-fälten först.
Beständiga regler, kommandon och kända defekter står i `AGENTS.md` — upprepa dem inte här.

---

```text
Projekt: F:/Projects/YouTubeDashboardVision
(React 19 + Vite 8 -> Electron 43, portable-exe, inget git-repo)

Agenten heter Helena — använd det namnet (se AGENTS.md).
Arbetsläge: förklara först vad som ska ändras, vilka filer som rörs och varför -> jag godkänner planen ->
skriv sedan filerna utan att fråga igen för varje enskild ändring. Nya beroenden, nya filer, raderingar och
konfigändringar utanför planen kräver ett nytt godkännande. Redovisa alla rörda filer efteråt.

Läge: TOM release ombyggd 2026-12-02 13:24 —
D:/yt-dashboard-release/YouTube Dashboard Vision-portable.exe, 93 166 386 byte (sha256 e6631934…).
Titelraden visar nu produktnamnet "YouTube Dashboard Vision" (dokumenttiteln i index.html; före ändringen
"YouTube Dashboard", eftersom Electron tar sidans <title>).
Den innehåller fönsterklämningen mot arbetsytan (mätt i exe:n: 1147×464 DIP vid 300 % skalning, alltså
exakt arbetsytan, var 1147×600 före), söktexten "Search categories..." och exportformatets `version: 1`
(export: `version` först i filen; import av version 2 avvisas med toast, import utan version fungerar)
ovanpå z-index-fixen för mobilmenyn (`#statsPanel` `z-index: 40` under 600 px, så rubrik och ✕
inte döljs av statistikraden; verifierad i bygget från 11:34 vid 500/380/1264 px) och rutnätsfixen (A2 med `min-height: 2lh`): alla kanalkort lika breda och exakt lika höga
(176 px vid 901–1264 px, 164 px vid 600/500 px, 144 px vid 380 px), inget överhäng vid 380–1264 px
(mätt via CDP i bygget från 11:34, mobilkorten inscrollade så att alla renderats).
Isolerad profil i bygget från 11:34 (samma kod som den nya; egen `%TEMP%`-profil, användarens profil orörd):
välkomstskärm, `<< © >> 2026 Peter Wassmuth: All rights reserved!`, 0 kategorier, 0 kanaler, statistik 0/0/0/0,
`#recent` = "None", exakt 11 `yt-*`-nycklar med standardvärden (`yt-theme` `"dark"`, `yt-accent` `"#ff0000"`,
`yt-legacy-migrated` `true`), samma läge efter `localStorage.clear()` + omladdning, inga konsolfel,
"Create your first category" öppnar tomt `#catName` och Escape stänger utan att skapa något, dubbelstart ger ett
fönster, och `app.asar` har 0 träffar på testkanalerna/-kategorierna.
I den nya exe:n (13:24) är titelraden (`MainWindowTitle` = "YouTube Dashboard Vision") och att appen startar
verifierade; välkomstskärm, `h1`, 0 kategorier/kanaler, 11 `yt-*`-nycklar och `app.asar` utan testdata är
verifierade i bygget från 13:08, där koden är identisk sånär som på dokumenttiteln.
Egen appikon sedan 2026-11-30: mörk rundad platta, röd ring med kilformat hack, off-white play-triangel
och en blå Vision-prick. Källa `build/icon.svg` → `build/icon.png` (512x512, utan alfakanal) → `win.icon`
i package.json. Verifierad genom att extrahera 32x32-ikonen ur den byggda exe:n.
Kategorifältet i Add Channel är nu ett textfält (var en tom rullgardinsmeny i nya installationer): skriv ett
befintligt namn för att återanvända kategorin, eller ett nytt så skapas den när kanalen läggs till. Verifierat
12/12 i webbläsare och 5/5 i exe:n.
Den startar tom (välkomstskärm, 0 kategorier, 0 kanaler). Alla menyval är genomgångna i exe:n (33 kontroller);
felen som hittades — namnbyte kapade första bokstaven, teckenstorleken var lokal per modal och försvann vid
omstart — är åtgärdade och verifierade i exe:n. Zoom fungerar, sparas i `yt-zoom` och återställs vid nästa start (Ctrl+0 = 100 %). Dubbelnamn-skydd
finns nu vid både namnbyte och ny kategori (categoryKeyFromName). Testdatan med 42 kanaler finns bara i
npm run electron:build:test och i dev-läget (SHIP_BLANK).
Kanalklick öppnar nu kanalen i användarens vanliga webbläsare (shell.openExternal + deny), verifierat i exe:n.
Teckenstorleken ingår nu i Export/Import och nollställs av Reset All (verifierat i exe:n: 20 -> import 22 -> 16).
Reset All (2026-11-30) är inte längre en knapp som tömmer allt: den öppnar en meny (ResetModal.jsx) med åtta
kryssrutor — favoriter, recent, tema+accent, noter, kanalordning, Vision-läge, textstorlek och "Categories &
channels". Inget är förvalt, primärknappen är av tills något kryssas, "Select all settings" rör aldrig
innehållet, och bara innehållsraden kräver bekräftelse (med antal). Verifierat i releasebygget: 0 val, endast
favoriter, alla inställningar, innehåll + avbruten/OK bekräftelse, Escape; tom dashboard ger "nothing to delete".
Avatar-platshållare (2026-11-30): en kanal utan fungerande bild visar en cirkel med en person-symbol
(inline-SVG, 44x44, temats textfärg) på en svag accentton (color-mix 12 %) (ChannelCard.jsx; CSS i components.css, animations.css, vision-mode.css). Kortet behåller storleken
och hover-zoom/Vision-ram följer med. Verifierat i releasebygget med tre egna kanaler (trasig URL, tom img,
giltig bild) och granskat i skärmbild (mörkt tema samt ljust tema + Vision-läge).
Copyright-raden på välkomstskärmen har nu en pil per sida (<< © >>) i stället för tre.
Allt ovan finns nu även i exe:n (ombyggd 2026-11-30 23:46). Add Channel-förhandsvisningen visar
"Image could not be loaded" i stället för en trasig bild när bild-URL:en är död (verifierat i webbläsaren).
Zoomtexten i den här brieven och i README är rättad: nivån sparas i `yt-zoom`, Ctrl+0 = 100 %.
Drag-feedbacken syns nu (klassen sätts på kortet, inte på wrappern), verifierat i webbläsare och exe.
Zoom-steget är +20 % per tryck (dpr 1 -> 1.2 -> 1.44), verifierat i exe:n.
Temaknappen cyklar mörkt -> ljust -> följ systemet (🌙/☀️/🖥️) och följer Windows-byten live; verifierat.
Appens syfte (visionen) står nu i AGENTS.md: den ska fungera för färgblinda, för nedsatt syn, för alla åldrar,
och vara gratis. Vanliga färgvalet (🎨 Accent Color) är medvetet fritt — lås det inte; det finns för att en
färgblind ska kunna välja en färg hen ser.
Tillgänglighet 2026-11-29: favoritstjärnan är en knapp (Tab + Enter/Space, aria-pressed), Vision-knappen har
aria-pressed, kanalbilderna har tom alt-text, prefers-reduced-motion respekteras, och en egen accentfärg med
svag kontrast ger en rådgivande rad i stället för att blockeras. Verifierat 29/29 i webbläsare och 12/12 i exe:n.
Otestat: uppläsning med riktig skärmläsare (NVDA/Narrator). Visuell granskning på skärmbild är gjord för
avatar-platshållaren (2026-11-30), inte för hela appen.
Senast åtgärdat (2026-11-29): service workern är nu network-first för navigering med cachenamnet
`yt-dashboard-v2` (8/8 i webbläsare; nya byggen syns direkt, offline fungerar fortfarande). Ta bort-knappen
har aria-label "Remove <kanalnamn>" och syns vid tangentbordsfokus (9/9). Ordningen går att ändra utan mus:
tabba till handtaget ⠿ och tryck pil upp/ner, med uppläsning via en dold statusrad (17/17; 13/13 i exe:n).
Musdragning är oförändrad i koden men inte omtestad med riktig mus efter att handtaget blev en knapp.
Öppet miljöproblem: npm run electron:build ger EBUSY på win-unpacked/resources/app.asar när ett annat
program (VS Code) håller filen — bygg då till en tillfällig mapp och kopiera exe:n, se AGENTS.md.
Otestat: längre tids användning, samt att teckenstorleken inte styr dashboardens kanalkort.
Jag har sedan dess testat appen manuellt: [vad som fungerade / vad som gick sönder, 
eller "inte testat än"].

Nästa steg: [en sak, t.ex. "fixa att kategoribyte tappar ordning"].

Regler: Läs AGENTS.md först. Ändra inget utan att förklara exakt vad och varför 
och få mitt godkännande. Anta ingenting — läs filerna eller fråga. 
Verifiera med `npm run build`; kör `npm run electron:build` bara om jag ber om en ny release.

Läs in aktuellt läge från filerna innan du föreslår något.
```

---

## Varianter

- **Samma dag / samma ärende:** använd `freebuff --continue` i projektmappen i stället — då behövs ingen brief alls.
- **Flera separata ärenden:** en chatt per ärende. Ny chatt = ren kontext, ingen gammal diskussion som drar iväg.
- **Längre arbetspass:** `/compact` när chatten blivit lång, `/export` innan du stänger.

## Underhåll

Uppdatera `Läge`-raden när något beständigt ändras (ny release, ny sökväg). Flytta sådant som gäller
över tid — regler, kommandon, defekter — till `AGENTS.md` i stället för hit.
