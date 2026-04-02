// ============================================
//  CONTRÔLEUR : EVENEMENT (Calendrier)
//  Fichier : src/controllers/evenement.controller.js
// ============================================
const EvenementModel = require("../models/evenement.model");

const EvenementController = {

  getAll: async (req, res) => {
    try {
      const { year, month } = req.query;
      const data = year && month
        ? await EvenementModel.findByMonth(year, month)
        : await EvenementModel.findAll();
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getById: async (req, res) => {
    try {
      const evt = await EvenementModel.findById(req.params.id);
      if (!evt) return res.status(404).json({ success: false, message: "Événement introuvable" });
      return res.status(200).json({ success: true, data: evt });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  create: async (req, res) => {
    try {
      const { titre, date_debut } = req.body;
      if (!titre || !date_debut) {
        return res.status(400).json({ success: false, message: "Le titre et la date de début sont obligatoires" });
      }
      const data = await EvenementModel.create(req.body);
      return res.status(201).json({ success: true, message: "Événement créé", data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const existing = await EvenementModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: "Événement introuvable" });
      const data = await EvenementModel.update(req.params.id, req.body);
      return res.status(200).json({ success: true, message: "Événement modifié", data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      const existing = await EvenementModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: "Événement introuvable" });
      await EvenementModel.delete(req.params.id);
      return res.status(200).json({ success: true, message: "Événement supprimé" });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  // Recherche globale
  search: async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || q.length < 2) {
        return res.status(400).json({ success: false, message: "La recherche doit contenir au moins 2 caractères" });
      }
      const { pool } = require("../config/db");
      const term = `%${q}%`;

      const [[eleves], [profs], [notes], [classes]] = await Promise.all([
        pool.query(`SELECT id, nom, prenoms, email, role, id_classe FROM utilisateur WHERE role='eleve' AND (nom LIKE ? OR prenoms LIKE ? OR email LIKE ?) LIMIT 10`, [term, term, term]),
        pool.query(`SELECT id, nom, prenoms, email, role FROM utilisateur WHERE role='prof' AND (nom LIKE ? OR prenoms LIKE ? OR email LIKE ?) LIMIT 10`, [term, term, term]),
        pool.query(`SELECT n.id, n.valeur, CONCAT(u.prenoms,' ',u.nom) AS eleve, m.nom AS matiere FROM note n JOIN utilisateur u ON n.id_utilisateur=u.id JOIN matiere m ON n.id_matiere=m.id WHERE u.nom LIKE ? OR u.prenoms LIKE ? OR m.nom LIKE ? LIMIT 10`, [term, term, term]),
        pool.query(`SELECT id, libelle FROM classe WHERE libelle LIKE ? LIMIT 5`, [term]),
      ]);

      return res.status(200).json({
        success: true,
        data: { eleves, profs, notes, classes, total: eleves.length + profs.length + notes.length + classes.length }
      });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = EvenementController;
