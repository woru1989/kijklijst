# DATA: gegevens en bronnen

*Laatst bijgewerkt: 26/12/2026*
Wat Kijklijst aan gegevens nodig heeft, welke bron dat kan leveren, en wat we nog moeten testen voor we bouwen.

**Hoe betrouwbaar is dit?** Drie soorten informatie, en ze staan telkens aangegeven:
- **[oud project]**: zelf getest in het vorige project, dus het meest betrouwbaar.
- **[eigen test]**: zelf getest in dit project, met de datum erbij.
- **[test]**: een onafhankelijke test van Geekflare op 9/11/2026 met gratis sleutels van acht aanbieders (Eulerpool zat er niet bij).
- **[aanbieder]**: wat de aanbieder zelf zegt op zijn website. Dat is reclame en moet getest worden.

## 1. Wat we nodig hebben

| Gegeven | Waarvoor | Hoe vaak verandert het |
| :---- | :---- | :---- |
| Koers (de slotkoers van de vorige handelsdag is goed genoeg) | Lijst, afstand tot doel, KOOP/VERKOOP | Voortdurend |
| Omzet per jaar, historisch en verwacht | Groeiregel `!`, jaartabel | Zelden |
| Winst per aandeel (EPS) per jaar, historisch en verwacht | Groeiregel, doelprijs, PE | Zelden (verwachtingen na kwartaalcijfers) |
| Hoog en laag per jaar | Jaartabel, PE Low en High | Lopend jaar dagelijks, de rest nooit |
| Bedrijfsnaam, beurs, valuta | Bevestigen van de ticker | Nooit |
| Wisselkoersen | Niet meer nodig: bedragen blijven in de eigen valuta | |

Later, na controle: datum van de volgende kwartaalcijfers.

## 2. Vergelijking van de bronnen (gratis plannen)

| Bron | Gratis limiet | Europese aandelen gratis? | Fundamentals gratis? | Opmerking |
| :---- | :---- | :---- | :---- | :---- |
| **Eulerpool** | 100.000 aanroepen per maand | Ja, 90+ beurzen [aanbieder]. Europese koersen en fundamentals werkten in het oude project [oud project] | Ja, op elk plan identiek [aanbieder] | Koers: enkel dagkoersen op het gratis plan, met een dag vertraging [eigen test 4/12/2026]. De blogs spreken van 15 minuten, maar de prijzenpagina noemt 15 minuten pas vanaf 299 dollar per maand [aanbieder]. Blokkeerde aanroepen vanaf een server [oud project], maar werkte op 23/11/2026 wel vanaf Vercel [eigen test] |
| **Finnhub** | 60 aanroepen per minuut, persoonlijk gebruik | Nee: koersen buiten de VS gaven een 403 [test] | Enkel de VS, gerapporteerde cijfers klopten met de SEC [test] | Live Amerikaanse koers was 14 seconden oud [test]. Dagkoersen (candles) gaven op het gratis plan een 403 [test] |
| **Financial Modeling Prep** | 250 per dag, 5 jaar historiek, enkel einde van de dag | Nee: enkel Amerikaanse beurzen. SAP op Xetra werd geweigerd [test] | Ja, voor de VS [test] | Betaald vanaf ongeveer 19 à 29 dollar per maand, Europa pas op hogere plannen |
| **Twelve Data** | 800 per dag, 8 per minuut | Nee: SAP op Xetra vroeg een betaald plan [test] | Achterstand: cijfers eindigden een jaar te vroeg [test] | Voor gebruik namens een bedrijf is een duurder plan nodig |
| **Alpha Vantage** | 25 per dag | Gedeeltelijk: SAP op Xetra werkte [test] | Ja, maar enkel 25 aanroepen | Te weinig voor een lijst van tientallen aandelen |
| **EODHD** | 20 per dag | Slotkoersen ja [test] | Nee, enkel einde van de dag [test] | Betaald vanaf ongeveer 20 dollar per maand |
| **Yahoo Finance** | Geen officiële API | n.v.t. | n.v.t. | Bibliotheken schrapen de site en breken zonder waarschuwing, en vallen buiten de voorwaarden van Yahoo [test]. Daarom enkel gebruiken als link |

**Conclusie.** Voor Europese aandelen op een gratis plan blijft Eulerpool de enige realistische kandidaat die alles dekt. Finnhub is enkel nuttig als aanvulling voor live Amerikaanse koersen. De andere gratis plannen zijn te beperkt of beperkt tot de VS. Eulerpool werkte in een eigen test vanaf een server (zie 3) en is geschikt voor omzet, EPS en koershistoriek. Voor verse koersen is het gratis plan niet geschikt (zie 4).

## 3. Testresultaten (23/11/2026)

**Test 1: aanroepen vanaf een Vercel-functie** (ticker MC.PA, estimates-route):

| Proef | Resultaat |
| :---- | :---- |
| A: oud adres (`/api/1/...`), sleutel in de URL | 200, met gegevens |
| B: oud adres, sleutel in een `Authorization: Bearer`-header | 200, met gegevens |
| C: nieuw adres uit de blogs (`/v1/equities/{ticker}/quote`) | 404, dit adres bestaat niet |
| D: zoals A, met een browser-identiteit | 200, met gegevens |

Wat we daaruit leren:
- **Eulerpool werkt nu vanaf een server.** De blokkade uit het oude project is niet te reproduceren en de oorzaak is onbekend (mogelijk is er iets veranderd bij Eulerpool, of lag het aan de oude functie). Het is één test op één dag, dus we herhalen dit onder belasting (zie testplan).
- **De sleutel mag in de URL of in een header.** Daardoor kan de sleutel nu op de server blijven en hoeft hij niet meer in de frontend te staan. Dat lost een bekend risico uit het oude project op.
- **De adressen uit de blogs van Eulerpool kloppen niet.** De echte adressen staan in de API-referentie op eulerpool.com/developers en beginnen met `/api/1/`. We gebruiken enkel adressen die we getest hebben of in die referentie staan.
- **Het estimates-antwoord** bevat per jaar een omzet- en EPS-schatting, met hoogste en laagste schatting en het aantal analisten, tot en met 2029.

## 4. Batchaanroepen voor koersen

De API-referentie beschrijft `POST /api/1/market/quotes/bulk`: de laatste koers voor meerdere ISIN's in één aanroep, maximaal 50. Per ISIN komen prijs, valuta, tijdstip en verandering terug. De blogs spreken over 100 per aanroep, maar de referentie zegt 50.

- **Een ISIN is nodig.** Die zoeken we één keer op bij het toevoegen van een ticker (de route `screener/search/{ticker}` deed je oude app al) en bewaren we bij het aandeel.
- **Telt een bulkaanroep als één aanroep voor het quotum?** Dat staat enkel in een blog en een changelog, niet in de referentie. Controleren we via de rate-limit-headers.
- **Rekenvoorbeeld** voor 50 tickers, één verversing per 15 minuten tijdens 8 beursuren, 22 beursdagen per maand:
  - Zonder bulk: 50 × 32 × 22 = 35.200 aanroepen per maand.
  - Met bulk: 32 × 22 = 704 aanroepen per maand.
- **Met dagkoersen** volstaat één verversing per dag: 50 × 22 = 1.100 aanroepen per maand via de koershistoriek per ISIN. Die route is een dag verser dan de bulkroute, dus we gebruiken de historiek voor de dagkoers en niet de bulkroute.
- Er bestaat ook een route voor het 52-wekenhoog en -laag (`GET /api/1/market/analytics/52week`). Voor de jaartabel blijven we de koershistoriek per ISIN gebruiken.

**Test 2 (23/11/2026): de bulkaanroep werkt.** Drie ISIN's (Apple, Microsoft, LVMH) in één aanroep gaven 200 en drie koersen terug, met `{ "isins": [...] }` als inhoud. Per aandeel komen ISIN, ticker, naam, prijs, valuta, tijdstip, verandering en verandering in procent terug. Bevindingen:

- **Quotum:** de headers tonen een limiet van 100.000 per maand, nog 97.934 over, met een reset op 1/12/2026 om 00:00 UTC. Er is deze maand dus al ruim 2.000 verbruikt, waarschijnlijk vooral door het oude project en onze tests.
- **Het tijdstip is in seconden**, niet in milliseconden zoals het voorbeeld in de referentie toont. Omrekenen bij het bouwen.
- **Het tijdstip lijkt de opening van de handelsdag te zijn en niet het moment van de laatste koers.** Voor Apple en Microsoft is het vrijdag 20/11 om 14:30 UTC (opening van de Amerikaanse beurs), voor LVMH vrijdag 20/11 om 08:00 UTC (opening van Euronext). Mogelijk gaf de test de slotkoers van vrijdag terug omdat de beurzen dicht waren, of geeft deze route enkel dagkoersen. Dat moet getest worden tijdens beursuren. Zo niet, dan zoeken we een andere route in de referentie.

**Tweede testronde (3/12/2026, rond 17:40 Brusselse tijd: de Amerikaanse beurs open, Euronext net gesloten):**

- **De bulkkoersen zijn niet vers.** Apple en Microsoft hadden als tijdstip dinsdag 1/12 om 14:30 UTC, bijna twee dagen oud terwijl de beurs open was. LVMH had woensdag 2/12 om 08:00 UTC en miste dus de sessie van de dag zelf. Op het gratis plan lijkt deze route dagkoersen te geven met een achterstand van één tot twee dagen. Dat voldoet niet aan "tot ongeveer 15 minuten oud".
- **Een bulkaanroep telt als één aanroep.** De teller ging bij twee aanroepen van elk drie ISIN's van 99.999 naar 99.998.
- **Belasting:** 20 estimates-aanroepen na elkaar gaven 20 keer status 200 in 1,2 seconden, zonder 429. Nog niet getest met 50.
- **De EPS-nullen van LVMH zijn verklaard.** De records voor 2018 en 2019 hebben 0 analisten (`epsAnalysts` is 0), dus het is geen schatting maar "geen gegevens". Het estimates-antwoord bevat de velden `period`, `revenueEstimate`, `revenueHigh`, `revenueLow`, `revenueAnalysts`, `epsEstimate`, `epsHigh`, `epsLow`, `epsAnalysts`, de EBIT-velden, `quarter` en `year`, en loopt van 1996 tot 2029. Er zit geen `filed`-datum in. Voorstel voor de regel: een record met 0 analisten telt niet als schatting en overschrijft niets.
- **Test 2d (4/12/2026, rond 16:56 Brusselse tijd, beide beurzen open): de koershistoriek per ISIN is ook niet vers.** Het laatste punt is donderdag 3/12 (14:30 UTC voor Apple en Microsoft, 08:00 UTC voor LVMH), dus de slotkoers van de dag ervoor. De bulkroute lag nog een dag verder achter (woensdag 2/12). Dat past bij de prijzenpagina van Eulerpool, die voor het gratis plan "EOD (24h delay)" noemt en 15 minuten pas voor het plan van 299 dollar per maand. De blogs die 15 minuten voor het gratis plan beloven, kloppen dus niet. Ook de limiet verschilt: de prijzenpagina noemt 5.000 aanroepen per maand voor het gratis plan, maar de headers van jouw sleutel tonen 100.000. We vertrouwen op wat we meten.

## 5. Risico's en onduidelijkheden

1. **Stabiliteit.** De serveraanroepen werkten bij één test. Onder belasting (tientallen aanroepen na elkaar) moeten we nog kijken naar fouten zoals 429 of 502.
2. **Versheid van de koersen.** Zowel de bulkroute als de koershistoriek per ISIN geven op het gratis plan enkel dagkoersen, met één tot twee dagen vertraging (zie 4). Dat is aanvaard (zie Beslissingen).
3. **EPS-nullen.** De foute nulwaarden uit het oude project (LVMH 2018/2019) zijn niet opgelost. Eerst de ruwe data bekijken.
4. **Licenties.** Gratis plannen zijn voor persoonlijk gebruik. Kijklijst is een privé-site met login, dus dat past. Wordt het ooit publiek, dan hebben we een licentie voor het tonen van gegevens nodig.
5. **Marketing tegenover referentie.** De blogs van Eulerpool en de API-referentie spreken elkaar op punten tegen (adressen, 50 of 100 per bulkaanroep). Vertrouw enkel de referentie en wat we zelf testen.

## 6. Testplan

1. ~~Eén aanroep vanaf een server~~: gedaan, gelukt (zie 3).
2. ~~Bulk-koersen~~: werkt, maar de koersen zijn niet vers (zie 4).
   - ~~2b~~ gedaan: tijdens beursuren geeft de bulkroute nog altijd de opening van een eerdere dag.
   - ~~2c~~ gedaan: een bulkaanroep telt als één aanroep.
   - ~~2d~~ gedaan: de koershistoriek per ISIN loopt tot de slotkoers van de vorige handelsdag.
3. ~~Aanroepen onder belasting~~: 20 aanroepen gaven 20 keer 200. Nog niet getest met 50.
4. ~~Ruwe EPS van LVMH~~: gedaan (zie 4).
5. **Kalender**: nagaan of er een datum van de volgende kwartaalcijfers beschikbaar is.

## 7. Beslissingen

- Dagkoersen zijn goed genoeg: de koers is de slotkoers van de vorige handelsdag, één keer per dag opgehaald. Het gratis Eulerpool-plan volstaat.
- Eulerpool is de hoofdbron voor omzet, EPS en koershistoriek.
- De koersbron wordt een apart onderdeel in de app, zodat een betere bron later kan worden ingeplugd.
- De sleutel blijft op de server (nog te bevestigen na test 3).

## 8. Tests van 26/12/2026 (vervangt oudere conclusies over estimates)

- `equity/estimates` geeft 403 op het gratis plan: betalende add-on (Pro, 100 dollar per maand).
- `equity/incomestatement/{isin}` werkt gratis (Apple, LVMH): omzet en EPS per jaar, plus verwachte jaren (`period` eindigt op `e`).
- Verwachte jaren hebben geen EPS. We berekenen die als verwachte nettowinst / aantal aandelen van het laatste gerapporteerde jaar. Dit is een benadering.
- Er is geen aantal analisten, dus de regel "0 analisten telt niet" kan niet toegepast worden.
- Apple EPS 2025: Eulerpool 7,56, volgens mijn informatie rapporteerde Apple 7,46 (nog na te kijken).
- `equity/quotes/{isin}?from=1980-01-01` werkt gratis: dagelijkse slotkoersen vanaf 1989, gecorrigeerd voor splitsingen. Zonder `from` komt maar één jaar terug.
- Hoog en laag per jaar zijn de hoogste en laagste slotkoers per kalenderjaar.
**Daglimiet (26/12/2026):** Eulerpool meldt op het gratis plan 100 aanvragen per dag. Dit vervangt de eerdere aanname van 100.000 per maand.
