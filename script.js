// PharmaGest - Fonctionnement de l'application

// 1. Charger les données sauvegardées
let medicaments = JSON.parse(localStorage.getItem("medicaments")) || [];
let ventes = JSON.parse(localStorage.getItem("ventes")) || [];
let ordonnances = JSON.parse(localStorage.getItem("ordonnances")) || [];

function sauvegarderDonnees() {
    localStorage.setItem("medicaments", JSON.stringify(medicaments));
    localStorage.setItem("ventes", JSON.stringify(ventes));
    localStorage.setItem("ordonnances", JSON.stringify(ordonnances));
}

function formaterMontant(montant) {
    return Number(montant).toLocaleString("fr-FR") + " FCFA";
}

// 2. Navigation entre les pages
let boutonsMenu = document.querySelectorAll(".menu-btn");
let pages = document.querySelectorAll(".page");
let titres = {
    accueil: "Tableau de bord",
    medicaments: "Médicaments",
    ventes: "Ventes",
    ordonnances: "Ordonnances"
};

function ouvrirPage(nomPage) {
    pages.forEach(page => page.classList.remove("active"));
    boutonsMenu.forEach(bouton => bouton.classList.remove("active"));

    document.getElementById(nomPage).classList.add("active");
    document.querySelector('.menu-btn[data-page="' + nomPage + '"]').classList.add("active");
    document.getElementById("pageTitle").textContent = titres[nomPage];
}

boutonsMenu.forEach(bouton => {
    bouton.addEventListener("click", function() {
        ouvrirPage(this.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(bouton => {
    bouton.addEventListener("click", function() {
        ouvrirPage(this.dataset.go);
    });
});

// 3. Gestion des médicaments : ajout et modification
let formMedicament = document.getElementById("formMedicament");

formMedicament.addEventListener("submit", function(event) {
    event.preventDefault();

    let idModification = document.getElementById("medicamentEditId").value;
    let nom = document.getElementById("nomMedicament").value.trim();
    let prix = Number(document.getElementById("prixMedicament").value);
    let quantite = Number(document.getElementById("quantiteMedicament").value);
    let expiration = document.getElementById("expirationMedicament").value;

    if (nom === "" || prix <= 0 || !Number.isInteger(quantite) || quantite < 0 || expiration === "") {
        alert("Veuillez vérifier les informations saisies.");
        return;
    }

    if (idModification !== "") {
        let medicament = medicaments.find(element => String(element.id) === idModification);
        if (medicament) {
            medicament.nom = nom;
            medicament.prix = prix;
            medicament.quantite = quantite;
            medicament.expiration = expiration;
        }
        alert("Médicament modifié avec succès.");
    } else {
        let nouveauMedicament = {
            id: Date.now(),
            nom: nom,
            prix: prix,
            quantite: quantite,
            expiration: expiration
        };
        medicaments.push(nouveauMedicament);
        alert("Médicament ajouté avec succès.");
    }

    sauvegarderDonnees();
    formMedicament.reset();
    annulerModification();
    actualiserApplication();
});

function preparerModification(id) {
    let medicament = medicaments.find(element => element.id === id);
    if (!medicament) return;

    document.getElementById("medicamentEditId").value = medicament.id;
    document.getElementById("nomMedicament").value = medicament.nom;
    document.getElementById("prixMedicament").value = medicament.prix;
    document.getElementById("quantiteMedicament").value = medicament.quantite;
    document.getElementById("expirationMedicament").value = medicament.expiration;
    document.getElementById("medicamentFormTitle").textContent = "Modifier un médicament";
    document.getElementById("medicamentSubmit").textContent = "Enregistrer les modifications";
    document.getElementById("cancelEdit").hidden = false;
    document.getElementById("nomMedicament").focus();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function annulerModification() {
    document.getElementById("medicamentEditId").value = "";
    document.getElementById("medicamentFormTitle").textContent = "Ajouter un médicament";
    document.getElementById("medicamentSubmit").textContent = "Enregistrer le médicament";
    document.getElementById("cancelEdit").hidden = true;
}

document.getElementById("cancelEdit").addEventListener("click", function() {
    formMedicament.reset();
    annulerModification();
});

function supprimerMedicament(id) {
    let dejaVendu = ventes.some(vente => vente.medicamentId === id);
    if (dejaVendu) {
        alert("Ce médicament apparaît dans l'historique des ventes. Il ne peut pas être supprimé.");
        return;
    }
    if (confirm("Voulez-vous vraiment supprimer ce médicament ?")) {
        medicaments = medicaments.filter(element => element.id !== id);
        sauvegarderDonnees();
        actualiserApplication();
    }
}

function afficherMedicaments(liste = medicaments) {
    let tableau = document.getElementById("listeMedicaments");
    tableau.innerHTML = "";

    liste.forEach(medicament => {
        let ligne = document.createElement("tr");

        let nom = document.createElement("td");
        nom.textContent = medicament.nom;

        let prix = document.createElement("td");
        prix.textContent = formaterMontant(medicament.prix);

        let stock = document.createElement("td");
        stock.textContent = medicament.quantite + " unité(s)";
        stock.className = medicament.quantite <= 5 ? "stock-low" : "stock-ok";

        let expiration = document.createElement("td");
        expiration.textContent = medicament.expiration;

        let actions = document.createElement("td");
        let modifier = document.createElement("button");
        modifier.textContent = "Modifier";
        modifier.className = "small-btn edit-btn";
        modifier.addEventListener("click", () => preparerModification(medicament.id));

        let supprimer = document.createElement("button");
        supprimer.textContent = "Supprimer";
        supprimer.className = "small-btn delete-btn";
        supprimer.addEventListener("click", () => supprimerMedicament(medicament.id));

        actions.append(modifier, supprimer);
        ligne.append(nom, prix, stock, expiration, actions);
        tableau.appendChild(ligne);
    });

    document.getElementById("emptyMedicaments").hidden = liste.length > 0;
    document.getElementById("medicamentCount").textContent =
        liste.length + (liste.length > 1 ? " produits affichés" : " produit affiché");
}

// 4. Recherche des médicaments
document.getElementById("rechercheMedicament").addEventListener("input", function() {
    let recherche = this.value.toLowerCase().trim();
    let resultats = medicaments.filter(medicament =>
        medicament.nom.toLowerCase().includes(recherche)
    );
    afficherMedicaments(resultats);
});

// 5. Mettre à jour les listes déroulantes
function actualiserListesMedicaments() {
    let selectVente = document.getElementById("medicamentVente");
    let selectOrdonnance = document.getElementById("medicamentOrdonnance");

    selectVente.innerHTML = '<option value="">Sélectionner un médicament</option>';
    selectOrdonnance.innerHTML = '<option value="">Sélectionner un médicament</option>';

    medicaments.forEach(medicament => {
        let optionVente = document.createElement("option");
        optionVente.value = medicament.id;
        optionVente.textContent = medicament.nom + " (stock : " + medicament.quantite + ")";
        selectVente.appendChild(optionVente);

        let optionOrdonnance = document.createElement("option");
        optionOrdonnance.value = medicament.id;
        optionOrdonnance.textContent = medicament.nom;
        selectOrdonnance.appendChild(optionOrdonnance);
    });
}

// 6. Informations sur le médicament choisi pour une vente
function afficherInfoVente() {
    let id = Number(document.getElementById("medicamentVente").value);
    let medicament = medicaments.find(element => element.id === id);
    let zone = document.getElementById("saleInfo");

    if (!medicament) {
        zone.textContent = "Sélectionnez un médicament pour voir son prix et son stock.";
    } else {
        zone.textContent = "Prix unitaire : " + formaterMontant(medicament.prix) +
            " | Stock disponible : " + medicament.quantite;
    }
}
document.getElementById("medicamentVente").addEventListener("change", afficherInfoVente);

// 7. Enregistrer une vente
document.getElementById("formVente").addEventListener("submit", function(event) {
    event.preventDefault();

    let id = Number(document.getElementById("medicamentVente").value);
    let quantite = Number(document.getElementById("quantiteVente").value);
    let medicament = medicaments.find(element => element.id === id);

    if (!medicament || !Number.isInteger(quantite) || quantite <= 0) {
        alert("Choisissez un médicament et indiquez une quantité valide.");
        return;
    }
    if (quantite > medicament.quantite) {
        alert("Stock insuffisant. Quantité disponible : " + medicament.quantite);
        return;
    }

    let nouvelleVente = {
        id: Date.now(),
        medicamentId: medicament.id,
        nom: medicament.nom,
        quantite: quantite,
        prixUnitaire: medicament.prix,
        montantTotal: medicament.prix * quantite,
        date: new Date().toLocaleDateString("fr-FR")
    };

    ventes.push(nouvelleVente);
    medicament.quantite -= quantite;

    sauvegarderDonnees();
    this.reset();
    actualiserApplication();
    afficherInfoVente();
    alert("Vente enregistrée. Le stock a été mis à jour.");
});

function afficherVentes() {
    let tableau = document.getElementById("listeVentes");
    tableau.innerHTML = "";

    ventes.forEach(vente => {
        let ligne = document.createElement("tr");
        [vente.nom, vente.quantite, formaterMontant(vente.prixUnitaire),
            formaterMontant(vente.montantTotal), vente.date].forEach(valeur => {
            let cellule = document.createElement("td");
            cellule.textContent = valeur;
            ligne.appendChild(cellule);
        });
        tableau.appendChild(ligne);
    });

    document.getElementById("emptyVentes").hidden = ventes.length > 0;
}

// 8. Enregistrer une ordonnance
document.getElementById("formOrdonnance").addEventListener("submit", function(event) {
    event.preventDefault();

    let patient = document.getElementById("nomPatient").value.trim();
    let date = document.getElementById("dateOrdonnance").value;
    let id = Number(document.getElementById("medicamentOrdonnance").value);
    let quantite = Number(document.getElementById("quantiteOrdonnance").value);
    let medicament = medicaments.find(element => element.id === id);

    if (patient === "" || date === "" || !medicament ||
        !Number.isInteger(quantite) || quantite <= 0) {
        alert("Veuillez remplir correctement tous les champs.");
        return;
    }

    let nouvelleOrdonnance = {
        id: Date.now(),
        patient: patient,
        date: date,
        medicaments: [{
            medicamentId: medicament.id,
            nom: medicament.nom,
            quantite: quantite
        }]
    };

    ordonnances.push(nouvelleOrdonnance);
    sauvegarderDonnees();
    this.reset();
    afficherOrdonnances();
    alert("Ordonnance enregistrée avec succès.");
});

function afficherOrdonnances() {
    let tableau = document.getElementById("listeOrdonnances");
    tableau.innerHTML = "";

    ordonnances.forEach(ordonnance => {
        ordonnance.medicaments.forEach(medicament => {
            let ligne = document.createElement("tr");
            [ordonnance.patient, ordonnance.date, medicament.nom, medicament.quantite].forEach(valeur => {
                let cellule = document.createElement("td");
                cellule.textContent = valeur;
                ligne.appendChild(cellule);
            });
            tableau.appendChild(ligne);
        });
    });

    document.getElementById("emptyOrdonnances").hidden = ordonnances.length > 0;
}

// 9. Tableau de bord et alertes
function actualiserTableauBord() {
    document.getElementById("totalMedicaments").textContent = medicaments.length;
    document.getElementById("totalVentes").textContent = ventes.length;

    let chiffreAffaires = ventes.reduce((total, vente) => total + vente.montantTotal, 0);
    document.getElementById("chiffreAffaires").textContent = formaterMontant(chiffreAffaires);
}

function afficherAlertesStock() {
    let zone = document.getElementById("alertesStock");
    zone.innerHTML = "";

    let faibles = medicaments.filter(medicament => medicament.quantite <= 5);

    if (faibles.length === 0) {
        zone.textContent = "Aucun médicament en stock faible.";
        zone.className = "alerts-empty";
        return;
    }

    zone.className = "";
    faibles.forEach(medicament => {
        let message = document.createElement("div");
        message.className = "alert-item";
        message.textContent = medicament.nom + " : il reste " + medicament.quantite + " unité(s).";
        zone.appendChild(message);
    });
}

// 10. Actualisation générale
function actualiserApplication() {
    afficherMedicaments();
    afficherVentes();
    afficherOrdonnances();
    actualiserListesMedicaments();
    actualiserTableauBord();
    afficherAlertesStock();
    afficherInfoVente();
}

// Afficher la date du jour
document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

// Chargement initial
actualiserApplication();
