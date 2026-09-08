const express = require("express");
const router = express.Router();

const utilisateurController = require("../controllers/utilisateurController");
const authenticateToken = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");


//Inscription
router.post("/enregistrer", utilisateurController.enregistrer);

//Connexion
router.post("/login", utilisateurController.login);

//Voir profil
router.get("/profile", authenticateToken, utilisateurController.getProfile);

//Modifier profil
router.put("/modifier", authenticateToken, utilisateurController.modifierProfile);

//Supprimer compte
router.delete("/supprimmer", authenticateToken, utilisateurController.supprimerCompte);

//Historique des trajets
router.get("/trajets/:id", authenticateToken, utilisateurController.getTrajets);

//Tableau de bord
router.get(
  "/statistiques/:id",
  authenticateToken, utilisateurController.getStatistiques
);

//Suggestions éco
router.get(
  "/suggestions/:id",
  authenticateToken,
  utilisateurController.getSuggestions
);

// Voir tous les utilisateurs (ADMIN)
router.get("/admin/utilisateurs", authenticateToken, isAdmin, utilisateurController.getAllUtilisateurs);

// Modifier un utilisateur (ADMIN)
router.put("/admin/utilisateur/:id", authenticateToken, isAdmin, utilisateurController.modifierUtilisateurAdmin);

// Supprimer un utilisateur (ADMIN)
router.delete("/admin/utilisateur/:id", authenticateToken, isAdmin, utilisateurController.supprimerUtilisateurAdmin);

// Voir les trajets d’un utilisateur (ADMIN)
router.get("/admin/trajets/:id", authenticateToken, isAdmin, utilisateurController.getTrajetsUtilisateur);


module.exports = router;
