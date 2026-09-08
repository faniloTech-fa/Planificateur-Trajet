const db = require("../base/base");

// Détail CO₂ d’un trajet
const detailEmissionTrajet = (req, res) => {
  const { trajetId } = req.params;
  const sql = `
    SELECT e.id, t.point_depart, t.point_arrivee, t.distance_km, t.duree_min,
           tr.nom AS transport, e.co2_grammes
    FROM emissionTrajet e
    JOIN trajets t ON e.trajet_id = t.id
    JOIN transports tr ON e.transport_id = tr.id
    WHERE e.trajet_id = ?
  `;

  db.query(sql, [trajetId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result[0]);
  });
};

// Statistiques globales d’un utilisateur
const statistiquesUtilisateur = (req, res) => {
  const userId = req.user.id;
  const sql = `
    SELECT 
      COUNT(e.id) AS totalEmissions,
      SUM(e.co2_grammes) AS totalCO2,
      AVG(e.co2_grammes) AS moyenneCO2
    FROM emissionTrajet e
    JOIN trajets t ON e.trajet_id = t.id
    WHERE t.utilisateur_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result[0]);
  });
};

// Comparaison de modes de transport
const comparaisonModes = (req, res) => {
  const sql = `
    SELECT nom, emission_co2_par_km 
    FROM transports 
    ORDER BY emission_co2_par_km ASC 
    LIMIT 5
  `;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

// Économie potentielle
const economiePotentielle = (req, res) => {
  const userId = req.user.id;
  const sql = `
    SELECT 
      t.id AS trajet_id,
      tr.nom AS transport_utilise,
      t.distance_km,
      tr.emission_co2_par_km AS co2_utilise,
      (SELECT MIN(emission_co2_par_km) FROM transports) AS co2_min,
      ROUND(t.distance_km * (tr.emission_co2_par_km - 
        (SELECT MIN(emission_co2_par_km) FROM transports)), 2) AS economie_potentielle
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    WHERE t.utilisateur_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

// Génération automatique de l’émission CO2 pour un trajet donné
const genererEmissionPourTrajet = (req, res) => {
  const { trajetId } = req.params;

  const sql = `
    SELECT t.id AS trajet_id, t.distance_km, t.transport_id, tr.emission_co2_par_km
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    WHERE t.id = ?
  `;

  db.query(sql, [trajetId], (err, result) => {
    if (err || result.length === 0) {
      return res
        .status(500)
        .json({ error: "Impossible de récupérer le trajet." });
    }

    const { trajet_id, distance_km, transport_id, emission_co2_par_km } =
      result[0];
    const co2 = distance_km * emission_co2_par_km;

    const insertSql = `
      INSERT INTO emissionTrajet (trajet_id, transport_id, co2_grammes)
      VALUES (?, ?, ?)
    `;

    db.query(insertSql, [trajet_id, transport_id, co2], (insertErr) => {
      if (insertErr)
        return res.status(500).json({ error: "Erreur insertion CO₂." });
      res
        .status(201)
        .json({ message: "Émission générée avec succès.", co2_grammes: co2 });
    });
  });
};

// Liste des émissions pour un utilisateur
const listerEmissionsUtilisateur = (req, res) => {
  const userId = req.user.id;
  const sql = `
    SELECT e.*, tr.nom AS transport, t.point_depart, t.point_arrivee
    FROM emissionTrajet e
    JOIN trajets t ON e.trajet_id = t.id
    JOIN transports tr ON e.transport_id = tr.id
    WHERE t.utilisateur_id = ?
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

// ADMIN - Voir toutes les émissions
const listerToutesEmissions = (req, res) => {
  const sql = `
    SELECT e.*, t.utilisateur_id, tr.nom AS transport
    FROM emissionTrajet e
    JOIN trajets t ON e.trajet_id = t.id
    JOIN transports tr ON e.transport_id = tr.id
    ORDER BY e.id DESC
  `;

  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

// ADMIN - Statistiques globales
const statistiquesGlobales = (req, res) => {
  const sql = `
    SELECT 
      COUNT(*) AS totalEmissions,
      SUM(co2_grammes) AS co2Total,
      AVG(co2_grammes) AS moyenneParTrajet
    FROM emissionTrajet
  `;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result[0]);
  });
};

module.exports = {
  detailEmissionTrajet,
  statistiquesUtilisateur,
  comparaisonModes,
  economiePotentielle,
  genererEmissionPourTrajet,
  listerEmissionsUtilisateur,
  listerToutesEmissions,
  statistiquesGlobales,
};
