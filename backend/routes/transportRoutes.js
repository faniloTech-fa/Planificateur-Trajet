const express = require("express");
const router = express.Router();

const transportController = require("../controllers/transportController");
const authenticateToken = require("../middlewares/authMiddleware");
const isAdmin = require("../middlewares/isAdmin");

//Lister tous les transports (public)
router.get("/", transportController.listerTransports);

//Rechercher un transport par nom (admin ou user)
router.get(
  "/recherche",
  authenticateToken,
  transportController.rechercherTransport
);

//Ajouter un mode de transport (admin uniquement)
router.post(
  "/ajouter",
  authenticateToken,
  isAdmin,
  transportController.ajouterTransport
);

//Modifier un transport (admin uniquement)
router.put(
  "/modifier/:id",
  authenticateToken,
  isAdmin,
  transportController.modifierTransport
);

//Supprimer un transport (admin uniquement)
router.delete(
  "/supprimer/:id",
  authenticateToken,
  isAdmin,
  transportController.supprimerTransport
);

module.exports = router;
