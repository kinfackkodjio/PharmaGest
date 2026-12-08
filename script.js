
/* =========================================
   1. INITIALISATION DES DONNEES
========================================= */

// Récupération des données sauvegardées.
// Si aucune donnée n'existe, les tableaux sont vides.

let medicaments = JSON.parse(localStorage.getItem("medicaments")) || [];
let ventes = JSON.parse(localStorage.getItem("ventes")) || [];
let ordonnances = JSON.parse(localStorage.getItem("ordonnances")) || [];


/* =========================================
   2. SAUVEGARDE DES DONNEES
========================================= */

function sauvegarderDonnees() {

    localStorage.setItem("medicaments", JSON.stringify(medicaments));

    localStorage.setItem("ventes", JSON.stringify(ventes));

    localStorage.setItem("ordonnances", JSON.stringify(ordonnances));

}


/* =========================================
   3. NAVIGATION ENTRE LES RUBRIQUES
========================================= */

let boutonsMenu = document.querySelectorAll(".menu-btn");
let pages = document.querySelectorAll(".page");

boutonsMenu.forEach(function(bouton) {

    bouton.addEventListener("click", function() {

        // Récupérer le nom de la page demandée
        let nomPage = bouton.getAttribute("data-page");

        // Cacher toutes les pages
        pages.forEach(function(page) {
            page.classList.remove("active");
        });

        // Désactiver tous les boutons
        boutonsMenu.forEach(function(btn) {
            btn.classList.remove("active");
        });

        // Afficher la page sélectionnée
        document.getElementById(nomPage).classList.add("active");

        // Activer le bouton sélectionné
        bouton.classList.add("active");

    });

});


/* =========================================
   4. FONCTION POUR AFFICHER LES MONTANTS
========================================= */

function formaterMontant(montant) {

    return montant.toLocaleString("en-EN") + " FCFA";

}


/* =========================================
   5. GESTION DES MEDICAMENTS
========================================= */

let formMedicament = document.getElementById("formMedicament");

formMedicament.addEventListener("submit", function(event) {

    event.preventDefault();

    // Récupération des valeurs du formulaire
    let nom = document.getElementById("nomMedicament").value.trim();

    let prix = Number(document.getElementById("prixMedicament").value);

    let quantite = Number(document.getElementById("quantiteMedicament").value);

    let expiration = document.getElementById("expirationMedicament").value;

    // Vérification des champs
    if (nom === "" || expiration === "" || prix <= 0 || quantite < 0) {

        alert("Veuillez remplir correctement tous les champs.");

        return;
    }

    // Création d'un objet médicament
    let nouveauMedicament = {

        id: Date.now(),

        nom: nom,

        prix: prix,

        quantite: quantite,

        expiration: expiration

    };

    // Ajout de l'objet dans le tableau
    medicaments.push(nouveauMedicament);

    // Sauvegarde
    sauvegarderDonnees();

    // Actualisation de l'affichage
    afficherMedicaments();

    actualiserApplication();

    // Réinitialisation du formulaire
    formMedicament.reset();

    alert("Médicament ajouté avec succès !");

});


/* =========================================
   6. AFFICHER LA LISTE DES MEDICAMENTS
========================================= */

function afficherMedicaments(liste = medicaments) {

    let tableau = document.getElementById("listeMedicaments");

    tableau.innerHTML = "";

    liste.forEach(function(medicament) {

        let ligne = document.createElement("tr");

        let celluleNom = document.createElement("td");
        celluleNom.textContent = medicament.nom;

        let cellulePrix = document.createElement("td");
        cellulePrix.textContent = formaterMontant(medicament.prix);

        let celluleQuantite = document.createElement("td");
        celluleQuantite.textContent = medicament.quantite;

        let celluleExpiration = document.createElement("td");
        celluleExpiration.textContent = medicament.expiration;

        ligne.appendChild(celluleNom);
        ligne.appendChild(cellulePrix);
        ligne.appendChild(celluleQuantite);
        ligne.appendChild(celluleExpiration);

        tableau.appendChild(ligne);

    });

}


/* =========================================
   7. RECHERCHER UN MEDICAMENT
========================================= */

let rechercheMedicament = document.getElementById("rechercheMedicament");

rechercheMedicament.addEventListener("input", function() {

    let recherche = rechercheMedicament.value.toLowerCase();

    // Filtrer les médicaments selon leur nom
    let resultats = medicaments.filter(function(medicament) {

        return medicament.nom.toLowerCase().includes(recherche);

    });

    afficherMedicaments(resultats);

});


/* =========================================
   8. METTRE A JOUR LES LISTES DEROULANTES
========================================= */

function actualiserListesMedicaments() {

    let selectVente = document.getElementById("medicamentVente");

    let selectOrdonnance = document.getElementById("medicamentOrdonnance");

    selectVente.innerHTML = '<option value="">Choisir un médicament</option>';

    selectOrdonnance.innerHTML = '<option value="">Choisir un médicament</option>';

    medicaments.forEach(function(medicament) {

        let optionVente = document.createElement("option");

        optionVente.value = medicament.id;

        optionVente.textContent = medicament.nom + " (Stock : " + medicament.quantite + ")";

        selectVente.appendChild(optionVente);


        let optionOrdonnance = document.createElement("option");

        optionOrdonnance.value = medicament.id;

        optionOrdonnance.textContent = medicament.nom;

        selectOrdonnance.appendChild(optionOrdonnance);

    });

}


/* =========================================
   9. ENREGISTRER UNE VENTE
========================================= */

let formVente = document.getElementById("formVente");

formVente.addEventListener("submit", function(event) {

    event.preventDefault();

    let medicamentId = document.getElementById("medicamentVente").value;

    let quantite = Number(document.getElementById("quantiteVente").value);

    // Recherche du médicament concerné
    let medicament = medicaments.find(function(element) {

        return String(element.id) === medicamentId;

    });

    // Vérification des informations
    if (!medicament || !Number.isInteger(quantite) || quantite <= 0) {

        alert("Veuillez sélectionner un médicament et une quantité valide.");

        return;
    }

    // Vérifier le stock disponible
    if (quantite > medicament.quantite) {

        alert("Stock insuffisant ! Quantité disponible : " + medicament.quantite);

        return;
    }

    // Calcul du montant total
    let montantTotal = medicament.prix * quantite;

    // Création de l'objet vente
    let nouvelleVente = {

        id: Date.now(),

        medicamentId: medicament.id,

        nom: medicament.nom,

        quantite: quantite,

        prixUnitaire: medicament.prix,

        montantTotal: montantTotal,

        date: new Date().toLocaleDateString("fr-FR")

    };

    // Enregistrer la vente
    ventes.push(nouvelleVente);

    // Déduire la quantité vendue du stock
    medicament.quantite -= quantite;

    // Sauvegarder les modifications
    sauvegarderDonnees();

    // Actualiser les affichages
    afficherVentes();

    afficherMedicaments();

    actualiserApplication();

    formVente.reset();

    alert("Vente enregistrée avec succès !");

});


/* =========================================
   10. AFFICHER LES VENTES
========================================= */

function afficherVentes() {

    let tableau = document.getElementById("listeVentes");

    tableau.innerHTML = "";

    ventes.forEach(function(vente) {

        let ligne = document.createElement("tr");

        ligne.innerHTML = `
            <td>${vente.nom}</td>
            <td>${vente.quantite}</td>
            <td>${formaterMontant(vente.prixUnitaire)}</td>
            <td>${vente.date}</td>
        `;

        tableau.appendChild(ligne);

    });

}


/* =========================================
   11. ENREGISTRER UNE ORDONNANCE
========================================= */

let formOrdonnance = document.getElementById("formOrdonnance");

formOrdonnance.addEventListener("submit", function(event) {

    event.preventDefault();

    let patient = document.getElementById("nomPatient").value.trim();

    let date = document.getElementById("dateOrdonnance").value;

    let medicamentId = document.getElementById("medicamentOrdonnance").value;

    let quantite = Number(document.getElementById("quantiteOrdonnance").value);

    // Recherche du médicament
    let medicament = medicaments.find(function(element) {

        return String(element.id) === medicamentId;

    });

    // Vérification des informations
    if (patient === "" || date === "" || !medicament ||
        !Number.isInteger(quantite) || quantite <= 0) {

        alert("Veuillez remplir correctement tous les champs.");

        return;
    }

    // Création de l'objet ordonnance
    let nouvelleOrdonnance = {

        id: Date.now(),

        patient: patient,

        date: date,

        medicaments: [
            {
                medicamentId: medicament.id,
                nom: medicament.nom,
                quantite: quantite
            }
        ]

    };

    // Ajouter l'ordonnance au tableau
    ordonnances.push(nouvelleOrdonnance);

    // Sauvegarder
    sauvegarderDonnees();

    afficherOrdonnances();

    formOrdonnance.reset();

    alert("Ordonnance enregistrée avec succès !");

});


/* =========================================
   12. AFFICHER LES ORDONNANCES
========================================= */

function afficherOrdonnances() {

    let tableau = document.getElementById("listeOrdonnances");

    tableau.innerHTML = "";

    ordonnances.forEach(function(ordonnance) {

        ordonnance.medicaments.forEach(function(medicament) {

            let ligne = document.createElement("tr");

            ligne.innerHTML = `
                <td>${ordonnance.patient}</td>
                <td>${ordonnance.date}</td>
                <td>${medicament.nom}</td>
                <td>${medicament.quantite}</td>
            `;

            tableau.appendChild(ligne);

        });

    });

}


/* =========================================
   13. ACTUALISER LE TABLEAU DE BORD
========================================= */

function actualiserTableauBord() {

    // Nombre de références de médicaments
    document.getElementById("totalMedicaments").textContent = medicaments.length;

    // Nombre de ventes enregistrées
    document.getElementById("totalVentes").textContent = ventes.length;

    // Calcul du chiffre d'affaires
    let chiffreAffaires = 0;

    ventes.forEach(function(vente) {

        chiffreAffaires += vente.montantTotal;

    });

    document.getElementById("chiffreAffaires").textContent =
        formaterMontant(chiffreAffaires);

}


/* =========================================
   14. ALERTES DE STOCK
========================================= */

function afficherAlertesStock() {

    let zoneAlertes = document.getElementById("alertesStock");

    zoneAlertes.innerHTML = "";

    let medicamentsFaibles = medicaments.filter(function(medicament) {

        return medicament.quantite <= 5;

    });

    if (medicamentsFaibles.length === 0) {

        zoneAlertes.textContent = "Aucune alerte de stock.";

        return;
    }

    medicamentsFaibles.forEach(function(medicament) {

        let message = document.createElement("p");

        message.textContent =
            medicament.nom + " : stock faible (" + medicament.quantite + ")";

        zoneAlertes.appendChild(message);

    });

}


/* =========================================
   15. ACTUALISATION GENERALE
========================================= */

function actualiserApplication() {

    actualiserTableauBord();

    afficherAlertesStock();

    actualiserListesMedicaments();

}


/* =========================================
   16. CHARGEMENT INITIAL
========================================= */

// Afficher les données déjà sauvegardées
afficherMedicaments();

afficherVentes();

afficherOrdonnances();

// Actualiser le tableau de bord et les listes
actualiserApplication();
