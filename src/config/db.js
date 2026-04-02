// ============================================
//  CONFIGURATION DE LA BASE DE DONNÉES
//  Fichier : src/config/db.js
// ============================================

const mysql  = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const pool = mysql.createPool({
  host    : process.env.DB_HOST,
  port    : process.env.DB_PORT,
  user    : process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

const seedAdmin = async () => {
  try {
    // Vérifier si l'admin existe déjà
    const [rows] = await pool.query(
      `SELECT id FROM utilisateur WHERE email = ?`,
      ["niangaly@email.com"]
    );

    if (rows.length > 0) {
      console.log("ℹ️  Admin déjà existant (niangaly@email.com)");
      return;
    }

    // Hasher le mot de passe
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("torodo", salt);

    await pool.query(
      `INSERT INTO utilisateur (nom, prenoms, email, password, role, date_creation)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      ["Niangaly", "Modibo", "niangaly@email.com", hashedPassword, "admin"]
    );

    console.log("✅ Admin créé → niangaly@email.com / torodo");
  } catch (error) {
    console.error("⚠️  Impossible de créer l'admin :", error.message);
  }
};

const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Connexion à la base de données réussie !");
    connection.release();
    await seedAdmin();
  } catch (error) {
    console.error("❌ Erreur de connexion à la base de données :", error.message);
    process.exit(1);
  }
};

module.exports = { pool, testConnection };