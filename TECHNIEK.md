# TECHNIEK: gekozen onderdelen

*Laatst bijgewerkt: 26/12/2026*

Welke bouwstenen Kijklijst gebruikt en waarom. Wat nog niet gekozen is, staat onderaan.

## Gekozen

| Onderdeel | Keuze | Waarom |
| :---- | :---- | :---- |
| Hosting | Vercel (Hobby-plan) | Je hebt een werkend account. Eulerpool werkte vanaf Vercel in de test van 23/11/2026 (zie DATA.md, sectie 3). |
| Database | Firestore (Firebase) | Je kent het uit het oude project. |
| Login | Firebase Authentication, één account | Enkel jij moet erin kunnen. De beveiligingsregels van Firestore laten enkel dat account lezen en schrijven. |
| Dagelijkse verversing | Eén Vercel cron job per dag | Het Hobby-plan staat één run per dag toe. Dat is genoeg voor dagkoersen (zie PRODUCT.md). |
| Eulerpool-sleutel | Enkel op de server (Vercel-omgevingsvariabele) | Hij staat nooit in de frontend. Bevestigd: werkt vanaf Vercel. Gratis plan: 100 aanvragen per dag.
| Schermen | Gewone HTML, CSS en JavaScript, zonder framework | Dat gebruikte je in het oude project, dus er komt geen nieuw framework bij het leren. Overstappen kan later, omdat gegevens en server apart staan. |

## Regels voor de database

- **Persoonlijke instellingen apart van jaargegevens.** Multiples, doelen en notities staan in een eigen verzameling, los van omzet, EPS en koersen. Zo kan het bijwerken van de gegevens je doelen nooit overschrijven (les uit het oude project, zie STATUS.md).
- **Cache enkel kleine, verwerkte resultaten**, en laat mislukt cachen het ophalen nooit laten mislukken.
- **Toon pas dat iets opgeslagen is als dat ook zo is**, en maak de lokale toestand ongedaan als opslaan mislukt.

## Regels voor de dagelijkse verversing

- De cron job roept een route op de site aan. Die route is beveiligd met `CRON_SECRET`: Vercel stuurt het geheim mee en de route weigert aanroepen zonder.
- Elk onderdeel (koers, omzet, EPS, hoog en laag) slaagt of faalt apart. Een fout bij één aandeel stopt de rest niet.
- Verwachte jaren komen uit `incomestatement`. Het aantal analisten is niet bekend (zie DATA.md, sectie 8).
- Bij een storing blijft de laatst gekende waarde staan, met "laatst bijgewerkt".

## Aandachtspunten

- **Timing op Hobby:** de taak draait ergens binnen het opgegeven UTC-uur, niet op de minuut. Voor een dagkoers is dat genoeg.
- **Cron Jobs worden bij Vercel "legacy"** en gaan naar een nieuw systeem, Schedules (op het moment van schrijven in beta). Later kan een kleine aanpassing nodig zijn.
- **Looptijd van een functie op Hobby:** nog niet nagekeken. Eén verversing van 50 tickers moet erbinnen blijven. Controleren tijdens het bouwen.
- **Voorwaarden van het Hobby-plan:** nalezen dat privégebruik zonder winstoogmerk volstaat.

## Regels voor de code (zonder framework)

- Elk scherm en elk soort taak in een eigen bestand (bijvoorbeeld lijst, jaartabel, bandgrafiek, Firestore, berekeningen), niet alles in één groot bestand.
- De berekeningen uit ONTWERP.md (afstand tot doel, PE, typische band) staan in één eigen bestand, los van het scherm, zodat ze apart te testen zijn.
- Wordt de code onhandig, dan kan een latere overstap naar een framework. Gegevens en server blijven dan ongewijzigd.

## Nog te bevestigen bij het bouwen

- Serverbestanden in een map `api/` van een gewoon (niet-Next.js) project op Vercel. Dat is kennis uit het hoofd, niet opnieuw gecontroleerd.
- De serverbestanden draaien waarschijnlijk niet in de preview van StackBlitz. Die testen we na een deploy naar Vercel.

## Nog te kiezen

- Meldingen op de telefoon (later): enkel nagaan dat de keuzes hierboven het niet onmogelijk maken.
