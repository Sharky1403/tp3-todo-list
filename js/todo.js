// TP3 · Partie B : la liste de tâches
// Votre code ici


const bienvenue = document.querySelector("#bienvenue");

const urlParams = new URLSearchParams(window.location.search);
const username = urlParams.get("username");

if (!username) {
    window.location.href = "login.html";
} else {
    bienvenue.textContent = `Bienvenue, ${username} !`;
}


const formulaire = document.querySelector("#form-tache");
const nouvelleTache = document.querySelector("#nouvelle-tache");
const message = document.querySelector("#message");
const chargement = document.querySelector("#chargement");
const liste = document.querySelector("#liste");
const compteur = document.querySelector("#compteur");


let taches = [];

let filtreActuel = "toutes";



async function chargerTaches() {

    try {

        const reponse = await fetch("data/taches.json");

        if (!reponse.ok) {
            throw new Error("Erreur de chargement");
        }

        taches = await reponse.json();

        afficherTaches();

    } catch (erreur) {

        message.textContent = "Impossible de charger les tâches.";
        message.classList.add("erreur");

    } finally {

        chargement.hidden = true;

    }
}



function afficherTaches() {

    liste.innerHTML = "";

    const tachesFiltrees = taches
        .map((tache, index) => ({ ...tache, index }))
        .filter(tache => {

            if (filtreActuel === "afaire") {
                return !tache.terminee;
            }

            if (filtreActuel === "terminees") {
                return tache.terminee;
            }

            return true;

        });

    tachesFiltrees.forEach(tache => {

        const li = document.createElement("li");

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.checked = tache.terminee;
        checkbox.dataset.index = tache.index;

        const span = document.createElement("span");

        span.textContent = tache.texte;

        if (tache.terminee) {
            li.classList.add("terminee");
        }

        li.appendChild(checkbox);
        li.appendChild(span);

        liste.appendChild(li);

    });


    const nbTerminees = taches.reduce((total, t) => {
        return total + (t.terminee ? 1 : 0);
    }, 0);

    compteur.textContent =
        `${nbTerminees} tâche(s) terminée(s) sur ${taches.length}`;

}



formulaire.addEventListener("submit", (e) => {

    e.preventDefault();

    const texte = nouvelleTache.value.trim();

    if (texte === "") {
        return;
    }

    const existe = taches.find(tache =>
        tache.texte.toUpperCase() === texte.toUpperCase()
    );

    if (existe) {

        message.textContent = "Cette tâche existe déjà.";
        message.classList.remove("erreur");

    } else {

        taches.push({
            texte: texte,
            terminee: false
        });

        nouvelleTache.value = "";

        afficherTaches();

        message.textContent = "Tâche ajoutée ✔";
        message.classList.remove("erreur");

    }

    setTimeout(() => {
        message.textContent = "";
    }, 2000);

});



liste.addEventListener("change", (e) => {

    if (e.target.type === "checkbox") {

        const index = e.target.dataset.index;

        taches[index].terminee = e.target.checked;

        afficherTaches();

    }

});



const boutonsFiltres = document.querySelectorAll(".filtre");

boutonsFiltres.forEach(bouton => {

    bouton.addEventListener("click", () => {

        filtreActuel = bouton.dataset.filtre;

        boutonsFiltres.forEach(b => {
            b.classList.remove("actif");
        });

        bouton.classList.add("actif");

        afficherTaches();

    });

});


chargerTaches();
