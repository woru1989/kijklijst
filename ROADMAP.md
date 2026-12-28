# ROADMAP: bouwfases

*Laatst bijgewerkt: 26/12/2026 (eerste versie, nog te bespreken)*

Elke fase levert iets op dat werkt en dat je zelf kunt testen. Binnen een fase werken we in kleine stappen: één wijziging, testen, committen (zie WERKAFSPRAKEN.md). De volgorde is een voorstel. De grootte van de fases is een inschatting en kan veranderen.

| Fase | Wat we bouwen | Hoe je test dat het werkt |
| :---- | :---- | :---- |
| **0. Klaarzetten** | Nieuwe map en nieuwe GitHub-repo in StackBlitz. Een lege pagina met de titel "Kijklijst", automatisch gepubliceerd op Vercel vanuit GitHub. | De pagina opent op je telefoon via het Vercel-adres. |
| **1. Inloggen** | Nieuw Firebase-project, één account voor jou, een inlogscherm. De beveiligingsregels van Firestore laten enkel dat account toe. | Ingelogd zie je de pagina. Uitgelogd zie je enkel het inlogscherm. Een tweede, willekeurig account krijgt geen toegang tot de gegevens. |
| **2. Tickers toevoegen en verwijderen** | Invoerveld voor een ticker, bedrijf en ISIN opzoeken, tonen met "Verkeerd bedrijf?" en opslaan in Firestore. De lijst toont enkel ticker en naam. Instellingen staan in een eigen verzameling, los van jaargegevens. | Je voegt een ticker toe, herlaadt de pagina en hij staat er nog. Verwijderen werkt. |
| **3. Gegevens ophalen** | Een serverbestand dat per ticker omzet, EPS en koershistoriek ophaalt, met per onderdeel een eigen status en een knop "Opnieuw proberen". Opslaan in de jaargegevens. De regel "0 analisten telt niet" zit hierin. Hier doen we ook test 3 uit DATA.md (50 aanroepen). | Bij één ticker zie je per onderdeel geslaagd of mislukt. Een opzettelijk fout onderdeel blokkeert de rest niet. De doelen en notities blijven staan na een nieuwe ophaalronde. |
| **4. Berekeningen** | Eén bestand met alle formules uit ONTWERP.md: afstand tot doel, doelprijs, PE en Fwd PE, mediaan, typische band, positie in de band. | Met een paar getallen die je zelf narekent komt hetzelfde uit. |
| **5. Lijst op de telefoon** | Ingeklapte en opengeklapte rij, `!` met de reden en het jaar, filterknoppen, "laatst bijgewerkt", link naar Yahoo Finance bij de ticker, knop "Check Altman Z" met optioneel GuruFocus-veld. | Een aandeel met een zwak jaar toont `!` en het juiste jaar. De filters werken. |
| **6. Multiples en doelen** | Mijn multiple per aandeel, daaruit koop- en verkoopdoel, afstand tot beide, label KOOP of VERKOOP, notitie. | filter koop en verkoop | Je stelt een multiple in, de doelprijs klopt met jouw rekensom en het label springt bij een dichtbij gekozen doel. | 
| **7. Laptopscherm** | Tabel met kolommen, opengeklapte rij met jaartabel, kleuren (onderste derde blauw, bovenste derde oranje), samenvattende rijen. | Tabel en kleuren kloppen met een aandeel dat je met de hand nagerekend hebt. |
| **8. Bandgrafiek en zijkaart** | Grafiek van Fwd PE Low tot High per jaar met lijnen voor je multiples en de huidige Fwd PE, schakelaar tussen Fwd PE en PE, zijkaart "Waar staat de koers nu?". | De lijnen en de positie in de band komen overeen met de samenvattende rijen. |
| **9. Dagelijkse verversing** | Vercel cron job, beveiligd met `CRON_SECRET`, die koersen en gegevens ververst. De lijst toont eerst de opgeslagen gegevens, met een aanduiding als een waarde verouderd is. | Na een dag staan er nieuwe koersen. Een aanroep zonder geheim wordt geweigerd. De lijst opent meteen. |
| **10. Als een app op de telefoon** | Beginscherm-pictogram en uiterlijk op de telefoon. | Je opent Kijklijst vanaf het beginscherm van je telefoon. |

## Later (na fase 10)

- Melding op de telefoon als een koers een doel bereikt (zie PRODUCT.md).
- Datum van de volgende kwartaalcijfers, eerst de kalendertest uit DATA.md (test 5).
- Filter "zonder !": toont alleen aandelen zonder uitroepteken. Aandachtspunt: een aandeel waarvan nog niets is opgehaald, is nog niet beoordeeld en mag daar niet als goedgekeurd verschijnen.

## Nog open

- **Overgang van Vercel Cron naar Schedules** (zie TECHNIEK.md): bekijken bij fase 9.
- **Fase 0 moet vroeg een deploy naar Vercel bevatten**, omdat de serverbestanden waarschijnlijk niet in de preview van StackBlitz draaien.
- **IFRS-bedrijven en de onverklaarde knik in de verwachte omzet van AAPL** (zie STATUS.md): testen in fase 3.
- **Fase 9:** verversen gebeurt al bij het openen van de app. Later beslissen of de cron job nog nodig is.
- **Fase 3:** de regel "0 analisten telt niet" vervalt (zie DATA.md, sectie 8).