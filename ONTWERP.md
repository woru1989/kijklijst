# ONTWERP

*Laatst bijgewerkt: 28/12/2026*

Voorbeeldschermen (verzonnen data): https://claude.ai/artifact/9jrjzmUQJd44BerP7m5rgR

## Principes

- **Eén website, twee gebruiken.** De telefoon is voor het snelle signaal (staat er iets op KOOP, hoe ver zit ik van mijn doel?). De laptop is voor de verdieping (jaartabel, bandbreedte, notities).
- **Dezelfde gegevens overal.** Het scherm bepaalt wat zichtbaar is, niet de data.
- **Het scherm legt uit.** Kleur is nooit het enige signaal: labels hebben tekst (KOOP, VERKOOP, `!`).

## Scherm 1: lijst op de telefoon

Per aandeel een ingeklapte rij:

```
NVDA ↗  !                          [KOOP]
NVIDIA Corp
$135,20     Koop $140,00 (−3,4%)    Verkoop $190,00 (−28,8%)
```

- `↗` naast de ticker opent Yahoo Finance. Een tik op de rest van de rij klapt hem open.
- `!` verschijnt als omzet en winst niet in stijgende lijn zijn.
- KOOP of VERKOOP verschijnt als de koers een doel bereikt.
- Bovenaan filterknoppen: Alle, `!`, Geen `!`, Koop, Verkoop.
- Per aandeel kies ik of de doelen rekenen op de winst van dit jaar of volgend jaar (standaard volgend jaar).

Opengeklapt: notitie, koop- en verkoopdoel met hun multiple, de reden van het `!` (met het jaar dat de regel breekt), de knop "Check Altman Z" en "laatst bijgewerkt". De jaartabel staat op de telefoon achter een extra tik.

## Scherm 2: lijst op de laptop

Een tabel met kolommen Ticker, Bedrijf, Koers, Koopdoel, Verkoopdoel en Signaal. Een opengeklapte rij toont:

1. **Bovenaan:** notitie, doelen, "laatst bijgewerkt", de reden van het `!` en de knop "Check Altman Z". Bij die knop hoort een optioneel veld voor de GuruFocus-code.
2. **Jaartabel** met kolommen in deze volgorde: Jaar, Omzet, Groei, Winst/aandeel, Groei, Laag, Hoog, PE Low, PE High, Fwd PE Low, Fwd PE High.
   - Verwachtingsjaren (met `e`) hebben een eigen achtergrond.
   - Het jaar dat de groeiregel breekt is gemarkeerd.
   - PE-cellen krijgen een kleur op basis van rangschikking binnen de jaren van dat aandeel: de onderste derde is blauw, de bovenste derde oranje, de rest heeft geen kleur.
3. **Samenvattende rijen** onder de tabel: Minimum, Mediaan, Maximum van de vier PE-kolommen, en een rij "Nu" met de huidige PE en Fwd PE.
4. **Bandgrafiek:** per jaar een balk van Fwd PE Low tot Fwd PE High, met lijnen voor mijn koopmultiple, mijn verkoopmultiple en de huidige Fwd PE, en een vlak voor de typische band. Een schakelaar wisselt tussen Fwd PE en PE.
5. **Zijkaart "Waar staat de koers nu?":** positie van de huidige PE en Fwd PE in de typische band, en in hoeveel jaren mijn koop- en verkoopmultiple bereikt werden.

## Scherm 3: ticker toevoegen

1. Ik typ de ticker en klik op Toevoegen.
2. De app toont wat ze gevonden heeft (bedrijf, beurs, valuta), met een link "Verkeerd bedrijf?".
3. De gegevens komen binnen met per onderdeel een status: koers, omzet, winst per aandeel, hoog en laag per jaar. Een onderdeel dat mislukt, heeft een knop "Opnieuw proberen" en blokkeert de rest niet.
4. De ticker staat in de lijst met lege doelen. Mijn multiples stel ik later in.

## Laadgedrag

De lijst moet meteen openen. In het oude project duurde dat lang.

- Toon direct de laatst opgeslagen gegevens, met "laatst bijgewerkt".
- De koers is een dagkoers en wordt één keer per dag vernieuwd, niet bij elk openen. Omzet, winst en hoog/laag veranderen zelden en worden evenmin bij elk openen opgehaald.
- De koers is de slotkoers van de vorige handelsdag. Dat is voor mijn werkwijze genoeg.
- Bij een storing blijft de laatst gekende waarde zichtbaar, met een aanduiding dat ze verouderd is.

## Berekeningen

| Grootheid | Formule |
| :---- | :---- |
| Afstand tot koopdoel | (koers − koopdoel) / koers |
| Afstand tot verkoopdoel | (verkoopdoel − koers) / koers |
| Doelprijs | multiple × EPS (huidig of volgend jaar) |
| PE Low / PE High | laag / hoog van dat jaar, gedeeld door de EPS van dat jaar |
| Fwd PE Low / High | laag / hoog van dat jaar, gedeeld door de EPS van het volgende jaar |
| Huidige PE | koers / EPS van dit jaar |
| Huidige Fwd PE | koers / EPS van volgend jaar |
| Typische band | mediaan van de lage waarden tot mediaan van de hoge waarden |
| Positie in de band | (huidig − ondergrens) / (bovengrens − ondergrens) |
| Kleur van een PE-cel | rang van de waarde onder de jaren van dezelfde kolom: onderste derde blauw, bovenste derde oranje |
| Koopmultiple bereikt in een jaar | Fwd PE Low ≤ koopmultiple |
| Verkoopmultiple bereikt in een jaar | Fwd PE High ≥ verkoopmultiple |


De koers in deze formules is de slotkoers van de vorige handelsdag. Hoog en laag van het lopende jaar gelden tot nu toe. Bedragen staan in de eigen valuta van het aandeel (aanname uit het oude project, waar omrekenen tot fouten leidde).

Een PE-cel krijgt pas kleur als de kolom minstens 3 jaren met een waarde heeft. Bij een ontbrekende of niet-positieve EPS is er geen PE.

## Nog uit te werken

- Hoe de datum van de slotkoers in de rij en in de zijkaart verschijnt, zodat duidelijk is dat het geen live koers is
- Het voorbeeldscherm op de laptop toont de PE-kleuren nog volgens de oude methode (afstand tussen laagste en hoogste waarde)
- Een laadtoestand in de voorbeeldschermen (rijen met oude koers die ververst wordt)
- Het gedrag van de ticker op de telefoon (link en uitklappen), nu voorgesteld als `↗` naast de ticker
- Hoe de bandgrafiek en de jaartabel op de telefoon verschijnen
