//Importation du driver mysql2
const mysql = require("mysql2");

//Creation de la connection à la base
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "planificateurdb",
});

//Connexion
db.connect((erreur) => {
  if (erreur) {
    console.error("Erreur de connexion à la base de donnée !", erreur);
  } else {
    console.info("connexion à la base de donnée reussie !");
  }
});

//Exportation
module.exports = db;
