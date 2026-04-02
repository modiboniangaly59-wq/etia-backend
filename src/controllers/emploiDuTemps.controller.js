// ============================================
//  CONTRÔLEUR : EMPLOI DU TEMPS
//  Fichier : src/controllers/emploiDuTemps.controller.js
// ============================================
const EmploiDuTempsModel = require("../models/emploiDuTemps.model");
const ClasseModel        = require("../models/classe.model");
const MatiereModel       = require("../models/matiere.model");

const EmploiDuTempsController = {

  getAll: async (req, res) => {
    try {
      const data = await EmploiDuTempsModel.findAll();
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getByClasse: async (req, res) => {
    try {
      const { idClasse } = req.params;
      const classe = await ClasseModel.findById(idClasse);
      if (!classe) return res.status(404).json({ success: false, message: "Classe introuvable" });
      const data = await EmploiDuTempsModel.findByClasse(idClasse);
      return res.status(200).json({ success: true, data: { classe, emploi_du_temps: data } });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getByProf: async (req, res) => {
    try {
      const data = await EmploiDuTempsModel.findByProf(req.params.idProf);
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  create: async (req, res) => {
    try {
      const { id_classe, id_matiere, jour, heure_debut, heure_fin } = req.body;
      if (!id_classe || !id_matiere || !jour || !heure_debut || !heure_fin) {
        return res.status(400).json({ success: false, message: "Champs obligatoires manquants" });
      }
      const classe  = await ClasseModel.findById(id_classe);
      if (!classe) return res.status(404).json({ success: false, message: "Classe introuvable" });
      const matiere = await MatiereModel.findById(id_matiere);
      if (!matiere) return res.status(404).json({ success: false, message: "Matière introuvable" });

      const data = await EmploiDuTempsModel.create(req.body);
      return res.status(201).json({ success: true, message: "Créneau ajouté", data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const existing = await EmploiDuTempsModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: "Créneau introuvable" });
      const data = await EmploiDuTempsModel.update(req.params.id, req.body);
      return res.status(200).json({ success: true, message: "Créneau modifié", data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      const existing = await EmploiDuTempsModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: "Créneau introuvable" });
      await EmploiDuTempsModel.delete(req.params.id);
      return res.status(200).json({ success: true, message: "Créneau supprimé" });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = EmploiDuTempsController;
