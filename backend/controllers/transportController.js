const db = require("../base/base");

//Lister tous les transports
const listerTransports = (req, res) => {
  db.query("SELECT * FROM transports", (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

//Rechercher par nom
const rechercherTransport = (req, res) => {
  const nom = `%${req.query.nom || ""}%`;
  db.query(
    "SELECT * FROM transports WHERE nom LIKE ?",
    [nom],
    (err, result) => {
      if (err) return res.status(500).json({ error: "Erreur serveur." });
      res.status(200).json(result);
    }
  );
};

//Ajouter un transport
const ajouterTransport = (req, res) => {
  const { nom, emission_co2_par_km, description } = req.body;
  const sql =
    "INSERT INTO transports (nom, emission_co2_par_km, description) VALUES (?, ?, ?)";
  db.query(sql, [nom, emission_co2_par_km, description], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur insertion." });
    res.status(201).json({ message: "Transport ajouté avec succès." });
  });
};

//Modifier un transport
const modifierTransport = (req, res) => {
  const transportId = req.params.id;
  const { nom, emission_co2_par_km, description } = req.body;
  const sql =
    "UPDATE transports SET nom = ?, emission_co2_par_km = ?, description = ? WHERE id = ?";
  db.query(sql, [nom, emission_co2_par_km, description, transportId], (err) => {
    if (err) return res.status(500).json({ error: "Erreur modification." });
    res.status(200).json({ message: "Transport modifié." });
  });
};

//Supprimer un transport
const supprimerTransport = (req, res) => {
  const transportId = req.params.id;
  const sql = "DELETE FROM transports WHERE id = ?";
  db.query(sql, [transportId], (err) => {
    if (err) return res.status(500).json({ error: "Erreur suppression." });
    res.status(200).json({ message: "Transport supprimé." });
  });
};

module.exports = {
  listerTransports,
  rechercherTransport,
  ajouterTransport,
  modifierTransport,
  supprimerTransport,
};
