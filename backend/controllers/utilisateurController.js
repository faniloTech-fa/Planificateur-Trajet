const db = require("../base/base");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//Inscription
const enregistrer = async (req, res) => {
  const { nom, email, motDePasse, date_creation } = req.body;
  const motDePasseHache = await bcrypt.hash(motDePasse, 10);

  const checkEmailSql = "SELECT * FROM utilisateurs WHERE email = ?";
  db.query(checkEmailSql, [email], (errCheck, resultCheck) => {
    if (errCheck) return res.status(500).json({ error: "Erreur serveur." });

    if (resultCheck.length > 0) {
      return res.status(400).json({ error: "Email déjà utilisé." });
    }

    const sqlInsert =
      "INSERT INTO utilisateurs (nom, email, motDePasse, date_creation) VALUES (?, ?, ?, ?)";
    db.query(
      sqlInsert,
      [nom, email, motDePasseHache, date_creation],
      (errInsert, resultInsert) => {
        if (errInsert)
          return res.status(500).json({ error: "Erreur serveur." });

        res.status(201).json({
          message: "Utilisateur créé avec succès.",
          utilisateurId: resultInsert.insertId,
        });
      }
    );
  });
};

//Connexion
const login = (req, res) => {
  const { email, motDePasse } = req.body;

  const sql = "SELECT * FROM utilisateurs WHERE email = ?";
  db.query(sql, [email], async (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });

    if (result.length === 0)
      return res.status(401).json({ error: "Email invalide." });

    const utilisateur = result[0];
    const motDePasseValide = await bcrypt.compare(
      motDePasse,
      utilisateur.motDePasse
    );

    if (!motDePasseValide)
      return res.status(401).json({ error: "Mot de passe incorrect." });

    const token = jwt.sign(
      { id: utilisateur.id, email: utilisateur.email, role: utilisateur.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "2h",
      }
    );


    res.status(200).json({
      message: "Connexion réussie.",
      token,
      utilisateur: {
        id: utilisateur.id,
        nom: utilisateur.nom,
        email: utilisateur.email,
        role: utilisateur.role,
      },
    });
  });
};

//Voir profil
const getProfile = (req, res) => {
  const userId = req.user.id;
  const sql =
    "SELECT id, nom, email, date_creation FROM utilisateurs WHERE id = ?";
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    if (result.length === 0)
      return res.status(404).json({ error: "Utilisateur non trouvé." });
    res.status(200).json(result[0]);
  });
};

//Modifier profil
const modifierProfile = async (req, res) => {
  const userId = req.user.id;
  const { nom, motDePasse } = req.body;

  const sql = "UPDATE utilisateurs SET nom = ?, motDePasse = ? WHERE id = ?";
  const motDePasseHache = await bcrypt.hash(motDePasse, 10);

  db.query(sql, [nom, motDePasseHache , userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json({ message: "Profil mis à jour." });
  });
};


//Supprimer compte + trajets
const supprimerCompte = (req, res) => {
  const userId = req.user.id;

  // Supprimer les trajets de l'utilisateur
  const deleteTrajets = "DELETE FROM trajets WHERE utilisateur_id = ?";
  db.query(deleteTrajets, [userId], (err) => {
    if (err)
      return res
        .status(500)
        .json({ error: "Erreur lors de la suppression des trajets." });

    // Supprimer l'utilisateur
    const deleteUser = "DELETE FROM utilisateurs WHERE id = ?";
    db.query(deleteUser, [userId], (err2) => {
      if (err2)
        return res
          .status(500)
          .json({ error: "Erreur lors de la suppression du compte." });
      res.status(200).json({ message: "Compte et trajets supprimés." });
    });
  });
};

//Historique des trajets
const getTrajets = (req, res) => {
  const userId = req.user.id;
  const sql = "SELECT * FROM trajets WHERE utilisateur_id = ?";
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

//Statistiques
const getStatistiques = (req, res) => {
  const userId = req.user.id;
  const sql = `
    SELECT 
      COUNT(*) AS totalTrajets,
      SUM(distance_km) AS totalKm,
      SUM(e.co2_grammes) AS totalCO2
    FROM trajets t
    JOIN emissionTrajet e ON t.id = e.trajet_id
    WHERE t.utilisateur_id = ?
  `;
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result[0]);
  });
};

//Suggestions éco
const getSuggestions = (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT 
      t.depart, t.arrivee, t.distance_km, tr.nom AS transport,
      tr.co2_par_km,
      ROUND(t.distance_km * tr.co2_par_km, 2) AS emission_actuelle,
      ROUND(t.distance_km * (SELECT MIN(co2_par_km) FROM transports), 2) AS emission_minimale
    FROM trajets t
    JOIN transports tr ON t.transport_id = tr.id
    WHERE t.utilisateur_id = ?
    ORDER BY (t.distance_km * tr.co2_par_km) DESC
    LIMIT 5;
  `;
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

// Voir tous les utilisateurs
const getAllUtilisateurs = (req, res) => {
  const sql = "SELECT id, nom, email, date_creation, role FROM utilisateurs";
  db.query(sql, (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};

// Modifier un utilisateur
const modifierUtilisateurAdmin = async (req, res) => {
  const { id } = req.params;
  const { nom, motDePasse, role } = req.body;
  const motDePasseHache = await bcrypt.hash(motDePasse, 10);
  const sql = "UPDATE utilisateurs SET nom = ?, motDePasse = ?, role = ? WHERE id = ?";
  db.query(sql, [nom, motDePasseHache, role, id], (err) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json({ message: "Utilisateur modifié avec succès." });
  });
};

// Supprimer un utilisateur
const supprimerUtilisateurAdmin = (req, res) => {
  const { id } = req.params;

  // Supprimer les trajets associés
  db.query("DELETE FROM trajets WHERE utilisateur_id = ?", [id], (err) => {
    if (err) return res.status(500).json({ error: "Erreur suppression trajets." });

    // Supprimer l'utilisateur
    db.query("DELETE FROM utilisateurs WHERE id = ?", [id], (err2) => {
      if (err2) return res.status(500).json({ error: "Erreur suppression utilisateur." });
      res.status(200).json({ message: "Utilisateur supprimé avec ses trajets." });
    });
  });
};

// Voir les trajets d’un utilisateur donné
const getTrajetsUtilisateur = (req, res) => {
  const userId = req.params.id;
  const sql = "SELECT * FROM trajets WHERE utilisateur_id = ?";
  db.query(sql, [userId], (err, result) => {
    if (err) return res.status(500).json({ error: "Erreur serveur." });
    res.status(200).json(result);
  });
};


module.exports = {
  enregistrer,
  login,
  getProfile,
  modifierProfile,
  supprimerCompte,
  getTrajets,
  getStatistiques,
  getSuggestions,
  getAllUtilisateurs,
  modifierUtilisateurAdmin,
  supprimerUtilisateurAdmin,
  getTrajetsUtilisateur,
};
