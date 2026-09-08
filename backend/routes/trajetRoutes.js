const express = require("express");
const router = express.Router();

const trajetController = require("../controllers/trajetController");
const authenticateToken = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");

//Utilisateur
router.post("/creer", authenticateToken, trajetController.creerTrajet);
router.get("/voirTrajet", authenticateToken, trajetController.getMesTrajets);
router.get(
  "/rechercher",
  authenticateToken,
  trajetController.rechercherTrajets
);
router.get("/detail/:id", authenticateToken, trajetController.getDetailTrajet);
router.put("/modifier/:id", authenticateToken, trajetController.modifierTrajet);
router.delete("/supprimer/:id", authenticateToken, trajetController.supprimerTrajet);
router.get(
  "/statistiques/mes",
  authenticateToken,
  trajetController.getStatistiquesPerso
);

//Admin
router.get(
  "/admin/tous",authenticateToken,isAdmin,
  trajetController.getTousTrajets
);
router.get(
  "/admin/statistiques",
  authenticateToken,
  isAdmin,
  trajetController.getStatistiquesGlobales
);

module.exports = router;
