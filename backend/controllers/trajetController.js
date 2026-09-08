const db = require("../base/base");

// Créer un trajet et générer automatiquement l’émission associée
const creerTrajet = (req, res) => {
    const { point_depart, point_arrivee, distance_km, duree_min, transport_id } = req.body;
    const utilisateur_id = req.user.id;
    const date_trajet = new Date();
  
    if (!point_depart || !point_arrivee || !distance_km || !duree_min || !transport_id) {
      return res.status(400).json({ message: "Champs manquants." });
    }
  
    // 1. Récupérer les données d’émission du transport
    const sqlEmission = "SELECT emission_co2_par_km FROM transports WHERE id = ?";
    db.query(sqlEmission, [transport_id], (err, result) => {
      if (err || result.length === 0) {
        return res.status(400).json({ message: "Transport invalide." });
      }
  
      const co2_par_km = result[0].emission_co2_par_km;
      const co2_total = distance_km * co2_par_km;
  
      // 2. Insérer le trajet
      const sqlTrajet = `
        INSERT INTO trajets (utilisateur_id, point_depart, point_arrivee, distance_km, duree_min, date_trajet, transport_id)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `;
      db.query(
        sqlTrajet,
        [utilisateur_id, point_depart, point_arrivee, distance_km, duree_min, date_trajet, transport_id],
        (errTrajet, resultTrajet) => {
          if (errTrajet) {
            return res.status(500).json({ message: "Erreur lors de l'insertion du trajet." });
          }
  
          const trajet_id = resultTrajet.insertId;
  
          // 3. Insérer dans emissionTrajet
          const sqlEmissionInsert = `
            INSERT INTO emissionTrajet (trajet_id, transport_id, co2_grammes)
            VALUES (?, ?, ?)
          `;
          db.query(sqlEmissionInsert, [trajet_id, transport_id, co2_total], (errEmission) => {
            if (errEmission) {
              return res.status(500).json({
                message: "Trajet enregistré mais erreur lors de l’insertion de l’émission CO₂.",
              });
            }
  
            // 4. Réponse finale
            res.status(201).json({
              message: "Trajet et émission CO₂ enregistrés avec succès.",
              trajet_id: trajet_id,
              co2_estime_grammes: co2_total.toFixed(2),
            });
          });
        }
      );
    });
  };
  
// Voir tous mes trajets
const getMesTrajets = (req, res) => {
  const userId = req.user.id;
  const sql = `
    SELECT t.*, tr.nom AS transport, (t.distance_km * tr.emission_co2_par_km) AS co2_emis
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    WHERE t.utilisateur_id = ?
    ORDER BY t.date_trajet DESC
  `;
  db.query(sql, [userId], (err, rows) => {
    if (err)
      return res.status(500).json({ message: "Erreur de récupération." });
    res.status(200).json(rows);
  });
};

// Rechercher trajets (par lieu, date, transport)
const rechercherTrajets = (req, res) => {
  const userId = req.user.id;
  const { lieu, date, transport } = req.query;

  let conditions = "WHERE t.utilisateur_id = ?";
  let params = [userId];

  if (lieu) {
    conditions += " AND (point_depart LIKE ? OR point_arrivee LIKE ?)";
    params.push(`%${lieu}%`, `%${lieu}%`);
  }
  if (date) {
    conditions += " AND DATE(date_trajet) = ?";
    params.push(date);
  }
  if (transport) {
    conditions += " AND tr.nom LIKE ?";
    params.push(`%${transport}%`);
  }

  const sql = `
    SELECT t.*, tr.nom AS transport, (t.distance_km * tr.emission_co2_par_km) AS co2_emis
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    ${conditions}
    ORDER BY t.date_trajet DESC
  `;

  db.query(sql, params, (err, result) => {
    if (err)
      return res.status(500).json({ message: "Erreur lors de la recherche." });
    res.status(200).json(result);
  });
};

//Voir les détails d’un trajet
const getDetailTrajet = (req, res) => {
  const trajetId = req.params.id;
  const userId = req.user.id;

  const sql = `
    SELECT t.*, tr.nom AS transport, tr.emission_co2_par_km,
           ROUND(t.distance_km * tr.emission_co2_par_km, 2) AS co2_emis
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    WHERE t.id = ? AND t.utilisateur_id = ?
  `;
  db.query(sql, [trajetId, userId], (err, result) => {
    if (err || result.length === 0)
      return res.status(404).json({ message: "Trajet non trouvé." });

    res.status(200).json(result[0]);
  });
};

//Modifier un trajet
const modifierTrajet = (req, res) => {
  const userId = req.user.id;
  const trajetId = req.params.id;
  const { point_depart, point_arrivee, distance_km, duree_min, transport_id } =
    req.body;

  const sql = `
    UPDATE trajets
    SET point_depart = ?, point_arrivee = ?, distance_km = ?, duree_min = ?, transport_id = ?
    WHERE id = ? AND utilisateur_id = ?
  `;
  db.query(
    sql,
    [
      point_depart,
      point_arrivee,
      distance_km,
      duree_min,
      transport_id,
      trajetId,
      userId,
    ],
    (err) => {
      if (err)
        return res
          .status(500)
          .json({ message: "Erreur lors de la modification." });
      res.status(200).json({ message: "Trajet modifié avec succès." });
    }
  );
};

//Supprimer un trajet
const supprimerTrajet = (req, res) => {
  const userId = req.user.id;
  const trajetId = req.params.id;

  const sql = "DELETE FROM trajets WHERE id = ? AND utilisateur_id = ?";
  db.query(sql, [trajetId, userId], (err) => {
    if (err)
      return res
        .status(500)
        .json({ message: "Erreur lors de la suppression." });
    res.status(200).json({ message: "Trajet supprimé." });
  });
};

//Statistiques perso
const getStatistiquesPerso = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT COUNT(*) AS totalTrajets,
           SUM(distance_km) AS totalKm,
           SUM(duree_min) AS totalMinutes,
           ROUND(SUM(distance_km * tr.emission_co2_par_km), 2) AS totalCO2
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    WHERE t.utilisateur_id = ?
  `;
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ message: "Erreur statistiques." });
    res.status(200).json(result[0]);
  });
};

//ADMIN - Voir tous les trajets
const getTousTrajets = (req, res) => {
  const sql = `
    SELECT t.*, u.nom AS utilisateur, tr.nom AS transport,
           (t.distance_km * tr.emission_co2_par_km) AS co2_emis
    FROM trajets t
    JOIN utilisateurs u ON u.id = t.utilisateur_id
    JOIN transports tr ON tr.id = t.transport_id
    ORDER BY t.date_trajet DESC
  `;
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ message: "Erreur admin trajet." });
    res.status(200).json(result);
  });
};

//ADMIN - Statistiques globales
const getStatistiquesGlobales = (req, res) => {
  const sql = `
    SELECT COUNT(*) AS totalTrajets,
           COUNT(DISTINCT utilisateur_id) AS utilisateurs,
           SUM(distance_km) AS totalKm,
           SUM(duree_min) AS totalMinutes,
           ROUND(SUM(distance_km * tr.emission_co2_par_km), 2) AS totalCO2
    FROM trajets t
    JOIN transports tr ON tr.id = t.transport_id
  `;
  db.query(sql, (err, result) => {
    if (err)
      return res.status(500).json({ message: "Erreur statistiques globales." });
    res.status(200).json(result[0]);
  });
};

module.exports = {
  creerTrajet,
  getMesTrajets,
  rechercherTrajets,
  getDetailTrajet,
  modifierTrajet,
  supprimerTrajet,
  getStatistiquesPerso,
  getTousTrajets,
  getStatistiquesGlobales,
};
