// ============================================
//  CONFIGURATION DE LA BASE DE DONNÉES
//  Fichier : src/config/db.js
// ============================================

const mysql  = require("mysql2/promise");
const bcrypt = require("bcryptjs");
require("dotenv").config();

/**
 * Création du pool de connexions MySQL.
 * Un pool permet de gérer plusieurs connexions simultanées efficacement.
 */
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

/**
 * Crée un administrateur par défaut s'il n'en existe pas encore.
 * Email : admin@email.com — Mot de passe : 123456789 (hashé bcrypt)
 */
const seedAdmin = async () => {
  try {
    const [rows] = await pool.query(
      `SELECT id FROM utilisateur WHERE email = ?`,
      ["admin@email.com"]
    );

    if (rows.length > 0) {
      console.log("ℹ️  Admin par défaut déjà existant (admin@email.com)");
      return;
    }

    // Hasher le mot de passe exactement comme dans le register
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash("123456789", salt);

    await pool.query(
      `INSERT INTO utilisateur (nom, prenoms, email, password, role, date_creation)
       VALUES (?, ?, ?, ?, ?, NOW())`,
      ["Admin", "Principal", "admin@email.com", hashedPassword, "admin"]
    );

    console.log("✅ Admin par défaut créé → admin@email.com / 123456789");
  } catch (error) {
    console.error("⚠️  Impossible de créer l'admin par défaut :", error.message);
  }
};

/**
 * Teste la connexion à la base de données au démarrage.
 * Si la connexion réussit, crée l'admin par défaut si nécessaire.
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log("✅ Connexion à la base de données réussie !");
    connection.release();

    // Créer l'admin par défaut si nécessaire
    await seedAdmin();
  } catch (error) {
    console.error("❌ Erreur de connexion à la base de données :", error.message);
    process.exit(1);
  }
};

module.exports = { pool, testConnection };
