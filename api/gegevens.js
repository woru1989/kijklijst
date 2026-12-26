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

  module.exports = async function handler(req, res) {
    const mag = await isToegelaten(req).catch(() => false);
    if (!mag) return res.status(401).json({ fout: "Niet toegelaten" });
  
    const isin = req.query.isin;
    if (!isin) return res.status(400).json({ fout: "Geef een ISIN mee" });
  
    try {
        if (req.query.soort === "koers") {
            const koersUrl = "https://api.eulerpool.com/api/1/equity/quotes/" + encodeURIComponent(isin) + "?from=1980-01-01";            const koersAntwoord = await fetch(koersUrl, {
              headers: { Authorization: "Bearer " + process.env.EULERPOOL_API_KEY },
            });
            if (!koersAntwoord.ok) {
              return res.status(koersAntwoord.status).send(await koersAntwoord.text());
            }
            const punten = await koersAntwoord.json();
            if (!Array.isArray(punten)) return res.status(200).json(punten);
            const perJaar = {};
            for (const punt of punten) {
              const jaar = new Date(punt.timestamp).getUTCFullYear();
              if (!perJaar[jaar]) {
                perJaar[jaar] = { jaar, laag: punt.price, hoog: punt.price };
              } else {
                perJaar[jaar].laag = Math.min(perJaar[jaar].laag, punt.price);
                perJaar[jaar].hoog = Math.max(perJaar[jaar].hoog, punt.price);
              }
            }
            return res.status(200).json({
              jaren: Object.values(perJaar),
              laatste: punten.at(-1),
            });
          }

        const url = "https://api.eulerpool.com/api/1/equity/incomestatement/" + encodeURIComponent(isin);
      const antwoord = await fetch(url, {
        headers: { Authorization: "Bearer " + process.env.EULERPOOL_API_KEY },
      });
      if (!antwoord.ok) {
        return res.status(antwoord.status).send(await antwoord.text());
      }
      const rijen = await antwoord.json();

      // Aantal aandelen uit het laatste gerapporteerde jaar
      const gerapporteerd = rijen.filter((r) => !r.period.endsWith("e"));
      const aandelen = gerapporteerd.at(-1)?.shares;

      const jaren = rijen.map((r) => {
        const schatting = r.period.endsWith("e");
        let eps = r.diluted_eps ?? null;
        if (schatting) {
          eps = r.netIncome != null && aandelen ? r.netIncome / aandelen : null;
        }
        return { jaar: Number(r.period.slice(0, 4)), schatting, omzet: r.revenue ?? null, eps };
      });

      res.status(200).json(jaren);
    } catch (fout) {
      console.error(fout);
      res.status(502).json({ fout: "Eulerpool niet bereikbaar" });
    }
  }; 