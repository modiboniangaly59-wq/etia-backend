// ============================================
//  MODÈLE : MESSAGE
//  Fichier : src/models/message.model.js
// ============================================
const { pool } = require("../config/db");

const MessageModel = {

  // Messages reçus par un utilisateur
  findReceived: async (idUser) => {
    const [rows] = await pool.query(`
      SELECT m.*,
             CONCAT(u.prenoms, ' ', u.nom) AS expediteur_nom,
             u.role AS expediteur_role
      FROM message m
      JOIN utilisateur u ON m.id_expediteur = u.id
      WHERE m.id_destinataire = ?
      ORDER BY m.date_envoi DESC
    `, [idUser]);
    return rows;
  },

  // Messages envoyés par un utilisateur
  findSent: async (idUser) => {
    const [rows] = await pool.query(`
      SELECT m.*,
             CONCAT(u.prenoms, ' ', u.nom) AS destinataire_nom,
             u.role AS destinataire_role
      FROM message m
      JOIN utilisateur u ON m.id_destinataire = u.id
      WHERE m.id_expediteur = ?
      ORDER BY m.date_envoi DESC
    `, [idUser]);
    return rows;
  },

  findById: async (id) => {
    const [rows] = await pool.query(`
      SELECT m.*,
             CONCAT(e.prenoms,' ',e.nom) AS expediteur_nom,
             CONCAT(d.prenoms,' ',d.nom) AS destinataire_nom
      FROM message m
      JOIN utilisateur e ON m.id_expediteur   = e.id
      JOIN utilisateur d ON m.id_destinataire = d.id
      WHERE m.id = ?
    `, [id]);
    return rows[0] || null;
  },

  // Nombre de messages non lus
  countUnread: async (idUser) => {
    const [[{ count }]] = await pool.query(`
      SELECT COUNT(*) AS count FROM message
      WHERE id_destinataire = ? AND lu = FALSE
    `, [idUser]);
    return count;
  },

  create: async (data) => {
    const { id_expediteur, id_destinataire, sujet, contenu } = data;
    const [result] = await pool.query(`
      INSERT INTO message (id_expediteur, id_destinataire, sujet, contenu)
      VALUES (?, ?, ?, ?)
    `, [id_expediteur, id_destinataire, sujet, contenu]);
    return await MessageModel.findById(result.insertId);
  },

  markAsRead: async (id) => {
    await pool.query(`UPDATE message SET lu = TRUE WHERE id = ?`, [id]);
  },

  delete: async (id) => {
    await pool.query(`DELETE FROM message WHERE id = ?`, [id]);
  },
};

module.exports = MessageModel;
