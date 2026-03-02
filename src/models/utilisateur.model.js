// ============================================
//  MODÈLE : UTILISATEUR
//  Fichier : src/models/utilisateur.model.js
//  Table   : utilisateur(id, nom, prenoms, numero_pere,
//            email_pere, adress, date_naissance,
//            lieu_naissance, date_creation, sexe,
//            id_classe, email, password, numero_tel, role)
// ============================================

const { pool } = require("../config/db");

const UtilisateurModel = {

    /**
     * Récupère tous les utilisateurs, avec filtrage optionnel par rôle.
     * @param {string|null} role - Filtrer par rôle (admin, prof, eleve)
     * @returns {Promise<Array>}
     */
    findAll: async (role = null) => {
        let sql = `
      SELECT u.id, u.nom, u.prenoms, u.email, u.numero_tel, u.role,
             u.numero_pere, u.email_pere, u.adress,
             u.date_naissance, u.lieu_naissance, u.date_creation,
             u.sexe, u.id_classe, c.libelle AS classe
      FROM utilisateur u
      LEFT JOIN classe c ON u.id_classe = c.id
    `;
        const params = [];

        if (role) {
            sql += ` WHERE u.role = ?`;
            params.push(role);
        }

        sql += ` ORDER BY u.nom ASC`;

        const [rows] = await pool.query(sql, params);
        return rows;
    },

    /**
     * Récupère un utilisateur par son identifiant.
     * @param {number} id
     * @returns {Promise<Object|null>}
     */
    findById: async (id) => {
        const [rows] = await pool.query(`
      SELECT u.id, u.nom, u.prenoms, u.email, u.numero_tel, u.role,
             u.numero_pere, u.email_pere, u.adress,
             u.date_naissance, u.lieu_naissance, u.date_creation,
             u.sexe, u.id_classe, c.libelle AS classe
      FROM utilisateur u
      LEFT JOIN classe c ON u.id_classe = c.id
      WHERE u.id = ?
    `, [id]);
        return rows[0] || null;
    },

    /**
     * Récupère un utilisateur par email (inclut le password pour l'auth).
     * @param {string} email
     * @returns {Promise<Object|null>}
     */
    findByEmail: async (email) => {
        const [rows] = await pool.query(`
      SELECT * FROM utilisateur WHERE email = ?
    `, [email]);
        return rows[0] || null;
    },

    /**
     * Récupère les utilisateurs d'une classe, avec filtrage optionnel par rôle.
     * @param {number} idClasse
     * @param {string|null} role
     * @returns {Promise<Array>}
     */
    findByClasse: async (idClasse, role = null) => {
        let sql = `
      SELECT u.id, u.nom, u.prenoms, u.email, u.numero_tel, u.role,
             u.numero_pere, u.email_pere, u.adress,
             u.date_naissance, u.lieu_naissance, u.date_creation,
             u.sexe, u.id_classe, c.libelle AS classe
      FROM utilisateur u
      LEFT JOIN classe c ON u.id_classe = c.id
      WHERE u.id_classe = ?
    `;
        const params = [idClasse];

        if (role) {
            sql += ` AND u.role = ?`;
            params.push(role);
        }

        sql += ` ORDER BY u.nom ASC`;

        const [rows] = await pool.query(sql, params);
        return rows;
    },

    /**
     * Crée un nouvel utilisateur.
     * Le hashage du mot de passe doit être fait AVANT d'appeler cette fonction.
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    create: async (data) => {
        const {
            nom, prenoms, email, password, numero_tel, role,
            numero_pere, email_pere, adress,
            date_naissance, lieu_naissance, sexe, id_classe
        } = data;

        const [result] = await pool.query(`
      INSERT INTO utilisateur
        (nom, prenoms, email, password, numero_tel, role,
         numero_pere, email_pere, adress,
         date_naissance, lieu_naissance, sexe, id_classe, date_creation)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW())
    `, [
            nom, prenoms, email, password, numero_tel || null, role || 'eleve',
            numero_pere || null, email_pere || null, adress || null,
            date_naissance || null, lieu_naissance || null, sexe || null, id_classe || null
        ]);

        return await UtilisateurModel.findById(result.insertId);
    },

    /**
     * Met à jour un utilisateur (sans toucher au password).
     * @param {number} id
     * @param {Object} data
     * @returns {Promise<Object>}
     */
    update: async (id, data) => {
        const {
            nom, prenoms, email, numero_tel, role,
            numero_pere, email_pere, adress,
            date_naissance, lieu_naissance, sexe, id_classe
        } = data;

        await pool.query(`
      UPDATE utilisateur SET
        nom = ?, prenoms = ?, email = ?, numero_tel = ?, role = ?,
        numero_pere = ?, email_pere = ?, adress = ?,
        date_naissance = ?, lieu_naissance = ?, sexe = ?, id_classe = ?
      WHERE id = ?
    `, [
            nom, prenoms, email, numero_tel || null, role,
            numero_pere || null, email_pere || null, adress || null,
            date_naissance || null, lieu_naissance || null, sexe || null, id_classe || null,
            id
        ]);

        return await UtilisateurModel.findById(id);
    },

    /**
     * Met à jour le mot de passe d'un utilisateur.
     * Le hashage doit être fait AVANT d'appeler cette fonction.
     * @param {number} id
     * @param {string} hashedPassword
     */
    updatePassword: async (id, hashedPassword) => {
        await pool.query(`UPDATE utilisateur SET password = ? WHERE id = ?`, [hashedPassword, id]);
    },

    /**
     * Supprime un utilisateur.
     * @param {number} id
     * @returns {Promise<boolean>}
     */
    delete: async (id) => {
        const [result] = await pool.query(`DELETE FROM utilisateur WHERE id = ?`, [id]);
        return result.affectedRows > 0;
    },
};

module.exports = UtilisateurModel;
