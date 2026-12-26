// Vraagt aan Firebase van wie het token is, en kijkt of jij dat bent
async function isToegelaten(req) {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    if (!token) return false;
  
    // Dit is de apiKey uit firebase-config.js (die mag openbaar zijn)
    const firebaseSleutel = "AIzaSyC6LiL2pgTPENy5Rpo0RQlIkfTjGkqdhPM";
    const antwoord = await fetch(
      "https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=" + firebaseSleutel,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: token }),
      }
    );
    if (!antwoord.ok) return false; // vals of verlopen token
  
    const gegevens = await antwoord.json();
    return gegevens.users?.[0]?.localId === process.env.TOEGESTANE_UID;
  }
  
    // Vraagt iets aan Eulerpool en geeft de gegevens terug
    async function vraagEulerpool(pad) {
        const antwoord = await fetch("https://api.eulerpool.com/api/1/" + pad, {
          headers: { Authorization: "Bearer " + process.env.EULERPOOL_API_KEY },
        });
        if (!antwoord.ok) throw new Error(pad + " gaf status " + antwoord.status);
        return antwoord.json();
      }

  // Maakt van cijfers en dagkoersen samen één lijst per jaar
  function voegSamen(rijen, punten) {
    const perJaar = {};
  
    // Geeft het vakje van een jaar terug, en maakt het eerst aan als het nog niet bestaat
    function vakje(jaar) {
      if (!perJaar[jaar]) {
        perJaar[jaar] = { jaar, schatting: false, omzet: null, eps: null, laag: null, hoog: null };
      }
      return perJaar[jaar];
    }
  
    // Aantal aandelen uit het laatste gerapporteerde jaar
    const aandelen = rijen.filter((r) => !r.period.endsWith("e")).at(-1)?.shares;
  
    for (const r of rijen) {
      const v = vakje(Number(r.period.slice(0, 4)));
      v.schatting = r.period.endsWith("e");
      v.omzet = r.revenue ?? null;
      if (v.schatting) {
        v.eps = r.netIncome != null && aandelen ? r.netIncome / aandelen : null;
      } else {
        v.eps = r.diluted_eps ?? null;
      }
    }
  
    for (const punt of punten) {
      const v = vakje(new Date(punt.timestamp).getUTCFullYear());
      v.laag = v.laag === null ? punt.price : Math.min(v.laag, punt.price);
      v.hoog = v.hoog === null ? punt.price : Math.max(v.hoog, punt.price);
    }
  
    return Object.values(perJaar).sort((a, b) => a.jaar - b.jaar);
  }
  
  module.exports = async function handler(req, res) {
    const mag = await isToegelaten(req).catch(() => false);
    if (!mag) return res.status(401).json({ fout: "Niet toegelaten" });
  
    const isin = req.query.isin;
    if (!isin) return res.status(400).json({ fout: "Geef een ISIN mee" });
  
    const code = encodeURIComponent(isin);
       // Alleen bij ?cijfers=nee slaan we de cijfers over
       const wilCijfers = req.query.cijfers !== "nee";

       // allSettled wacht op allebei, ook als er één mislukt
       const [cijfers, koersen] = await Promise.allSettled([
         wilCijfers
           ? vraagEulerpool("equity/incomestatement/" + code)
           : Promise.resolve([]), // niets vragen, lege lijst
         vraagEulerpool("equity/quotes/" + code + "?from=1980-01-01"),
       ]);
   
       const status = {
         // null = niet gevraagd, dus niet gelukt en niet mislukt
         cijfers: wilCijfers ? cijfers.status === "fulfilled" : null,
         koersen: koersen.status === "fulfilled",
       };

        if (status.cijfers === false) console.error(cijfers.reason);
        if (!status.koersen) console.error(koersen.reason);

    // Bij een mislukt onderdeel werken we met een lege lijst
    const rijen = status.cijfers ? cijfers.value : [];
    const punten = status.koersen ? koersen.value : [];
    const slot = punten.at(-1);

    res.status(200).json({
      status,
      jaren: voegSamen(rijen, punten),
      laatste: slot
        ? { datum: new Date(slot.timestamp).toISOString().slice(0, 10), koers: slot.price }
        : null,
    });
};