// ============================================
//  MODÈLE : EVENEMENT (Calendrier)
//  Fichier : src/models/evenement.model.js
// ============================================
const { pool } = require("../config/db");

const EvenementModel = {

  findAll: async () => {
    const [rows] = await pool.query(`
      SELECT e.*, c.libelle AS classe_nom FROM evenement e
      LEFT JOIN classe c ON e.id_classe = c.id
      ORDER BY e.date_debut ASC
    `);
    return rows;
  },

  findByMonth: async (year, month) => {
    const [rows] = await pool.query(`
      SELECT e.*, c.libelle AS classe_nom FROM evenement e
      LEFT JOIN classe c ON e.id_classe = c.id
      WHERE YEAR(e.date_debut) = ? AND MONTH(e.date_debut) = ?
      ORDER BY e.date_debut ASC
    `, [year, month]);
    return rows;
  },

  findById: async (id) => {
    const [rows] = await pool.query(`SELECT * FROM evenement WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  create: async (data) => {
    const { titre, description, date_debut, date_fin, type, id_classe, couleur } = data;
    const [result] = await pool.query(
      `INSERT INTO evenement (titre,description,date_debut,date_fin,type,id_classe,couleur) VALUES (?,?,?,?,?,?,?)`,
      [titre, description||null, date_debut, date_fin||null, type||'autre', id_classe||null, couleur||'#6070f0']
    );
    return await EvenementModel.findById(result.insertId);
  },

  update: async (id, data) => {
    const { titre, description, date_debut, date_fin, type, id_classe, couleur } = data;
    await pool.query(
      `UPDATE evenement SET titre=?,description=?,date_debut=?,date_fin=?,type=?,id_classe=?,couleur=? WHERE id=?`,
      [titre, description||null, date_debut, date_fin||null, type||'autre', id_classe||null, couleur||'#6070f0', id]
    );
    return await EvenementModel.findById(id);
  },

  delete: async (id) => {
    await pool.query(`DELETE FROM evenement WHERE id = ?`, [id]);
  },
};

module.exports = EvenementModel;
