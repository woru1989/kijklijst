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
        const url = "https://api.eulerpool.com/api/1/equity/incomestatement/" + encodeURIComponent(isin);
      const antwoord = await fetch(url, {
        headers: { Authorization: "Bearer " + process.env.EULERPOOL_API_KEY },
      });
      res.setHeader("Content-Type", "application/json");
      res.status(antwoord.status).send(await antwoord.text());
    } catch (fout) {
      console.error(fout);
      res.status(502).json({ fout: "Eulerpool niet bereikbaar" });
    }
  }; 