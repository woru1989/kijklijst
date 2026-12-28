# STATUS

*Laatst bijgewerkt: 28/12/2026*

## Fase

Bouwen. Fase 0 tot 7 zijn klaar.

## Klaar

- Visie, werkwijze en scope (PRODUCT.md)  
- Platform: één website die zich aanpast aan het scherm en op het beginscherm van de telefoon kan staan  
- Voorbeeldschermen voor telefoon, laptop en ticker toevoegen (ONTWERP.md)  
- Eis voor snel openen van de lijst  
- Beslissing: dagkoersen (slotkoers van de vorige handelsdag) zijn goed genoeg  
- Naam: Kijklijst  
- DATA.md: databronnen vergeleken. Eulerpool werkt vanaf een server, de bulkroute werkt en telt als één aanroep, en de EPS-nullen zijn verklaard. De gratis koersen zijn dagkoersen (één tot twee dagen oud), en dat is aanvaard.  
  - TECHNIEK.md: Vercel (Hobby) voor hosting en één dagelijkse cron job, Firestore voor de gegevens, Firebase Authentication met één account, gewone HTML, CSS en JavaScript voor de schermen  
- ROADMAP.md: fases 0 tot 10, elk met iets dat werkt en dat je kunt testen  
- Fase 0 klaar: repo op GitHub, StackBlitz gekoppeld via Repositories (beta), Vercel publiceert de repo automatisch, bereikbaar op laptop en gsm  
- Fase 1 klaar: Firebase-project kijklijst, inloggen met één account (sign-up uit), Firestore in europe-west1 met regels die enkel mijn account toelaten  
- Fase 2 klaar: ticker opzoeken via de serverfunctie api/zoek.js (beveiligd met het Firebase-token en TOEGESTANE\_UID), opslaan in de verzameling \`instellingen\` met de ISIN als documentnaam, lijst tonen en verwijderen
- Fase 3 klaar: gegevens ophalen via api/gegevens.js, apart bewaard in `jaargegevens`, met status per onderdeel en een wachtrij
- Fase 4 klaar: alle formules in berekeningen.js
- Fase 5 klaar: lijst op de telefoon met uitklapbare rijen, `!` met reden, Yahoo Finance en Altman Z
- Fase 6 klaar: multiples en EPS-jaar (dit of volgend jaar) per aandeel, koop- en verkoopdoel met afstand, label KOOP of VERKOOP, notitie, filters Alle, `!`, Geen `!`, Koop en Verkoop
- Fase 7 klaar: laptopscherm met kolommen (style.css) en jaartabel met groei, markering van zwakke jaren, PE-kleuren en de rijen Minimum, Mediaan, Maximum en Nu

## Nog te doen

1. De kalendertest uit DATA.md (later)

## Aandachtspunten uit het oude project

- **De Eulerpool-blokkade vanaf servers is op 23/11/2026 niet meer te reproduceren.** In het oude project gaf een aanroep vanaf Vercel een lege 502\. Een test vanaf een Vercel-functie gaf nu 200, zowel met de sleutel in de URL als in een header. De oorzaak van de oude fout is onbekend, dus we testen nog onder belasting. De sleutel kan daardoor op de server blijven.  
- **Het gratis Eulerpool-plan geeft dagkoersen, geen koersen van 15 minuten oud.** Op 4/12/2026 gaven zowel de bulkroute als de koershistoriek tijdens beursuren de slotkoers van de vorige handelsdag of ouder. Beslist op 4/12/2026: dagkoersen zijn voor mijn werkwijze genoeg (zie DATA.md, sectie 4).  
- **Foute nulwaarden in EPS** bij sommige jaren (bijvoorbeeld LVMH 2018/2019). Verklaard op 3/12/2026: die records hebben 0 analisten, dus het is geen schatting maar "geen gegevens". Er zit geen `filed`\-datum in de estimates-data.   
- **Onverklaarde knik in de verwachte omzet** van AAPL rond 2029, niet onderzocht.  
- **Geen test met IFRS-bedrijven** voor de omzet-tags (die waren gebaseerd op US-GAAP).  
- **Trage opening** van de watchlist, omdat tickers één voor één geladen werden en alles bij het openen werd opgehaald.  
- De zoekroute (\`screener/search\`) geeft geen beurs terug, wel naam, ticker, ISIN en valuta. ONTWERP.md scherm 3 vraagt ook de beurs: later beslissen.

## Lessen om niet te herhalen

- Een fout in één onderdeel mag het toevoegen van een ticker niet laten mislukken: laat elk onderdeel apart slagen of falen.  
- Cache enkel kleine, verwerkte resultaten (de opslag in de browser is beperkt tot een paar MB), en laat mislukt cachen nooit het ophalen laten mislukken.  
- Houd persoonlijke instellingen (multiples, doelen, notities) gescheiden van de jaargegevens in de database. Door ze in hetzelfde document te zetten, kon het bijwerken van de gegevens de doelen overschrijven.  
- Toon in de app pas dat iets opgeslagen is als dat ook zo is, en maak de lokale toestand ongedaan als opslaan mislukt.  
- Verander één ding per keer, test het en commit het.

## Volgende stap

Fase 8: de bandgrafiek en de zijkaart "Waar staat de koers nu?".

Later bekijken:
- De `!`-regel lijkt streng met de huidige gegevens.
- Op het laptopscherm staat "Koop" en "Verkoop" dubbel (kolomtitel en tekst).
- De jaartabel op de telefoon (achter een extra tik).
- De jaartabel is lang door oude jaren zonder cijfers.

Aandachtspunten:
- Eulerpool gratis: 100 aanvragen per dag, reset om 00:00 UTC.
- Boekjaar en kalenderjaar lopen niet bij elk bedrijf gelijk (bv. Apple).
- Bij Europese aandelen kan GuruFocus een eigen code nodig hebben (bv. `XBRU:KBC`).