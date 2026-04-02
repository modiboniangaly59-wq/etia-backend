// ============================================
//  MODÈLE : ABSENCE
//  Fichier : src/models/absence.model.js
// ============================================
const { pool } = require("../config/db");

const AbsenceModel = {

  findAll: async () => {
    const [rows] = await pool.query(`
      SELECT a.*, CONCAT(u.prenoms,' ',u.nom) AS eleve_nom,
        m.nom AS matiere_nom, CONCAT(p.prenoms,' ',p.nom) AS prof_nom
      FROM absence a
      JOIN utilisateur u ON a.id_eleve = u.id
      LEFT JOIN matiere m ON a.id_matiere = m.id
      LEFT JOIN utilisateur p ON a.id_prof = p.id
      ORDER BY a.date_absence DESC
    `);
    return rows;
  },

  findByEleve: async (idEleve) => {
    const [rows] = await pool.query(`
      SELECT a.*, m.nom AS matiere_nom, CONCAT(p.prenoms,' ',p.nom) AS prof_nom
      FROM absence a
      LEFT JOIN matiere m ON a.id_matiere = m.id
      LEFT JOIN utilisateur p ON a.id_prof = p.id
      WHERE a.id_eleve = ?
      ORDER BY a.date_absence DESC
    `, [idEleve]);
    return rows;
  },

  findByClasse: async (idClasse) => {
    const [rows] = await pool.query(`
      SELECT a.*, CONCAT(u.prenoms,' ',u.nom) AS eleve_nom, m.nom AS matiere_nom
      FROM absence a
      JOIN utilisateur u ON a.id_eleve = u.id
      LEFT JOIN matiere m ON a.id_matiere = m.id
      WHERE u.id_classe = ?
      ORDER BY a.date_absence DESC
    `, [idClasse]);
    return rows;
  },

  getStatsEleve: async (idEleve) => {
    const [[stats]] = await pool.query(`
      SELECT COUNT(*) AS total,
        SUM(justifiee = TRUE)  AS justifiees,
        SUM(justifiee = FALSE) AS injustifiees
      FROM absence WHERE id_eleve = ?
    `, [idEleve]);
    return stats;
  },

  findById: async (id) => {
    const [rows] = await pool.query(`SELECT * FROM absence WHERE id = ?`, [id]);
    return rows[0] || null;
  },

  create: async (data) => {
    const { id_eleve, id_matiere, id_prof, date_absence, heure_debut, heure_fin, justifiee, motif } = data;
    const [result] = await pool.query(
      `INSERT INTO absence (id_eleve,id_matiere,id_prof,date_absence,heure_debut,heure_fin,justifiee,motif) VALUES (?,?,?,?,?,?,?,?)`,
      [id_eleve, id_matiere||null, id_prof||null, date_absence, heure_debut||null, heure_fin||null, justifiee||false, motif||null]
    );
    return await AbsenceModel.findById(result.insertId);
  },

  update: async (id, data) => {
    await pool.query(`UPDATE absence SET justifiee=?, motif=? WHERE id=?`, [data.justifiee, data.motif||null, id]);
    return await AbsenceModel.findById(id);
  },

  delete: async (id) => {
    await pool.query(`DELETE FROM absence WHERE id = ?`, [id]);
  },
};

module.exports = AbsenceModel;
