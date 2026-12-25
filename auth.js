import { app } from "./firebase-config.js";
import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut }
  from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";

const auth = getAuth(app);
const loginScherm = document.getElementById("login-scherm");
const appScherm = document.getElementById("app-scherm");
const foutmelding = document.getElementById("foutmelding");

// Draait bij het openen en telkens als je in- of uitlogt
onAuthStateChanged(auth, (gebruiker) => {
  loginScherm.hidden = gebruiker !== null;
  appScherm.hidden = gebruiker === null;
});

document.getElementById("login-form").addEventListener("submit", async (event) => {
  event.preventDefault(); // anders herlaadt de pagina
  foutmelding.textContent = "";
  const email = document.getElementById("email").value;
  const wachtwoord = document.getElementById("wachtwoord").value;

  try {
    await signInWithEmailAndPassword(auth, email, wachtwoord);
    event.target.reset(); // velden leegmaken
  } catch (fout) {
    console.error(fout.code);
    foutmelding.textContent = "Inloggen mislukt.";
  }
});

document.getElementById("uitloggen").addEventListener("click", () => signOut(auth));