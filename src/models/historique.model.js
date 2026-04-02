// ============================================
//  MODÈLE : HISTORIQUE
//  Fichier : src/models/historique.model.js
// ============================================
const { pool } = require("../config/db");

const HistoriqueModel = {

  findAll: async (limit = 100) => {
    const [rows] = await pool.query(`
      SELECT h.*,
             CONCAT(u.prenoms, ' ', u.nom) AS user_nom,
             u.role AS user_role
      FROM historique h
      LEFT JOIN utilisateur u ON h.id_user = u.id
      ORDER BY h.date_action DESC
      LIMIT ?
    `, [limit]);
    return rows;
  },

  findByUser: async (idUser) => {
    const [rows] = await pool.query(`
      SELECT * FROM historique WHERE id_user = ?
      ORDER BY date_action DESC
    `, [idUser]);
    return rows;
  },

  findByRessource: async (ressource) => {
    const [rows] = await pool.query(`
      SELECT h.*, CONCAT(u.prenoms,' ',u.nom) AS user_nom
      FROM historique h
      LEFT JOIN utilisateur u ON h.id_user = u.id
      WHERE h.ressource = ?
      ORDER BY h.date_action DESC
    `, [ressource]);
    return rows;
  },

  create: async (data) => {
    const { id_user, action, ressource, id_ressource, details, ip } = data;
    const [result] = await pool.query(`
      INSERT INTO historique (id_user, action, ressource, id_ressource, details, ip)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [
      id_user || null,
      action,
      ressource,
      id_ressource || null,
      details ? JSON.stringify(details) : null,
      ip || null
    ]);
    return result.insertId;
  },

  // Nettoyer les entrées de plus de 90 jours
  cleanup: async () => {
    await pool.query(`
      DELETE FROM historique WHERE date_action < DATE_SUB(NOW(), INTERVAL 90 DAY)
    `);
  },
};

module.exports = HistoriqueModel;
