# PRODUCT: visie en scope

*Laatst bijgewerkt: 26/12/2026*

## Visie

Een persoonlijke site die de koers volgt van aandelen die ik zelf selecteer, en die me laat zien hoe die koers zich verhoudt tot mijn eigen koop- en verkoopdoelen. De app doet het rekenwerk en de opvolging. Ik neem de beslissingen.

Het is geen screener die de hele markt afzoekt. Ik bepaal welke aandelen op de lijst staan en welke multiple bij elk aandeel hoort.

## Werkwijze die de app moet ondersteunen

1. **Voorselectie, buiten de app.** Ik controleer zelf de Altman Z-score van een bedrijf voor ik het toevoeg.
2. **Groeicontrole, in de app.** Omzet en winst moeten stijgen. De app toont een `!` bij bedrijven waarvoor dat niet geldt.
3. **Prijs, in de app.** Pas als de groei klopt, kijk ik naar de multiple op de winst, meestal op de verwachte winst van volgend jaar. Daaruit volgt mijn koop- en verkoopdoel.

Bij het toevoegen vul ik enkel de ticker in. Mijn multiples bepaal ik later, nadat ik de tabel en de grafiek van dat aandeel heb bekeken.

## Regel voor het uitroepteken

Omzet en winst (EPS) zijn in elk van de laatste 5 gerapporteerde jaren hoger dan het jaar ervoor, en de verwachting voor dit jaar en volgend jaar ligt ook hoger. Voldoet een bedrijf daar niet aan, dan krijgt het een `!`.

Ontbreken er cijfers om dit te beoordelen, dan krijgt het bedrijf ook een `!`, met als reden dat de gegevens ontbreken.

Het uitroepteken is een signaal, geen filter. Een zwak jaar sluit een aandeel niet uit. Door erop te tikken zie ik welk jaar de regel breekt.

## Scope

### Eerste versie

- Tickers toevoegen en verwijderen, door mij
- Automatisch ophalen van historische en verwachte omzet en winst per aandeel
- Koers per aandeel: de slotkoers van de vorige handelsdag, één keer per dag ververst (zie DATA.md)
- Hoog en laag per jaar, plus PE Low, PE High, Fwd PE Low en Fwd PE High, met kleurcodering op basis van rangschikking binnen de jaren van het aandeel zelf (onderste derde blauw, bovenste derde oranje)
- Bandbreedte van de PE: grafiek per jaar en samenvattende rijen (minimum, mediaan, maximum, huidige PE en positie in de typische band)
- Mijn multiple per aandeel, daaruit mijn koop- en verkoopdoel, met de afstand van de koers tot beide doelen. Enkel multiple × EPS (huidig of volgend jaar): geen vaste prijs en geen multiples op omzet
- Label KOOP of VERKOOP zodra de koers een doel bereikt
- `!` bij bedrijven waar omzet en winst niet in stijgende lijn zijn
- Een notitie per aandeel
- "Laatst bijgewerkt" bij de gegevens
- Filteren en sorteren van de lijst
- Knop "Check Altman Z" die naar GuruFocus verwijst: `https://www.gurufocus.com/term/zscore/<CODE>`. Per aandeel is er een optioneel veld voor de GuruFocus-code (bijvoorbeeld `XPAR:MC` voor een Europees aandeel). Is het leeg, dan wordt de ticker gebruikt
- Een klik op de ticker opent Yahoo Finance: `https://finance.yahoo.com/quote/<TICKER>/`. Een andere klik klapt de rij open.
- Zelfde gegevens op telefoon en laptop, met inloggen enkel voor mij
- Snel openen: de lijst verschijnt meteen (zie ONTWERP.md)

### Later

- Melding op mijn telefoon als een koers een doel bereikt (met dagkoersen komt de melding na de dagelijkse verversing)
- Datum van de volgende kwartaalcijfers, pas na controle of een databron die levert

### Buiten de scope

- Zoeken naar nieuwe aandelen in de hele markt
- De Altman Z-score berekenen in de app (enkel een link)
- Een samengestelde score of statuslabels zoals STRONG BUY
- Transacties, portefeuille en dashboard
- Een app uit de App Store of Play Store
- Dividenden

## Platform

Eén website die zich aanpast aan het scherm en die ik op het beginscherm van mijn telefoon kan zetten, zodat ze als een app aanvoelt.

## Genomen beslissingen

- Dividenden komen er niet in.
- Doelen zijn enkel multiple × EPS, geen vaste prijs.
- Enkel EPS-multiples, geen multiples op omzet. Omzet dient als groeicontrole.
- De GuruFocus-code is een optioneel veld per aandeel.
- Kleur van de PE-kolommen volgt de rangschikking: onderste derde blauw, bovenste derde oranje.
- De app heet Kijklijst.
- De koers is een dagkoers (slotkoers van de vorige handelsdag). Het gratis Eulerpool-plan geeft geen verserse koersen en dat is voor mijn werkwijze genoeg. De koersbron wordt een apart onderdeel, zodat een betere bron later kan worden ingeplugd.

## Open vragen

Geen.
