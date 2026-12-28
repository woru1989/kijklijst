// Alle formules uit ONTWERP.md op één plek

// Hoeveel de koers nog moet bewegen tot het doel, als deel van de koers
// Positief = nog niet bereikt, 0 of negatief = bereikt
export function afstandTotDoel(koers, doel, soort) {
    const verschil = soort === "Koop" ? koers - doel : doel - koers;
    return verschil / koers;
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

  // Vult elk jaar aan met de vier PE-waarden
export function peTabel(jaren) {
    return jaren.map((j) => {
      // Voor Fwd PE hebben we de winst van het volgende jaar nodig
      const volgend = jaren.find((v) => v.jaar === j.jaar + 1);
      const epsVolgend = volgend ? volgend.eps : null;
  
      // Zonder koers is er ook geen PE
      const deel = (koers, eps) => (koers === null ? null : pe(koers, eps));
  
      return {
        ...j, // alles wat al in dat jaar zat
        peLaag: deel(j.laag, j.eps),
        peHoog: deel(j.hoog, j.eps),
        fwdPeLaag: deel(j.laag, epsVolgend),
        fwdPeHoog: deel(j.hoog, epsVolgend),
      };
    });
  }

  // PE en Fwd PE aan de koers van nu
export function huidigePe(koers, jaren, ditJaar) {
    const nu = jaren.find((j) => j.jaar === ditJaar);
    const volgend = jaren.find((j) => j.jaar === ditJaar + 1);
    return {
      pe: nu ? pe(koers, nu.eps) : null,
      fwdPe: volgend ? pe(koers, volgend.eps) : null,
    };
  }
  
  // Telt de jaren waarin mijn koop- en verkoopmultiple bereikt werden
  export function multipleBereikt(tabel, koopMultiple, verkoopMultiple) {
    return {
      koop: tabel.filter(
        (j) => j.fwdPeLaag !== null && j.fwdPeLaag <= koopMultiple
      ).length,
      verkoop: tabel.filter(
        (j) => j.fwdPeHoog !== null && j.fwdPeHoog >= verkoopMultiple
      ).length,
    };
  }

  // Kleur op basis van de rang binnen dezelfde kolom
export function peKleur(waarde, kolom) {
    const getallen = kolom.filter((w) => w !== null);
    // Met minder dan 3 jaren valt er niets in derden te verdelen
    if (waarde === null || getallen.length < 3) return null;
  
    const derde = getallen.length / 3;
    const lager = getallen.filter((w) => w < waarde).length;
    const hoger = getallen.filter((w) => w > waarde).length;
  
    if (lager < derde) return "blauw";
    if (hoger < derde) return "oranje";
    return null; // middelste derde: geen kleur
  }

  // Geeft de jaren die de groeiregel breken. Lege lijst = geen "!"
export function zwakkeJaren(jaren, ditJaar) {
    // Jaren met alleen koersen (geen cijfers) tellen niet mee
    const gerapporteerd = jaren
      .filter((j) => !j.schatting && (j.omzet !== null || j.eps !== null))
      .slice(-6); // 6 jaren geven 5 vergelijkingen
    const verwacht = jaren.filter((j) => j.schatting && j.jaar <= ditJaar + 1);
    const rij = [...gerapporteerd, ...verwacht];
  
    const redenen = [];
    for (let i = 1; i < rij.length; i++) {
      for (const veld of ["omzet", "eps"]) {
        const vorig = rij[i - 1][veld];
        const nu = rij[i][veld];
        if (vorig === null || nu === null) {
          redenen.push({ jaar: rij[i].jaar, wat: veld + " ontbreekt" });
        } else if (nu <= vorig) {
          redenen.push({ jaar: rij[i].jaar, wat: veld + " niet gestegen" });
        }
      }
    }
  
    // Zonder verwachting voor volgend jaar kunnen we niet oordelen
    if (!rij.some((j) => j.jaar === ditJaar + 1)) {
      redenen.push({ jaar: ditJaar + 1, wat: "geen cijfers" });
    }
    return redenen;
  }