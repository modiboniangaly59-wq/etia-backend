// ============================================
//  MODÈLE : TRIMESTRE
//  Fichier : src/models/trimestre.model.js
// ============================================
const { pool } = require("../config/db");

const TrimestreModel = {

  findAll: async () => {
    const [rows] = await pool.query(`
      SELECT * FROM trimestre ORDER BY annee DESC, numero ASC
    `);
    return rows;
  },

  findById: async (id) => {
    const [rows] = await pool.query(`SELECT * FROM trimestre WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  findActif: async () => {
    const [rows] = await pool.query(`SELECT * FROM trimestre WHERE actif = TRUE LIMIT 1`);
    return rows[0] || null;
  },

  create: async (data) => {
    const { libelle, numero, annee, date_debut, date_fin } = data;
    const [result] = await pool.query(`
      INSERT INTO trimestre (libelle, numero, annee, date_debut, date_fin, actif)
      VALUES (?, ?, ?, ?, ?, FALSE)
    `, [libelle, numero, annee, date_debut, date_fin]);
    return await TrimestreModel.findById(result.insertId);
  },

  update: async (id, data) => {
    const { libelle, numero, annee, date_debut, date_fin } = data;
    await pool.query(`
      UPDATE trimestre SET libelle=?, numero=?, annee=?, date_debut=?, date_fin=? WHERE id=?
    `, [libelle, numero, annee, date_debut, date_fin, id]);
    return await TrimestreModel.findById(id);
  },

  setActif: async (id) => {
    // Désactiver tous puis activer celui-ci
    await pool.query(`UPDATE trimestre SET actif = FALSE`);
    await pool.query(`UPDATE trimestre SET actif = TRUE WHERE id = ?`, [id]);
    return await TrimestreModel.findById(id);
  },

  delete: async (id) => {
    await pool.query(`DELETE FROM trimestre WHERE id = ?`, [id]);
  },

  // Stats par trimestre
  getStatsByTrimestre: async (id) => {
    const [[stats]] = await pool.query(`
      SELECT 
        COUNT(n.id) AS total_notes,
        ROUND(AVG(n.valeur), 2) AS moyenne,
        MAX(n.valeur) AS note_max,
        MIN(n.valeur) AS note_min,
        COUNT(DISTINCT n.id_utilisateur) AS nb_eleves
      FROM note n
      WHERE n.id_trimestre = ?
    `, [id]);
    return stats;
  },
};

module.exports = TrimestreModel;
