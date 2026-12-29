import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore, doc, getDoc, getDocs, where, setDoc, updateDoc, deleteDoc, collection, query, orderBy, onSnapshot }
  from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
import { zwakkeJaren, doelprijs, afstandTotDoel, peTabel, peKleur, mediaan, huidigePe } from "./berekeningen.js";
import { maakBandgrafiek } from "./grafiek.js";

const auth = getAuth(app);

const zoekForm = document.getElementById("zoek-form");
const tickerVeld = document.getElementById("ticker");
const resultaat = document.getElementById("zoek-resultaat");
const verkeerdKnop = document.getElementById("verkeerd");
const db = getFirestore(app);
const toevoegKnop = document.getElementById("toevoegen");
let gevonden = null; // het laatst gevonden bedrijf onthouden

// Maakt van de tekst in een veld een getal. Leeg veld = null (geen multiple)
function leesGetal(veld) {
    const tekst = veld.value.trim().replace(",", "."); // 22,5 wordt 22.5
    return tekst === "" ? null : Number(tekst);
  }

// Bv. "Koop 140.00 (+3.4%)"
function doelRegel(naam, multiple, eps, koers) {
    if (multiple == null) return naam + " –"; // nog geen multiple ingesteld
    if (eps == null || eps <= 0) return naam + " – (geen positieve winst)";
  
    const doel = doelprijs(multiple, eps);
    const procent = afstandTotDoel(koers, doel, naam) * 100;
    return naam + " " + doel.toFixed(2) + " (" + procent.toFixed(1) + "%)";
}

// Toont een streepje als er geen waarde is
function toon(waarde, maakTekst) {
    return waarde == null ? "–" : maakTekst(waarde);
  }

  // Groei tegenover het jaar ervoor, in procenten
function groei(nu, vorig) {
    // Vanaf 0 of een verlies is een percentage niet zinvol
    if (nu == null || vorig == null || vorig <= 0) return "–";
    return ((nu / vorig - 1) * 100).toFixed(1) + "%";
  }
  
  // Bouwt de tabel met één rij per jaar
  function maakJaartabel(jaren, koers, aantal) {
        const tabel = document.createElement("table");
    tabel.className = "jaartabel";
  
    // thead = de bovenste rij met titels
    const titelRij = tabel.createTHead().insertRow();
    for (const titel of ["Jaar", "Omzet (mln)", "Groei", "Winst/aandeel", "Groei", "Laag", "Hoog", "PE Low", "PE High", "Fwd PE Low", "Fwd PE High"]) {
      const cel = document.createElement("th");
      cel.textContent = titel;
      titelRij.append(cel);
    }
  
     // De jaren waarin de groeiregel breekt (dezelfde regel als voor het "!")
  const redenen = zwakkeJaren(jaren, new Date().getFullYear());
  const zwak = new Set(redenen.map((r) => r.jaar));

  const romp = tabel.createTBody();
  const metPe = kiesPeriode(peTabel(jaren), aantal);
  
  for (const j of metPe) {
        const vorig = jaren.find((v) => v.jaar === j.jaar - 1); // bestaat niet altijd
    const rij = romp.insertRow();
    if (j.schatting) rij.classList.add("schatting");
    if (zwak.has(j.jaar)) rij.classList.add("breekt");

    const waarden = [
      j.jaar + (j.schatting ? "e" : "") + (zwak.has(j.jaar) ? " !" : ""),
      toon(j.omzet, (w) => Math.round(w).toLocaleString("nl-BE")), // al in miljoenen
            groei(j.omzet, vorig?.omzet), // ?. = alleen als vorig bestaat
      toon(j.eps, (w) => w.toFixed(2)),
      groei(j.eps, vorig?.eps),
      toon(j.laag, (w) => w.toFixed(2)),
      toon(j.hoog, (w) => w.toFixed(2)),
    ];
    for (const waarde of waarden) {
        rij.insertCell().textContent = waarde;
      }
    for (const veld of ["peLaag", "peHoog", "fwdPeLaag", "fwdPeHoog"]) {
        const cel = rij.insertCell();
        cel.textContent = toon(j[veld], (w) => w.toFixed(1));
        // Vergelijk met alle jaren in dezelfde kolom
        const kleur = peKleur(j[veld], metPe.map((r) => r[veld]));
        if (kleur) cel.classList.add(kleur);
      }
  }

    // tfoot = de onderste rijen van de tabel
    const voet = tabel.createTFoot();
    const velden = ["peLaag", "peHoog", "fwdPeLaag", "fwdPeHoog"];
    const maakPe = (w) => toon(w, (x) => x.toFixed(1));
  
    const samenvattingen = [
      ["Minimum", (getallen) => Math.min(...getallen)],
      ["Mediaan", mediaan],
      ["Maximum", (getallen) => Math.max(...getallen)],
    ];
  
    for (const [naam, bereken] of samenvattingen) {
      const rij = voet.insertRow();
      const label = rij.insertCell();
      label.textContent = naam;
      label.colSpan = 7; // dit vakje is 7 kolommen breed
  
      for (const veld of velden) {
        // Alleen de jaren die een waarde hebben
        const getallen = metPe.map((r) => r[veld]).filter((w) => w !== null);
        rij.insertCell().textContent = maakPe(getallen.length ? bereken(getallen) : null);
      }
    }
  
    // De rij "Nu": PE en Fwd PE aan de huidige koers
    const nu = koers == null
      ? { pe: null, fwdPe: null }
      : huidigePe(koers, jaren, new Date().getFullYear());
  
    const nuRij = voet.insertRow();
    const nuLabel = nuRij.insertCell();
    nuLabel.textContent = "Nu";
    nuLabel.colSpan = 7;
  
    for (const waarde of [nu.pe, nu.fwdPe]) {
      const cel = nuRij.insertCell();
      cel.textContent = maakPe(waarde);
      cel.colSpan = 2; // onder PE Low + High, en onder Fwd PE Low + High
    }

    return tabel;
  }

  const periodes = new Map(); // per ISIN het gekozen aantal jaren

  // Houdt enkel de laatste jaren over (verwachtingsjaren blijven altijd)
  function kiesPeriode(tabel, aantal) {
    const ditJaar = new Date().getFullYear();
    return tabel.filter((j) => j.jaar >= ditJaar - aantal);
  }
  
  // Knoppen, jaartabel en grafiek samen in één blok
  function maakVerdieping(isin, jaren, koers) {
    const blok = document.createElement("div");
  
    function teken() {
      const aantal = periodes.get(isin) ?? 10; // nog niets gekozen = 10
      blok.textContent = ""; // leegmaken en opnieuw opbouwen
  
      const keuze = document.createElement("div");
      keuze.className = "periode";
      // Infinity = oneindig, dus geen enkel jaar valt weg
      for (const [naam, waarde] of [["5 jaar", 5], ["10 jaar", 10], ["15 jaar", 15], ["Alles", Infinity]]) {
        const knop = document.createElement("button");
        knop.type = "button";
        knop.textContent = naam;
        knop.disabled = waarde === aantal; // zo zie je wat aanstaat
        knop.addEventListener("click", () => {
          periodes.set(isin, waarde);
          teken();
        });
        keuze.append(knop);
      }
  
      blok.append(
        keuze,
        details.append(maakVerdieping(document_.id, gegevens.jaren || [], gegevens.laatste?.koers));
      );
    }
  
    teken();
    return blok;
  }

const bezig = new Set(); // aandelen die nu worden opgehaald

// Legt de nieuwe jaren over de oude, alleen voor de onderdelen die gelukt zijn
function voegBij(oudeJaren, nieuweJaren, status) {
    const perJaar = {};
    for (const oud of oudeJaren) perJaar[oud.jaar] = { ...oud }; // ... maakt een kopie
  
    for (const nieuw of nieuweJaren) {
      if (!perJaar[nieuw.jaar]) perJaar[nieuw.jaar] = { ...nieuw };
      const v = perJaar[nieuw.jaar];
      if (status.cijfers) {
        v.schatting = nieuw.schatting;
        v.omzet = nieuw.omzet;
        v.eps = nieuw.eps;
      }
      if (status.koersen) {
        v.laag = nieuw.laag;
        v.hoog = nieuw.hoog;
      }
    }
    return Object.values(perJaar).sort((a, b) => a.jaar - b.jaar);
  }

  let rij = Promise.resolve(); // de wachtrij, in het begin leeg

  // Zet een aandeel achteraan in de rij
  function verversGegevens(document_) {
    if (bezig.has(document_.id)) return; // staat al in de rij
    bezig.add(document_.id);
    rij = rij.then(() => haalOp(document_)); // start pas als de vorige klaar is
  }
  
  async function haalOp(document_) {
    const ticker = document_.data().ticker;

    // Datum van 7 dagen geleden, als tekst zoals "2026-12-20"
const weekGeleden = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toLocaleDateString("sv-SE");
const laatsteKeer = document_.data().cijfersOpgehaald; // bestaat nog niet bij de eerste keer
let cijfersNodig = !laatsteKeer || laatsteKeer <= weekGeleden;

  try {
    if (cijfersNodig) {
        // Alle aandelen waarvan de cijfers vandaag al zijn opgehaald
        const vandaag = new Date().toLocaleDateString("sv-SE");
        const alGedaan = await getDocs(
          query(collection(db, "instellingen"), where("cijfersOpgehaald", "==", vandaag))
        );
        if (alGedaan.size >= 10) cijfersNodig = false; // morgen weer een kans
          }
      console.log(ticker, cijfersNodig ? "met cijfers" : "alleen koersen");
    const token = await auth.currentUser.getIdToken();
    const extra = cijfersNodig ? "" : "&cijfers=nee";
    const antwoord = await fetch("/api/gegevens?isin=" + document_.id + extra, {
      headers: { Authorization: "Bearer " + token },
    });
    if (!antwoord.ok) throw new Error("status " + antwoord.status);
    const gegevens = await antwoord.json();

    const jaarRef = doc(db, "jaargegevens", document_.id);
    const oud = (await getDoc(jaarRef)).data() || {}; // leeg bij een nieuw aandeel

    await setDoc(jaarRef, {
      jaren: voegBij(oud.jaren || [], gegevens.jaren, gegevens.status),
      laatste: gegevens.status.koersen ? gegevens.laatste : oud.laatste || null,
    });

    await updateDoc(document_.ref, {
      opgehaald: new Date().toLocaleDateString("sv-SE"),
      status: gegevens.status, // nodig voor "Opnieuw proberen"
    });

    if (gegevens.status.cijfers === true) {
        await updateDoc(document_.ref, {
          cijfersOpgehaald: new Date().toLocaleDateString("sv-SE"),
        });
      }

    console.log(ticker, "opgeslagen");
  } catch (fout) {
    console.error(ticker, fout);
  } finally {
    bezig.delete(document_.id);
  }
}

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

  const lijstElement = document.getElementById("lijst");
let stopLuisteren = null;

const openRijen = new Set(); // ISIN's van de rijen die openstaan

const geprobeerd = new Set(); // TIJDELIJK: elk aandeel maar één keer proberen

// Elke filternaam met zijn knop
const knoppen = {
    alle: document.getElementById("filter-alle"),
    zwak: document.getElementById("filter-zwak"),
    goed: document.getElementById("filter-goed"),
    koop: document.getElementById("filter-koop"),
    verkoop: document.getElementById("filter-verkoop"),
  };
  let filter = "alle"; // welk filter staat aan?
  
  // Verbergt de rijen die niet bij het filter horen
  function pasFilterToe() {
    for (const rij of lijstElement.children) {
      // rij.dataset[filter] is bv. rij.dataset.zwak
      rij.hidden = filter !== "alle" && rij.dataset[filter] !== "ja";
    }
    // De gekozen knop is niet aanklikbaar, zo zie je welk filter aanstaat
    for (const [naam, knop] of Object.entries(knoppen)) {
      knop.disabled = naam === filter;
    }
  }
  
  // Elke knop zet zijn eigen filter aan
  for (const [naam, knop] of Object.entries(knoppen)) {
    knop.addEventListener("click", () => {
      filter = naam;
      pasFilterToe();
    });
  }

onAuthStateChanged(auth, (gebruiker) => {
  // Bij uitloggen: niet meer luisteren en de lijst leegmaken
  if (stopLuisteren) stopLuisteren();
  stopLuisteren = null;
  lijstElement.textContent = "";
  if (!gebruiker) return;

  const vraag = query(collection(db, "instellingen"), orderBy("ticker"));

  stopLuisteren = onSnapshot(vraag, (momentopname) => {
    lijstElement.textContent = ""; // lijst opnieuw opbouwen

    momentopname.forEach((document_) => {
        const aandeel = document_.data();
        const regel = document.createElement("li");
      
        // Altijd zichtbaar: ticker, naam en koers
        const kop = document.createElement("div");
        kop.style.cursor = "pointer";
        const tickerTekst = document.createElement("strong");
        tickerTekst.textContent = aandeel.ticker;
        const naamTekst = document.createElement("div");
        naamTekst.textContent = aandeel.naam;
        const koersTekst = document.createElement("div");
        kop.append(tickerTekst, naamTekst, koersTekst);

        const doelTekst = document.createElement("div");
kop.append(doelTekst);

// Koop en verkoop apart, zodat ze later elk een kolom krijgen
const koopTekst = document.createElement("span");
const scheiding = document.createElement("span");
const verkoopTekst = document.createElement("span");
koopTekst.className = "koop";
scheiding.className = "scheiding";
verkoopTekst.className = "verkoop";
doelTekst.append(koopTekst, scheiding, verkoopTekst);



        // Het uitroepteken naast de ticker, leeg zolang er niets te melden is
const signaal = document.createElement("strong");
tickerTekst.after(signaal);

// Label KOOP of VERKOOP, leeg zolang geen doel bereikt is
const labelTekst = document.createElement("strong");
signaal.after(labelTekst);

// Pijltje dat Yahoo Finance opent in een nieuw tabblad
const yahooLink = document.createElement("a");
yahooLink.textContent = " ↗";
yahooLink.href = "https://finance.yahoo.com/quote/" + encodeURIComponent(aandeel.ticker);
yahooLink.target = "_blank";
yahooLink.rel = "noopener";
// Voorkomt dat de rij tegelijk open- of dichtklapt
yahooLink.addEventListener("click", (event) => event.stopPropagation());
tickerTekst.after(yahooLink);

// Een span is een onzichtbaar doosje dat gewoon op dezelfde regel blijft
const tickerBlok = document.createElement("span");
tickerBlok.append(tickerTekst, yahooLink);
const signaalBlok = document.createElement("span");
signaalBlok.append(signaal, labelTekst);
kop.prepend(tickerBlok, signaalBlok); // prepend = vooraan zetten

// Een class is een naamkaartje waarmee CSS het element kan vinden
kop.className = "kop";
tickerBlok.className = "ticker";
signaalBlok.className = "signaal";
naamTekst.className = "naam";
koersTekst.className = "koers";
doelTekst.className = "doelen";
      
        // Alleen zichtbaar als de rij openstaat
        const details = document.createElement("div");
        details.hidden = !openRijen.has(document_.id);

        const redenTekst = document.createElement("div");
details.append(redenTekst);

// Notitie: een tekstvak met meerdere regels
const notitieVeld = document.createElement("textarea");
notitieVeld.placeholder = "Notitie";
notitieVeld.rows = 3;
notitieVeld.value = aandeel.notitie || "";

const notitieKnop = document.createElement("button");
notitieKnop.type = "button";
notitieKnop.textContent = "Bewaar notitie";
notitieKnop.addEventListener("click", async () => {
  try {
    await updateDoc(document_.ref, { notitie: notitieVeld.value.trim() });
  } catch (fout) {
    console.error(fout);
    alert("Bewaren mislukt.");
  }
});

const notitieBlok = document.createElement("div");
notitieBlok.append(notitieVeld, notitieKnop);
details.append(notitieBlok);

// Mijn multiples
const koopVeld = document.createElement("input");
koopVeld.placeholder = "Koopmultiple";
koopVeld.inputMode = "decimal"; // cijfertoetsenbord op de gsm
koopVeld.value = aandeel.koopMultiple ?? "";

const verkoopVeld = document.createElement("input");
verkoopVeld.placeholder = "Verkoopmultiple";
verkoopVeld.inputMode = "decimal";
verkoopVeld.value = aandeel.verkoopMultiple ?? "";

// Keuzelijst: op welke winst rekenen de doelen?
const basisKeuze = document.createElement("select");
basisKeuze.append(
  new Option("Winst volgend jaar", "volgend"),
  new Option("Winst dit jaar", "huidig")
);
basisKeuze.value = aandeel.epsBasis || "volgend";

const doelKnop = document.createElement("button");
doelKnop.type = "button";
doelKnop.textContent = "Bewaar multiples";
doelKnop.addEventListener("click", async () => {
  const koop = leesGetal(koopVeld);
  const verkoop = leesGetal(verkoopVeld);

  // Alleen leeg of een getal boven 0 is geldig
  const geldig = (getal) => getal === null || getal > 0;
  if (!geldig(koop) || !geldig(verkoop)) {
    alert("Vul een getal boven 0 in, of laat het veld leeg.");
    return;
  }

  try {
    await updateDoc(document_.ref, {
      koopMultiple: koop,
      verkoopMultiple: verkoop,
      epsBasis: basisKeuze.value,
    });
  } catch (fout) {
    console.error(fout);
    alert("Bewaren mislukt.");
  }
});

const doelBlok = document.createElement("div");
doelBlok.append(koopVeld, verkoopVeld, basisKeuze, doelKnop);
details.append(doelBlok);

// Optionele GuruFocus-code, bij de instellingen van het aandeel
const codeVeld = document.createElement("input");
codeVeld.placeholder = "GuruFocus-code (optioneel)";
codeVeld.value = aandeel.gurufocus || "";

const bewaarKnop = document.createElement("button");
bewaarKnop.type = "button";
bewaarKnop.textContent = "Bewaar";
bewaarKnop.addEventListener("click", async () => {
  try {
    await updateDoc(document_.ref, {
      gurufocus: codeVeld.value.trim().toUpperCase(),
    });
  } catch (fout) {
    console.error(fout);
    alert("Bewaren mislukt.");
  }
});

const altmanKnop = document.createElement("button");
altmanKnop.type = "button";
altmanKnop.textContent = "Check Altman Z";
altmanKnop.addEventListener("click", () => {
  const code = aandeel.gurufocus || aandeel.ticker; // leeg veld: ticker gebruiken
  window.open(
    "https://www.gurufocus.com/term/zscore/" + encodeURIComponent(code).replace("%3A", ":"),
    "_blank",
    "noopener"
  );
});

const altmanBlok = document.createElement("div");
altmanBlok.append(codeVeld, bewaarKnop, altmanKnop);
details.append(altmanBlok);


const bijgewerktTekst = document.createElement("div");
bijgewerktTekst.textContent = "Laatst bijgewerkt: " + (aandeel.opgehaald || "nog niet");
details.append(bijgewerktTekst);
      
        kop.addEventListener("click", () => {
          details.hidden = !details.hidden;
          // Onthouden, want de lijst wordt bij elke wijziging opnieuw opgebouwd
          if (details.hidden) openRijen.delete(document_.id);
          else openRijen.add(document_.id);
        });
      
        getDoc(doc(db, "jaargegevens", document_.id))
  .then((jaarDoc) => {
    const gegevens = jaarDoc.data();
    const laatste = gegevens?.laatste;
    koersTekst.textContent = laatste
      ? laatste.koers.toFixed(2) + " " + aandeel.valuta + " (" + laatste.datum + ")"
      : "nog geen koers";

    if (!gegevens) return; // nog niets opgehaald, dus nog niet oordelen

    details.append(maakJaartabel(gegevens.jaren || [], gegevens.laatste?.koers));
    details.append(maakBandgrafiek(peTabel(gegevens.jaren || [])));

    if (laatste) {
        // Op welke winst rekenen we: dit jaar of volgend jaar?
        const ditJaar = new Date().getFullYear();
        const doelJaar = aandeel.epsBasis === "huidig" ? ditJaar : ditJaar + 1;
        const eps = (gegevens.jaren || []).find((j) => j.jaar === doelJaar)?.eps;
      
        koopTekst.textContent = doelRegel("Koop", aandeel.koopMultiple, eps, laatste.koers);
scheiding.textContent = " · ";
verkoopTekst.textContent = doelRegel("Verkoop", aandeel.verkoopMultiple, eps, laatste.koers);


          if (eps > 0) { // zonder positieve winst is er geen doel
            const labels = [];
            if (aandeel.koopMultiple != null && laatste.koers <= doelprijs(aandeel.koopMultiple, eps)) {
              labels.push("KOOP");
            }
            if (aandeel.verkoopMultiple != null && laatste.koers >= doelprijs(aandeel.verkoopMultiple, eps)) {
              labels.push("VERKOOP");
            }
            if (labels.length > 0) {
                labelTekst.textContent = " [" + labels.join(" ") + "]";
              }
              // Onthouden voor de filters
              if (labels.includes("KOOP")) regel.dataset.koop = "ja";
              if (labels.includes("VERKOOP")) regel.dataset.verkoop = "ja";
              pasFilterToe();
          }
      }

    const redenen = zwakkeJaren(gegevens.jaren || [], new Date().getFullYear());
    if (redenen.length === 0) {
        regel.dataset.goed = "ja"; // beoordeeld en in orde
        pasFilterToe();
        return;
      }
    signaal.textContent = " !";
    regel.dataset.zwak = "ja";
    pasFilterToe();    for (const reden of redenen) {
      const lijn = document.createElement("div");
      lijn.textContent = "! " + reden.jaar + ": " + reden.wat;
      redenTekst.append(lijn);
    }
  })
  .catch((fout) => console.error(fout));
      
        const dataKnop = document.createElement("button");
        dataKnop.type = "button";
        dataKnop.textContent = "Gegevens";
        dataKnop.addEventListener("click", () => verversGegevens(document_));
        details.append(dataKnop);
      
        // status bestaat pas na een ophaalronde
        const status = aandeel.status;
        if (status && (status.cijfers === false || !status.koersen)) {
          const mist = [];
          if (status.cijfers === false) mist.push("cijfers");
          if (!status.koersen) mist.push("koersen");
      
          const opnieuwKnop = document.createElement("button");
          opnieuwKnop.type = "button";
          opnieuwKnop.textContent = "Opnieuw proberen";
          opnieuwKnop.addEventListener("click", () => verversGegevens(document_));
          details.append(" Mislukt: " + mist.join(" en ") + " ", opnieuwKnop);
        }
      
        const wisKnop = document.createElement("button");
        wisKnop.type = "button";
        wisKnop.textContent = "Verwijderen";
        wisKnop.addEventListener("click", async () => {
          if (!confirm(aandeel.naam + " verwijderen?")) return;
          try {
            // Eerst de cijfers wissen, dan het aandeel zelf
            await deleteDoc(doc(db, "jaargegevens", document_.id));
            await deleteDoc(document_.ref);
          } catch (fout) {
            console.error(fout);
            alert("Verwijderen mislukt.");
          }
        });
        details.append(" ", wisKnop);
      
       // TIJDELIJK: ook ophalen als er nog nooit cijfers binnenkwamen
const zonderCijfers = !aandeel.cijfersOpgehaald && !geprobeerd.has(document_.id);
if (aandeel.opgehaald !== new Date().toLocaleDateString("sv-SE") || zonderCijfers) {
  geprobeerd.add(document_.id);
  verversGegevens(document_);
}
      
        regel.append(kop, details);
        regel.hidden = filter !== "alle"; // verborgen tot blijkt dat de rij bij het filter hoort
                lijstElement.appendChild(regel);
      });

  }, (fout) => {
    console.error(fout);
    lijstElement.textContent = "Lijst laden mislukt.";
  });
});