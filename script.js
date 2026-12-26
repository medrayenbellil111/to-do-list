const CLE = "taches";

const formulaire = document.getElementById("formulaire");
const saisie = document.getElementById("saisie");
const erreur = document.getElementById("erreur");
const filtres = document.getElementById("filtres");
const liste = document.getElementById("liste");
const compteur = document.getElementById("compteur");

const progression = document.getElementById("progression");
const message = document.getElementById("message");
const tableau = document.querySelector("main");

document.getElementById("date").textContent = new Date().toLocaleDateString("fr-FR", {
  weekday: "long",
  day: "numeric",
  month: "long"
});

let taches = charger();
let filtre = "toutes";

// Lit les tâches enregistrées (tableau vide si rien ou donnée illisible)
function charger() {
  try {
    return JSON.parse(localStorage.getItem(CLE)) || [];
  } catch {
    return [];
  }
}

function sauvegarder() {
  localStorage.setItem(CLE, JSON.stringify(taches));
}

function creerBouton(texte, classe, action) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.className = classe;
  bouton.addEventListener("click", action);
  return bouton;
}

// Construit l'élément <li> d'une tâche
function creerElement(tache) {
  const li = document.createElement("li");
  li.classList.toggle("terminee", tache.terminee);

  const caseACocher = document.createElement("input");
  caseACocher.type = "checkbox";
  caseACocher.checked = tache.terminee;
  caseACocher.setAttribute("aria-label", "Terminer : " + tache.texte);
  caseACocher.addEventListener("change", () => {
    tache.terminee = caseACocher.checked;
    actualiser();
  });

  const texte = document.createElement("span");
  texte.textContent = tache.texte;

  const modifier = creerBouton("Modifier", "modifier", () => modifierTache(li, tache));
  const supprimer = creerBouton("Supprimer", "supprimer", () => {
    taches = taches.filter((t) => t !== tache);
    actualiser();
  });

  li.append(caseACocher, texte, modifier, supprimer);
  return li;
}

// Remplace le texte par un champ ; Entrée valide, Échap annule
function modifierTache(li, tache) {
  const champ = document.createElement("input");
  champ.type = "text";
  champ.value = tache.texte;
  champ.setAttribute("aria-label", "Modifier la tâche");

  const valider = () => {
    const nouveau = champ.value.trim();
    if (nouveau !== "") {
      tache.texte = nouveau;
    }
    actualiser();
  };

  champ.addEventListener("keydown", (e) => {
    if (e.key === "Enter") valider();
    if (e.key === "Escape") afficher();
  });

  li.querySelector("span").replaceWith(champ);
  li.querySelector(".modifier").replaceWith(creerBouton("OK", "modifier", valider));
  champ.focus();
}

function afficher() {
  const visibles = taches.filter((t) => {
    if (filtre === "actives") return !t.terminee;
    if (filtre === "terminees") return t.terminee;
    return true;
  });
  liste.replaceChildren(...visibles.map(creerElement));

  const restantes = taches.filter((t) => !t.terminee).length;
  compteur.textContent = `Tâches restantes : ${restantes}`;
  afficherProgression(restantes);
}

// Met à jour la barre et le message d'encouragement
function afficherProgression(restantes) {
  const total = taches.length;
  const part = total === 0 ? 0 : (total - restantes) / total;
  progression.value = part;

  if (total === 0) message.textContent = "Le tableau est vide : épinglez une première tâche ✏️";
  else if (part === 1) message.textContent = "Bravo, tout est terminé ! 🎉";
  else if (part >= 0.5) message.textContent = "Plus de la moitié est faite, continuez 💪";
  else message.textContent = "C'est parti, une tâche à la fois 🚀";

  // L'animation de fête se déclenche quand tout est terminé
  tableau.classList.toggle("bravo", part === 1);
}

function actualiser() {
  sauvegarder();
  afficher();
}

// Ajout (bouton ou touche Entrée)
formulaire.addEventListener("submit", (e) => {
  e.preventDefault();
  const texte = saisie.value.trim();
  if (texte === "") {
    erreur.textContent = "Veuillez saisir une tâche.";
    return;
  }
  erreur.textContent = "";
  taches.push({ texte: texte, terminee: false });
  saisie.value = "";
  actualiser();
});

filtres.addEventListener("click", (e) => {
  const bouton = e.target.closest("button");
  if (!bouton) return;
  filtre = bouton.dataset.filtre;
  filtres.querySelectorAll("button").forEach((b) => b.classList.toggle("actif", b === bouton));
  afficher();
});

afficher();
