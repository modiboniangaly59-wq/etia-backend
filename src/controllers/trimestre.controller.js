// ============================================
//  CONTRÔLEUR : TRIMESTRE
//  Fichier : src/controllers/trimestre.controller.js
// ============================================
const TrimestreModel = require("../models/trimestre.model");

const TrimestreController = {

  getAll: async (req, res) => {
    try {
      const trimestres = await TrimestreModel.findAll();
      return res.status(200).json({ success: true, data: trimestres });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getById: async (req, res) => {
    try {
      const t = await TrimestreModel.findById(req.params.id);
      if (!t) return res.status(404).json({ success: false, message: "Trimestre introuvable" });
      return res.status(200).json({ success: true, data: t });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getActif: async (req, res) => {
    try {
      const t = await TrimestreModel.findActif();
      return res.status(200).json({ success: true, data: t });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getStats: async (req, res) => {
    try {
      const t = await TrimestreModel.findById(req.params.id);
      if (!t) return res.status(404).json({ success: false, message: "Trimestre introuvable" });
      const stats = await TrimestreModel.getStatsByTrimestre(req.params.id);
      return res.status(200).json({ success: true, data: { trimestre: t, stats } });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  create: async (req, res) => {
    try {
      const { libelle, numero, annee, date_debut, date_fin } = req.body;
      if (!libelle || !numero || !annee || !date_debut || !date_fin) {
        return res.status(400).json({ success: false, message: "Tous les champs sont obligatoires" });
      }
      const t = await TrimestreModel.create({ libelle, numero, annee, date_debut, date_fin });
      return res.status(201).json({ success: true, message: "Trimestre créé", data: t });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const t = await TrimestreModel.findById(req.params.id);
      if (!t) return res.status(404).json({ success: false, message: "Trimestre introuvable" });
      const updated = await TrimestreModel.update(req.params.id, req.body);
      return res.status(200).json({ success: true, message: "Trimestre modifié", data: updated });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  setActif: async (req, res) => {
    try {
      const t = await TrimestreModel.findById(req.params.id);
      if (!t) return res.status(404).json({ success: false, message: "Trimestre introuvable" });
      const updated = await TrimestreModel.setActif(req.params.id);
      return res.status(200).json({ success: true, message: `"${updated.libelle}" est maintenant actif`, data: updated });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      const t = await TrimestreModel.findById(req.params.id);
      if (!t) return res.status(404).json({ success: false, message: "Trimestre introuvable" });
      await TrimestreModel.delete(req.params.id);
      return res.status(200).json({ success: true, message: "Trimestre supprimé" });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = TrimestreController;
