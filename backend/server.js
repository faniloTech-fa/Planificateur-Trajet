const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const morgan = require("morgan"); // Pour afficher les logs des requêtes

// Initialisation
dotenv.config(); // Charge les variables depuis .env
const app = express();
const PORT = process.env.PORT || 3000;

//Middlewares globaux
app.use(cors()); // Autoriser les requêtes cross-origin
app.use(express.json()); // Accepter les requêtes JSON
app.use(morgan("dev")); // Logs utiles dans le terminal

//Routes importées
const utilisateurRoutes = require("./routes/utilisateurRoutes");
const trajetRoutes = require("./routes/trajetRoutes");
const transportRoutes = require("./routes/transportRoutes");
const emissionTrajetRoutes = require("./routes/emissionTrajetRoutes");

//Utilisation des routes
app.use("/utilisateurs", utilisateurRoutes);
app.use("/trajets", trajetRoutes);
app.use("/transports", transportRoutes);
app.use("/emissions", emissionTrajetRoutes);

//404 - route non trouvée
app.use((req, res, next) => {
  res.status(404).json({ message: "Route introuvable." });
});

//Gestion d'erreurs serveur
app.use((err, req, res, next) => {
  console.error(err.stack); // Affiche dans le terminal
  res.status(500).json({ message: "Erreur interne du serveur." });
});


//Lancement du serveur
app.listen(PORT, () => {
  console.log(`Serveur backend démarré sur http://localhost:${PORT}/`);
});
