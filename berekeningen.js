// Alle formules uit ONTWERP.md op één plek

// Uitkomst als breuk: -0.034 betekent 3,4% onder het doel
export function afstandTotDoel(koers, doel) {
    return (koers - doel) / doel;
  }
  
  export function doelprijs(multiple, eps) {
    return multiple * eps;
  }
  
  // Koers-winstverhouding. Geen zinvol getal zonder positieve winst
  export function pe(koers, eps) {
    if (eps === null || eps <= 0) return null;
    return koers / eps;
  }

  // Middelste waarde van een rij getallen (lege waarden tellen niet mee)
export function mediaan(waarden) {
    const rij = waarden.filter((w) => w !== null).sort((a, b) => a - b);
    if (rij.length === 0) return null;
    const midden = Math.floor(rij.length / 2);
    // Oneven aantal: de middelste. Even aantal: gemiddelde van de twee middelste
    return rij.length % 2 === 1 ? rij[midden] : (rij[midden - 1] + rij[midden]) / 2;
  }
  
  // Van de mediaan van de lage tot de mediaan van de hoge waarden
  export function typischeBand(lageWaarden, hogeWaarden) {
    return { onder: mediaan(lageWaarden), boven: mediaan(hogeWaarden) };
  }
  
  // 0 = onderaan de band, 1 = bovenaan, daarbuiten kan ook
  export function positieInBand(huidig, band) {
    if (huidig === null || band.onder === null || band.boven === null) return null;
    if (band.boven === band.onder) return null; // anders delen door nul
    return (huidig - band.onder) / (band.boven - band.onder);
  }