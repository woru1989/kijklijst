import { app } from "./firebase-config.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, setDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const auth = getAuth(app);

const zoekForm = document.getElementById("zoek-form");
const tickerVeld = document.getElementById("ticker");
const resultaat = document.getElementById("zoek-resultaat");
const verkeerdKnop = document.getElementById("verkeerd");
const db = getFirestore(app);
const toevoegKnop = document.getElementById("toevoegen");
let gevonden = null; // het laatst gevonden bedrijf onthouden

zoekForm.addEventListener("submit", async (event) => {
  event.preventDefault(); // anders herlaadt de pagina
  const ticker = tickerVeld.value.trim().toUpperCase();
  resultaat.textContent = "Zoeken...";
  verkeerdKnop.hidden = true;
  toevoegKnop.hidden = true;

  try {
    // Onze eigen serverfunctie, die op haar beurt Eulerpool vraagt
    const token = await auth.currentUser.getIdToken();
    const antwoord = await fetch("/api/zoek?q=" + encodeURIComponent(ticker), {
      headers: { Authorization: "Bearer " + token },
    });
        if (!antwoord.ok) throw new Error("status " + antwoord.status);
    const lijst = await antwoord.json(); // JSON-tekst omzetten naar een lijst

    // Liefst exact dezelfde ticker, anders het eerste resultaat
    const bedrijf = lijst.find((item) => item.ticker === ticker) || lijst[0];

    if (!bedrijf) {
      resultaat.textContent = "Niets gevonden voor " + ticker + ".";
      return;
    }

    resultaat.textContent =
      bedrijf.name + " (" + bedrijf.ticker + ", " + bedrijf.currency + ")";
    verkeerdKnop.hidden = false;
    gevonden = bedrijf;
    toevoegKnop.hidden = false;
  } catch (fout) {
    console.error(fout);
    resultaat.textContent = "Zoeken mislukt.";
  }
});

verkeerdKnop.addEventListener("click", () => {
  resultaat.textContent = "";
  verkeerdKnop.hidden = true;
  tickerVeld.select(); // tekst selecteren, zodat je meteen opnieuw kunt typen
  toevoegKnop.hidden = true;
});

toevoegKnop.addEventListener("click", async () => {
    try {
      // Verzameling "instellingen", één document per aandeel, met de ISIN als naam
      await setDoc(
        doc(db, "instellingen", gevonden.isin),
        {
          ticker: gevonden.ticker,
          naam: gevonden.name,
          isin: gevonden.isin,
          valuta: gevonden.currency,
        },
        { merge: true } // bestaande velden (later: je doelen) blijven staan
      );
      resultaat.textContent = gevonden.name + " is opgeslagen.";
      toevoegKnop.hidden = true;
      verkeerdKnop.hidden = true;
    } catch (fout) {
      console.error(fout);
      resultaat.textContent = "Opslaan mislukt.";
    }
  });