const express = require("express");
const router = express.Router();

const emissionController = require("../controllers/emissionTrajetsController");
const authenticateToken = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");

// Détail CO₂ d’un trajet
router.get(
  "/trajet/:trajetId",
  authenticateToken,
  emissionController.detailEmissionTrajet
);

//Statistiques globales utilisateur
router.get(
  "/utilisateur/statistiques",
  authenticateToken,
  emissionController.statistiquesUtilisateur
);

//Comparaison de modes moins polluants
router.get(
  "/utilisateur/comparaison",
  authenticateToken,
  emissionController.comparaisonModes
);

//Économie potentielle par trajet
router.get(
  "/utilisateur/economie",
  authenticateToken,
  emissionController.economiePotentielle
);

//Générer automatiquement une émission (optionnel - si pas automatique ailleurs)
router.post(
  "/generate/:trajetId",
  authenticateToken,
  emissionController.genererEmissionPourTrajet
);

//Liste de toutes les émissions d’un utilisateur
router.get(
  "/utilisateur/tous",
  authenticateToken,
  emissionController.listerEmissionsUtilisateur
);

//[ADMIN] Voir toutes les émissions (tous les trajets, tous les utilisateurs)
router.get(
  "/admin/toutes",
  authenticateToken,
  isAdmin,
  emissionController.listerToutesEmissions
);

//[ADMIN] Statistiques globales de tous les utilisateurs
router.get(
  "/admin/statistiques",
  authenticateToken,
  isAdmin,
  emissionController.statistiquesGlobales
);

module.exports = router;
