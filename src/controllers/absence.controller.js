// ============================================
//  CONTRÔLEUR : ABSENCE
//  Fichier : src/controllers/absence.controller.js
// ============================================
const AbsenceModel     = require("../models/absence.model");
const UtilisateurModel = require("../models/utilisateur.model");
const ClasseModel      = require("../models/classe.model");

const AbsenceController = {

  getAll: async (req, res) => {
    try {
      const data = await AbsenceModel.findAll();
      return res.status(200).json({ success: true, data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getByEleve: async (req, res) => {
    try {
      const { idEleve } = req.params;
      const eleve = await UtilisateurModel.findById(idEleve);
      if (!eleve) return res.status(404).json({ success: false, message: "Élève introuvable" });
      const absences = await AbsenceModel.findByEleve(idEleve);
      const stats    = await AbsenceModel.getStatsEleve(idEleve);
      return res.status(200).json({ success: true, data: { eleve, absences, stats } });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  getByClasse: async (req, res) => {
    try {
      const { idClasse } = req.params;
      const classe = await ClasseModel.findById(idClasse);
      if (!classe) return res.status(404).json({ success: false, message: "Classe introuvable" });
      const data = await AbsenceModel.findByClasse(idClasse);
      return res.status(200).json({ success: true, data: { classe, absences: data } });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  create: async (req, res) => {
    try {
      const { id_eleve, date_absence } = req.body;
      if (!id_eleve || !date_absence) {
        return res.status(400).json({ success: false, message: "L'élève et la date sont obligatoires" });
      }
      const eleve = await UtilisateurModel.findById(id_eleve);
      if (!eleve || eleve.role !== 'eleve') {
        return res.status(400).json({ success: false, message: "Utilisateur invalide ou n'est pas un élève" });
      }
      const data = await AbsenceModel.create({ ...req.body, id_prof: req.user.id });
      return res.status(201).json({ success: true, message: "Absence enregistrée", data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  update: async (req, res) => {
    try {
      const existing = await AbsenceModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: "Absence introuvable" });
      const data = await AbsenceModel.update(req.params.id, req.body);
      return res.status(200).json({ success: true, message: "Absence modifiée", data });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },

  delete: async (req, res) => {
    try {
      const existing = await AbsenceModel.findById(req.params.id);
      if (!existing) return res.status(404).json({ success: false, message: "Absence introuvable" });
      await AbsenceModel.delete(req.params.id);
      return res.status(200).json({ success: true, message: "Absence supprimée" });
    } catch (error) {
      return res.status(500).json({ success: false, message: "Erreur serveur", error: error.message });
    }
  },
};

module.exports = AbsenceController;
