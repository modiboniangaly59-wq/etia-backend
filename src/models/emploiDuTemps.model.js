// ============================================
//  MODÈLE : EMPLOI DU TEMPS
//  Fichier : src/models/emploiDuTemps.model.js
// ============================================
const { pool } = require("../config/db");

const EmploiDuTempsModel = {

  findAll: async () => {
    const [rows] = await pool.query(`
      SELECT e.*,
             c.libelle AS classe,
             m.nom     AS matiere,
             CONCAT(u.prenoms, ' ', u.nom) AS prof
      FROM emploi_du_temps e
      JOIN classe     c ON e.id_classe  = c.id
      JOIN matiere    m ON e.id_matiere = m.id
      LEFT JOIN utilisateur u ON e.id_prof = u.id
      ORDER BY FIELD(e.jour,'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'), e.heure_debut
    `);
    return rows;
  },

  findByClasse: async (idClasse) => {
    const [rows] = await pool.query(`
      SELECT e.*,
             c.libelle AS classe,
             m.nom     AS matiere,
             CONCAT(u.prenoms, ' ', u.nom) AS prof
      FROM emploi_du_temps e
      JOIN classe     c ON e.id_classe  = c.id
      JOIN matiere    m ON e.id_matiere = m.id
      LEFT JOIN utilisateur u ON e.id_prof = u.id
      WHERE e.id_classe = ?
      ORDER BY FIELD(e.jour,'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'), e.heure_debut
    `, [idClasse]);
    return rows;
  },

  findByProf: async (idProf) => {
    const [rows] = await pool.query(`
      SELECT e.*,
             c.libelle AS classe,
             m.nom     AS matiere
      FROM emploi_du_temps e
      JOIN classe  c ON e.id_classe  = c.id
      JOIN matiere m ON e.id_matiere = m.id
      WHERE e.id_prof = ?
      ORDER BY FIELD(e.jour,'Lundi','Mardi','Mercredi','Jeudi','Vendredi','Samedi'), e.heure_debut
    `, [idProf]);
    return rows;
  },

  findById: async (id) => {
    const [rows] = await pool.query(`
      SELECT e.*, c.libelle AS classe, m.nom AS matiere,
             CONCAT(u.prenoms,' ',u.nom) AS prof
      FROM emploi_du_temps e
      JOIN classe c ON e.id_classe = c.id
      JOIN matiere m ON e.id_matiere = m.id
      LEFT JOIN utilisateur u ON e.id_prof = u.id
      WHERE e.id = ?
    `, [id]);
    return rows[0] || null;
  },

  create: async (data) => {
    const { id_classe, id_matiere, id_prof, jour, heure_debut, heure_fin, salle } = data;
    const [result] = await pool.query(`
      INSERT INTO emploi_du_temps (id_classe, id_matiere, id_prof, jour, heure_debut, heure_fin, salle)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, [id_classe, id_matiere, id_prof || null, jour, heure_debut, heure_fin, salle || null]);
    return await EmploiDuTempsModel.findById(result.insertId);
  },

  update: async (id, data) => {
    const { id_classe, id_matiere, id_prof, jour, heure_debut, heure_fin, salle } = data;
    await pool.query(`
      UPDATE emploi_du_temps SET id_classe=?, id_matiere=?, id_prof=?, jour=?, heure_debut=?, heure_fin=?, salle=?
      WHERE id=?
    `, [id_classe, id_matiere, id_prof || null, jour, heure_debut, heure_fin, salle || null, id]);
    return await EmploiDuTempsModel.findById(id);
  },

  delete: async (id) => {
    await pool.query(`DELETE FROM emploi_du_temps WHERE id = ?`, [id]);
  },
};

module.exports = EmploiDuTempsModel;
