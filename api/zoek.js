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

// Draait op de server van Vercel, niet in de browser
module.exports = async function handler(req, res) {
  const mag = await isToegelaten(req).catch(() => false);
  if (!mag) {
    return res.status(401).json({ fout: "Niet toegelaten" });
  }  
  
  // q is wat achter ?q= in het adres staat
    const q = req.query.q;
    if (!q) {
      return res.status(400).json({ fout: "Geef een ticker mee, bv. ?q=AAPL" });
    }
  
    // De sleutel komt uit de instellingen van Vercel, niet uit de code
    const sleutel = process.env.EULERPOOL_API_KEY;
    if (!sleutel) {
      return res.status(500).json({ fout: "Sleutel ontbreekt op de server" });
    }
  
    try {
      const url = "https://api.eulerpool.com/api/1/screener/search/" + encodeURIComponent(q);
      const antwoord = await fetch(url, {
        headers: { Authorization: "Bearer " + sleutel },
      });
      const tekst = await antwoord.text();
  
      // Voorlopig geven we het antwoord ongewijzigd door
      res.setHeader("Content-Type", "application/json");
      res.status(antwoord.status).send(tekst);
    } catch (fout) {
      console.error(fout);
      res.status(502).json({ fout: "Eulerpool niet bereikbaar" });
    }
  };